"""Kanji you know, in the sentences you read: for every line whose chunks are written in kana but whose tts has kanji,
store the kanji spelling of each chunk as a third element (chunk = [kana, romaji, kanji]). rl() in cards.ts shows it
once the learner knows every kanji in it, so taught kanji keep coming back in lesson sentences (Genki-style).
Run from the kyohon folder after adding lines:  pip install sudachipy sudachidict_core; python3 scripts/kanjimix.py
A chunk only gets a kanji spelling when the kanji's kana reading lines up exactly with that chunk."""
import json, re, sys
from sudachipy import dictionary
T = dictionary.Dictionary().create()
K = re.compile(r'[㐀-鿿々〆ヶ]')
hira = lambda s: ''.join(chr(ord(c) - 0x60) if 'ァ' <= c <= 'ヶ' else c for c in s)
P = 'src/data/lines.json'
L = json.load(open(P, encoding='utf-8'))

def segs(tts):
    """(surface, kana) pieces for the tts: kana pieces as they are, kanji words with sudachi's reading."""
    out, toks = [], list(T.tokenize(tts))
    for ti, m in enumerate(toks):
        s = m.surface()
        if not K.search(s): out.append((s, s)); continue
        r = m.reading_form()
        # same fixes as scripts/kanji_lines.py
        nxt, prv = (toks[ti + 1].surface() if ti + 1 < len(toks) else ''), (toks[ti - 1].surface() if ti else '')
        if s == '何' and nxt[:1] in ('も', 'を', 'か', 'が'): r = 'なに'
        if s == '中' and prv in ('一日', '一年', '世界', '一晩', '日本'): r = 'じゅう'
        r = {'何も': 'なにも'}.get(s, r)
        # split okurigana off both ends so only the kanji core needs the dictionary reading
        a = 0
        while a < len(s) and not K.search(s[a]): a += 1
        b = len(s)
        while b > a and not K.search(s[b - 1]): b -= 1
        head, core, tail = s[:a], s[a:b], s[b:]
        rr = hira(r)
        if not (rr.startswith(hira(head)) and rr.endswith(hira(tail))) or len(rr) <= len(head) + len(tail): return None
        if head: out.append((head, head))
        out.append((core, rr[len(head):len(rr) - len(tail) or None]))
        if tail: out.append((tail, tail))
    return out

PUN = re.compile(r'[\s\u3000。、！？!?,.「」『』（）()…ー〜~・：:；;"]')
# ー counts as punctuation only for alignment-free spots; keep it: real words need it
PUN = re.compile(r'[\s\u3000。、！？!?,.「」『』（）()…〜~・：:；;"]')

def mix(line):
    ch = line['chunks']
    if not ch or any(K.search(c[0]) for c in ch) or not K.search(line['tts']): return False
    ja = PUN.sub('', ''.join(c[0] for c in ch))
    sg = segs(re.sub(r'[\s\u3000]', '', line['tts']))
    if not sg: return False
    # punctuation pieces become empty boundaries, so kanji on either side of 、 are never merged
    sg = [('|', '') if PUN.fullmatch(s[:1] or ' ') and not PUN.sub('', s) else (PUN.sub('', s), PUN.sub('', k)) for s, k in sg]
    pos, runs = 0, []
    if hira(''.join(k for _, k in sg)) == hira(ja):
        # sudachi's readings line up exactly: every kanji piece keeps its own reading
        for s, k in sg:
            if s == '|': continue
            if K.search(s): runs.append((pos, pos + len(k), s))
            pos += len(k)
    else:
        # merge neighbouring kanji pieces, then line up: kana pieces are fixed anchors, kanji pieces fill the gaps
        m = []
        for s, k in sg:
            if m and K.search(s) and K.search(m[-1][0]): m[-1] = (m[-1][0] + s, m[-1][1] + k)
            elif s != '|': m.append((s, k))
            elif m and m[-1][0] != '|': m.append(('|', ''))
        m = [x for x in m if x[0] != '|' or True]
        rx = ''.join('(.+?)' if K.search(s) else '' if s == '|' else re.escape(hira(s)) for s, _ in m)
        hit = re.fullmatch(rx, hira(ja))
        if not hit: return False
        g = 1
        for s, k in m:
            if K.search(s):
                r = hit.group(g); g += 1
                if len(r) > 4 * len(s) + 1: return False
                runs.append((pos, pos + len(r), s)); pos += len(r)
            elif s != '|': pos += len(s)
    changed, p = False, 0
    for i, c in enumerate(ch):
        txt = c[0]; n = len(PUN.sub('', txt)); a, b = p, p + n; p = b
        inside = [r for r in runs if r[0] >= a and r[1] <= b]
        if not inside or any(r[0] < b and r[1] > a and r not in inside for r in runs): continue
        out, q, skip = '', a, 0
        for chr_ in txt:
            if PUN.fullmatch(chr_): out += chr_; continue
            r = next((r for r in inside if r[0] == q), None)
            if r: out += r[2]; skip = r[1] - r[0] - 1
            elif skip: skip -= 1
            else: out += chr_
            q += 1
        ch[i] = [c[0], c[1], out]; changed = True
    return changed

n = tot = 0
for i, l in L.items():
    for c in l['chunks']:
        if len(c) > 2: del c[2:]
    tot += 1
    if mix(l): n += 1
with open(P, 'w', encoding='utf-8') as f:
    f.write("{\n" + ",\n".join(f'  "{k}": {json.dumps(v, ensure_ascii=False)}' for k, v in L.items()) + "\n}\n")
print(f'{n} of {tot} lines now show known kanji')
