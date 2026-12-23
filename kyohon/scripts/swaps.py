"""Turn scripts/swaps.txt (quick swaps) into src/data/swaps.json and voice lines in src/data/lines.json.
Run from the kyohon folder:  python3 scripts/swaps.py && python3 scripts/voice.py   (pip install sudachipy sudachidict_core)
Each run opens at the first step where all its grammar and every word in it has been taught. The steps come from
/tmp/swaps-course.json, written by:  SWAPS=1 npx vitest run tests/swaps.test.ts
Line ids: sw_{grammar}_{0-5}. Runs keep the id of their first grammar point, so a learner's best time survives edits."""
import json, re, sys
from sudachipy import dictionary, tokenizer

course = json.load(open("/tmp/swaps-course.json", encoding="utf8"))
lines = json.load(open("src/data/lines.json", encoding="utf8"))
old = {k: v for k, v in lines.items() if not k.startswith("sw_")}
tok, C = dictionary.Dictionary().tokenizer(), tokenizer.Tokenizer.SplitMode.C

# ---- romaji, written the way the course writes it ----
ROWS = {"": "あいうえお", "k": "かきくけこ", "s": "さしすせそ", "t": "たちつてと", "n": "なにぬねの", "h": "はひふへほ", "m": "まみむめも", "r": "らりるれろ",
        "g": "がぎぐげご", "z": "ざじずぜぞ", "d": "だぢづでど", "b": "ばびぶべぼ", "p": "ぱぴぷぺぽ"}
KANA = {k: c + v for c, row in ROWS.items() for v, k in zip("aiueo", row)}
KANA |= {"し": "shi", "ち": "chi", "つ": "tsu", "ふ": "fu", "じ": "ji", "ぢ": "ji", "づ": "zu", "や": "ya", "ゆ": "yu", "よ": "yo", "わ": "wa", "を": "o", "ん": "n"}
hira = lambda s: "".join(chr(ord(c) - 0x60) if "ァ" <= c <= "ヶ" else c for c in s)
PARTICLE = {"は": "wa", "を": "o", "へ": "e", "には": "ni wa", "では": "de wa"}
def romaji(kana):
    out, k = "", hira(kana)
    i = 0
    while i < len(k):
        c, n = k[i], k[i + 1] if i + 1 < len(k) else ""
        if c == "っ": out += "\0"; i += 1; continue
        if n and n in "ゃゅょ":
            b = KANA[c][:-1]; out += (b if b in ("sh", "ch", "j") else b + "y") + {"ゃ": "a", "ゅ": "u", "ょ": "o"}[n]; i += 2; continue
        if n and n in "ぁぃぇぉ": out += {"ふ": "f", "て": "t", "で": "d", "う": "w", "ち": "ch", "し": "sh", "じ": "j"}[c] + {"ぁ": "a", "ぃ": "i", "ぇ": "e", "ぉ": "o"}[n]; i += 2; continue
        if c == "ー": out += "-"; i += 1; continue
        r = KANA.get(c, c)
        out += "n’" if c == "ん" and n and n in "あいうえおやゆよ" else r; i += 1
    out = re.sub("\0(.)", lambda m: ("t" if m[1] == "c" else m[1]) + m[1], out)
    return re.sub("([aiueo])-", lambda m: "āīūēō"["aiueo".index(m[1])], out)
def long(kana, verb=False):
    """Long vowels as the course writes them (kyō, ōkii), except the u that ends a verb (omou)."""
    if verb and kana.endswith("う"): return long(kana[:-1]) + "u"
    return re.sub("ou|oo", "ō", re.sub("uu", "ū", romaji(kana)))
def spell(written, kana):
    """Romaji with spaces between words: endings (ます, た, て) stay on their verb, です and helper words stand alone."""
    toks = tok.tokenize(written, C); out, rest = "", kana
    for k, m in enumerate(toks):
        s, p = m.surface(), m.part_of_speech()
        r = s if not re.search("[一-龯々]", s) else hira(m.reading_form())
        if not hira(rest).startswith(hira(r)):
            # A reading the dictionary would not pick (明日 as あした): the next token in kana shows where it ends.
            nxt = toks[k + 1].surface()[0] if k + 1 < len(toks) else ""
            if nxt not in rest[1:] or not nxt: return (out + " " if out else "") + long(rest)
            r = rest[:rest.index(nxt, 1)]
        r, rest = rest[:len(r)], rest[len(r):]
        if p[0] == "助詞": ro = {"は": "wa", "を": "o", "へ": "e"}.get(r) or romaji(r)
        else: ro = long(r, p[0] == "動詞" and p[5].startswith(("終止形", "連体形")))
        join = (p[0] == "助動詞" and not re.match("です|でし|だ$|だっ|らし|みたい|よう|そう|なら|べき", s)) or p[0] == "接尾辞" or (p[0] == "助詞" and s in ("て", "ば", "たり", "だり", "ながら", "ちゃ", "んで") ) or (p[0] == "助詞" and s == "で" and k and toks[k - 1].part_of_speech()[0] == "動詞")
        if out and join and not (s == "ない" and out.endswith((" ja", " de"))): 
            if out.endswith("っ"): out = out[:-1] + ro[0]
            out += ro
        else:
            if out.endswith("っ"): out = out[:-1] + ro[0]; out += ro
            else: out += (" " if out else "") + ro
        out = out.replace("\0", "っ")
    return out

FIX = [(r"\b(ama|oishi|muzukashi|omoshiro) sō", r"\1sō"), (r"\bma de\b", "made"), (r"\bka mo\b", "kamo"), (r"\b(yon|yasun) da\b", r"\1da"), (r"(kirei|benri|suki)ja nai", r"\1 ja nai"),
       (r"\bo (cha|kashi|furo|sake|miyage)\b", r"o\1"), ("hyaku en", "hyakuen"), ("sen en", "sen’en"), (r"\b(roku|jū) ji\b", r"\1ji"), (" nasai", "nasai"), ("tanakasan", "tanaka-san"),
       ("「 ?", "“"), (" ?」", "”"), (r"\b(genki|shizuka)ni\b", r"\1 ni"), (r"\b(iroiro|suki|kirai|genki)na\b", r"\1 na")]
def chunk(text):
    head, *tail = text.split("-")
    kj, _, kn = head.partition("/"); kn = kn or kj
    ro, wr, ka = spell(kj, kn), kj, kn
    for t in tail:
        w, _, k = t.partition("/"); k = k or w
        wr += w; ka += k; ro += " " + (PARTICLE.get(k) or spell(w, k))
    for a, b in FIX: ro = re.sub(a, b, ro)
    return [ka, ro] + ([wr] if wr != ka else [])

# ---- when each word is taught ----
# A word counts as taught from the step that teaches it, whatever form it is written in.
SKIP = {"助詞", "助動詞", "補助記号", "空白", "接尾辞", "接頭辞", "連体詞", "代名詞"}
# Kanji the voice could read another way (明日 as あす, 昨日 as さくじつ, 辛い as つらい): sent to it in kana.
ALOUD = {"明日": "あした", "昨日": "きのう", "今日": "きょう", "辛い": "からい", "開いて": "あいて", "後で": "あとで", "方が": "ほうが", "家を": "いえを", "家は": "いえは", "この角": "このかど",
         "入ってき": "はいってき", "町": "まち", "何も": "なにも", "年を取": "としを取", "今年": "ことし", "七時": "しちじ", "九時": "くじ", "三十分": "さんじゅっぷん", "母": "はは", "父": "ちち", "姉": "あね", "兄": "あに"}
def aloud(t):
    for a, b in ALOUD.items(): t = t.replace(a, b)
    return t
def lemmas(tts): return [(m.dictionary_form(), m.normalized_form(), m.surface(), m.part_of_speech()) for m in tok.tokenize(tts, C)]
taught = {}
for step, ja, tts in course["words"]:
    ms = lemmas(tts or ja); keys = {ja, hira(ja), re.sub("[。、]", "", tts or ja)}
    keys |= {x for d, n, s, p in ms if p[0] not in SKIP for x in (d, n)}
    for k in keys: taught[k] = min(step, taught.get(k, 9999))
# Read in a sentence of an earlier step (grammar examples) counts too.
for step, tts in course["lines"]:
    for d, n, s, p in lemmas(tts):
        if p[0] not in SKIP:
            for x in (d, n): taught[x] = min(step + 1, taught.get(x, 9999))

# Taught, but the dictionary cuts or spells these another way (今晩＋は, 三十, 履く).
KNOWN = {"今晩は", "三十", "後", "履い"}
def words(tts):
    out = {}
    for d, n, s, p in lemmas(tts):
        if s in KNOWN or p[0] in SKIP or p[1] in ("数詞", "非自立可能") and s != d and len(s) < 2: continue
        out[s] = min(taught.get(d, 9999), taught.get(n, 9999), taught.get(s, 9999))
    return out

runs, gram, cur = [], course["grammar"], None
for raw in open("scripts/swaps.txt", encoding="utf8"):
    raw = raw.strip()
    if not raw or raw.startswith("#"): continue
    if raw.startswith("@"):
        cur = {"g": raw[1:].split(","), "lines": [], "said": []}; runs.append(cur); continue
    jp, en = (x.strip() for x in raw.split("|"))
    if not cur["lines"]: parts = jp.split()
    else:
        parts = list(cur["raw"])
        for ch in re.findall(r"(\d)=(\S+)", jp): parts[int(ch[0]) - 1] = ch[1]
        assert "=" in jp, raw
    cur["raw"] = parts; cur["lines"].append([chunk(p) for p in parts]); cur["said"].append(en)

out, new, ids = [], {}, set()
for i, r in enumerate(runs):
    base = r["g"][0]; rid = base if base not in ids else next(f"{base}{k}" for k in range(2, 9) if f"{base}{k}" not in ids); ids.add(rid)
    for g in r["g"]: assert g in gram, g
    need, why = max(gram[g] for g in r["g"]) + 1, "grammar"
    for k, (cs, en) in enumerate(zip(r["lines"], r["said"])):
        tts = "".join(c[2] if len(c) > 2 else c[0] for c in cs) + "。"
        for c in cs:
            for w, s in words(c[2] if len(c) > 2 else c[0]).items():
                if s > need: need, why = s, w
        ja = "".join(c[0] for c in cs)
        new[f"sw_{rid}_{k}"] = {"ja": ja, "tts": aloud(tts), "en": en, "chunks": cs, "heard": [ja], "voices": ["m" if i % 2 else "f"]}
    assert len(r["lines"]) == 6, (rid, len(r["lines"]))
    if "-v" in sys.argv or need > max(gram[g] for g in r["g"]) + 60: print(rid, max(gram[g] for g in r["g"]), "->", need, why)
    out.append({"id": rid, "step": need})
out.sort(key=lambda r: r["step"])
json.dump(out, open("src/data/swaps.json", "w"), indent=0)
with open("src/data/lines.json", "w", encoding="utf8") as f:
    f.write("{\n" + ",\n".join(f'  "{k}": {json.dumps(v, ensure_ascii=False)}' for k, v in {**old, **new}.items()) + "\n}\n")
print(len(out), "runs", len(new), "lines")
