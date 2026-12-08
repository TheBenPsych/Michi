"""Pitch accent for every course word (src/data/pitch.json: word id -> downstep mora, 0 = flat/heiban).
Source: the accents list of the Kanjium project (github.com/mifunetoshiro/kanjium, data/source_files/raw/accents.txt,
CC BY-SA 4.0). Run from kyohon:
    curl -sLo /tmp/accents.txt https://raw.githubusercontent.com/mifunetoshiro/kanjium/master/data/source_files/raw/accents.txt
    python3 scripts/pitch.py /tmp/accents.txt
Polite verbs (…ます) are not in the list: in standard Japanese they always drop after ま (たべま＼す)."""
import json, re, sys
hira = lambda s: ''.join(chr(ord(c) - 0x60) if 'ァ' <= c <= 'ヶ' else c for c in s)
SMALL = set('ゃゅょぁぃぅぇぉゎャュョァィゥェォヮ')
mora = lambda s: len([c for c in s if c not in SMALL])
acc, by_read = {}, {}
for row in open(sys.argv[1], encoding='utf-8'):
    p = row.rstrip('\n').split('\t')
    if len(p) < 3: continue
    w, r, a = p[0], p[1] or p[0], re.sub(r'^\([^)]*\)', '', p[2].split(',')[0])
    if not a.isdigit(): continue
    acc.setdefault((w, hira(r)), int(a)); by_read.setdefault(hira(r), set()).add(int(a))
words = json.load(open(sys.argv[2] if len(sys.argv) > 2 else 'scripts/pitch-words.json', encoding='utf-8'))
out = {}
for wid, tts, ja in words:
    t, k = re.sub(r'[。、？！\s]', '', tts), re.sub(r'[。、？！\s]', '', hira(ja))
    if not k or not re.fullmatch(r'[ぁ-ゖー]+', k): continue
    if k.endswith('ます') and len(k) > 3: out[wid] = mora(k) - 1; continue
    a = acc.get((t, k), acc.get((k, k)))
    if a is None and len(by_read.get(k, ())) == 1: a = next(iter(by_read[k]))
    if a is not None and a <= mora(k): out[wid] = a
with open('src/data/pitch.json', 'w', encoding='utf-8') as f:
    f.write('{\n' + ',\n'.join(f'"{k}":{v}' for k, v in out.items()) + '\n}\n')
print(len(out), "words have a pitch accent")
