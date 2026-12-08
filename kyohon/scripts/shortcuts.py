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
KANSAI = [
 ('ks1', 244, 'Kansai dialect · や, へん, ほんま, めっちゃ', 'だ → や,  ない → へん,  ほんとう → ほんま,  とても → めっちゃ',
  'Fumi grew up in Osaka and speaks Kansai-ben, the dialect of Osaka, Kyoto and Kobe that millions of people use and you hear all over TV. The basics: だ becomes や, the negative ない becomes へん, ほんとう is ほんま and とても is めっちゃ. Aim to understand it; you don’t need to speak it. (These voices keep a Tokyo melody; real Kansai speech also sounds different.)',
  [('きょうは雨や。', 'きょうは あめだ。', 'It’s raining today.'),
   ('そんなん、しらへん。', 'そんなの、しらない。', 'I don’t know anything about that.'),
   ('ほんまにめっちゃおいしいわ。', 'ほんとうに とても おいしいよ。', 'It’s really, really tasty.')]),
 ('ks2', 308, 'Kansai dialect · あかん, ええ, しんどい', 'だめ → あかん,  いい → ええ,  つかれた → しんどい',
  'あかん means だめ, “no good” or “you mustn’t”. ええ is いい, “good”. しんどい means “tiring” or “hard going”. おおきに is an old Kansai thank-you, still heard in shops and from older people like Fumi.',
  [('それはあかんで。', 'それは だめだよ。', 'That’s no good.'),
   ('ええ天気やなあ。', 'いい てんきだなあ。', 'What lovely weather.'),
   ('きょうはしんどいわ。', 'きょうは つかれたよ。', 'I’m worn out today.')]),
 ('ks3', 382, 'Kansai dialect · ねん, なんでやねん, はる', 'のだ → ねん,  なんでだよ → なんでやねん,  きた → きはった',
  'ねん does the job of のだ or んだ: いくねん, “I’m going, you see”. なんでやねん, “why on earth?”, is the famous Kansai comeback. はる is a soft, respectful ending for what other people do: せんせいが きはった, “the teacher came”.',
  [('あした大阪にいくねん。', 'あした おおさかに いくんだ。', 'I’m going to Osaka tomorrow, you see.'),
   ('なんでやねん。', 'なんでだよ。', 'Oh, come on! Why?'),
   ('先生がきはった。', 'せんせいが きた。', 'The teacher has come.')]),
 ('ks4', 508, 'Kansai dialect · ちゃう, よう, はよ', 'ちがう → ちゃう,  よく → よう,  はやく → はよ',
  'In Kansai ちゃう means ちがう, “that’s not it” (not the shortcut of てしまう). よう is よく, “well” or “often”, and はよ is はやく, “quick”. Kansai people love a sharp comeback (tsukkomi) to a silly remark (boke).',
  [('ちゃうちゃう、それやない。', 'ちがう ちがう、それじゃない。', 'No, no, not that one.'),
   ('ようできたなあ。', 'よく できたね。', 'You did that well.'),
   ('はよしい。', 'はやく しなさい。', 'Hurry up and do it.')]),
]
MERGE = {'sc_teru3': [0], 'sc_toko1': [1], 'sc_ks21': [1]}
SET = {'sc_ks43': [['はよ', 'hayo'], ['しい。', 'shii']]}
ROMA = {'ameya': 'ame ya', 'tenkiya': 'tenki ya', 'chauchau': 'chau chau'}
P = 'src/data/lines.json'
L = json.load(open(P, encoding='utf-8'))
for k in [k for k in L if k.startswith('sc_')]: del L[k]
out = []
for kind, key, base, title, pattern, note, ex in [('Spoken shortcut', *x) for x in SC] + [('Kansai dialect', *x) for x in KANSAI]:
    e = {'kind': kind, 'key': key, 'title': title, 'pattern': pattern, 'note': note, 'ex': []}
    e['g' if isinstance(base, str) else 'ch'] = base
    for i, (tts, full, en) in enumerate(ex):
        lid = f'sc_{key}{i + 1}'
        L[lid] = line(tts, en, 'fm'[i % 2])
        for j in MERGE.get(lid, []): ch = L[lid]['chunks']; ch[j:j + 2] = [[ch[j][0] + ch[j + 1][0], ch[j][1] + ch[j + 1][1].lstrip()]]
        if lid in SET: L[lid]['chunks'] = SET[lid]; L[lid]['tts'] = '早よしい。'; L[lid]['heard'] = ['早よしい。', 'はよしい。']
        for c in L[lid]['chunks']:
            for a, b in ROMA.items(): c[1] = c[1].replace(a, b)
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
