export interface Kana { k: string; r: string; hook: string; like?: string; sound?: string; /** Kanji only: what it means, and a recorded line that says it. */ mean?: string; line?: string; /** How to name it in a writing task when another letter has the same sound. */ say?: string }
/** Hiragana in chart order. Hooks are short memory aids written for this app. */
export const ROWS: Kana[][] = [
  [{ k: 'あ', r: 'a', sound: 'as in father', hook: 'Find the capital A hiding in the middle of the letter.', like: 'お' },
   { k: 'い', r: 'i', sound: 'as in machine', hook: 'Two strokes side by side, like the two i’s in Hawaii.', like: 'こ' },
   { k: 'う', r: 'u', sound: 'as in flute, lips relaxed', hook: 'Turn it on its side and it is a U with a lid.' },
   { k: 'え', r: 'e', sound: 'as in pet', hook: 'A person running with energy, one leg kicked back.' },
   { k: 'お', r: 'o', sound: 'as in more, kept short', hook: 'Like あ, but with a separate dot flying off: "oh!"', like: 'あ' }],
  [{ k: 'か', r: 'ka', hook: 'A blade slicing through, with a chip flying off: "ka" as in cut.' },
   { k: 'き', r: 'ki', hook: 'It looks like an old-fashioned key.', like: 'さ' },
   { k: 'く', r: 'ku', hook: 'A bird’s beak wide open: "coo".' },
   { k: 'け', r: 'ke', hook: 'A keg standing next to a post.' },
   { k: 'こ', r: 'ko', hook: 'Two short lines, like a couple of koi swimming.', like: 'い' }],
  [{ k: 'さ', r: 'sa', hook: 'A salmon jumping out of the water.', like: 'ち' },
   { k: 'し', r: 'shi', hook: 'A fishing hook. She is fishing.' },
   { k: 'す', r: 'su', hook: 'A noodle looped on a fork, ready to be slurped: "su".' },
   { k: 'せ', r: 'se', hook: 'A mouth with one big tooth: "say ah".' },
   { k: 'そ', r: 'so', hook: 'One zigzag stroke, like a line of sewing: "so".' }],
  [{ k: 'た', r: 'ta', hook: 'It looks like the letters t and a pressed together.' },
   { k: 'ち', r: 'chi', hook: 'Like さ facing the other way. A cheeky face in profile.', like: 'さ' },
   { k: 'つ', r: 'tsu', hook: 'One big wave: tsunami.' },
   { k: 'て', r: 'te', hook: 'A capital T whose stem curls like a tail.' },
   { k: 'と', r: 'to', hook: 'A toe with a thorn stuck in it.' }],
  [{ k: 'な', r: 'na', hook: 'A knot tied at the bottom right.' },
   { k: 'に', r: 'ni', hook: 'A bent knee on the left: "ni".' },
   { k: 'ぬ', r: 'nu', hook: 'Tangled noodles with a loop at the end.', like: 'め' },
   { k: 'ね', r: 'ne', hook: 'A cat (neko) curled up, tail in a loop.', like: 'れ' },
   { k: 'の', r: 'no', hook: 'The circle and slash of a "no entry" sign.' }],
  [{ k: 'は', r: 'ha', hook: 'It looks like the letters H and a.', like: 'ほ' },
   { k: 'ひ', r: 'hi', hook: 'A wide smile: "hee hee".' },
   { k: 'ふ', r: 'fu', hook: 'Mount Fuji with a cloud on top.' },
   { k: 'へ', r: 'he', hook: 'A low hill. "Heh", an easy climb.' },
   { k: 'ほ', r: 'ho', hook: 'Like は, with one more line on top to hold.', like: 'は' }],
  [{ k: 'ま', r: 'ma', hook: 'A ship’s mast with two crossbars.' },
   { k: 'み', r: 'mi', hook: 'It looks like the number 21. "Me? I am 21."' },
   { k: 'む', r: 'mu', hook: 'A cow seen from the side: "moo".' },
   { k: 'め', r: 'me', hook: 'An eye with a lash. Like ぬ without the loop.', like: 'ぬ' },
   { k: 'も', r: 'mo', hook: 'A fishing hook with more bait: two lines across.' }],
  [{ k: 'や', r: 'ya', hook: 'A yak’s head with its horns.' },
   { k: 'ゆ', r: 'yu', hook: 'A fish swimming round in a loop.' },
   { k: 'よ', r: 'yo', hook: 'A yo-yo hanging from a finger.' }],
  [{ k: 'ら', r: 'ra', hook: 'A rabbit sitting up, one ear raised.' },
   { k: 'り', r: 'ri', hook: 'Two reeds by a river.' },
   { k: 'る', r: 'ru', hook: 'A loop at the end, like a ruby on a ring.', like: 'ろ' },
   { k: 'れ', r: 're', hook: 'Like ね, but the tail kicks out.', like: 'ね' },
   { k: 'ろ', r: 'ro', hook: 'Like る with no loop: a plain road.', like: 'る' }],
  [{ k: 'わ', r: 'wa', hook: 'Like ね and れ, but it ends in one wide curve.', like: 'れ' },
   { k: 'を', r: 'o', hook: 'Used only as a grammar marker. It is said "o".', say: 'o (the grammar marker)' },
   { k: 'ん', r: 'n', hook: 'It looks like a handwritten n.' }],
];

/** The two marks (゛ and ゜) that change a sound. Taught in the course, after the basic letters. */
export const MARKED: Kana[][] = [
  [{ k: 'が', r: 'ga', hook: 'か with two small marks: the sound becomes voiced. ga.' },
   { k: 'ぎ', r: 'gi', hook: 'き with two small marks: the sound becomes voiced. gi.' },
   { k: 'ぐ', r: 'gu', hook: 'く with two small marks: the sound becomes voiced. gu.' },
   { k: 'げ', r: 'ge', hook: 'け with two small marks: the sound becomes voiced. ge.' },
   { k: 'ご', r: 'go', hook: 'こ with two small marks: the sound becomes voiced. go.' }],
  [{ k: 'ざ', r: 'za', hook: 'さ with two small marks: the sound becomes voiced. za.' },
   { k: 'じ', r: 'ji', hook: 'し with two small marks: the sound becomes voiced. ji.' },
   { k: 'ず', r: 'zu', hook: 'す with two small marks: the sound becomes voiced. zu.' },
   { k: 'ぜ', r: 'ze', hook: 'せ with two small marks: the sound becomes voiced. ze.' },
   { k: 'ぞ', r: 'zo', hook: 'そ with two small marks: the sound becomes voiced. zo.' }],
  [{ k: 'だ', r: 'da', hook: 'た with two small marks: the sound becomes voiced. da.' },
   { k: 'ぢ', r: 'ji', say: 'ji (the one made from ち)', hook: 'ち with two marks. Sounds the same as じ, and is rare.' },
   { k: 'づ', r: 'zu', say: 'zu (the one made from つ)', hook: 'つ with two marks. Sounds the same as ず, and is rare.' },
   { k: 'で', r: 'de', hook: 'て with two small marks: the sound becomes voiced. de.' },
   { k: 'ど', r: 'do', hook: 'と with two small marks: the sound becomes voiced. do.' }],
  [{ k: 'ば', r: 'ba', hook: 'は with two small marks: the sound becomes voiced. ba.' },
   { k: 'び', r: 'bi', hook: 'ひ with two small marks: the sound becomes voiced. bi.' },
   { k: 'ぶ', r: 'bu', hook: 'ふ with two small marks: the sound becomes voiced. bu.' },
   { k: 'べ', r: 'be', hook: 'へ with two small marks: the sound becomes voiced. be.' },
   { k: 'ぼ', r: 'bo', hook: 'ほ with two small marks: the sound becomes voiced. bo.' }],
  [{ k: 'ぱ', r: 'pa', hook: 'は with a small circle: the h sound becomes p. pa.' },
   { k: 'ぴ', r: 'pi', hook: 'ひ with a small circle: the h sound becomes p. pi.' },
   { k: 'ぷ', r: 'pu', hook: 'ふ with a small circle: the h sound becomes p. pu.' },
   { k: 'ぺ', r: 'pe', hook: 'へ with a small circle: the h sound becomes p. pe.' },
   { k: 'ぽ', r: 'po', hook: 'ほ with a small circle: the h sound becomes p. po.' }]
];

/** Small ゃ ゅ ょ and っ. They never stand alone: ゃ ゅ ょ join the letter before them, っ doubles the sound after it. */
export const SMALL: Kana[] = [
  { k: 'ゃ', r: 'ya', hook: 'A small や. It joins the letter before it into one sound: き + ゃ = きゃ, kya.' },
  { k: 'ゅ', r: 'yu', hook: 'A small ゆ. It joins the letter before it: し + ゅ = しゅ, shu.' },
  { k: 'ょ', r: 'yo', hook: 'A small よ. It joins the letter before it: ち + ょ = ちょ, cho.' },
  { k: 'っ', r: '(pause)', say: 'the small っ', hook: 'A small つ is not said as tsu. It is a short pause that doubles the next sound: き っ て = kitte.' },
];
/** Letter pairs with a small ゃ ゅ ょ, read as one sound. */
export const COMBOS: Kana[] = [
  { k: 'きゃ', r: 'kya', hook: 'き plus a small ゃ: one quick sound, kya.' },
  { k: 'きゅ', r: 'kyu', hook: 'き plus a small ゅ: one quick sound, kyu.' },
  { k: 'きょ', r: 'kyo', hook: 'き plus a small ょ: one quick sound, kyo.' },
  { k: 'しゃ', r: 'sha', hook: 'し plus a small ゃ: one quick sound, sha.' },
  { k: 'しゅ', r: 'shu', hook: 'し plus a small ゅ: one quick sound, shu.' },
  { k: 'しょ', r: 'sho', hook: 'し plus a small ょ: one quick sound, sho.' },
  { k: 'ちゃ', r: 'cha', hook: 'ち plus a small ゃ: one quick sound, cha.' },
  { k: 'ちゅ', r: 'chu', hook: 'ち plus a small ゅ: one quick sound, chu.' },
  { k: 'ちょ', r: 'cho', hook: 'ち plus a small ょ: one quick sound, cho.' },
  { k: 'にゃ', r: 'nya', hook: 'に plus a small ゃ: one quick sound, nya.' },
  { k: 'にゅ', r: 'nyu', hook: 'に plus a small ゅ: one quick sound, nyu.' },
  { k: 'にょ', r: 'nyo', hook: 'に plus a small ょ: one quick sound, nyo.' },
  { k: 'ひゃ', r: 'hya', hook: 'ひ plus a small ゃ: one quick sound, hya.' },
  { k: 'ひゅ', r: 'hyu', hook: 'ひ plus a small ゅ: one quick sound, hyu.' },
  { k: 'ひょ', r: 'hyo', hook: 'ひ plus a small ょ: one quick sound, hyo.' },
  { k: 'みゃ', r: 'mya', hook: 'み plus a small ゃ: one quick sound, mya.' },
  { k: 'みゅ', r: 'myu', hook: 'み plus a small ゅ: one quick sound, myu.' },
  { k: 'みょ', r: 'myo', hook: 'み plus a small ょ: one quick sound, myo.' },
  { k: 'りゃ', r: 'rya', hook: 'り plus a small ゃ: one quick sound, rya.' },
  { k: 'りゅ', r: 'ryu', hook: 'り plus a small ゅ: one quick sound, ryu.' },
  { k: 'りょ', r: 'ryo', hook: 'り plus a small ょ: one quick sound, ryo.' },
  { k: 'ぎゃ', r: 'gya', hook: 'ぎ plus a small ゃ: one quick sound, gya.' },
  { k: 'ぎゅ', r: 'gyu', hook: 'ぎ plus a small ゅ: one quick sound, gyu.' },
  { k: 'ぎょ', r: 'gyo', hook: 'ぎ plus a small ょ: one quick sound, gyo.' },
  { k: 'じゃ', r: 'ja', hook: 'じ plus a small ゃ: one quick sound, ja.' },
  { k: 'じゅ', r: 'ju', hook: 'じ plus a small ゅ: one quick sound, ju.' },
  { k: 'じょ', r: 'jo', hook: 'じ plus a small ょ: one quick sound, jo.' },
  { k: 'びゃ', r: 'bya', hook: 'び plus a small ゃ: one quick sound, bya.' },
  { k: 'びゅ', r: 'byu', hook: 'び plus a small ゅ: one quick sound, byu.' },
  { k: 'びょ', r: 'byo', hook: 'び plus a small ょ: one quick sound, byo.' },
  { k: 'ぴゃ', r: 'pya', hook: 'ぴ plus a small ゃ: one quick sound, pya.' },
  { k: 'ぴゅ', r: 'pyu', hook: 'ぴ plus a small ゅ: one quick sound, pyu.' },
  { k: 'ぴょ', r: 'pyo', hook: 'ぴ plus a small ょ: one quick sound, pyo.' }
];
/** Katakana: the same sounds as hiragana, in a sharper, straighter hand. Used for words from other languages, names and emphasis. */
export const kata = (s: string) => s.replace(/[ぁ-ゖ]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x60));
export const hira = (s: string) => s.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
export const KROWS: Kana[][] = [
  [{ k: 'ア', r: 'a', hook: 'An axe swinging down from the top left.', like: 'マ' },
   { k: 'イ', r: 'i', hook: 'A person leaning on a post: "Easy".' },
   { k: 'ウ', r: 'u', hook: 'Like う, but with a straight wall on each side.', like: 'ワ' },
   { k: 'エ', r: 'e', hook: 'An I-beam lying flat: an "elevator" girder.' },
   { k: 'オ', r: 'o', hook: 'A cross with a slash. An oar with a handle.' }],
  [{ k: 'カ', r: 'ka', hook: 'Just like か, without the little chip.' },
   { k: 'キ', r: 'ki', hook: 'Like き without the bottom curl: a plain key.' },
   { k: 'ク', r: 'ku', hook: 'A cook’s knife edge bent once.', like: 'ケ' },
   { k: 'ケ', r: 'ke', hook: 'Like ク, but the long stroke runs on past the corner: a ‘K’ on its side.', like: 'ク' },
   { k: 'コ', r: 'ko', hook: 'A corner of a box: two straight sides.', like: 'ユ' }],
  [{ k: 'サ', r: 'sa', hook: 'Like さ, made of three straight lines.' },
   { k: 'シ', r: 'shi', hook: 'Two drops and a stroke rising up from the bottom left: a smiling face looking up. Its rival ツ looks down.', like: 'ツ' },
   { k: 'ス', r: 'su', hook: 'A person running with one leg kicked out.', like: 'ヌ' },
   { k: 'セ', r: 'se', hook: 'Like せ, with the hook folded back.' },
   { k: 'ソ', r: 'so', hook: 'One drop and a long stroke falling from the top: like ツ with one drop.', like: 'ン' }],
  [{ k: 'タ', r: 'ta', hook: 'Like ク with a small line inside.', like: 'ク' },
   { k: 'チ', r: 'chi', hook: 'A tall cheerleader with arms out.', like: 'テ' },
   { k: 'ツ', r: 'tsu', hook: 'Three strokes; the long one falls from the top right. Like シ, but the drops sit on top.', like: 'シ' },
   { k: 'テ', r: 'te', hook: 'A T with a short roof on top: a telegraph pole.', like: 'チ' },
   { k: 'ト', r: 'to', hook: 'A totem post with one branch.' }],
  [{ k: 'ナ', r: 'na', hook: 'A cross with a long sweep: a knife on a table.', like: 'メ' },
   { k: 'ニ', r: 'ni', hook: 'Two lines, like the number two. Same as に without the post.' },
   { k: 'ヌ', r: 'nu', hook: 'Like ス with a small extra stroke: noodles on chopsticks.', like: 'ス' },
   { k: 'ネ', r: 'ne', hook: 'A little person with a cap on: neko in disguise.' },
   { k: 'ノ', r: 'no', hook: 'One sweep down to the left: a firm "no".' }],
  [{ k: 'ハ', r: 'ha', hook: 'Two lines spreading out: "ha ha" with arms open.' },
   { k: 'ヒ', r: 'hi', hook: 'A heel with a short spur on the side.' },
   { k: 'フ', r: 'fu', hook: 'One stroke across and down: like a corner of Mount Fuji.', like: 'ワ' },
   { k: 'ヘ', r: 'he', hook: 'Exactly like へ: the same low hill.' },
   { k: 'ホ', r: 'ho', hook: 'A cross with two small legs: like the post in ほ.' }],
  [{ k: 'マ', r: 'ma', hook: 'A mama’s nose, seen from the side.', like: 'ア' },
   { k: 'ミ', r: 'mi', hook: 'Three short strokes slanting down: three "me"s.' },
   { k: 'ム', r: 'mu', hook: 'A cow’s face: "moo".' },
   { k: 'メ', r: 'me', hook: 'An X crossed out: "me? no".', like: 'ナ' },
   { k: 'モ', r: 'mo', hook: 'Like も without the curl.' }],
  [{ k: 'ヤ', r: 'ya', hook: 'Like や: a yak’s horn.' },
   { k: 'ユ', r: 'yu', hook: 'A U-shaped hook on a floor.', like: 'コ' },
   { k: 'ヨ', r: 'yo', hook: 'A backwards E: three yo-yo strings.' }],
  [{ k: 'ラ', r: 'ra', hook: 'Like フ with a lid on top.', like: 'ヲ' },
   { k: 'リ', r: 'ri', hook: 'Two reeds, just like り.' },
   { k: 'ル', r: 'ru', hook: 'Two roots, one kicking up.', like: 'レ' },
   { k: 'レ', r: 're', hook: 'One stroke down and up: a check mark.', like: 'ル' },
   { k: 'ロ', r: 'ro', hook: 'A square box: a road sign.' }],
  [{ k: 'ワ', r: 'wa', hook: 'Like ウ without the top stroke: a wide cup.', like: 'ウ' },
   { k: 'ヲ', r: 'o', say: 'o (the grammar marker)', hook: 'Like フ with a line through: the katakana grammar marker, said "o". Rare.', like: 'ラ' },
   { k: 'ン', r: 'n', hook: 'One drop and a stroke rising from the bottom left: like シ with one drop.', like: 'ソ' }],
];
/** Marked katakana, made from the hiragana ones: the hook explains the mark. */
export const KMARKED: Kana[][] = MARKED.map((r) => r.map((x) => ({ ...x, k: kata(x.k), hook: x.hook.replace(/^(.)/, (c) => kata(c)) })));
export const KSMALL: Kana[] = SMALL.map((x) => ({ ...x, k: kata(x.k), say: x.say && kata(x.say), hook: x.hook.replace(/[ぁ-ゖ]/g, (c) => kata(c)) }));
export const KCOMBOS: Kana[] = COMBOS.map((x) => ({ ...x, k: kata(x.k), hook: x.hook.replace(/[ぁ-ゖ]/g, (c) => kata(c)) }));
/** The long mark ー: it stretches the vowel before it. */
export const LONG: Kana = { k: 'ー', r: '(long)', say: 'the long mark ー', hook: 'A plain line that makes the sound before it twice as long: ケーキ = kēki. Written down the page, it turns to run downward.' };
export const KALL: Kana[] = KROWS.flat();
/** Kanji, in the order the course teaches them. r is the reading used in the words taught with it. */
export const KANJI: Kana[] = [
  { k: '一', r: 'ichi', mean: 'one', line: 'num1', hook: 'One line: one.' },
  { k: '二', r: 'ni', mean: 'two', line: 'num2', hook: 'Two lines: two. The lower line is longer.', like: '三' },
  { k: '三', r: 'san', mean: 'three', line: 'num3', hook: 'Three lines: three. The middle one is the shortest.', like: '二' },
  { k: '四', r: 'yon', mean: 'four', line: 'num4', hook: 'A window with two legs inside: four corners, four panes.' },
  { k: '五', r: 'go', mean: 'five', line: 'num5', hook: 'A lid, a post bent like a 5, and a floor.' },
  { k: '六', r: 'roku', mean: 'six', line: 'num6', hook: 'A hat on top and two legs below: a person standing at six feet.' },
  { k: '七', r: 'nana', mean: 'seven', line: 'num7', hook: 'An upside-down 7 with a line through it.', like: '十' },
  { k: '八', r: 'hachi', mean: 'eight', line: 'num8', hook: 'Two strokes spreading out like the bottom of an 8.' },
  { k: '九', r: 'kyū', mean: 'nine', line: 'num9', hook: 'A bent arm with a hook: the 9 kicking out.' },
  { k: '十', r: 'jū', mean: 'ten', line: 'num10', hook: 'A plus sign: ten fingers crossed.', like: '七' },
  { k: '百', r: 'hyaku', mean: 'hundred', line: 'n_100', hook: 'One (一) on top of white (白): a hundred white petals.' },
  { k: '千', r: 'sen', mean: 'thousand', line: 'n_1000', hook: 'Ten (十) with a slash on top: a thousand is ten times more.', like: '十' },
  { k: '万', r: 'man', mean: 'ten thousand', line: 'n_10000', hook: 'A roof with a hook hanging down: ten thousand under one roof.' },
  { k: '円', r: 'en', mean: 'yen; circle', line: 's_500en', hook: 'A coin purse, open at the bottom: yen.' },
  { k: '時', r: 'ji', mean: 'time; o’clock', line: 's_3ji', hook: 'The sun (日) on the left and a temple (寺) on the right: the temple bell tells the time.' },
  { k: '日', r: 'nichi', mean: 'day; sun', line: 'k_nichi', hook: 'A window with the sun shining through it: a day.' },
  { k: '本', r: 'hon', mean: 'book; origin', line: 'hon', hook: 'A tree with a mark at its roots: where things begin. Books were once made from trees.' },
  { k: '人', r: 'hito', mean: 'person', line: 'hito', hook: 'Two legs walking: a person.' },
  { k: '上', r: 'ue', mean: 'up; above', line: 'ue', hook: 'A post on the ground with a flag pointing up: above.', like: '下' },
  { k: '下', r: 'shita', mean: 'down; below', line: 'shita', hook: 'A ceiling with something hanging down from it: below.', like: '上' },
  { k: '中', r: 'naka', mean: 'middle; inside', line: 'naka', hook: 'A box with a line straight through the middle: inside.' },
  { k: '月', r: 'tsuki', mean: 'moon; month', line: 'k_tsuki', hook: 'A crescent moon standing up, with two lines of light across it.' },
  { k: '火', r: 'hi', mean: 'fire', line: 'k_hi', hook: 'A person with sparks flying off both sides: fire.' },
  { k: '水', r: 'mizu', mean: 'water', line: 'mizu', hook: 'A stream down the middle, with drops splashing out to both sides.' },
  { k: '木', r: 'ki', mean: 'tree', line: 'k_ki', hook: 'A trunk with branches across and roots spreading below: a tree.', like: '本' },
  { k: '金', r: 'kin', mean: 'gold; money', line: 'k_kin', hook: 'A roof over nuggets of gold buried in the earth.' },
  { k: '土', r: 'tsuchi', mean: 'earth; soil', line: 'k_tsuchi', hook: 'A sprout pushing up out of the ground: earth.', like: '上' },
  { k: '大', r: 'dai', mean: 'big', line: 'k_dai', hook: 'A person standing with arms stretched wide: this big.' },
  { k: '小', r: 'shō', mean: 'small', line: 'k_shou', hook: 'A tiny hook with two small drops beside it: small.' },
  { k: '山', r: 'yama', mean: 'mountain', line: 'yama', hook: 'Three peaks, the middle one tallest: a mountain.' },
  { k: '川', r: 'kawa', mean: 'river', line: 'k_kawa', hook: 'Three lines of water flowing down: a river.' },
  { k: '天', r: 'ten', mean: 'sky; heaven', line: 'k_ten', hook: 'A person (大) with a line above their head: the sky.', like: '大' },
  { k: '口', r: 'kuchi', mean: 'mouth', line: 'kuchi', hook: 'An open mouth, drawn as a square.' },
  { k: '女', r: 'onna', mean: 'woman', line: 'k_onna', hook: 'A figure kneeling with crossed arms: woman. You see it on toilet doors.' },
  { k: '男', r: 'otoko', mean: 'man', line: 'k_otoko', hook: 'A rice field on top and power below: the man who works the field.' },
  { k: '子', r: 'ko', mean: 'child', line: 'k_ko', hook: 'A baby wrapped up, with its arms out: child.' },
  { k: '今', r: 'ima', mean: 'now', line: 'k_ima', hook: 'A roof over one moment: now, under this roof.' },
  { k: '私', r: 'watashi', mean: 'I; private', line: 'watashi', hook: 'A stalk of grain and my own elbow: mine, I.' },
  { k: '何', r: 'nan', mean: 'what', line: 'k_nan', hook: 'A person beside a box with a hook: what is in it?' },
];
export const ALL: Kana[] = ROWS.flat();
export const EVERYKANA: Kana[] = [...ALL, ...MARKED.flat(), ...SMALL, ...COMBOS, ...KALL, ...KMARKED.flat(), ...KSMALL, ...KCOMBOS, LONG, ...KANJI];
export const kanaOf = (k: string) => EVERYKANA.find((x) => x.k === k)!;
export const ROW_NAMES = ['vowels', 'k row', 's row', 't row', 'n row', 'h row', 'm row', 'y row', 'r row', 'w row and n'];
/** Is this letter katakana? (ー counts as katakana.) */
export const isKata = (k: string) => /[ァ-ヶー]/.test(k);
/** Is this a kanji? */
export const isKanji = (k: string) => /[\u4e00-\u9fff]/.test(k);

/** Sounds that are easy to mix up by ear, with what to listen for. Hiragana pairs; katakana use the same pairs.
 * scripts/voice.py checks that each pair's recordings sound clearly different. */
export const SOUNDALIKE: [string, string, string][] = [
  ['え', 'へ', 'へ starts with a soft puff of breath, like the h in "hen". え starts straight on the vowel.'],
  ['あ', 'は', 'は starts with a puff of breath: "ha". あ is the open vowel on its own.'],
  ['い', 'ひ', 'ひ starts with a light hiss, like the h in "huge". い has no hiss.'],
  ['お', 'ほ', 'ほ starts with a breath: "ho". お is the round vowel on its own.'],
  ['う', 'ふ', 'ふ is a soft blow through slightly rounded lips, between f and h. う has no air before it.'],
  ['し', 'ち', 'ち starts with a tiny t: "chi", like the ch in "cheese". し flows straight in: "shi".'],
  ['す', 'つ', 'つ starts with a t: "tsu", like the end of "cats". す is a plain hiss: "su".'],
  ['か', 'が', 'が is voiced: your throat buzzes on the g. か is quiet before the vowel.'],
  ['き', 'ぎ', 'ぎ is voiced: your throat buzzes. き has a crisp, quiet k.'],
  ['さ', 'ざ', 'ざ buzzes like the z in "zoo". さ is a quiet s.'],
  ['た', 'だ', 'だ is voiced, like the d in "dot". た is a crisp, quiet t.'],
  ['ら', 'だ', 'ら is one light flick of the tongue, softer than d. だ is a full, firm d.'],
  ['ぬ', 'む', 'ぬ starts with the tongue up behind the teeth (n). む starts with the lips closed (m).'],
];
/** The sound-alike pair (if any) for a letter, with the tip. */
export const soundAlike = (k: string): { other: string; tip: string }[] => {
  const kt = isKata(k), h = hira(k);
  return SOUNDALIKE.filter(([a, b]) => a === h || b === h).map(([a, b, tip]) => ({ other: kt ? kata(a === h ? b : a) : a === h ? b : a, tip: kt ? tip.replace(/[ぁ-ゖ]/g, (c) => kata(c)) : tip }));
};
