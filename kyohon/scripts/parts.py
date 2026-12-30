"""Builds src/data/parts.json: which strokes of each course kanji belong to the parts in src/data/partlist.json.
Source: the KanjiVG drawings (Ulrich Apel, CC BY-SA 3.0), the same ones strokes.json comes from.
  cd /tmp && npm pack kanjivg-js && tar xzf kanjivg-js-*.tgz
  python3 scripts/parts.py /tmp/package/kanji
partlist.json is written by hand: parts = [part, name, note, kanji whose meaning really fits, kanji too close in meaning to be a fair wrong answer];
sounds = [part, the reading it carries]. Run this again after adding a part or a kanji."""
import gzip, json, os, re, sys
import xml.etree.ElementTree as ET
here = os.path.dirname(os.path.abspath(__file__)); data = os.path.join(here, '..', 'src', 'data')
K = '{http://kanjivg.tagaini.net}'
src = open(os.path.join(data, 'kana.ts'), encoding='utf-8').read()
seg = src[src.index('export const KANJI: Kana[]'):src.index('export const EVERYKANA')]
order = list(dict.fromkeys(re.findall(r"\{ k: '(.)', r: '", seg)))
taught = dict(re.findall(r"\{ k: '(.)', r: '([^']+)'", seg))
strokes = json.load(open(os.path.join(data, 'strokes.json'), encoding='utf-8'))
lst = json.load(open(os.path.join(data, 'partlist.json'), encoding='utf-8'))

def tree(k):
    s = open(os.path.join(sys.argv[1], '%05x.svg' % ord(k)), encoding='utf-8').read()
    s = re.sub(r'<!DOCTYPE.*?\]>', '', s, flags=re.S)
    if 'xmlns:kvg' not in s: s = s.replace('<svg ', '<svg xmlns:kvg="http://kanjivg.tagaini.net" ', 1)
    n, got = 0, {}
    def walk(e):
        nonlocal n
        if e.tag.endswith('path'): n += 1; return
        a = n
        for c in e: walk(c)
        if e.get(K + 'element'): got.setdefault(e.get(K + 'element'), set()).update(range(a, n))
    for g in ET.fromstring(s):
        if 'StrokePaths' in (g.get('id') or ''): walk(g)
    assert n == len(strokes[k]), k
    return got
trees = {k: tree(k) for k in order}

# Readings: KANJIDIC's on readings in hiragana, to say how often a sound part keeps its promise.
on = {}
for l in gzip.open(os.path.join(here, '..', 'public', 'dict', 'kanji.dat'), 'rt', encoding='utf-8'):
    f = l.rstrip('\n').split('\t'); on[f[0]] = {''.join(chr(ord(c) - 96) if 'ァ' <= c <= 'ヶ' else c for c in x) for x in f[5].split()}
rom = {}
for k, r in re.findall(r"k: '([ぁ-ゖ]{1,2})', r: '([a-z]+)'", src): rom.setdefault(k, r)
def roma(s):
    o, i = '', 0
    while i < len(s):
        two = s[i:i + 2]
        if len(two) == 2 and two in rom: o += rom[two]; i += 2
        else: o += rom.get(s[i], '?'); i += 1
    return o
norm = lambda r: r.replace('ū', 'uu').replace('ō', 'ou').lower()

def box(k, idx):
    """The square round some strokes, from their points (good enough to crop a picture)."""
    xs, ys = [], []
    for i in idx:
        x = y = 0
        for c, a in re.findall(r'([MmCcSsLl])([^MmCcSsLl]*)', strokes[k][i]):
            v = [float(q) for q in re.findall(r'-?\d*\.?\d+', a)]; rel = c.islower(); step = {'m': 2, 'l': 2, 's': 4, 'c': 6}[c.lower()]
            for j in range(0, len(v) - step + 1, step):
                x, y = (x + v[j + step - 2], y + v[j + step - 1]) if rel else (v[j + step - 2], v[j + step - 1]); xs.append(x); ys.append(y)
    w = max(max(xs) - min(xs), max(ys) - min(ys)) + 14; cx, cy = (max(xs) + min(xs)) / 2, (max(ys) + min(ys)) / 2
    return [round(cx - w / 2), round(cy - w / 2), round(w)]

out = {'in': {}, 'model': {}, 'sound': {}}
def add(p):
    for k in order:
        if k != p and p in trees[k]: out['in'].setdefault(k, {})[p] = sorted(trees[k][p])
for p, _, _, fits, _ in lst['parts']:
    add(p)
    for k in fits: assert p in out['in'].get(k, {}), f'{k} has no {p}'
    m = min(fits, key=lambda k: len(out['in'][k][p])); out['model'][p] = [m, box(m, out['in'][m][p])]
for p, kana in lst['sounds']:
    add(p); ks = [k for k in order if p in out['in'].get(k, {})]; can = [k for k in ks if kana in on.get(k, ())]
    said = [k for k in can if norm(taught[k]) == roma(kana)]
    assert len(said) >= 3 and len(can) / len(ks) >= .5, (p, kana, said, ks)
    out['model'][p] = [said[0], box(said[0], out['in'][said[0]][p])]
    out['sound'][p] = [''.join(said), len(can), len(ks)]
with open(os.path.join(data, 'parts.json'), 'w', encoding='utf-8') as f: json.dump(out, f, ensure_ascii=False, separators=(',', ':')); f.write('\n')
print(len(out['in']), 'of', len(order), 'kanji have a part,', len(lst['parts']), 'meaning parts,', len(lst['sounds']), 'sound parts')
