"""Shared helper: turn a kanji-mixed Japanese sentence into a Shirube line (kana ja, chunks with romaji, tts).
Used by scripts that add new sentences (kanjiagain.py and later ones). Needs: pip install sudachipy sudachidict_core"""
import re
from sudachipy import dictionary
T = dictionary.Dictionary().create()
K = re.compile(r'[㐀-鿿々〆ヶ]')
hira = lambda s: ''.join(chr(ord(c) - 0x60) if 'ァ' <= c <= 'ヶ' else c for c in s)
R = {}
for row in '''あa いi うu えe おo かka きki くku けke こko さsa しshi すsu せse そso たta ちchi つtsu てte とto なna にni ぬnu ねne のno
はha ひhi ふfu へhe ほho まma みmi むmu めme もmo やya ゆyu よyo らra りri るru れre ろro わwa ゐi ゑe をo んn
がga ぎgi ぐgu げge ごgo ざza じji ずzu ぜze ぞzo だda ぢji づzu でde どdo ばba びbi ぶbu べbe ぼbo ぱpa ぴpi ぷpu ぺpe ぽpo
ぁa ぃi ぅu ぇe ぉo ゃya ゅyu ょyo ゔvu'''.split():
    R[row[0]] = row[1:]
Y = {'ゃ': 'a', 'ゅ': 'u', 'ょ': 'o'}
MAC = {'a': 'ā', 'i': 'ī', 'u': 'ū', 'e': 'ē', 'o': 'ō'}

def roma(kana, particle=False):
    s = hira(kana)
    if particle and s in ('は', 'へ', 'を'): return {'は': 'wa', 'へ': 'e', 'を': 'o'}[s]
    out, i = [], 0
    while i < len(s):
        c = s[i]; n = s[i + 1] if i + 1 < len(s) else ''
        if c == 'っ':
            nx = R.get(n, '');
            out.append(('t' if nx.startswith('ch') else nx[:1]) if nx else ''); i += 1; continue
        if n in Y and c in R and c not in Y:
            base = R[c]
            syl = base[:-1] + Y[n] if base in ('shi', 'chi') else 'j' + Y[n] if base == 'ji' else base[:-1] + 'y' + Y[n]
            out.append(syl); i += 2; continue
        if c == 'ー':
            if out and out[-1] and out[-1][-1] in MAC: out[-1] = out[-1][:-1] + MAC[out[-1][-1]]
            i += 1; continue
        if c in R:
            r = R[c]
            # long vowels: おう / おお / うう -> macron (not across particles; good enough for chunks)
            if out and out[-1] and ((c == 'う' and out[-1][-1] in 'ou') or (c == 'お' and out[-1][-1] == 'o')) and out[-1][-1] in MAC:
                out[-1] = out[-1][:-1] + MAC[out[-1][-1]]; i += 1; continue
            if c == 'ん' and n in ('あ', 'い', 'う', 'え', 'お', 'や', 'ゆ', 'よ'): r = "n'"
            out.append(r); i += 1; continue
        if re.match(r'[。、！？!?「」『』…・]', c): i += 1; continue
        out.append(c); i += 1
    return ''.join(out)

# readings sudachi gets wrong in everyday sentences
READ = {'何も': 'なにも', '一日中': 'いちにちじゅう'}
GLUE = ('助詞', '助動詞', '接尾辞', '補助記号')
def line(tts, en, voice):
    toks = list(T.tokenize(tts))
    chunks, cur, brk, prev_s = [], None, False, ''
    for ti, m in enumerate(toks):
        s, pos = m.surface(), m.part_of_speech()
        k = s
        nxt = toks[ti + 1].surface() if ti + 1 < len(toks) else ''
        if K.search(s):
            r, a, b = hira(m.reading_form()), 0, len(s)
            while a < len(s) and not K.search(s[a]): a += 1
            while b > a and not K.search(s[b - 1]): b -= 1
            k = s[:a] + r[a:len(r) - (len(s) - b)] + s[b:] if len(r) > len(s) - (b - a) else r
            k = READ.get(s, k)
            if s == '何' and nxt[:1] in ('も', 'を', 'か', 'が'): k = 'なに'
            if s == '中' and prev_s in ('一日', '一年', '世界', '一晩', '日本'): k = 'じゅう'
        opening = s in ('「', '『', '（', '(')
        if cur is not None and cur[2] == 'open':
            cur[0] += k; cur[2] = pos[0]; cur[1].append((k, False, False)); continue
        noun = pos[0] in ('名詞', '接頭辞') and cur is not None and cur[2] in ('名詞', '接頭辞') and not cur[1][-1][1] and bool(re.search(r'[\u3400-\u9fffァ-ヶ]', prev_s))
        glue = not brk and not opening and (noun or pos[0] in GLUE or (pos[0] == '動詞' and pos[1] == '非自立可能' and cur and cur[2] == '動詞'))
        if cur is None or not glue:
            cur = [k, [], 'open' if opening else pos[0], False]; chunks.append(cur)
        else:
            cur[0] += k
            if noun: cur[2] = pos[0]
        cur[1].append((k, pos[0] == '助詞' and pos[1] != '接続助詞', s in ('です', 'でし')))
        prev_s = s
        brk = s in ('、', '。', '！', '？', '!', '?')
    out = []
    for c in chunks:
        segs = []
        for k, p, d in c[1]:
            if not segs or p or d: segs.append([k, p])
            elif segs[-1][1]: segs.append([k, False])
            else: segs[-1][0] += k
        ro = ' '.join(r for r in (roma(k, p) for k, p in segs) if r)
        out.append([c[0], ro])
    ja = ''.join(c[0] for c in out)
    return {"ja": ja, "tts": tts, "en": en, "chunks": out, "heard": [tts], "voices": [voice]}
