"""Writes scripts/cast-text.json: the characters' new lines in normal Japanese with kanji, same reading as the kana the
learner sees. The voice engines know words by their kanji, so they stress them better this way (しずおか -> 静岡).
Kanji the line already shows stay as they are. A line without an entry still works, it is just read from its kana.

    apt-get install -y mozc-server emacs-mozc-bin          # Mozc, the offline kana-to-kanji typing engine
    (cd /home/ubuntu; HOME=/home/ubuntu setsid nohup runuser -u ubuntu -- /usr/lib/mozc/mozc_server > /dev/null 2>&1 &)
    python3 scripts/cast_text.py                           # Mozc refuses to run as root, so it runs as user "ubuntu"

Then read the lines it prints: fix a wrong word by hand in cast-text.json (write it in kana if the kanji can be read two ways).
"""
import json, os, re, subprocess

KANJI = re.compile("[一-鿿々]"); FILE = "scripts/cast-text.json"

class Mozc:
    def __init__(self):
        self.p = subprocess.Popen(["runuser", "-u", "ubuntu", "--", "mozc_emacs_helper", "--suppress_stderr"], stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                                  text=True, encoding="utf8", bufsize=1, env={**os.environ, "HOME": "/home/ubuntu"}, cwd="/home/ubuntu")
        self.n = 0; self.p.stdout.readline(); self.cmd("CreateSession")
    def cmd(self, c):
        self.n += 1; self.p.stdin.write(f"({self.n} {c})\n"); self.p.stdin.flush(); return self.p.stdout.readline()
    def convert(self, kana):
        """[(kana, written form)] for each word it found."""
        for _ in range(3): self.cmd("SendKey 1 escape")
        for ch in kana: self.cmd(f'SendKey 1 "{ch}"')
        r = self.cmd("SendKey 1 space").split("(preedit", 1)[-1].split("(status", 1)[0].split("(candidates", 1)[0]
        words = re.findall(r'\(value \. "((?:[^"\\]|\\.)*)"\).*?\(key \. "((?:[^"\\]|\\.)*)"\)', r)
        for _ in range(2): self.cmd("SendKey 1 escape")
        return [(k, v) for v, k in words]

def phrases(m, run):
    """Convert neighbouring kana phrases together, so each helps the other, but never join two phrases into one odd word."""
    text = "".join(run); words = m.convert(text); cuts, x = set(), 0
    if "".join(k for k, _ in words) != text: return text
    for r in run: x += len(r); cuts.add(x)
    out, x = [], 0
    for k, v in words:
        a, b = x, x + len(k); x = b; inner = [c for c in cuts if a < c < b]
        if inner and KANJI.search(v):
            first = "".join(w for _, w in m.convert(text[a:inner[0]])); out.append(v if KANJI.search(first) and v.startswith(first) else text[a:b])
        else: out.append(v if len(text) > 2 or len(run) > 1 else text[a:b])
    return "".join(out)

def written(m, ja):
    out, run = [], []
    def flush():
        if run: out.append(phrases(m, run)); run.clear()
    for bit in re.split(r"([。、？！…「」『』：・\s]*[。、？！…「」『』：・]+\s*)", ja):
        if re.fullmatch(r"[。、？！…「」『』：・\s]*", bit): out.append(bit.strip()); continue
        for w in bit.split():
            if KANJI.search(w) or (re.search(r"[A-Za-z0-9ァ-ヶー]{2,}", w) and not re.search("[ぁ-ん]", w)): flush(); out.append(w)
            else: run.append(w)
        flush()
    return "".join(out)

if __name__ == "__main__":
    import cast_voice
    lines = json.load(open("src/data/lines.json", encoding="utf8")); have = json.load(open(FILE, encoding="utf8"))
    new = sorted({t[3] for t in cast_voice.missing()} - set(have)); m = Mozc() if new else None
    for ja in new:
        t = written(m, ja)
        if t != re.sub(r"\s", "", ja): have[ja] = t; print(ja, "=>", t)
    used = {l["ja"] for l in lines.values() if l.get("by")}  # lines that changed or went away take their entry with them
    json.dump({k: v for k, v in sorted(have.items()) if k in used}, open(FILE, "w", encoding="utf8"), ensure_ascii=False, indent=0)
