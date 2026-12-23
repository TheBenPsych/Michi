"""One voice per story character: records the lines in lines.json that have "by" (who says it), each in that character's
own voice from src/data/castvoices.json. Three free engines: AivisSpeech, VOICEVOX and Microsoft (edge-tts).

You normally never run this by hand. Push a branch with new lines and .github/workflows/cast-voices.yml records whatever
is missing on GitHub's machines and commits it to the branch. Until then voice.py puts a Nanami or Keita stand-in there.

    python3 scripts/cast_voice.py plan                       # what is missing, as the job list for GitHub
    python3 scripts/cast_voice.py models aivis 0 12          # the voice models that part needs
    python3 scripts/cast_voice.py record aivis 0 12 out/     # record that part (its engine must be running)
    python3 scripts/cast_voice.py merge out/                 # put recorded parts into public/voice and the manifest

Rules (Ben): a voice is used exactly as it comes out. Never change its pitch or liveliness, that is what made earlier
tries sound robotic. Only the volume is matched. The slow take is the same voice asked to speak slower.
The engines are given normal Japanese with kanji (scripts/cast-text.json, made by cast_text.py), because they stress
words better that way. Before recording, the reading they plan is compared with the line's own kana, so a wrong reading
is caught here and not by a learner. Lines that match no reading are printed as CHECK.
"""
import asyncio, glob, json, os, re, shutil, subprocess, sys, urllib.parse, urllib.request
import numpy as np

CAST = json.load(open("src/data/castvoices.json", encoding="utf8"))
TEXT_FILE = "scripts/cast-text.json"
TEXT = json.load(open(TEXT_FILE, encoding="utf8")) if os.path.exists(TEXT_FILE) else {}
MANIFEST = "scripts/voice-manifest.json"
PORT = {"aivis": 10101, "voicevox": 50021}
SLOW = 0.7            # the engines' own speaking speed for the slow button
LEVEL = -16.8         # dB, between today's Nanami (-15.7) and Keita (-18.4)
PART = 6000           # characters of text per GitHub job
K = "一-鿿々〆ヶ"

squash = lambda s: re.sub(r"\s", "", s)
def prepared(line): return TEXT.get(line["ja"], squash(line["ja"]))
def signature(line):
    """What a finished clip was made from. voice.py leaves a clip alone while this matches."""
    c = CAST[line["by"]]; return f"cast|{c['engine']}|{c['voice']}|{prepared(line)}"

# ---- what is missing -------------------------------------------------------------------------------------------------
def missing():
    lines = json.load(open("src/data/lines.json", encoding="utf8")); man = json.load(open(MANIFEST, encoding="utf8"))
    todo = {}  # one recording per voice and text, however many clips use it
    for key, l in lines.items():
        if not l.get("by"): continue
        names = [f"{key}-{v}" for v in l["voices"] if man.get(f"{key}-{v}") != signature(l)]
        if names: todo.setdefault((CAST[l["by"]]["engine"], l["by"], prepared(l), l["ja"]), []).extend(names)
    return [(*k, v) for k, v in sorted(todo.items())]

def part(engine, i, n):
    """Part i of n: neighbours in the list share a voice, so each part loads few models."""
    items = [t for t in missing() if t[0] == engine]; total = sum(len(t[2]) + 5 for t in items); x = 0; out = []
    for t in items:
        if x * n // total == i: out.append(t)
        x += len(t[2]) + 5
    return out

def plan():
    size = {}
    for e, _, text, _, _ in missing(): size[e] = size.get(e, 0) + len(text) + 5
    jobs = [{"engine": e, "part": i, "of": n} for e, s in size.items() for n in [max(1, round(s / PART))] for i in range(n)]
    print(json.dumps(jobs))

# ---- does the engine read it the way the learner sees it? ------------------------------------------------------------
VOWEL = {ch: v for v, row in {"ア": "アカサタナハマヤラワガザダバパャァ", "イ": "イキシチニヒミリギジヂビピィ", "ウ": "ウクスツヌフムユルグズヅブプュゥヴ",
         "エ": "エケセテネヘメレゲゼデベペェ", "オ": "オコソトノホモヨロヲゴゾドボポョォ"}.items() for ch in row}
def sound(s):
    """Kana as it sounds: は/わ, おう/おお, えい/ええ and ー come out the same."""
    s = "".join(chr(ord(c) + 0x60) if "ぁ" <= c <= "ゖ" else c for c in s)
    s = re.sub(r"[^ァ-ヶー]", "", s).translate(str.maketrans("ハヘヲヅヂ", "ワエオズジ")); out = ""
    for c in s:
        v = VOWEL.get(out[-1]) if out else None
        if c == "ー" and v: c = v
        elif c == "ウ" and v == "オ": c = "オ"
        elif c == "イ" and v == "エ": c = "エ"
        out += c
    return out.replace("イウ", "ユウ").replace("イッ", "ユッ").replace("エッ", "ユッ")
def matches(ja, heard):
    """Every kana part of the line must be there. Kanji may be anything short: those readings were checked by eye."""
    pat = ""
    for i, p in enumerate(re.split(f"([{K}]+)", squash(ja))):
        if i % 2: pat += "(.{1,%d}?)" % (len(p) * 4); continue
        s = sound(p)
        if s and i: pat += {"ウ": "[ウオ]", "オ": "[ウオ]", "イ": "[イエユ]", "エ": "[イエ]", "ユ": "[イエユ]"}.get(s[0], s[0]) + s[1:]
        else: pat += s
    return bool(re.fullmatch(pat, heard))

# ---- the engines -----------------------------------------------------------------------------------------------------
OPEN = urllib.request.build_opener(urllib.request.ProxyHandler({}))
def call(engine, path, data=None, method="POST"):
    body = None if data is None else json.dumps(data).encode()
    req = urllib.request.Request(f"http://127.0.0.1:{PORT[engine]}{path}", data=body, headers={"Content-Type": "application/json"}, method=method)
    return OPEN.open(req, timeout=300).read()

def local(engine, style, texts, ja, base):
    for t in dict.fromkeys(texts):
        q = json.loads(call(engine, f"/audio_query?speaker={style}&text=" + urllib.parse.quote(t)))
        heard = sound("".join(m["text"] for p in q["accent_phrases"] for m in p["moras"])); ok = matches(ja, heard)
        if ok: break
    if not ok: print("CHECK", ja, "| read as", heard, flush=True)
    for name, speed in ((f"{base}.wav", 1.0), (f"{base}-s.wav", SLOW)):
        open(name, "wb").write(call(engine, f"/synthesis?speaker={style}", {**q, "speedScale": speed}))
    return f"{base}.wav", f"{base}-s.wav"

def microsoft(voice, texts, ja, base):
    import voice as V
    async def go():
        n = await V.tts(V.say(texts[0]), voice, "+0%", "+0Hz", f"{base}.mp3")
        if texts[0] != texts[-1]:  # it does not tell us its reading: compare by ear with the kana
            k = await V.tts(V.say(texts[-1]), voice, "+0%", "+0Hz", f"{base}-k.mp3")
            if V.dist(n, k) > 3.0: print("CHECK (kana used)", ja, flush=True); texts[0] = texts[-1]; n = k
        return n, await V.tts(V.say(texts[0]), voice, "-35%", "+0Hz", f"{base}-s.mp3")
    return asyncio.run(go())

def gain(wav):
    """How much louder or softer a take must be. Only the spoken moments count, not the pauses."""
    import voice as V
    x = V.pcm(wav); e = (x[:len(x) // 400 * 400].reshape(-1, 400) ** 2).mean(1); d = 10 * np.log10(e + 1e-12)
    return float(np.clip(LEVEL - 10 * np.log10(e[d > d.max() - 25].mean()), -12, 15))

def record(engine, i, n, out):
    import voice as V
    os.makedirs(out, exist_ok=True); todo = part(engine, i, n); done = {}
    if engine != "microsoft": styles = {s["name"]: s["styles"][0]["id"] for s in json.loads(call(engine, "/speakers", method="GET"))}
    for j, (_, by, text, ja, names) in enumerate(todo):
        c = CAST[by]; base = f"{V.TMP}/{j}"; texts = [text, squash(ja)]
        if engine == "microsoft": takes = microsoft(c["voice"], texts, ja, base)
        else: takes = local(engine, int(c["voice"]) if engine == "voicevox" else styles[c["voice"]], texts, ja, base)
        for take, end in zip(takes, ("", "-s")):
            V.finish(take, f"{base}{end}.ogg", gain=gain(take))
            for name in names: shutil.copy(f"{base}{end}.ogg", f"{out}/{name}{end}.ogg")
            os.remove(take)
        for name in names: done[name] = f"cast|{engine}|{c['voice']}|{text}"
        if j % 50 == 0: print(f"{j + 1} of {len(todo)}", c["name"], flush=True)
    json.dump(done, open(f"{out}/done-{engine}-{i}.json", "w", encoding="utf8"), ensure_ascii=False)

def merge(src):
    man = json.load(open(MANIFEST, encoding="utf8")); n = 0; os.makedirs("public/voice", exist_ok=True)
    for f in glob.glob(f"{src}/**/done-*.json", recursive=True):
        for name, sig in json.load(open(f, encoding="utf8")).items():
            pair = [f"{os.path.dirname(f)}/{name}{e}.ogg" for e in ("", "-s")]
            if all(os.path.exists(p) and os.path.getsize(p) > 1500 for p in pair):
                for p in pair: shutil.copy(p, "public/voice/")
                man[name] = sig; n += 1
            else: print("CHECK missing or empty", name)
    json.dump(man, open(MANIFEST, "w"), ensure_ascii=False, indent=0, sort_keys=True); print(n, "clips put in place,", len(missing()), "lines still to record")

if __name__ == "__main__":
    sys.path.insert(0, "scripts"); cmd, *a = sys.argv[1:]
    if cmd == "plan": plan()
    elif cmd == "models": print("\n".join(sorted({CAST[t[1]]["model"] for t in part(a[0], int(a[1]), int(a[2]))})))
    elif cmd == "record": record(a[0], int(a[1]), int(a[2]), a[3])
    elif cmd == "merge": merge(a[0])
