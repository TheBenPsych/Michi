"""Builds the offline dictionary files in public/dict from JMdict and KANJIDIC2 (EDRDG, CC BY-SA 4.0).
Source: the SQLite database in the jamdict-data package (pip download --no-deps jamdict-data), or any jamdict.db.
Usage: python3 scripts/dict.py path/to/jamdict.db
Writes gzip files words.dat (one entry per line: kanji forms, kana forms, frequency rank, senses) and kanji.dat (named .dat so no server unzips them on the way)."""
import gzip, re, sqlite3, sys, collections, os
db = sqlite3.connect(sys.argv[1])
out = os.path.join(os.path.dirname(__file__), '..', 'public', 'dict')
POS = [(r"^Ichidan verb$", 'v1'), (r"^Godan verb - Iku/Yuku special class", 'v5k-s'), (r"^Godan verb with '(\w+)' ending$", 'v5'),
       (r"^Kuru verb", 'vk'), (r"^suru verb - (included|special class)", 'vs-i'), (r"^noun or participle which takes the aux. verb suru", 'vs'),
       (r"^adjective \(keiyoushi\) - yoi/ii", 'adj-ix'), (r"^adjective \(keiyoushi\)$", 'adj-i'), (r"^adjectival nouns", 'adj-na'),
       (r"^nouns which may take the genitive", 'adj-no'), (r"^noun \(common\)", 'n'), (r"^adverb", 'adv'), (r"^expressions", 'exp'),
       (r"^transitive", 'vt'), (r"^intransitive", 'vi'), (r"^particle", 'prt'), (r"^conjunction", 'conj'), (r"^interjection", 'int'),
       (r"^counter", 'ctr'), (r"^pronoun", 'pn'), (r"^prefix", 'pref'), (r"^suffix", 'suf'), (r"^pre-noun adjectival", 'adj-pn'), (r"^auxiliary verb", 'aux-v'), (r"^numeric", 'num')]
V5 = {'u': 'v5u', 'ku': 'v5k', 'gu': 'v5g', 'su': 'v5s', 'tsu': 'v5t', 'nu': 'v5n', 'bu': 'v5b', 'mu': 'v5m', 'ru': 'v5r', 'ru (irregular)': 'v5r-i', 'u (special)': 'v5u-s'}
MISC = {'word usually written using kana alone': 'uk', 'archaism': 'arch', 'obscure term': 'obsc', 'slang': 'sl', 'colloquialism': 'col', 'abbreviation': 'abbr',
        'honorific or respectful (sonkeigo) language': 'hon', 'humble (kenjougo) language': 'hum', 'polite (teineigo) language': 'pol', 'onomatopoeic or mimetic word': 'on-mim', 'vulgar expression or word': 'vulg'}
def pos_code(t):
    for rx, c in POS:
        m = re.match(rx, t)
        if m: return V5.get(m.group(1), 'v5') if c == 'v5' else c
    return None
def multi(sql):
    d = collections.defaultdict(list)
    for k, v in db.execute(sql): d[k].append(v)
    return d
kanji = multi('select idseq, text from Kanji order by ID'); kana = multi('select idseq, text from Kana order by ID')
kid = {r[0]: r[1] for r in db.execute('select ID, idseq from Kanji')}; nid = {r[0]: r[1] for r in db.execute('select ID, idseq from Kana')}
pri = collections.defaultdict(set)
for k, t in db.execute('select kid, text from KJP'): pri[kid[k]].add(t)
for k, t in db.execute('select kid, text from KNP'): pri[nid[k]].add(t)
senses = multi('select idseq, ID from Sense order by ID')
pos = multi('select sid, text from pos'); gl = multi("select sid, text from SenseGloss where lang='eng'"); misc = multi('select sid, text from misc')
rows = []
for (idseq,) in db.execute('select idseq from Entry'):
    p = pri[idseq]
    nf = min([int(x[2:]) for x in p if x.startswith('nf')] or [0])
    common = bool(p & {'news1', 'ichi1', 'spec1', 'spec2', 'gai1'})
    rank = nf if nf else (49 if common else 99)
    out_s, last = [], ''
    for sid in senses[idseq][:6]:
        g = [x.replace('|', '/').replace('\t', ' ') for x in gl[sid][:4]]
        if not g: continue
        codes = [c for c in dict.fromkeys(pos_code(t) for t in pos[sid]) if c] + [MISC[m] for m in misc[sid] if m in MISC]
        tag = ','.join(codes)
        out_s.append(tag + '~' + '; '.join(g))
    if not out_s or not kana[idseq]: continue
    rows.append((rank, idseq, ';'.join(kanji[idseq]), ';'.join(kana[idseq]), '|'.join(out_s)))
rows.sort(key=lambda r: (r[0], r[1]))
with gzip.open(os.path.join(out, 'words.dat'), 'wt', encoding='utf-8', compresslevel=9) as f:
    for r in rows: f.write(f'{r[2]}\t{r[3]}\t{r[0]}\t{r[4]}\n')
# Kanji: literal, strokes, grade, jlpt (old 4-level), freq, on, kun, meanings
on = collections.defaultdict(list); kun = collections.defaultdict(list); mean = collections.defaultdict(list)
grp = {g: c for g, c in db.execute('select ID, cid from rm_group')}
for g, t, v in db.execute("select gid, r_type, value from reading where r_type in ('ja_on','ja_kun')"): (on if t == 'ja_on' else kun)[grp[g]].append(v)
for g, v, l in db.execute('select gid, value, m_lang from meaning'):
    if l in ('', 'en', None): mean[grp[g]].append(v)
n = 0
with gzip.open(os.path.join(out, 'kanji.dat'), 'wt', encoding='utf-8', compresslevel=9) as f:
    for cid, lit, sc, grade, freq, jlpt in db.execute('select ID, literal, stroke_count, grade, freq, jlpt from character'):
        if not mean[cid]: continue
        n += 1
        f.write(f"{lit}\t{sc or ''}\t{grade or ''}\t{jlpt or ''}\t{freq or ''}\t{' '.join(on[cid])}\t{' '.join(kun[cid])}\t{'; '.join(mean[cid][:6])}\n")
print(len(rows), 'words,', n, 'kanji')
