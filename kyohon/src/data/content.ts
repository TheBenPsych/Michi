import LINES from './lines.json';
import type { Tag } from '../engine';
export interface Line { ja: string; tts: string; en: string; chunks: string[][]; heard: string[]; voices: string[] }
export const L = LINES as Record<string, Line>;
export type Scene = 'morning' | 'day' | 'evening' | 'gift' | 'excuse' | 'house' | 'blue' | 'station' | 'face' | 'red' | 'pond' | 'sign'
  | 'sushi' | 'umbrella' | 'chair' | 'meet' | 'octopus' | 'mouth' | 'hand' | 'desk' | 'me' | 'student' | 'teacher' | 'noren'
  | 'cat' | 'dog' | 'meat' | 'crab' | 'flower' | 'person' | 'boat' | 'star' | 'yes' | 'no' | 'ear' | 'peach' | 'insect' | 'nametag' | 'catcafe'
  | 'mountain' | 'snow' | 'sakura' | 'cake' | 'yu' | 'num1' | 'num2' | 'num3' | 'num4' | 'num5' | 'num6' | 'num7' | 'num8' | 'num9' | 'num10'
  | 'key' | 'water' | 'map' | 'wind' | 'phone' | 'friends' | 'bag' | 'soba' | 'pencil' | 'walk' | 'tempura' | 'clock' | 'sobaya'
  | 'doctor' | 'train' | 'photo' | 'calendar' | 'stamp' | 'magazine' | 'school' | 'mother' | 'father' | 'brother' | 'sister' | 'family' | 'postbox'
  | 'shirt' | 'juice' | 'chocolate' | 'bed' | 'cup' | 'cookie' | 'football' | 'metoo' | 'notmine' | 'agree' | 'menusign' | 'picnic'
  | 'game' | 'gum' | 'cheese' | 'dessert' | 'tv' | 'bus' | 'door' | 'pen' | 'bread' | 'deptstore' | 'piano' | 'toilet' | 'shopwelcome' | 'handover' | 'bakery' | 'toiletsign'
  | 'camera' | 'hotel' | 'towel' | 'wine' | 'ramen' | 'restaurant' | 'melon' | 'pricey' | 'coins' | 'notes' | 'pricetag' | 'ramensign' | 'till'
  | 'test' | 'taxi' | 'sweater' | 'notebook' | 'tie' | 'tennis' | 'coffee' | 'heart' | 'heater' | 'memo' | 'ham' | 'platform' | 'taxisign' | 'stationery' | 'whichone'
  | 'cafe' | 'cocoa' | 'kiwi' | 'icecream' | 'ski' | 'sauce' | 'yum' | 'cakesign' | 'menu' | 'pointing';

export interface Phrase { id: string; scene: Scene; when: string; cue: string }
export const PHRASES: Phrase[] = [
  { id: 'ohayo', scene: 'morning', when: 'In the morning', cue: 'It is morning. Greet someone.' },
  { id: 'konnichiwa', scene: 'day', when: 'During the day', cue: 'It is the middle of the day. Greet someone.' },
  { id: 'konbanwa', scene: 'evening', when: 'In the evening', cue: 'It is evening. Greet someone.' },
  { id: 'arigato', scene: 'gift', when: 'Someone gives you something', cue: 'Someone hands you a gift. Thank them.' },
  { id: 'sumimasen', scene: 'excuse', when: 'To get attention or apologise', cue: 'You need to get past someone. What do you say?' },
  { id: 'hajimemashite', scene: 'meet', when: 'Meeting someone for the first time', cue: 'You meet someone for the first time. What do you say first?' },
  { id: 'irasshaimase', scene: 'shopwelcome', when: 'Shop staff greeting you as you come in', cue: 'You work in a shop. A customer walks in. Greet them.' },
  { id: 's_douzo', scene: 'handover', when: 'Handing something to someone', cue: 'You hand a customer their change. What do you say?' },
  { id: 'yoroshiku', scene: 'meet', when: 'After you introduce yourself', cue: 'You have just said your name to someone new. How do you finish?' },
];
export const phrase = (id: string) => PHRASES.find((p) => p.id === id)!;

/** step is the course-wide step number (1-based) that introduces the word. mixed: has letters not taught yet, so it is always shown with romaji and never spelled. */
export interface Word { id: string; scene: Scene; step: number; mixed?: boolean }
export const WORDS: Word[] = [
  { id: 'ie', scene: 'house', step: 2 }, { id: 'ao', scene: 'blue', step: 2 },
  { id: 'eki', scene: 'station', step: 4 }, { id: 'kao', scene: 'face', step: 4 }, { id: 'aka', scene: 'red', step: 4 }, { id: 'ike', scene: 'pond', step: 4 },
  { id: 'sushi', scene: 'sushi', step: 6 }, { id: 'kasa', scene: 'umbrella', step: 6 }, { id: 'isu', scene: 'chair', step: 6 }, { id: 'asa', scene: 'morning', step: 6 },
  { id: 'tako', scene: 'octopus', step: 8 }, { id: 'kuchi', scene: 'mouth', step: 8 }, { id: 'te', scene: 'hand', step: 8 }, { id: 'tsukue', scene: 'desk', step: 8 },
  { id: 'watashi', scene: 'me', step: 9, mixed: true }, { id: 'gakusei', scene: 'student', step: 9, mixed: true }, { id: 'sensei', scene: 'teacher', step: 9, mixed: true },
  { id: 'neko', scene: 'cat', step: 11 }, { id: 'inu', scene: 'dog', step: 11 }, { id: 'niku', scene: 'meat', step: 11 }, { id: 'kani', scene: 'crab', step: 11 },
  { id: 'hana', scene: 'flower', step: 12 }, { id: 'hito', scene: 'person', step: 12 }, { id: 'fune', scene: 'boat', step: 12 }, { id: 'hoshi', scene: 'star', step: 12 },
  { id: 'hai', scene: 'yes', step: 13 }, { id: 'iie', scene: 'no', step: 13 },
  { id: 'mimi', scene: 'ear', step: 14 }, { id: 'momo', scene: 'peach', step: 14 }, { id: 'mushi', scene: 'insect', step: 14 }, { id: 'namae', scene: 'nametag', step: 14 },
  { id: 'yama', scene: 'mountain', step: 16 }, { id: 'yuki', scene: 'snow', step: 16 }, { id: 'yoru', scene: 'evening', step: 16 }, { id: 'sakura', scene: 'sakura', step: 16 },
  { id: 'num1', scene: 'num1', step: 17 }, { id: 'num2', scene: 'num2', step: 17 }, { id: 'num3', scene: 'num3', step: 17 }, { id: 'num4', scene: 'num4', step: 17 }, { id: 'num5', scene: 'num5', step: 17, mixed: true },
  { id: 'num6', scene: 'num6', step: 18 }, { id: 'num7', scene: 'num7', step: 18 }, { id: 'num8', scene: 'num8', step: 18 }, { id: 'num9', scene: 'num9', step: 18, mixed: true }, { id: 'num10', scene: 'num10', step: 18, mixed: true },
  { id: 'kagi', scene: 'key', step: 21 }, { id: 'mizu', scene: 'water', step: 21 }, { id: 'chizu', scene: 'map', step: 21 }, { id: 'kaze', scene: 'wind', step: 21 },
  { id: 'denwa', scene: 'phone', step: 22 }, { id: 'tomodachi', scene: 'friends', step: 22 }, { id: 'kaban', scene: 'bag', step: 22 }, { id: 'soba', scene: 'soba', step: 22 },
  { id: 'enpitsu', scene: 'pencil', step: 23 }, { id: 'sanpo', scene: 'walk', step: 23 }, { id: 'tenpura', scene: 'tempura', step: 23 },
  { id: 'gozen', scene: 'morning', step: 24 }, { id: 'gogo', scene: 'day', step: 24 },
  { id: 'isha', scene: 'doctor', step: 26 }, { id: 'densha', scene: 'train', step: 26 }, { id: 'shashin', scene: 'photo', step: 26 }, { id: 'kyou', scene: 'calendar', step: 26 },
  { id: 'kitte', scene: 'stamp', step: 27 }, { id: 'zasshi', scene: 'magazine', step: 27 }, { id: 'gakkou', scene: 'school', step: 27 },
  { id: 'keeki', scene: 'cake', step: 36 }, { id: 'kokoa', scene: 'cocoa', step: 36 }, { id: 'kiwi', scene: 'kiwi', step: 36 },
  { id: 'aisu', scene: 'icecream', step: 38 }, { id: 'sukii', scene: 'ski', step: 38 }, { id: 'soosu', scene: 'sauce', step: 38 }, { id: 'oishii', scene: 'yum', step: 38 },
  { id: 'tesuto', scene: 'test', step: 40 }, { id: 'takushii', scene: 'taxi', step: 40 }, { id: 'seetaa', scene: 'sweater', step: 40 },
  { id: 'nooto', scene: 'notebook', step: 41 }, { id: 'nekutai', scene: 'tie', step: 41 }, { id: 'tenisu', scene: 'tennis', step: 41 },
  { id: 'koohii', scene: 'coffee', step: 43 }, { id: 'haato', scene: 'heart', step: 43 }, { id: 'hiitaa', scene: 'heater', step: 43 },
  { id: 'memo', scene: 'memo', step: 44 }, { id: 'hamu', scene: 'ham', step: 44 }, { id: 'hoomu', scene: 'platform', step: 44 },
  { id: 'kamera', scene: 'camera', step: 46 }, { id: 'hoteru', scene: 'hotel', step: 46 }, { id: 'taoru', scene: 'towel', step: 46 },
  { id: 'wain', scene: 'wine', step: 47 }, { id: 'raamen', scene: 'ramen', step: 47 }, { id: 'resutoran', scene: 'restaurant', step: 47 }, { id: 'meron', scene: 'melon', step: 47 },
  { id: 'takai', scene: 'pricey', step: 50 },
  { id: 'geemu', scene: 'game', step: 52 }, { id: 'gamu', scene: 'gum', step: 52 }, { id: 'chiizu', scene: 'cheese', step: 52 },
  { id: 'dezaato', scene: 'dessert', step: 53 }, { id: 'terebi', scene: 'tv', step: 53 }, { id: 'basu', scene: 'bus', step: 53 }, { id: 'doa', scene: 'door', step: 53 },
  { id: 'pen', scene: 'pen', step: 54 }, { id: 'pan', scene: 'bread', step: 54 }, { id: 'depaato', scene: 'deptstore', step: 54 }, { id: 'piano', scene: 'piano', step: 54 },
  { id: 'toire', scene: 'toilet', step: 55 },
  { id: 'shatsu', scene: 'shirt', step: 58 }, { id: 'juusu', scene: 'juice', step: 58 }, { id: 'menyuu', scene: 'menu', step: 58 }, { id: 'chokoreeto', scene: 'chocolate', step: 58 },
  { id: 'beddo', scene: 'bed', step: 59 }, { id: 'kappu', scene: 'cup', step: 59 }, { id: 'kukkii', scene: 'cookie', step: 59 }, { id: 'sakkaa', scene: 'football', step: 59 },
  { id: 'okaasan', scene: 'mother', step: 28 }, { id: 'otousan', scene: 'father', step: 28 }, { id: 'oniisan', scene: 'brother', step: 28 }, { id: 'oneesan', scene: 'sister', step: 28 },
];
export const word = (id: string) => WORDS.find((w) => w.id === id)!;

/** A grammar point: a short note, and example sentences (line ids) used for study, practice and tests. */
export interface Grammar { id: string; title: string; pattern: string; note: string; more: string; examples: string[] }
export const GRAMMAR: Grammar[] = [
  { id: 'desu', title: 'X です · it is X, I am X', pattern: '[thing or name] です',
    note: 'Put です (desu) after a word to say “it is” or “I am”. Japanese often leaves out who or what, because it is clear from the situation.',
    more: 'The u at the end of desu is very soft, so it sounds like “dess”. です does not change for I, you, he or it, or for one or many.',
    examples: ['s_sushi', 's_kasa', 's_isu', 's_tako', 's_tsukue', 's_kato', 's_mika'] },
  { id: 'wa', title: 'X は Y です · X is Y', pattern: '[topic] は [description] です',
    note: 'は marks what you are talking about, the topic. In this job it is read wa, not ha. わたしは がくせいです means “I am a student”.',
    more: 'The letter は is ha in every other word, for example in はじめまして. Only the topic marker is read wa. Once the topic is clear, Japanese speakers drop it: just がくせいです.',
    examples: ['s_wgaku', 's_wsensei', 's_wmika', 's_katosensei'] },
  { id: 'ka', title: '… ですか · questions', pattern: '[sentence] か',
    note: 'To ask a question, put か (ka) at the end of the sentence. There is no change in word order, and the voice rises a little at the end.',
    more: 'Answer with はい (yes) or いいえ (no), then the sentence: はい、がくせいです. Written Japanese often uses no question mark at all, because か already shows it is a question.',
    examples: ['s_neko_ka', 's_inu_ka', 's_gaku_ka', 's_hai_gaku', 's_iie_sensei', 's_hai_neko', 's_iie_inu'] },
  { id: 'nan', title: 'なんですか · what is it?', pattern: '[topic] は なんですか',
    note: 'なん (nan) means “what”. Put it where the answer will go: なんですか, “what is it?”. The answer has the same shape: ももです.',
    more: 'Before です the word for what is said なん. You will meet its other form, なに, later. おなまえ is “name” with the polite お in front, used for someone else’s name, never your own.',
    examples: ['s_nan', 's_onamae', 's_momo_desu', 's_mushi_desu', 's_namae_mika'] },
  { id: 'num', title: 'Numbers 11 to 99', pattern: '[tens] じゅう [ones]',
    note: 'Bigger numbers are built like sums. 11 is じゅう いち (ten one), 20 is に じゅう (two ten), and 35 is さん じゅう ご (three ten five).',
    more: 'Nothing new to learn after ten: every number up to 99 is made from the ten words you know. 4 is usually よん and 7 usually なな in bigger numbers.',
    examples: ['n_11', 'n_20', 'n_35', 'n_47', 'n_99'] },
  { id: 'sai', title: '… さい · years old', pattern: '[number] さいです',
    note: 'Add さい (sai) to a number for age: にじゅうご さいです, “I am 25”. To ask, use なん: なんさいですか, “how old are you?”.',
    more: 'A few ages change their sound: 1 is いっさい, 8 is はっさい, 10 and 20 years are じゅっさい and はたち. Those come later; the ages here are all regular.',
    examples: ['s_nansai', 's_25sai', 's_19sai', 's_32sai', 's_mika_sai'] },
  { id: 'ji', title: '… じ · o’clock', pattern: '[ごぜん / ごご] [number] じ [はん] です',
    note: 'Add じ (ji) to a number for the hour: さんじです, “it is three o’clock”. Add はん for half past, and put ごぜん (a.m.) or ごご (p.m.) in front.',
    more: 'Three hours have their own sound: 4 o’clock is よじ, 7 is しちじ and 9 is くじ. To ask the time, say なんじですか.',
    examples: ['s_nanji', 's_3ji', 's_4ji', 's_9jihan', 's_gogo2ji', 's_gozen10', 's_gogo7han'] },
  { id: 'long', title: 'Long sounds', pattern: 'おかあさん · おとうさん · おにいさん · おねえさん',
    note: 'A vowel letter after a sound makes it long: か + あ is kā, held for two beats. Length changes meaning, so hold it fully.',
    more: 'Long o is usually written with う (おとうさん, がっこう), and long e usually with い (せんせい). Romaji shows long vowels with a line: ō, ē.',
    examples: [] },
  { id: 'no', title: 'A の B · B of A, A’s B', pattern: '[owner or kind] の [thing]',
    note: 'の (no) joins two nouns. The first one says whose or what kind: わたしの かばん, “my bag”; にほんごの せんせい, “a Japanese teacher”.',
    more: 'The order is the opposite of English “of”: the owner comes first. To ask whose, use だれの (dare no, “whose”). にほんご means the Japanese language.',
    examples: ['s_watashino', 's_nihongono', 's_dareno', 's_mikano', 's_tomodachino', 's_gakkouno'] },
];
GRAMMAR.push(
  { id: 'kata', title: 'Katakana', pattern: 'The second alphabet: same sounds, new letters',
    note: 'Katakana is the second alphabet. It has the same 46 sounds as hiragana, written with sharper, straighter strokes. It is used mainly for words from other languages, like kēki (cake) and aisu (ice cream).',
    more: 'Japanese also uses katakana for foreign names, brand names, and to make a word stand out, the way English uses capitals. A few letters look like their hiragana twin; most do not, so each one gets its own memory hook.',
    examples: [] },
  { id: 'kore', title: 'これ, それ, あれ · this, that', pattern: 'これ / それ / あれ は X です',
    note: 'これ (kore) is something near you, それ (sore) is something near the person you talk to, and あれ (are) is something far from you both. どれ (dore) asks “which one?”.',
    more: 'They stand on their own like nouns: これは ケーキです, “this is cake”. The same こ, そ, あ, ど pattern comes back in many words you will meet soon.',
    examples: ['s_kore_keeki', 's_sore_kokoa', 's_are_eki', 's_kore_nan', 's_kore_kaban', 's_are_dare'] },
  { id: 'kono', title: 'この, その, あの + thing', pattern: 'この / その / あの [thing]',
    note: 'これ, それ and あれ stand alone. To put a thing after them, use この, その and あの: このケーキ, “this cake”; あのひと, “that person over there”. どの asks “which?”.',
    more: 'Near me, near you, far from us both: the same idea as これ, それ, あれ. To say “mine”, drop the thing: このかさは わたしのです, “this umbrella is mine”.',
    examples: ['s_kono_keeki', 's_sono_nooto', 's_ano_hito', 's_dono_seetaa', 's_kono_kasa'] },
  { id: 'hyaku', title: 'Hundreds · ひゃく', pattern: '[number] ひゃく',
    note: 'ひゃく (hyaku) is a hundred. 200 is にひゃく, 500 is ごひゃく: the number, then ひゃく. 450 is よんひゃく ごじゅう.',
    more: 'Three hundreds change their sound: 300 is さんびゃく, 600 is ろっぴゃく and 800 is はっぴゃく. A plain 100 is just ひゃく, never いちひゃく.',
    examples: ['n_100', 'n_300', 'n_600', 'n_800', 'n_450'] },
  { id: 'sen', title: 'Thousands · せん, and まん', pattern: '[number] せん · いちまん',
    note: 'せん (sen) is a thousand: 2000 is にせん, 5000 is ごせん. 3000 is さんぜん and 8000 is はっせん. A plain 1000 is just せん.',
    more: 'Japanese counts in ten-thousands: 10,000 is いちまん (one man), not “ten thousand”. 1500 is せん ごひゃく: thousands first, then hundreds, then the rest.',
    examples: ['n_1000', 'n_3000', 'n_8000', 'n_10000', 'n_1500'] },
  { id: 'ikura', title: 'いくらですか · how much?', pattern: '[thing] は いくらですか · [price] えんです',
    note: 'いくら (ikura) means “how much”. このカメラは いくらですか: “how much is this camera?” The answer puts えん (yen) after the number: さんぜんえんです.',
    more: 'Prices are often written with the sign ¥ or the kanji 円, both read えん. When something costs a lot, you can say たかいです, “it is expensive”.',
    examples: ['s_ikura', 's_500en', 's_kamera_ikura', 's_3000en', 's_raamen_800', 's_wain_ikura', 's_1500en'] },
  { id: 'koko', title: 'ここ, そこ, あそこ · here, there', pattern: '[thing] は どこですか · ここ / そこ / あそこ です',
    note: 'ここ (koko) is here, near me; そこ (soko) is there, near you; あそこ (asoko) is over there, away from us both. どこ (doko) asks “where?”: トイレは どこですか.',
    more: 'The same こ, そ, あ, ど as これ and この. To answer, swap どこ for the place: あそこです. Pointing with an open hand is politer than pointing with one finger.',
    examples: ['s_toire_doko', 's_asoko', 's_koko_depaato', 's_basu_soko', 's_pan_doko', 's_koko'] },
  { id: 'kudasai', title: 'X を ください · X, please', pattern: '[thing] を ください / おねがいします',
    note: 'To ask for something in a shop or café, say the thing, then を ください (o kudasai): コーヒーを ください, “a coffee, please”. を is read o.',
    more: 'を おねがいします means the same and is a little softer; you know おねがいします from よろしく おねがいします. じゃあ (jā) at the start means “right then”, when you have decided.',
    examples: ['s_kore_kudasai', 's_koohii_kudasai', 's_pen_onegai', 's_jaa_kudasai'] },
  { id: 'mo', title: 'X も · X too', pattern: '[thing or person] も …',
    note: 'も (mo) means “too” or “also”. It takes the place of は or を: わたしも がくせいです, “I am a student too”; これも ください, “this too, please”.',
    more: 'Never put は and も together: わたしは も is wrong, just わたしも. In a negative sentence も means “either”: わたしも がくせいじゃないです, “I am not a student either”.',
    examples: ['s_watashi_mo', 's_kore_mo', 's_juusu_mo', 's_aya_mo'] },
  { id: 'janai', title: '… じゃないです · is not', pattern: '[thing] じゃないです',
    note: 'To say something is not so, swap です for じゃないです (ja nai desu): がくせいじゃないです, “I am not a student”. Answer いいえ, then the negative.',
    more: 'In writing and formal speech you will also see ではありません, which means the same. じゃないです is what people actually say day to day.',
    examples: ['s_janai', 's_gaku_janai', 's_koohii_janai'] },
  { id: 'ne', title: '… ね and … よ', pattern: '… ですね · … ですよ',
    note: 'ね (ne) at the end asks the listener to agree: おいしいですね, “it is delicious, isn’t it?”. よ (yo) tells them something they may not know: たかいですよ, “it is expensive, you know”.',
    more: 'ね is friendly and very common; そうですね, “that’s right”, is one of the most used phrases in Japanese. Use よ gently: too much can sound pushy.',
    examples: ['s_oishii_ne', 's_takai_yo', 's_sou_desu_ne', 's_menyuu_yo'] },
);
export const grammar = (id: string) => GRAMMAR.find((g) => g.id === id)!;

export interface Step {
  title: string; sub: string; mins: number; can: string; story: string; next: string;
  /** Every kana the learner is expected to know once the step is finished. */
  kana: string;
  /** Items introduced in this step (k: kana, w: word, p: phrase, g: grammar), for the pacing check and the "last time" look-back. */
  items: string[];
  scene: Scene; tags: Tag[];
}
export interface Chapter { title: string; can: string; story: string; cover: Scene; sign?: { scene: Scene; title: string; text: string }; steps: Step[] }

const K1 = 'あいうえおかきくけこ', K2 = K1 + 'さしすせそ', K3 = K2 + 'たちつてと', K4 = K3 + 'なにぬねの', K5 = K4 + 'はひふへほ', K6 = K5 + 'まみむめも', K7 = K6 + 'やゆよらりるれろ', K8 = K7 + 'わをん', K9 = K8 + 'がぎぐげござじずぜぞ', K10 = K9 + 'だぢづでどばびぶべぼ', K11 = K10 + 'ぱぴぷぺぽ', K12 = K11 + 'ゃゅょ', K13 = K12 + 'っ';
const K14 = K13 + 'アイウエオ', K15 = K14 + 'カキクケコー', K16 = K15 + 'サシスセソ', K17 = K16 + 'タチツテト', K18 = K17 + 'ナニヌネノ', K19 = K18 + 'ハヒフヘホ', K20 = K19 + 'マミムメモ', K21 = K20 + 'ヤユヨラリルレロ', K22 = K21 + 'ワヲン', K23 = K22 + 'ガギグゲゴザジズゼゾ', K24 = K23 + 'ダヂヅデドバビブベボ', K25 = K24 + 'パピプペポ', K26 = K25 + 'ャュョ', K27 = K26 + 'ッ';
const ks = (s: string) => [...s].map((k) => `k:${k}`);
export const CHAPTERS: Chapter[] = [
  { title: 'First words', can: 'greet people, say thank you and excuse me, and read ten letters', cover: 'morning',
    story: 'Mika has just moved to a small street in Tokyo. On her first morning she meets Mr Sato from next door, and has no idea what to say.',
    sign: { scene: 'sign', title: 'You can read this sign', text: 'Station signs in Japan show the name in hiragana. Every letter on this one is yours: あ · お · き. It says Aoki.' },
    steps: [
      { title: 'Hello', sub: 'Three greetings by ear', mins: 5, can: 'You can greet someone at any time of day', story: 'Mika met Mr Sato from next door on her first morning, and managed a polite Ohayō gozaimasu.', next: 'Next: the five vowel sounds, and your first Japanese letters.',
        kana: '', items: ['p:ohayo', 'p:konnichiwa', 'p:konbanwa'], scene: 'morning', tags: ['listen'] },
      { title: 'The five vowels', sub: 'あ い う え お and two words', mins: 8, can: 'You can read and write the five vowels', story: 'Back home, she started on the letters she kept seeing on signs: the five vowels.', next: 'Next: the greetings come back, plus thank you and excuse me.',
        kana: 'あいうえお', items: [...ks('あいうえお'), 'w:ie', 'w:ao'], scene: 'house', tags: ['read'] },
      { title: 'Thank you', sub: 'Greetings again, and two new phrases', mins: 6, can: 'You can thank someone and get their attention', story: 'Mr Sato brought round a small welcome gift. She thanked him properly.', next: 'Next: five more letters, the k row.',
        kana: 'あいうえお', items: ['p:arigato', 'p:sumimasen'], scene: 'gift', tags: ['speak', 'listen'] },
      { title: 'The k row', sub: 'か き く け こ and four words', mins: 10, can: 'You can read and write ten letters', story: 'On the walk to the station, she read her first real words on the signs.', next: 'Next: short exchanges aloud, then the chapter check.',
        kana: K1, items: [...ks('かきくけこ'), 'w:eki', 'w:kao', 'w:aka', 'w:ike'], scene: 'face', tags: ['read'] },
      { title: 'Put it together', sub: 'Speaking and the chapter check', mins: 7, can: '', next: '', story: 'By the end of the week she could greet the whole street, and say thank you and excuse me without thinking.',
        kana: K1, items: [], scene: 'excuse', tags: ['speak', 'read'] },
    ] },
  { title: 'Nice to meet you', can: 'introduce yourself, say what you are, and read twenty letters', cover: 'meet',
    story: 'Mika has signed up for an evening Japanese class near the station. On the first night everyone has to introduce themselves, in Japanese.',
    sign: { scene: 'noren', title: 'You can read this curtain', text: 'Restaurants hang a short cloth curtain over the door, called a noren, with the name or the food on it. This one says すし: sushi is served here.' },
    steps: [
      { title: 'The s row', sub: 'さ し す せ そ and four words', mins: 10, can: 'You can read and write the s row', story: 'Before class she ate at a small sushi bar by the station, and could read the curtain over its door.', next: 'Next: how to say “I am” and “it is”, and meeting someone new.',
        kana: K2, items: [...ks('さしすせそ'), 'w:sushi', 'w:kasa', 'w:isu', 'w:asa'], scene: 'sushi', tags: ['read'] },
      { title: 'Nice to meet you', sub: 'はじめまして, よろしく and です', mins: 9, can: 'You can greet someone new and say who you are', story: 'At the door of the class, the teacher bowed and said Hajimemashite. Katō desu. Mika answered the same way.', next: 'Next: the t row, and four more words.',
        kana: K2, items: ['p:hajimemashite', 'p:yoroshiku', 'g:desu'], scene: 'meet', tags: ['listen', 'speak'] },
      { title: 'The t row', sub: 'た ち つ て と and four words', mins: 10, can: 'You can read and write twenty letters', story: 'The classroom had rows of small desks. Mr Katō wrote the t row on the board.', next: 'Next: わたしは and the words for student and teacher.',
        kana: K3, items: [...ks('たちつてと'), 'w:tako', 'w:kuchi', 'w:te', 'w:tsukue'], scene: 'desk', tags: ['read'] },
      { title: 'I am a student', sub: 'わたしは … です', mins: 9, can: 'You can say what you are, and what someone else is', story: 'Then it was her turn. She stood up, and the words came: わたしは がくせいです.', next: 'Next: the whole introduction aloud, then the chapter check.',
        kana: K3, items: ['w:watashi', 'w:gakusei', 'w:sensei', 'g:wa'], scene: 'student', tags: ['listen', 'speak'] },
      { title: 'Put it together', sub: 'Your introduction and the chapter check', mins: 8, can: '', next: '', story: 'At the station, Mr Sato from next door asked how class went. She told him, in Japanese.',
        kana: K3, items: [], scene: 'teacher', tags: ['speak', 'read'] },
    ] },
  { title: 'Questions', can: 'ask and answer simple questions, ask someone’s name, and read thirty-five letters', cover: 'cat',
    story: 'In the second week of class, Mr Katō stops explaining and starts asking. Every answer has to be in Japanese.',
    sign: { scene: 'catcafe', title: 'You can read this sign', text: 'Cat cafés are popular in Japanese cities: you have a drink while the cats wander about. Many simply hang a sign that says ねこ.' },
    steps: [
      { title: 'The n row', sub: 'な に ぬ ね の and four words', mins: 10, can: 'You can read and write the n row', story: 'On the way to class Mika passed a café full of cats, with a sign she could read.', next: 'Next: the h row.',
        kana: K4, items: [...ks('なにぬねの'), 'w:neko', 'w:inu', 'w:niku', 'w:kani'], scene: 'cat', tags: ['read'] },
      { title: 'The h row', sub: 'は ひ ふ へ ほ and four words', mins: 10, can: 'You can read and write the h row', story: 'Mr Katō drew a boat under the stars on the board and wrote ふね and ほし under it.', next: 'Next: yes, no, and asking questions with か.',
        kana: K5, items: [...ks('はひふへほ'), 'w:hana', 'w:hito', 'w:fune', 'w:hoshi'], scene: 'boat', tags: ['read'] },
      { title: 'Is it a cat?', sub: 'はい, いいえ and か', mins: 9, can: 'You can ask yes-or-no questions and answer them', story: 'He held up pictures and asked: ねこですか? The class answered はい or いいえ.', next: 'Next: the m row, and asking “what is it?”.',
        kana: K5, items: ['w:hai', 'w:iie', 'g:ka'], scene: 'yes', tags: ['listen', 'speak'] },
      { title: 'What is it?', sub: 'ま み む め も and なんですか', mins: 11, can: 'You can ask what something is, and ask someone’s name', story: 'Then a harder one: おなまえは なんですか. Mika knew the answer.', next: 'Next: a short conversation aloud, then the chapter check.',
        kana: K6, items: [...ks('まみむめも'), 'w:mimi', 'w:momo', 'w:mushi', 'w:namae', 'g:nan'], scene: 'nametag', tags: ['read', 'listen'] },
      { title: 'Put it together', sub: 'A conversation and the chapter check', mins: 8, can: '', next: '', story: 'After class a new student asked Mika her name. This time she asked him back.',
        kana: K6, items: [], scene: 'person', tags: ['speak', 'read'] },
    ] },
  { title: 'Numbers', can: 'count to 99, ask and give an age, and read every basic hiragana letter', cover: 'mountain',
    story: 'Spring comes to Tokyo. The class plans a trip to see the cherry blossom, and Mr Katō needs everyone’s age for the train tickets.',
    sign: { scene: 'yu', title: 'You can read this curtain', text: 'A curtain with the single letter ゆ hangs over the door of a public bath or hot spring. ゆ means hot water.' },
    steps: [
      { title: 'The y and r rows', sub: 'や ゆ よ ら り る れ ろ and four words', mins: 11, can: 'You can read and write the y and r rows', story: 'Mr Katō showed photos of the mountain they would visit: snow on top, cherry blossom below.', next: 'Next: the last three letters, and counting to five.',
        kana: K7, items: [...ks('やゆよらりるれろ'), 'w:yama', 'w:yuki', 'w:yoru', 'w:sakura'], scene: 'sakura', tags: ['read'] },
      { title: 'The last letters', sub: 'わ を ん and numbers 1 to 5', mins: 10, can: 'You can read every basic hiragana letter and count to five', story: 'With わ, を and ん, Mika had every basic letter. Then the class started counting.', next: 'Next: six to ten.',
        kana: K8, items: [...ks('わをん'), 'w:num1', 'w:num2', 'w:num3', 'w:num4', 'w:num5'], scene: 'num3', tags: ['read', 'listen'] },
      { title: 'Six to ten', sub: 'ろく なな はち きゅう じゅう', mins: 8, can: 'You can count to ten', story: 'They counted the train stops on the map: ten exactly.', next: 'Next: every number up to 99.',
        kana: K8, items: ['w:num6', 'w:num7', 'w:num8', 'w:num9', 'w:num10'], scene: 'num10', tags: ['listen', 'read'] },
      { title: 'How old are you?', sub: 'Numbers to 99, and さい', mins: 10, can: 'You can say any number to 99 and give your age', story: 'Mr Katō went round the room: なんさいですか? Mika answered first.', next: 'Next: listening to numbers, then the chapter check.',
        kana: K8, items: ['g:num', 'g:sai'], scene: 'cake', tags: ['listen', 'speak'] },
      { title: 'Put it together', sub: 'Numbers by ear and the chapter check', mins: 8, can: '', next: '', story: 'On the day of the trip they ended up at a hot spring under the snowy mountain.',
        kana: K8, items: [], scene: 'mountain', tags: ['listen', 'read'] },
    ] },
  { title: 'What time is it?', can: 'read every letter with the two marks, and ask and tell the time', cover: 'clock',
    story: 'Mika starts meeting a classmate, Aya, for lunch before class. Getting the time right is suddenly important.',
    sign: { scene: 'sobaya', title: 'You can read this curtain', text: 'Soba shops hang a curtain with そば on it. Every letter is yours now, including ば with its two marks.' },
    steps: [
      { title: 'Two small marks', sub: 'が and ざ rows, and four words', mins: 11, can: 'You can read and write the g and z sounds', story: 'Aya drew Mika a map to her favourite noodle shop, and gave her the key to the bike shed.', next: 'Next: the d and b sounds.',
        kana: K9, items: [...ks('がぎぐげござじずぜぞ'), 'w:kagi', 'w:mizu', 'w:chizu', 'w:kaze'], scene: 'map', tags: ['read'] },
      { title: 'More marks', sub: 'だ and ば rows, and four words', mins: 11, can: 'You can read and write the d and b sounds', story: 'At the shop, Aya’s phone kept ringing. “ともだち,” she said, and ordered two bowls of soba.', next: 'Next: the small circle, and the p sound.',
        kana: K10, items: [...ks('だぢづでどばびぶべぼ'), 'w:denwa', 'w:tomodachi', 'w:kaban', 'w:soba'], scene: 'soba', tags: ['read'] },
      { title: 'The small circle', sub: 'ぱ ぴ ぷ ぺ ぽ and three words', mins: 8, can: 'You can read every hiragana letter with marks', story: 'Next time they had tempura, then went for a walk by the river.', next: 'Next: telling the time.',
        kana: K11, items: [...ks('ぱぴぷぺぽ'), 'w:enpitsu', 'w:sanpo', 'w:tenpura'], scene: 'tempura', tags: ['read'] },
      { title: 'What time is it?', sub: 'じ, はん, ごぜん and ごご', mins: 11, can: 'You can ask the time and say it', story: '“なんじですか?” Aya asked. They were late for class.', next: 'Next: times by ear, then the chapter check.',
        kana: K11, items: ['w:gozen', 'w:gogo', 'g:ji'], scene: 'clock', tags: ['listen', 'speak'] },
      { title: 'Put it together', sub: 'Times by ear and the chapter check', mins: 8, can: '', next: '', story: 'From then on, Mika was always first to class.',
        kana: K11, items: [], scene: 'walk', tags: ['listen', 'read'] },
    ] },
  { title: 'My family', can: 'read every hiragana spelling, and talk about your family and your things', cover: 'family',
    story: 'Mika’s mother and father are coming to Tokyo for a week. Aya wants to see photos, and Mika wants to write them a card in Japanese.',
    sign: { scene: 'postbox', title: 'You can read this', text: 'Japanese post boxes are red, and the shops that sell stamps put up a small sign: きって. The little っ makes it kitte, not kitsute.' },
    steps: [
      { title: 'Small ya, yu, yo', sub: 'きゃ しゃ ちょ … and four words', mins: 11, can: 'You can read letters joined with a small ゃ ゅ ょ', story: 'Aya showed Mika a photo of her sister, a doctor, on the train to work.', next: 'Next: the small っ.',
        kana: K12, items: ['k:ゃ', 'k:ゅ', 'k:ょ', ...['きゃ', 'きゅ', 'きょ', 'しゃ', 'しゅ', 'しょ', 'ちゃ', 'ちゅ', 'ちょ'].map((k) => `k:${k}`), 'w:isha', 'w:densha', 'w:shashin', 'w:kyou'], scene: 'photo', tags: ['read'] },
      { title: 'The small tsu', sub: 'っ and three words', mins: 8, can: 'You can read the double sounds made with っ', story: 'Mika bought a card and a stamp at the shop by the school.', next: 'Next: long sounds and the family words.',
        kana: K13, items: ['k:っ', 'w:kitte', 'w:zasshi', 'w:gakkou'], scene: 'stamp', tags: ['read', 'listen'] },
      { title: 'Long sounds', sub: 'おかあさん, おとうさん and family', mins: 9, can: 'You can hear and read long sounds, and name a family', story: 'In the photo were Aya’s mother, father, brother and sister, all at the beach.', next: 'Next: の, for my, your and whose.',
        kana: K13, items: ['g:long', 'w:okaasan', 'w:otousan', 'w:oniisan', 'w:oneesan'], scene: 'family', tags: ['listen', 'read'] },
      { title: 'Whose is it?', sub: 'わたしの, だれの', mins: 9, can: 'You can say whose something is, and what kind it is', story: 'Then Aya found an umbrella by the door. だれの かさですか?', next: 'Next: a conversation about family, then the chapter check.',
        kana: K13, items: ['g:no'], scene: 'umbrella', tags: ['listen', 'speak'] },
      { title: 'Put it together', sub: 'Family photos and the chapter check', mins: 9, can: '', next: '', story: 'When her parents arrived, Mika introduced them to Mr Sato next door, in Japanese.',
        kana: K13, items: [], scene: 'mother', tags: ['speak', 'read'] },
    ] },
  { title: 'Review: the first six', can: 'read and understand a short self-introduction, and give your own', cover: 'meet',
    story: 'A month in, Mr Katō asks everyone to write a short introduction for the class wall. Nothing new this time: just everything so far, put to use.',
    sign: { scene: 'nametag', title: 'You can read this', text: 'At a first class or a meeting in Japan you often get a name badge. Mika’s says みか. You can now write your own.' },
    steps: [
      { title: 'Read it', sub: 'Three short introductions', mins: 8, can: 'You can read a short introduction and find the facts', story: 'The first introductions went up on the class wall: Aya’s, Mr Katō’s, and one from Mr Sato.', next: 'Next: the same introductions by ear.',
        kana: K13, items: [], scene: 'teacher', tags: ['read'] },
      { title: 'Listen', sub: 'Names, jobs and ages by ear', mins: 8, can: 'You can pick out names, jobs and ages when you hear them', story: 'Then everyone read theirs aloud, and Mika listened for the ages.', next: 'Next: your own introduction.',
        kana: K13, items: [], scene: 'meet', tags: ['listen'] },
      { title: 'Your introduction', sub: 'Build it, write it, say it', mins: 9, can: 'You can introduce yourself in four short sentences', story: 'Mika wrote hers on a card and read it to the class without looking.', next: 'Next: the test for the first six chapters.',
        kana: K13, items: [], scene: 'nametag', tags: ['speak', 'read'] },
      { title: 'The big check', sub: 'A test on chapters 1 to 6', mins: 12, can: '', next: '', story: 'Mr Katō gave a short test on everything so far. Mika passed, and the class went for soba.',
        kana: K13, items: [], scene: 'student', tags: ['read', 'listen'] },
    ] },
  { title: 'At the café', can: 'read the first fifteen katakana, and point things out with これ, それ and あれ', cover: 'cafe',
    story: 'Aya takes Mika to a small café near the station. The menu on the wall is written in a script Mika cannot read yet: katakana.',
    sign: { scene: 'cakesign', title: 'You can read this sign', text: 'Cake shops and cafés often put a board out on the street. This one says ケーキ: cake. The line in the middle is the long mark.' },
    steps: [
      { title: 'A second alphabet', sub: 'ア イ ウ エ オ', mins: 9, can: 'You know what katakana is for, and can read its five vowels', story: 'Mika looked at the menu. Aya laughed: “That is katakana. Same sounds, different letters.”', next: 'Next: the カ row and the long mark.',
        kana: K14, items: ['g:kata', ...[...'アイウエオ'].map((k) => `k:${k}`)], scene: 'menu', tags: ['read'] },
      { title: 'Cake and cocoa', sub: 'カ キ ク ケ コ, ー and three words', mins: 10, can: 'You can read the カ row and the long mark', story: 'The first word she could read on the menu was ケーキ. She ordered it straight away.', next: 'Next: this, that and that over there.',
        kana: K15, items: [...'カキクケコー'].map((k) => `k:${k}`).concat(['w:keeki', 'w:kokoa', 'w:kiwi']), scene: 'cake', tags: ['read', 'listen'] },
      { title: 'This and that', sub: 'これ, それ, あれ, どれ', mins: 9, can: 'You can point things out and ask which one', story: 'Aya pointed at Mika’s cup: “それは ココアですか?”', next: 'Next: the サ row, and four words.',
        kana: K15, items: ['g:kore'], scene: 'pointing', tags: ['listen', 'speak'] },
      { title: 'Ice cream and skiing', sub: 'サ シ ス セ ソ and four words', mins: 10, can: 'You can read fifteen katakana, and say something is tasty', story: 'On the wall was a poster of a ski trip, and under it, アイス: ice cream.', next: 'Next: ordering at the café aloud, then the chapter check.',
        kana: K16, items: [...'サシスセソ'].map((k) => `k:${k}`).concat(['w:aisu', 'w:sukii', 'w:soosu', 'w:oishii']), scene: 'icecream', tags: ['read', 'listen'] },
      { title: 'Put it together', sub: 'At the café and the chapter check', mins: 8, can: '', next: '', story: 'Mika read the whole board out to Aya, letter by letter, and they ordered two ice creams.',
        kana: K16, items: [], scene: 'cafe', tags: ['speak', 'read'] },
    ] },
  { title: 'Which one?', can: 'read thirty-five katakana, and say which thing you mean with この, その and あの', cover: 'stationery',
    story: 'Mika needs things for class: a notebook, a pen, a memo pad. Aya knows a stationery shop where every label is in katakana.',
    sign: { scene: 'taxisign', title: 'You can read this sign', text: 'Japanese taxis carry a small lit sign on the roof. Many simply say タクシー. When the light by the windscreen is red, the taxi is free.' },
    steps: [
      { title: 'Tests and taxis', sub: 'タ チ ツ テ ト and three words', mins: 10, can: 'You can read and write the タ row', story: 'On the way, a taxi with a lit タクシー sign pulled up beside them.', next: 'Next: the ナ row.',
        kana: K17, items: [...'タチツテト'].map((k) => `k:${k}`).concat(['w:tesuto', 'w:takushii', 'w:seetaa']), scene: 'taxi', tags: ['read', 'listen'] },
      { title: 'Notebooks', sub: 'ナ ニ ヌ ネ ノ and three words', mins: 10, can: 'You can read and write the ナ row', story: 'The shop had a whole wall of ノート in every colour.', next: 'Next: this cake, that notebook.',
        kana: K18, items: [...'ナニヌネノ'].map((k) => `k:${k}`).concat(['w:nooto', 'w:nekutai', 'w:tenisu']), scene: 'notebook', tags: ['read', 'listen'] },
      { title: 'This one, that one', sub: 'この, その, あの, どの', mins: 9, can: 'You can say which thing you mean', story: '“どの ノートですか?” Aya asked. Mika pointed: “その ノートです.”', next: 'Next: the ハ row.',
        kana: K18, items: ['g:kono'], scene: 'whichone', tags: ['listen', 'speak'] },
      { title: 'Coffee', sub: 'ハ ヒ フ ヘ ホ and three words', mins: 10, can: 'You can read and write the ハ row', story: 'After the shop they warmed up by a heater with two cups of コーヒー.', next: 'Next: the マ row.',
        kana: K19, items: [...'ハヒフヘホ'].map((k) => `k:${k}`).concat(['w:koohii', 'w:haato', 'w:hiitaa']), scene: 'coffee', tags: ['read', 'listen'] },
      { title: 'Memos', sub: 'マ ミ ム メ モ and three words', mins: 10, can: 'You can read thirty-five katakana', story: 'Mika wrote a メモ of what to buy next time, all in katakana.', next: 'Next: in the shop aloud, then the chapter check.',
        kana: K20, items: [...'マミムメモ'].map((k) => `k:${k}`).concat(['w:memo', 'w:hamu', 'w:hoomu']), scene: 'memo', tags: ['read', 'listen'] },
      { title: 'Put it together', sub: 'In the shop and the chapter check', mins: 8, can: '', next: '', story: 'On the platform home, Mika read every sign she passed.',
        kana: K20, items: [], scene: 'platform', tags: ['speak', 'read'] },
    ] },
  { title: 'How much is it?', can: 'read every basic katakana, count to 10,000, and ask and give prices', cover: 'till',
    story: 'Mika’s camera breaks the week before a trip. Aya takes her to the big electronics street, where every price is shouted, printed and haggled over.',
    sign: { scene: 'ramensign', title: 'You can read this curtain', text: 'Ramen shops often hang a curtain with ラーメン in katakana, even though ramen is Japanese food: the word came from Chinese.' },
    steps: [
      { title: 'Cameras and hotels', sub: 'ヤ ユ ヨ ラ リ ル レ ロ and three words', mins: 11, can: 'You can read and write the ヤ and ラ rows', story: 'The first shop had cameras stacked to the ceiling, next to a hotel.', next: 'Next: the last three katakana.',
        kana: K21, items: [...'ヤユヨラリルレロ'].map((k) => `k:${k}`).concat(['w:kamera', 'w:hoteru', 'w:taoru']), scene: 'camera', tags: ['read', 'listen'] },
      { title: 'Ramen', sub: 'ワ ヲ ン and four words', mins: 10, can: 'You can read every basic katakana', story: 'At lunch they found a ramen restaurant with a menu Mika could read from top to bottom.', next: 'Next: counting in hundreds.',
        kana: K22, items: [...'ワヲン'].map((k) => `k:${k}`).concat(['w:wain', 'w:raamen', 'w:resutoran', 'w:meron']), scene: 'ramen', tags: ['read', 'listen'] },
      { title: 'Hundreds', sub: 'ひゃく, さんびゃく, ろっぴゃく, はっぴゃく', mins: 9, can: 'You can say any number up to 999', story: 'The ramen was はっぴゃくえん. Mika counted the coins out on the counter.', next: 'Next: thousands, and ten thousand.',
        kana: K22, items: ['g:hyaku'], scene: 'coins', tags: ['listen'] },
      { title: 'Thousands', sub: 'せん, さんぜん, はっせん, いちまん', mins: 9, can: 'You can say prices up to 10,000', story: 'The cameras were much more: さんまん, ごまん… Mika stopped looking at the labels.', next: 'Next: asking how much.',
        kana: K22, items: ['g:sen'], scene: 'notes', tags: ['listen'] },
      { title: 'How much is it?', sub: 'いくらですか and えん', mins: 10, can: 'You can ask how much something is and understand the answer', story: '“この カメラは いくらですか?” The man at the till told her, and she said: “たかいです.”', next: 'Next: prices by ear, then the chapter check.',
        kana: K22, items: ['g:ikura', 'w:takai'], scene: 'pricetag', tags: ['listen', 'speak'] },
      { title: 'Put it together', sub: 'Prices by ear and the chapter check', mins: 9, can: '', next: '', story: 'In the end she found a good second-hand camera for せん ごひゃく えん less than the rest.',
        kana: K22, items: [], scene: 'till', tags: ['listen', 'speak'] },
    ] },
  { title: 'In the shop', can: 'read every katakana with the two marks, ask where things are, and ask for what you want', cover: 'deptstore',
    story: 'Mika’s mother arrives for a week, and she wants to see a real Japanese department store. Mika has to do all the talking.',
    sign: { scene: 'toiletsign', title: 'You can read this sign', text: 'In stations and shops the sign for the restroom often says トイレ, with arrows. You will also see お手洗い, a politer word in kanji, later in the course.' },
    steps: [
      { title: 'Games and cheese', sub: 'ガ and ザ rows and three words', mins: 12, can: 'You can read the ガ and ザ rows', story: 'The ground floor sold sweets and gum; the top floor sold games.', next: 'Next: the ダ and バ rows.',
        kana: K23, items: [...'ガギグゲゴザジズゼゾ'].map((k) => `k:${k}`).concat(['w:geemu', 'w:gamu', 'w:chiizu']), scene: 'game', tags: ['read', 'listen'] },
      { title: 'Buses and doors', sub: 'ダ and バ rows and four words', mins: 12, can: 'You can read the ダ and バ rows', story: 'They came by bus, and the doors of the store opened on their own.', next: 'Next: the small circle.',
        kana: K24, items: [...'ダヂヅデドバビブベボ'].map((k) => `k:${k}`).concat(['w:dezaato', 'w:terebi', 'w:basu', 'w:doa']), scene: 'bus', tags: ['read', 'listen'] },
      { title: 'Bread and pens', sub: 'パ ピ プ ペ ポ and four words', mins: 10, can: 'You can read every katakana with marks', story: 'In the basement there was a bakery, and Mika’s mother wanted everything.', next: 'Next: here, there and where.',
        kana: K25, items: [...'パピプペポ'].map((k) => `k:${k}`).concat(['w:pen', 'w:pan', 'w:depaato', 'w:piano']), scene: 'bread', tags: ['read', 'listen'] },
      { title: 'Where is it?', sub: 'ここ, そこ, あそこ, どこ', mins: 10, can: 'You can ask where something is and understand the answer', story: '“トイレは どこですか?” The man at the counter pointed: “あそこです.”', next: 'Next: asking for what you want.',
        kana: K25, items: ['g:koko', 'w:toire'], scene: 'toilet', tags: ['listen', 'speak'] },
      { title: 'This one, please', sub: 'を ください, おねがいします', mins: 10, can: 'You can greet a shop and ask for what you want', story: 'At the bakery counter Mika pointed and said: “これを ください.”', next: 'Next: a shopping trip aloud, then the chapter check.',
        kana: K25, items: ['p:irasshaimase', 'p:s_douzo', 'g:kudasai'], scene: 'bakery', tags: ['listen', 'speak'] },
      { title: 'Put it together', sub: 'A shopping trip and the chapter check', mins: 9, can: '', next: '', story: 'Her mother went home with three bags, and said Mika’s Japanese sounded like a local’s.',
        kana: K25, items: [], scene: 'deptstore', tags: ['speak', 'listen'] },
    ] },
  { title: 'Not this one', can: 'read every katakana spelling, and say too, not, and isn’t it', cover: 'picnic',
    story: 'Aya, Mika and her mother take a picnic to the park. There is a mix-up over whose things are whose.',
    sign: { scene: 'menusign', title: 'You can read this', text: 'Cafés in Japan often stand a small board by the door that says メニュー, with the day’s set lunch. Every letter is yours now, including the small ュ and the long mark.' },
    steps: [
      { title: 'Small ya, yu, yo', sub: 'シャ, チョ, ニュ … and four words', mins: 11, can: 'You can read katakana joined with a small ャ ュ ョ', story: 'Mika packed juice, chocolate, and a spare T-shirt.', next: 'Next: the small ッ.',
        kana: K26, items: ['k:ャ', 'k:ュ', 'k:ョ', ...['シャ', 'シュ', 'ショ', 'チャ', 'チュ', 'チョ', 'ジャ', 'ジュ', 'ニュ'].map((k) => `k:${k}`), 'w:shatsu', 'w:juusu', 'w:menyuu', 'w:chokoreeto'], scene: 'juice', tags: ['read'] },
      { title: 'The small tsu', sub: 'ッ and four words', mins: 9, can: 'You can read double sounds in katakana', story: 'In the park, some students were playing football, and someone had brought cookies in a big cup.', next: 'Next: too, with も.',
        kana: K27, items: ['k:ッ', 'w:beddo', 'w:kappu', 'w:kukkii', 'w:sakkaa'], scene: 'football', tags: ['read', 'listen'] },
      { title: 'Me too', sub: 'も', mins: 9, can: 'You can say “too” and “also”', story: 'One of the football players was a student at Mika’s school. “わたしも!” said Mika.', next: 'Next: saying something is not so.',
        kana: K27, items: ['g:mo'], scene: 'metoo', tags: ['listen', 'speak'] },
      { title: 'It isn’t mine', sub: 'じゃないです', mins: 9, can: 'You can say something is not so', story: 'Someone handed Mika a cup. “これは わたしのじゃないです,” she said.', next: 'Next: ね and よ.',
        kana: K27, items: ['g:janai'], scene: 'notmine', tags: ['listen', 'speak'] },
      { title: 'Isn’t it?', sub: 'ね and よ', mins: 8, can: 'You can ask someone to agree, and tell them something', story: 'Mika’s mother tried a cookie. “おいしいですね!” Aya smiled: “そうですね.”', next: 'Next: the picnic aloud, then the chapter check.',
        kana: K27, items: ['g:ne'], scene: 'agree', tags: ['listen', 'speak'] },
      { title: 'Put it together', sub: 'The picnic and the chapter check', mins: 9, can: '', next: '', story: 'By evening they had swapped back every cup and shirt, and made two new friends.',
        kana: K27, items: [], scene: 'picnic', tags: ['speak', 'read'] },
    ] },
  { title: 'Review: shopping', can: 'read a menu and price list, follow a shop announcement, and order for yourself', cover: 'cafe',
    story: 'At the end of term Mr Katō sets a task: go to a café on your own, read the menu, order, and pay. Nothing new, just everything since the first katakana.',
    sign: { scene: 'menusign', title: 'You can read this', text: 'Look out for katakana on every street: メニュー, ケーキ, タクシー, トイレ. Many of them are English words in Japanese sounds, so once you can read them, you can often guess them.' },
    steps: [
      { title: 'Read it', sub: 'A menu, a shop and a mix-up', mins: 8, can: 'You can read a menu, a shop notice and a short note', story: 'Mika read the café menu on the street before going in.', next: 'Next: the same by ear.',
        kana: K27, items: [], scene: 'menu', tags: ['read'] },
      { title: 'Listen', sub: 'Prices and places by ear', mins: 8, can: 'You can catch prices and places when you hear them', story: 'Inside, the radio announced the day’s offers. Mika caught every price.', next: 'Next: your own order.',
        kana: K27, items: [], scene: 'till', tags: ['listen'] },
      { title: 'Your order', sub: 'Order, ask the price, pay', mins: 9, can: 'You can order, ask how much, and thank the staff', story: 'She ordered, asked the price, and paid without a word of English.', next: 'Next: the check for chapters 8 to 12.',
        kana: K27, items: [], scene: 'bakery', tags: ['speak'] },
      { title: 'The big check', sub: 'A test on chapters 8 to 12', mins: 12, can: '', next: '', story: 'Mr Katō read her report and wrote one word on it, in katakana: パーフェクト.',
        kana: K27, items: [], scene: 'test', tags: ['read', 'listen'] },
    ] },
];

/** All steps of the course in order. S.step counts finished steps across chapters. */
export const STEPS: Step[] = CHAPTERS.flatMap((c) => c.steps);
export const STEP_KANA = STEPS.map((s) => s.kana);
export const STEP_ITEMS = STEPS.map((s) => s.items);
/** Which chapter a course-wide step belongs to, its place in that chapter, and the chapter's first step. */
export function where(step: number) {
  let first = 0;
  for (let c = 0; c < CHAPTERS.length; c++) {
    const n = CHAPTERS[c].steps.length;
    if (step < first + n || c === CHAPTERS.length - 1) return { ch: c, chapter: CHAPTERS[c], i: step - first, first, count: n };
    first += n;
  }
  throw new Error('no chapters');
}

/** The story so far after a number of finished steps: the last three lines, so it still makes sense after a break. */
export const storySoFar = (done: number) => STEPS.slice(0, done).map((s) => s.story).slice(-3);
