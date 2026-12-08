"""Spoken shortcuts (ちゃう, なきゃ, とく...): the short forms people use in casual speech, each explained in a note card
a few steps after the full form is taught, then heard again in a practice card (cards in src/shortcuts.ts).
Source is SC below: key, base grammar id (or chapter number), title, pattern, note, examples (short with kanji, full in kana, English).
Run from kyohon:  python3 scripts/shortcuts.py && python3 scripts/kanjimix.py && python3 scripts/voice.py"""
import json, sys
sys.path.insert(0, 'scripts')
from kanji_lines import line
SC = [
 ('teru', 'teiru', 'Spoken shortcut · ている → てる', 'みている → みてる,  していた → してた',
  'In casual talk the い of ている drops out: ている becomes てる and ていた becomes てた. It means exactly the same.',
  [('いま、テレビを見てる。', 'いま、テレビを みている。', 'I’m watching TV now.'),
   ('雨がふってる。', 'あめが ふっている。', 'It’s raining.'),
   ('しゅくだいをしてた。', 'しゅくだいを していた。', 'I was doing my homework.')]),
 ('cha', 'tewa', 'Spoken shortcut · ては → ちゃ, では → じゃ', 'たべては → たべちゃ,  およいでは → およいじゃ',
  'In casual talk ては shrinks to ちゃ and では to じゃ. You hear it most in rules: …ちゃ だめ, “you mustn’t …”.',
  [('ここでたべちゃだめ。', 'ここで たべては だめ。', 'You can’t eat here.'),
   ('しゃしんをとっちゃだめだよ。', 'しゃしんを とっては だめだよ。', 'You mustn’t take photos.'),
   ('ここでおよいじゃだめ。', 'ここで およいでは だめ。', 'No swimming here.')]),
 ('nakya', 'nakereba', 'Spoken shortcut · なければ → なきゃ, なくては → なくちゃ', 'かえらなければ → かえらなきゃ,  おきなくては → おきなくちゃ',
  'People rarely say the whole なければ いけない in casual talk. They say なきゃ or なくちゃ, and often drop the いけない too: もう かえらなきゃ, “I have to go home”.',
  [('もうかえらなきゃ。', 'もう かえらなければ。', 'I have to go home now.'),
   ('あしたははやくおきなくちゃ。', 'あしたは はやく おきなくては。', 'I have to get up early tomorrow.'),
   ('くすりをのまなきゃいけない。', 'くすりを のまなければ いけない。', 'I have to take my medicine.')]),
 ('toku', 'teoku', 'Spoken shortcut · ておく → とく', 'かっておく → かっとく,  あけておいて → あけといて',
  'ておく melts into とく (でおく into どく): かっとく, “I’ll buy it in advance”. The て-form あけといて means “leave it open”.',
  [('ビールをかっとく。', 'ビールを かっておく。', 'I’ll buy beer in advance.'),
   ('まどをあけといて。', 'まどを あけておいて。', 'Leave the window open.'),
   ('なまえをかいとくね。', 'なまえを かいておくね。', 'I’ll write the name down.')]),
 ('chau', 'teshimau', 'Spoken shortcut · てしまう → ちゃう, でしまう → じゃう', 'たべてしまった → たべちゃった,  よんでしまった → よんじゃった',
  'てしまう becomes ちゃう, and でしまう becomes じゃう. The past たべちゃった, “I went and ate it”, is one of the most common words in casual Japanese.',
  [('ケーキをぜんぶたべちゃった。', 'ケーキを ぜんぶ たべてしまった。', 'I ate all the cake.'),
   ('さいふをなくしちゃった。', 'さいふを なくしてしまった。', 'I lost my wallet.'),
   ('その本、もうよんじゃった。', 'その ほん、もう よんでしまった。', 'I already read that book.')]),
 ('nn', 110, 'Spoken shortcut · ら, れ, る, の → ん', 'わからない → わかんない,  いっているの → いってんの',
  'In fast casual talk, ら, れ, る and の before an n-sound often become ん: わかんない, つまんない, なに いってんの. Read it as the full form.',
  [('よくわかんない。', 'よく わからない。', 'I don’t really get it.'),
   ('そんなの、つまんない。', 'そんなの、つまらない。', 'That’s boring.'),
   ('なにいってんの？', 'なに いっているの？', 'What are you saying?')]),
 ('toko', 120, 'Spoken shortcut · ところ → とこ, もの → もん', 'でかける ところ → でかける とこ,  ねむかったもの → ねむかったもん',
  'Casual talk clips some words: ところ becomes とこ, and the reason-giving もの becomes もん. もん sounds a little childish or sulky.',
  [('いま、でかけるとこ。', 'いま、でかける ところ。', 'I’m just about to go out.'),
   ('だって、ねむかったんだもん。', 'だって、ねむかったんだもの。', 'Well, I was sleepy.'),
   ('ちょうどいいとこにきたね。', 'ちょうど いい ところに きたね。', 'You came at just the right moment.')]),
 ('teku', 130, 'Spoken shortcut · ていく → てく', 'もっていく → もってく,  かえっていった → かえってった',
  'ていく loses its い too: もってく, “take it along”, かえってった, “went home”. Don’t mix it up with てくる, which stays as it is.',
  [('かさ、もってく？', 'かさ、もっていく？', 'Are you taking an umbrella?'),
   ('みんなもうかえってった。', 'みんな もう かえっていった。', 'Everyone has already gone home.'),
   ('えきまでおくってくよ。', 'えきまで おくっていくよ。', 'I’ll walk you to the station.')]),
]
MERGE = {'sc_teru3': [0], 'sc_toko1': [1]}
P = 'src/data/lines.json'
L = json.load(open(P, encoding='utf-8'))
for k in [k for k in L if k.startswith('sc_')]: del L[k]
out = []
for key, base, title, pattern, note, ex in SC:
    e = {'key': key, 'title': title, 'pattern': pattern, 'note': note, 'ex': []}
    e['g' if isinstance(base, str) else 'ch'] = base
    for i, (tts, full, en) in enumerate(ex):
        lid = f'sc_{key}{i + 1}'
        L[lid] = line(tts, en, 'fm'[i % 2])
        for j in MERGE.get(lid, []): ch = L[lid]['chunks']; ch[j:j + 2] = [[ch[j][0] + ch[j + 1][0], ch[j][1] + ch[j + 1][1].lstrip()]]
        if lid == 'sc_nakya3': L[lid]['chunks'][1:2] = [['のまなきゃ', 'nomanakya'], ['いけない。', 'ikenai']]
        e['ex'].append({'id': lid, 'full': full})
    out.append(e)
for e in out:
    for x in e['ex']:
        for c in L[x['id']]['chunks']: c[1] = c[1].replace('da tte', 'datte').replace('ka sa', 'kasa')
with open(P, 'w', encoding='utf-8') as f:
    f.write("{\n" + ",\n".join(f'  "{k}": {json.dumps(v, ensure_ascii=False)}' for k, v in L.items()) + "\n}\n")
with open('src/data/shortcuts.json', 'w', encoding='utf-8') as f:
    f.write("[\n" + ",\n".join(json.dumps(e, ensure_ascii=False) for e in out) + "\n]\n")
print(len(out), 'shortcuts')
