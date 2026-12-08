"""Grammar seen again: N3-N1 grammar points (and the adverbs and sound words taught as grammar) that the course would
otherwise rarely use after their lesson come back in a new sentence about 40 steps later (src/data/grammaragain.json,
cards in src/reuse.ts). Source: scripts/grammaragain.tsv (grammar id, sentence with kanji, English). Run from kyohon:
    python3 scripts/grammaragain.py && python3 scripts/kanjimix.py && python3 scripts/voice.py"""
import json, sys
sys.path.insert(0, 'scripts')
from kanji_lines import line
P = 'src/data/lines.json'
L = json.load(open(P, encoding='utf-8'))
for k in [k for k in L if k.startswith('gx_')]: del L[k]
out = []
for i, row in enumerate(open('scripts/grammaragain.tsv', encoding='utf-8').read().strip().split('\n')):
    g, tts, en = row.split('\t')
    lid = f'gx_{g}'
    L[lid] = line(tts, en, 'mf'[i % 2])
    out.append({'id': lid, 'g': g})
with open(P, 'w', encoding='utf-8') as f:
    f.write("{\n" + ",\n".join(f'  "{k}": {json.dumps(v, ensure_ascii=False)}' for k, v in L.items()) + "\n}\n")
with open('src/data/grammaragain.json', 'w', encoding='utf-8') as f:
    f.write("[\n" + ",\n".join(json.dumps(e, ensure_ascii=False) for e in out) + "\n]\n")
print(len(out), 'grammar sentences')
