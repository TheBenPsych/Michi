"""Shirube's voice pipeline: records every line, word, kanji reading and kana with Microsoft's neural voices (edge-tts),
at normal speed AND as a real slow take, so the slow button sounds like the same person speaking slowly.

Run from the kyohon folder after adding or changing anything in src/data/lines.json or src/data/kana.ts:
    pip install edge-tts numpy
    python3 scripts/voice.py
It only records what is new or changed (scripts/voice-manifest.json remembers what each clip was made from).
The test suite fails if any line or kana is missing a normal or slow clip, so new chapters always get both.

Rules it enforces (Ben: speech must be natural and clear, never clipped):
- Female lines and all kana/words: Nanami. Male lines: Keita (slightly slower, a touch brighter).
- Story characters have a voice each: see cast_voice.py. Lines with "by" get a stand-in here only until those are recorded.
- A lone kana is recorded from KATAKANA (ヘ, ハ): sent as hiragana, the voice reads へ and は as the particles "e" and "wa".
- A word written in kanji is compared with a recording of its kana reading. If they differ (the voice picked another
  reading, e.g. 月 as "getsu"), the kana version is kept.
- The slow take is compared with the normal take. If it drifts, the normal take is slowed down instead.
- Every clip gets a quarter second of silence in front (phones swallow the first moments of sound) and a long
  silent tail, so the start of a consonant and the end of a vowel are never cut off.
- Each sound-alike pair (え/へ and friends, see SOUNDALIKE in src/data/kana.ts) is checked to sound clearly different.
"""
import asyncio, json, os, re, ssl, subprocess, sys, tempfile
import numpy as np
import edge_tts, edge_tts.communicate as c
import cast_voice

ca = "/root/.ccr/ca-bundle.crt"  # cloud proxy CA; ignored elsewhere
if os.path.exists(ca): c._SSL_CTX = c.SSL_CTX = ssl.create_default_context(cafile=ca)

PIPE = 3  # bump to re-record everything
VOICES = {"m": "ja-JP-KeitaNeural", "f": "ja-JP-NanamiNeural"}
#             normal rate, slow rate, pitch
RATES = {"m": ("-5%", "-38%", "+4Hz"), "f": ("+0%", "-35%", "+0Hz"), "k": ("-15%", "-45%", "+0Hz"),
         # Real-speed listening: the same voices at natural conversation speed (voices "mq" and "fq" in lines.json).
         "mq": ("+12%", "-25%", "+4Hz"), "fq": ("+15%", "-22%", "+0Hz")}
LEAD, TAIL = 0.25, 0.45
MANIFEST = "scripts/voice-manifest.json"
TMP = tempfile.mkdtemp()

def pcm(f, sr=16000):
    raw = subprocess.run(["ffmpeg", "-v", "quiet", "-i", f, "-f", "f32le", "-ac", "1", "-ar", str(sr), "-"], capture_output=True).stdout
    return np.frombuffer(raw, np.float32)

def _mel(sr=16000, n=512, m=30):
    hz = lambda x: 700 * (10 ** (x / 2595) - 1); mm = lambda f: 2595 * np.log10(1 + f / 700)
    b = np.floor((n + 1) * hz(np.linspace(mm(80), mm(7000), m + 2)) / sr).astype(int); fb = np.zeros((m, n // 2 + 1))
    for i in range(1, m + 1):
        fb[i - 1, b[i - 1]:b[i]] = (np.arange(b[i - 1], b[i]) - b[i - 1]) / max(b[i] - b[i - 1], 1)
        fb[i - 1, b[i]:b[i + 1]] = (b[i + 1] - np.arange(b[i], b[i + 1])) / max(b[i + 1] - b[i], 1)
    return fb
FB = _mel()

def feat(f):
    x = pcm(f); fr = np.array([x[i:i + 400] * np.hamming(400) for i in range(0, len(x) - 400, 160)])
    S = np.abs(np.fft.rfft(fr, 512, axis=1)) ** 2; E = 10 * np.log10(S.sum(1) + 1e-10)
    M = np.log(S[E > E.max() - 35] @ FB.T + 1e-8); return M - M.mean(0)

def dist(a, b):
    """How different two recordings sound (DTW over log-mel frames). Same words: under ~3. Different words: 4 and up."""
    A, B = feat(a), feat(b); C = np.sqrt(((A[:, None] - B[None]) ** 2).sum(-1)); n, m = C.shape
    D = np.full((n + 1, m + 1), np.inf); D[0, 0] = 0
    for i in range(1, n + 1):
        row, prev = D[i], D[i - 1]
        for j in range(1, m + 1): row[j] = C[i - 1, j - 1] + min(prev[j], row[j - 1], prev[j - 1])
    return D[n, m] / (n + m)

def finish(src, out, tempo=None, gain=0):
    """Trim the silence the voice left, then pad: a lead-in so nothing is swallowed, a long quiet tail so nothing is clipped."""
    af = ("silenceremove=start_periods=1:start_threshold=-55dB:start_silence=0.03,areverse,"
          "silenceremove=start_periods=1:start_threshold=-55dB:start_silence=0.08,areverse,"
          + (f"atempo={tempo}," if tempo else "") + (f"volume={gain:.1f}dB,alimiter=limit=.9:level=0," if gain else "") + f"adelay={int(LEAD * 1000)}:all=1,apad=pad_dur={TAIL}")
    # Line clips are Ogg Opus at 32 kb/s (clear speech at half the size of the old 64 kb/s mp3s: the app must stay under
    # GitHub's 2 GB release-file limit). Kana clips stay mp3.
    enc = ["-c:a", "libopus", "-b:a", "32k", "-application", "audio"] if out.endswith(".ogg") else ["-ar", "24000", "-b:a", "64k"]
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-af", af, "-ac", "1", *enc, out], check=True)

SEM = asyncio.Semaphore(int(os.environ.get("VOICE_JOBS", "6")))  # more at once when recording a lot
async def tts(text, voice, rate, pitch, out):
    async with SEM:
        for attempt in range(5):
            try:
                # The service sometimes returns silence for a very short text (「こ。」 once did): retry with a comma ending.
                t = text if attempt % 2 == 0 else re.sub(r"。$", "、", text)
                await edge_tts.Communicate(t, voice, rate=rate, pitch=pitch).save(out)
                if os.path.getsize(out) > 2000 and np.abs(pcm(out)).max() > 0.03: return out
            except Exception as e:  # network hiccup: try again
                err = e
            await asyncio.sleep(1 + attempt * 2)
        raise RuntimeError(f"could not record {text!r} ({voice})")

def say(t):  # always end on punctuation, so the voice finishes the last sound instead of cutting it short
    return t if re.search(r"[。？！、」]$", t) else t + "。"

KANJI = re.compile(r"[一-鿿々]")
def kata(s): return "".join(chr(ord(ch) + 0x60) if "ぁ" <= ch <= "ゖ" else ch for ch in s)
def hira(s): return "".join(chr(ord(ch) - 0x60) if "ァ" <= ch <= "ヶ" else ch for ch in s)

async def record(name, outdir, text, alt, kind, man, report):
    """Record one item (normal + slow). alt = the kana reading, used if the kanji text is read another way."""
    rn, rs, pitch = RATES[kind]; voice = VOICES["m" if kind in ("m", "mq") else "f"]
    sig = f"{PIPE}|{voice}|{rn}|{rs}|{pitch}|{text}|{alt}"
    ext = "ogg" if outdir.endswith("voice") else "mp3"
    out, slow = f"{outdir}/{name}.{ext}", f"{outdir}/{name}-s.{ext}"
    if man.get(name) == sig and os.path.exists(out) and os.path.exists(slow): return
    raw = await tts(text, voice, rn, pitch, f"{TMP}/{name}.n.mp3"); used = text
    if alt and alt != text:
        raw2 = await tts(alt, voice, rn, pitch, f"{TMP}/{name}.a.mp3")
        d = dist(raw, raw2)
        if d > 3.0:
            raw, used = raw2, alt; report.append(f"{name}: {text} was read another way (diff {d:.1f}); using {alt}")
            # Word-bank words (v_) are not reused in sentences, and a short kanji word swapped into every sentence breaks longer words (生 in 学生).
            if text.rstrip("。") not in ("何",) and not name.startswith("v_"):  # 何 is なに or なん depending on what follows: leave it to the voice in sentences
                READINGS[text.rstrip("。")] = alt.rstrip("。")
    rawS = await tts(used, voice, rs, pitch, f"{TMP}/{name}.s.mp3")
    finish(raw, out)
    d = dist(raw, rawS)
    if d > 3.5: finish(raw, slow, tempo=0.7); report.append(f"{name}: slow take drifted (diff {d:.1f}); slowed the normal take instead")
    else: finish(rawS, slow)
    man[name] = sig
    print("recorded", name, used)

READ_FILE = "scripts/voice-readings.json"
READINGS = {}
READ_RE = None

def fix_readings(t):
    """Sentences keep their kanji (better rhythm and accent), but any word the voice is known to misread is sent in kana."""
    # Only whole words: never a piece of a bigger kanji word (父 in 祖父 or お父さん, 車 in 電車, 外 in 海外).
    # A number word (七時) may follow other kanji (毎日七時), and a one-letter kanji must stand alone.
    global READ_RE
    if READ_RE is None:
        K = "一-鿿々"
        pat = lambda k: re.escape(k) if k[0] in "一二三四五六七八九十" else f"(?<![{K}]){re.escape(k)}" if len(k) > 1 else f"(?<![{K}おご]){re.escape(k)}(?![{K}])"
        READ_RE = re.compile("|".join(pat(k) for k in sorted(READINGS, key=len, reverse=True)) or "(?!)")
    return READ_RE.sub(lambda m: READINGS[m.group(0)], t)

async def main():
    global READINGS
    # Words the voice reads wrongly on its own. Filled in automatically from single words; add any by hand too.
    READINGS = json.load(open(READ_FILE, encoding="utf8")) if os.path.exists(READ_FILE) else {}
    man = json.load(open(MANIFEST)) if os.path.exists(MANIFEST) else {}
    lines = json.load(open("src/data/lines.json", encoding="utf8"))
    kts = open("src/data/kana.ts", encoding="utf8").read()
    os.makedirs("public/voice", exist_ok=True); os.makedirs("public/kana", exist_ok=True)
    report, jobs, keep_v, keep_k = [], [], set(), set()
    word = lambda l: len(l["chunks"]) == 1 or not re.search(r"[、。？！]", l["tts"].rstrip("。？！"))
    later, stand_ins = [], []
    for key, l in lines.items():
        for v in l["voices"]:
            n = f"{key}-{v}"; keep_v |= {f"{n}.ogg", f"{n}-s.ogg"}
            if l.get("by"):  # a character's line: recorded in their own voice by cast_voice.py
                if man.get(n) == cast_voice.signature(l) and all(os.path.exists(f"public/voice/{n}{e}.ogg") for e in ("", "-s")): continue
                stand_ins.append(n)
            if word(l) and len(l["chunks"]) <= 2:
                # A single word in kanji is checked against its kana reading (月 alone can come out as "getsu").
                alt = say(l["ja"]) if KANJI.search(l["tts"]) and not KANJI.search(l["ja"]) else None
                jobs.append(record(n, "public/voice", say(l["tts"]), alt, v, man, report))
            else: later.append((n, l, v))
    for k in dict.fromkeys(hira(k) for k in re.findall(r"k: '(.{1,2})'", kts)):
        if KANJI.search(k) or k in ("っ", "ー"): continue
        n = "-".join(f"{ord(ch):x}" for ch in k); keep_k |= {f"{n}.mp3", f"{n}-s.mp3"}
        text = "オ" if k == "を" else kata(k)  # を is said "o"
        jobs.append(record(n, "public/kana", f"{text}。", None, "k", man, report))
    async def run(jobs):
        for i in range(0, len(jobs), 120):
            await asyncio.gather(*jobs[i:i + 120]); json.dump(man, open(MANIFEST, "w"), ensure_ascii=False, indent=0, sort_keys=True)
    await run(jobs)
    json.dump(READINGS, open(READ_FILE, "w", encoding="utf8"), ensure_ascii=False, indent=0, sort_keys=True)
    await run([record(n, "public/voice", fix_readings(say(l["tts"])), None, v, man, report) for n, l, v in later])
    for d, keep in (("public/voice", keep_v), ("public/kana", keep_k)):
        for f in os.listdir(d):
            if f.endswith((".mp3", ".ogg")) and f not in keep:
                os.remove(f"{d}/{f}")
                if not ({f"{f[:-4]}.ogg", f"{f[:-4]}.mp3"} & keep): man.pop(f[:-4], None)  # an old mp3 of a kept clip keeps its entry
    json.dump(man, open(MANIFEST, "w"), ensure_ascii=False, indent=0, sort_keys=True)
    # Sound-alike pairs must sound clearly different. Measured for pairs where one letter is a bare vowel (え/へ: the
    # breath at the start must be there). Consonant pairs (か/が, す/つ) differ in a few milliseconds this measure cannot see.
    pairs = re.findall(r"\['(.)', '(.)', '", kts.split("SOUNDALIKE", 1)[1]) if "SOUNDALIKE" in kts else []
    for a, b in [p for p in pairs if p[0] in "あいうえお"]:
        fa, fb = (f"public/kana/{'-'.join(f'{ord(ch):x}' for ch in x)}.mp3" for x in (a, b))
        d = dist(fa, fb); report.append(f"pair {a}/{b}: diff {d:.1f}" + ("  <-- TOO CLOSE" if d < 3 else ""))
    if stand_ins: report.append(f"{len(stand_ins)} character clips are Nanami or Keita stand-ins for now: push the branch and GitHub records them in the character's own voice")
    print("\n".join(report))
    # Loudness + fingerprint of every kana clip, checked by the test suite (silent clips fail the build).
    subprocess.run([sys.executable, "scripts/kana_check.py"], check=True)
    if any("TOO CLOSE" in r for r in report): sys.exit(1)

if __name__ == "__main__":
    asyncio.run(main())
