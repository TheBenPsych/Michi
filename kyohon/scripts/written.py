"""Written style: the だ/である style of essays, textbooks and news. Three note cards (である, news style, essay style)
with voiced examples, then short articles in that style at review steps from N3 to N1, each with a question
(cards in src/reuse.ts). Run from kyohon:  python3 scripts/written.py && python3 scripts/kanjimix.py && python3 scripts/voice.py"""
import json, sys
sys.path.insert(0, 'scripts')
from kanji_lines import line
NOTES = [
 (200, 'Written style · である', 'だ → である,  ではない,  であった,  であろう',
  'Essays, textbooks, reports and many articles end sentences with である instead of です or だ. It is the written, impersonal “is”. The negative is ではない, the past であった, and “probably is” is であろう. Verbs stay in the plain form. You read it far more than you say it.',
  [('日本は島国である。', 'Japan is an island country.'),
   ('これは簡単な問題ではない。', 'This is not a simple problem.'),
   ('当時、この町は小さな村であった。', 'At the time, this town was a small village.')]),
 (300, 'Written style · news', '…と発表した,  …とみられる,  …によると,  headline nouns',
  'News uses plain or である style and set phrases: …と発表した, “announced that”; …とみられる, “is thought to”; …によると, “according to”. Headlines often end on a noun or drop the verb: 大雨で電車が運休, “Trains stopped by heavy rain”.',
  [('市は来年から新しい図書館を建てると発表した。', 'The city announced it will build a new library from next year.'),
   ('警察によると、けが人はいないという。', 'According to the police, nobody was hurt.'),
   ('大雨で電車が運休。', 'Trains cancelled due to heavy rain.')]),
 (450, 'Written style · essays', '…と考えられる,  …のではないだろうか,  …と言える',
  'Essays soften claims with …と考えられる, “it is thought that”; …のではないだろうか, “isn’t it the case that…?”; and …と言える, “it can be said that”. They state a view without saying 私.',
  [('この問題の原因は一つではないと考えられる。', 'It is thought that this problem has more than one cause.'),
   ('大切なのは、続けることなのではないだろうか。', 'Isn’t the important thing to keep going?'),
   ('これは成功だったと言える。', 'It can be said this was a success.')]),
]
ARTICLES = [
 (212, 'A town’s new rubbish rules', 'What changes next month?', 'Plastic is collected twice a week', ['Rubbish is collected only on Sundays', 'Bottles no longer need sorting'],
  '来月から、この町のごみの出し方が変わる。プラスチックごみは週に一回から二回になる。町によると、ごみの量はこの五年で一割ほど増えた。住民からは「わかりやすくなった」という声が多い。'),
 (252, 'Why do the Japanese bow?', 'What does the essay say bowing shows?', 'Respect without touching', ['That the person is in a hurry', 'That the meeting is over'],
  'おじぎは日本の大切な習慣である。相手に触れずに、気持ちを伝えることができる。深く頭を下げるほど、相手への敬意が強いとされる。外国人にとっては難しいが、まねをすれば喜ばれるであろう。'),
 (300, 'Station gets lifts', 'Who will the lifts help most, the article says?', 'Older people and people with prams', ['Tourists with big bags only', 'Station staff'],
  '駅前の古い駅に、来年の春までにエレベーターが二台つけられることになった。市によると、費用は約三億円である。高齢者やベビーカーを使う親から、長い間要望が出ていた。工事中も駅は使えるという。'),
 (352, 'Fewer children in the countryside', 'What happened to the school?', 'It closed and became a café and library', ['It got more pupils', 'It was knocked down'],
  '山あいの村では、子どもの数が年々減っている。去年、百年続いた小学校が閉校した。しかし、建物は壊されず、カフェと図書館に生まれ変わった。週末には町からも人が訪れ、村に新しいにぎわいが生まれている。'),
 (404, 'Working from home', 'What problem does the article mention?', 'People talk less with coworkers', ['Internet is too expensive', 'Nobody wants to work from home'],
  '在宅勤務を選ぶ人が増えている。通勤の時間がなくなり、家族と過ごす時間が増えたという声が多い。一方で、同僚と話す機会が減り、さびしさを感じる人も少なくない。会社と働く人の両方に、新しい工夫が求められている。'),
 (452, 'Is sleep a luxury?', 'What does the essay suggest?', 'Sleep should be seen as part of work', ['People should sleep less', 'Naps are a waste of time'],
  '日本人の睡眠時間は世界でも短いほうである。忙しいから寝ないというのは、まじめさの表れとも言える。しかし、寝不足では仕事の質も下がると考えられる。睡眠を仕事の一部と考えるべきなのではないだろうか。'),
 (500, 'Tourists in a small town', 'What did the town do about the crowds?', 'Asked visitors to come on weekdays', ['Closed the shrine', 'Banned cameras'],
  '人気アニメの舞台となった小さな町に、観光客がおしよせている。店の売り上げは増えたが、住民の生活道路は混雑し、ごみも増えた。町は観光客に平日の訪問を呼びかけ、案内板を三か国語で設置した。'),
 (548, 'Vending machines', 'Why are there so many machines, according to the article?', 'Japan is safe, so machines are rarely broken into', ['Shops are not allowed to sell drinks', 'Machines are free to run'],
  '日本には約四百万台の自動販売機があるとされる。治安がよく、機械が壊されることが少ないため、道ばたにも置くことができるのである。最近では、電気の使用量をおさえた機械や、災害時に無料で飲み物を出す機械も増えている。'),
 (600, 'The four-day week', 'What did most staff report in the trial?', 'They were more focused', ['They earned more money', 'They wanted to go back to five days'],
  'ある会社が、週四日勤務を半年間試した。給料は変えず、会議を短くし、むだな作業を減らした。その結果、売り上げはほぼ変わらず、社員の多くが「集中できるようになった」と答えた。同じ取り組みを始める企業は今後増えるとみられる。'),
 (652, 'Learning a language late', 'What does the essay say matters more than age?', 'Using the language every day', ['Having a good teacher', 'Starting as a child'],
  '大人になってから外国語を学ぶのは遅すぎる、とよく言われる。確かに、発音は子どものほうが身につけやすい。しかし、語彙や文法の理解では、大人のほうが有利な面も多い。年齢より大切なのは、毎日その言葉を使い続けることであろう。'),
 (700, 'Akiya: empty houses', 'What is one town doing about empty houses?', 'Selling them cheaply to young families', ['Knocking them all down', 'Turning them into car parks'],
  '全国で空き家が増え続けている。持ち主が亡くなり、住む人がいないまま放置される家が多いのである。ある町では、空き家を安く若い家族に売る制度を始めた。三年間で二十組以上が移住し、子どもの声が町にもどってきた。'),
 (752, 'Food loss', 'What does the article say shops are doing?', 'Selling food near its date at a discount', ['Throwing away more bread', 'Stopping the sale of rice balls'],
  '日本では、まだ食べられる食品が年間数百万トンも捨てられている。これを食品ロスという。最近、コンビニやスーパーでは、期限の近い商品を値引きして売る取り組みが広がっている。一人ひとりが必要な分だけ買うことも、ロスを減らす第一歩である。'),
 (800, 'Heat in the cities', 'Why are cities hotter than the countryside?', 'Concrete and air conditioners hold and give off heat', ['There are more mountains', 'The sea is warmer there'],
  '夏の都市の気温は、周りの地域より数度高いことが多い。これはヒートアイランド現象と呼ばれる。コンクリートやアスファルトが熱をため、エアコンの排熱が空気を温めるためである。屋上に緑を植える試みが、各地で進められている。'),
 (852, 'The value of boredom', 'What does the essay claim boredom gives us?', 'Time for new ideas to form', ['A reason to buy more things', 'Better sleep at night'],
  '現代人は、少しでも暇があるとすぐにスマートフォンを手に取る。退屈を感じる時間は、ほとんどなくなったと言える。しかし、ぼんやりしている時にこそ、新しい発想が生まれるという研究もある。退屈は、むしろ必要な時間なのではないだろうか。'),
 (900, 'Robots in care homes', 'What worry do some families have?', 'Less human contact for the elderly', ['The robots are too slow', 'The robots cost nothing'],
  '介護の現場で、ロボットの導入が進んでいる。重い体を持ち上げる作業を助け、職員の腰の負担を減らすことが期待されている。一方で、人とのふれあいが減るのではないかと心配する家族もいる。技術と人の温かさをどう両立させるかが、今後の課題である。'),
 (948, 'What is a good life?', 'What conclusion does the essay reach?', 'Each person must decide for themselves', ['Money is the most important thing', 'Work should come first'],
  'よい人生とは何か。この問いに一つの正解はない。仕事で成功することを幸せと考える人もいれば、家族と静かに暮らすことを何より大切にする人もいる。他人の物差しで自分を測るのではなく、自分にとっての幸せを考え続けることこそ、よく生きるということなのではないだろうか。'),
]
def tidy(v):
    """である is what these lines teach, so keep で with ある in one chunk, and read 日本 as にほん."""
    ch = v['chunks']
    for i in range(len(ch) - 1):
        a, b = ch[i], ch[i + 1]
        if a[0].endswith('で') and len(a[0]) > 1 and a[1].endswith('de') and b[1].startswith(('aru', 'atta', 'arō')):
            a[0] = a[0][:-1]; a[1] = a[1][:-2].rstrip()
            if len(a) > 2: a[2] = a[2][:-1]
            b[0] = 'で' + b[0]; b[1] = 'de ' + b[1]
            if len(b) > 2: b[2] = 'で' + b[2]
    for c in ch:
        c[0] = c[0].replace('にっぽん', 'にほん'); c[1] = c[1].replace('nippon', 'nihon').replace('dear', 'de ar')
    v['ja'] = v['ja'].replace('にっぽん', 'にほん')
    return v
P = 'src/data/lines.json'
L = json.load(open(P, encoding='utf-8'))
for k in [k for k in L if k.startswith('wr_')]: del L[k]
out = {'notes': [], 'articles': []}
for i, (ch, title, pattern, note, ex) in enumerate(NOTES):
    ids = []
    for j, (tts, en) in enumerate(ex):
        lid = f'wr_n{i}_{j}'; L[lid] = tidy(line(tts, en, 'fm'[j % 2])); ids.append(lid)
    out['notes'].append({'ch': ch, 'title': title, 'pattern': pattern, 'note': note, 'ex': ids})
for i, (ch, title, q, a, no, tts) in enumerate(ARTICLES):
    lid = f'wr_a{i}'; L[lid] = tidy(line(tts, title, 'mf'[i % 2]))
    out['articles'].append({'ch': ch, 'id': lid, 'title': title, 'q': q, 'a': a, 'no': no})
with open(P, 'w', encoding='utf-8') as f:
    f.write("{\n" + ",\n".join(f'  "{k}": {json.dumps(v, ensure_ascii=False)}' for k, v in L.items()) + "\n}\n")
with open('src/data/written.json', 'w', encoding='utf-8') as f: json.dump(out, f, ensure_ascii=False, indent=1)
print(len(out['notes']), 'notes', len(out['articles']), 'articles')
