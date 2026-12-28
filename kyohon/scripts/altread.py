"""Other readings of the words the course teaches in kanji (今日: きょう, but also こんにち), from the app's own dictionary.
kanjiwords.ts accepts them when a reading is typed, and never offers one as a wrong answer.
Run from the kyohon folder after adding words:  python3 scripts/altread.py   (writes src/data/altread.json)"""
import gzip, json, re

L = json.load(open('src/data/lines.json', encoding='utf-8'))
raw = open('public/dict/words.dat', 'rb').read()
by = {}
for l in (gzip.decompress(raw) if raw[:2] == b'\x1f\x8b' else raw).decode('utf-8').split('\n'):
    if not l: continue
    k, r = l.split('\t')[:2]
    for x in k.split(';'):
        if x: by.setdefault(x, []).extend(r.split(';'))

KAN = re.compile('[\u3400-\u9fff々]')
hira = lambda s: ''.join(chr(ord(c) - 0x60) if 'ァ' <= c <= 'ヶ' else c for c in s)
I, U = 'いきぎしちにびみり', 'うくぐすつぬぶむる'

def readings(kj):
    out = list(by.get(kj, []))
    if kj.startswith('お'): out += ['お' + r for r in by.get(kj[1:], [])]
    if kj.endswith('ます') and len(kj) > 3:
        st = kj[:-2]
        out += [r[:-1] + 'ます' for r in by.get(st + 'る', []) if r.endswith('る') and hira(st)[-1] == hira(r)[-2:-1]]
        if st[-1] in I:
            u = U[I.index(st[-1])]
            out += [r[:-1] + st[-1] + 'ます' for r in by.get(st[:-1] + u, []) if r.endswith(u)]
    return out

alt = {}
for l in L.values():
    # A word is one short line without a space or a full sentence; sentences have their readings fixed by the words around them.
    kana = re.sub('[。、]', '', l['ja'])
    if len(kana) > 12 or ' ' in kana: continue
    mixed = ''.join(c[2] if len(c) > 2 and c[2] else c[0] for c in l['chunks'])
    for kj in {re.sub('[。、]', '', x) for x in (mixed, l['tts'])}:
        if KAN.search(kj) and (len(l['chunks']) == 1 or kj in by): alt.setdefault(kj, set()).update({hira(r) for r in readings(kj)} | {hira(kana)})
out = {k: sorted(v) for k, v in sorted(alt.items()) if len(v) > 1}
with open('src/data/altread.json', 'w', encoding='utf-8') as f:
    f.write('{\n' + ',\n'.join(f'{json.dumps(k, ensure_ascii=False)}: {json.dumps(v, ensure_ascii=False, separators=(",", ":"))}' for k, v in out.items()) + '\n}\n')
print(len(alt), 'words in kanji,', len(out), 'with another reading')
