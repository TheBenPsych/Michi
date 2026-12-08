"""Kanji seen again: kanji that the course would otherwise show in only a few sentences come back in a new sentence
about 20 steps after they are taught (src/data/kanjiagain.json, cards in src/reuse.ts).
Source: scripts/kanjiagain.tsv (kanji, sentence with kanji, English). Run from kyohon:
    python3 scripts/kanjiagain.py && python3 scripts/kanjimix.py && python3 scripts/voice.py"""
import json, sys
sys.path.insert(0, 'scripts')
from kanji_lines import line, roma
# readings sudachi gets wrong in these sentences
FIX = {'曽': [('そそぼ', 'そうそぼ')], '仁': [('におうたち', 'におうだち')], '禍': [('かの', 'わざわいの'), ('ka no', 'wazawai no')], '斤': [('いちきん', 'いっきん')]}
P = 'src/data/lines.json'
L = json.load(open(P, encoding='utf-8'))
for k in [k for k in L if k.startswith('kx_')]: del L[k]
out = []
for i, row in enumerate(open('scripts/kanjiagain.tsv', encoding='utf-8').read().strip().split('\n')):
    k, tts, en = row.split('\t')
    lid = f'kx_{ord(k):x}'
    L[lid] = line(tts, en, 'fm'[i % 2])
    for a, b in FIX.get(k, []):
        L[lid]['ja'] = L[lid]['ja'].replace(a, b); L[lid]['chunks'] = [[c[0].replace(a, b), (c[1].replace(a, b) if a.isascii() else c[1].replace(roma(a), roma(b)))] for c in L[lid]['chunks']]
    out.append({'id': lid, 'k': k})
with open(P, 'w', encoding='utf-8') as f:
    f.write("{\n" + ",\n".join(f'  "{k}": {json.dumps(v, ensure_ascii=False)}' for k, v in L.items()) + "\n}\n")
with open('src/data/kanjiagain.json', 'w', encoding='utf-8') as f:
    f.write("[\n" + ",\n".join(json.dumps(e, ensure_ascii=False) for e in out) + "\n]\n")
print(len(out), 'kanji sentences')
