/** Form gym data: verb and adjective conjugation, counters, dates, times and prices. Everything is worked out by rule, in kana and kanji. */

export type VClass = 'ru' | 'u' | 'iku' | 'kuru' | 'suru';
export interface Verb { k: string; r: string; c: VClass; en: string }
export const VERBS: Verb[] = [
  ['食べる', 'たべる', 'ru', 'eat'], ['見る', 'みる', 'ru', 'see'], ['起きる', 'おきる', 'ru', 'get up'], ['寝る', 'ねる', 'ru', 'sleep'], ['出る', 'でる', 'ru', 'leave'],
  ['教える', 'おしえる', 'ru', 'teach'], ['開ける', 'あける', 'ru', 'open'], ['着る', 'きる', 'ru', 'wear'], ['借りる', 'かりる', 'ru', 'borrow'], ['忘れる', 'わすれる', 'ru', 'forget'],
  ['行く', 'いく', 'iku', 'go'], ['来る', 'くる', 'kuru', 'come'], ['する', 'する', 'suru', 'do'], ['勉強する', 'べんきょうする', 'suru', 'study'],
  ['飲む', 'のむ', 'u', 'drink'], ['読む', 'よむ', 'u', 'read'], ['聞く', 'きく', 'u', 'listen'], ['書く', 'かく', 'u', 'write'], ['話す', 'はなす', 'u', 'speak'],
  ['買う', 'かう', 'u', 'buy'], ['会う', 'あう', 'u', 'meet'], ['待つ', 'まつ', 'u', 'wait'], ['持つ', 'もつ', 'u', 'hold'], ['帰る', 'かえる', 'u', 'go home'],
  ['入る', 'はいる', 'u', 'enter'], ['分かる', 'わかる', 'u', 'understand'], ['作る', 'つくる', 'u', 'make'], ['遊ぶ', 'あそぶ', 'u', 'play'], ['死ぬ', 'しぬ', 'u', 'die'],
  ['泳ぐ', 'およぐ', 'u', 'swim'], ['急ぐ', 'いそぐ', 'u', 'hurry'], ['休む', 'やすむ', 'u', 'rest'], ['使う', 'つかう', 'u', 'use'], ['撮る', 'とる', 'u', 'take (a photo)'],
].map(([k, r, c, en]) => ({ k, r, c: c as VClass, en }));

const ROW: Record<string, [string, string, string, string]> = { // u-ending → i, a, e, o
  う: ['い', 'わ', 'え', 'お'], く: ['き', 'か', 'け', 'こ'], ぐ: ['ぎ', 'が', 'げ', 'ご'], す: ['し', 'さ', 'せ', 'そ'], つ: ['ち', 'た', 'て', 'と'],
  ぬ: ['に', 'な', 'ね', 'の'], ぶ: ['び', 'ば', 'べ', 'ぼ'], む: ['み', 'ま', 'め', 'も'], る: ['り', 'ら', 'れ', 'ろ'],
};
const TE: Record<string, [string, string]> = { う: ['って', 'った'], つ: ['って', 'った'], る: ['って', 'った'], む: ['んで', 'んだ'], ぶ: ['んで', 'んだ'], ぬ: ['んで', 'んだ'], く: ['いて', 'いた'], ぐ: ['いで', 'いだ'], す: ['して', 'した'] };

export type VForm = 'masu' | 'masen' | 'mashita' | 'masendeshita' | 'mashou' | 'te' | 'nai' | 'ta' | 'nakatta' | 'tai' | 'pot' | 'teiru' | 'vol' | 'pass' | 'caus' | 'ba' | 'cpass';
/** Each form: its name, the grammar note that teaches it (unlocks it), and the rule in one line. */
export const VFORMS: Record<VForm, { name: string; g: string; rule: string }> = {
  masu: { name: 'polite (ます)', g: 'masu', rule: 'る-verbs: drop る, add ます. う-verbs: change the last sound to the i-row (のむ → のみ), add ます.' },
  masen: { name: 'polite negative (ません)', g: 'masen', rule: 'The ます stem + ません.' },
  mashita: { name: 'polite past (ました)', g: 'mashita', rule: 'The ます stem + ました.' },
  masendeshita: { name: 'polite past negative', g: 'masendeshita', rule: 'The ます stem + ませんでした.' },
  mashou: { name: 'let’s (ましょう)', g: 'mashou', rule: 'The ます stem + ましょう.' },
  te: { name: 'te-form (て)', g: 'teu', rule: 'る-verbs: drop る, add て. う/つ/る → って, む/ぶ/ぬ → んで, く → いて, ぐ → いで, す → して. 行く → 行って.' },
  nai: { name: 'casual negative (ない)', g: 'nai', rule: 'る-verbs: drop る, add ない. う-verbs: change to the a-row and add ない (う becomes わ: かう → かわない). する → しない, くる → こない.' },
  ta: { name: 'casual past (た)', g: 'ta', rule: 'Like the te-form, with た or だ instead of て or で.' },
  nakatta: { name: 'casual past negative (なかった)', g: 'nakatta', rule: 'The ない form, with ない changed to なかった.' },
  tai: { name: 'want to (たい)', g: 'tai', rule: 'The ます stem + たい.' },
  pot: { name: 'can (potential)', g: 'kanou2', rule: 'る-verbs: drop る, add られる. う-verbs: change to the e-row and add る (のむ → のめる). する → できる, くる → こられる.' },
  teiru: { name: 'doing now (ている)', g: 'teiru', rule: 'The te-form + いる.' },
  vol: { name: 'let’s (casual, よう)', g: 'ou', rule: 'る-verbs: drop る, add よう. う-verbs: change to the o-row and add う (のむ → のもう). する → しよう, くる → こよう.' },
  pass: { name: 'passive (られる)', g: 'ukemi', rule: 'る-verbs: drop る, add られる. う-verbs: change to the a-row and add れる (う becomes わ: かう → かわれる). する → される, くる → こられる.' },
  caus: { name: 'causative (させる)', g: 'shieki', rule: 'る-verbs: drop る, add させる. う-verbs: change to the a-row and add せる (のむ → のませる). する → させる, くる → こさせる.' },
  cpass: { name: 'made to (させられる)', g: 'shiekiukemi', rule: 'The causative made passive. る-verbs: drop る, add させられる. う-verbs: change to the a-row and add せられる (のむ → のませられる; in speech often のまされる). する → させられる, くる → こさせられる.' },
  ba: { name: 'if (ば)', g: 'ba', rule: 'る-verbs: drop る, add れば. う-verbs: change to the e-row and add ば (のむ → のめば). する → すれば, くる → くれば.' },
};

/** One form of a verb, in kana (r) and as written (k). */
export function conj(v: Verb, f: VForm): { r: string; k: string } {
  const go = (s: string, kana: boolean) => {
    const stem = s.slice(0, -1), u = s.slice(-1);
    // する verbs (勉強する) and 来る are irregular; 行く has one irregular te/ta form.
    if (v.c === 'suru') {
      const p = s.slice(0, -2), m: Record<VForm, string> = { masu: 'します', masen: 'しません', mashita: 'しました', masendeshita: 'しませんでした', mashou: 'しましょう', te: 'して', nai: 'しない', ta: 'した', nakatta: 'しなかった', tai: 'したい', pot: 'できる', teiru: 'している', vol: 'しよう', pass: 'される', caus: 'させる', ba: 'すれば', cpass: 'させられる' };
      return p + m[f];
    }
    if (v.c === 'kuru') {
      const ki = kana ? 'き' : '来', ko = kana ? 'こ' : '来', ku = kana ? 'く' : '来';
      const m: Record<VForm, string> = { masu: ki + 'ます', masen: ki + 'ません', mashita: ki + 'ました', masendeshita: ki + 'ませんでした', mashou: ki + 'ましょう', te: ki + 'て', nai: ko + 'ない', ta: ki + 'た', nakatta: ko + 'なかった', tai: ki + 'たい', pot: ko + 'られる', teiru: ki + 'ている', vol: ko + 'よう', pass: ko + 'られる', caus: ko + 'させる', ba: ku + 'れば', cpass: ko + 'させられる' };
      return m[f];
    }
    const ru = v.c === 'ru';
    const i = ru ? stem : stem + ROW[u][0], a = ru ? stem : stem + ROW[u][1], e = ru ? stem : stem + ROW[u][2], o = ru ? stem : stem + ROW[u][3];
    const [te, ta] = ru ? [stem + 'て', stem + 'た'] : v.c === 'iku' ? [stem + 'って', stem + 'った'] : [stem + TE[u][0], stem + TE[u][1]];
    const m: Record<VForm, string> = { masu: i + 'ます', masen: i + 'ません', mashita: i + 'ました', masendeshita: i + 'ませんでした', mashou: i + 'ましょう', te, nai: a + 'ない', ta, nakatta: a + 'なかった',
      tai: i + 'たい', pot: ru ? stem + 'られる' : e + 'る', teiru: te + 'いる', vol: ru ? stem + 'よう' : o + 'う',
      pass: ru ? stem + 'られる' : a + 'れる', caus: ru ? stem + 'させる' : a + 'せる', ba: ru ? stem + 'れば' : e + 'ば', cpass: ru ? stem + 'させられる' : a + 'せられる' };
    return m[f];
  };
  return { r: go(v.r, true), k: go(v.k, false) };
}
/** Why a verb behaves as it does, for the explanation under a wrong answer. */
export function vclassNote(v: Verb) {
  if (v.c === 'suru') return 'する is irregular.';
  if (v.c === 'kuru') return '来る is irregular: its kanji is read き, こ or く depending on the form.';
  if (v.c === 'iku') return '行く is an う-verb with one odd form: 行って, 行った.';
  if (v.c === 'u' && v.r.endsWith('る')) return `${v.k} ends in る but is an う-verb, one of the ones to remember.`;
  return v.c === 'ru' ? `${v.k} is a る-verb.` : `${v.k} is an う-verb.`;
}

export interface Adj { k: string; r: string; c: 'i' | 'na' | 'ii'; en: string }
export const ADJS: Adj[] = [
  ['大きい', 'おおきい', 'i', 'big'], ['小さい', 'ちいさい', 'i', 'small'], ['高い', 'たかい', 'i', 'expensive / tall'], ['安い', 'やすい', 'i', 'cheap'], ['新しい', 'あたらしい', 'i', 'new'],
  ['古い', 'ふるい', 'i', 'old'], ['暑い', 'あつい', 'i', 'hot (weather)'], ['寒い', 'さむい', 'i', 'cold'], ['楽しい', 'たのしい', 'i', 'fun'], ['おいしい', 'おいしい', 'i', 'tasty'],
  ['難しい', 'むずかしい', 'i', 'difficult'], ['忙しい', 'いそがしい', 'i', 'busy'], ['いい', 'いい', 'ii', 'good'], ['かっこいい', 'かっこいい', 'ii', 'cool'],
  ['静か', 'しずか', 'na', 'quiet'], ['きれい', 'きれい', 'na', 'pretty / clean'], ['元気', 'げんき', 'na', 'well, lively'], ['有名', 'ゆうめい', 'na', 'famous'],
  ['好き', 'すき', 'na', 'liked'], ['暇', 'ひま', 'na', 'free (time)'], ['便利', 'べんり', 'na', 'convenient'], ['大変', 'たいへん', 'na', 'tough'],
].map(([k, r, c, en]) => ({ k, r, c: c as Adj['c'], en }));
export type AForm = 'neg' | 'past' | 'pastneg' | 'te';
export const AFORMS: Record<AForm, { name: string; g: string; rule: string }> = {
  neg: { name: 'negative (polite)', g: 'kunai', rule: 'い-adjectives: drop い, add くないです. な-adjectives: add じゃないです. いい becomes よくないです.' },
  past: { name: 'past (polite)', g: 'katta', rule: 'い-adjectives: drop い, add かったです. な-adjectives: add でした. いい becomes よかったです.' },
  pastneg: { name: 'past negative (polite)', g: 'napast', rule: 'い-adjectives: drop い, add くなかったです. な-adjectives: add じゃなかったです.' },
  te: { name: 'and… (te-form)', g: 'kute', rule: 'い-adjectives: drop い, add くて. な-adjectives: add で. いい becomes よくて.' },
};
export function aconj(a: Adj, f: AForm): { r: string; k: string } {
  const go = (s: string) => {
    if (a.c === 'na') return s + { neg: 'じゃないです', past: 'でした', pastneg: 'じゃなかったです', te: 'で' }[f];
    const st = a.c === 'ii' ? s.slice(0, -2) + 'よ' : s.slice(0, -1);
    return st + { neg: 'くないです', past: 'かったです', pastneg: 'くなかったです', te: 'くて' }[f];
  };
  return { r: go(a.r), k: go(a.k) };
}

/* ---------- numbers ---------- */
const D = ['', 'いち', 'に', 'さん', 'よん', 'ご', 'ろく', 'なな', 'はち', 'きゅう'];
/** Any number up to 99,999,999 in kana, with the sound changes (さんびゃく, ろっぴゃく, はっせん…). */
export function numKana(n: number): string {
  if (n === 0) return 'ゼロ';
  let out = '';
  const man = Math.floor(n / 10000), rest = n % 10000;
  if (man) out += numKana(man) + 'まん';
  const th = Math.floor(rest / 1000), hu = Math.floor((rest % 1000) / 100), te = Math.floor((rest % 100) / 10), on = rest % 10;
  if (th) out += th === 1 ? 'せん' : th === 3 ? 'さんぜん' : th === 8 ? 'はっせん' : D[th] + 'せん';
  if (hu) out += hu === 1 ? 'ひゃく' : hu === 3 ? 'さんびゃく' : hu === 6 ? 'ろっぴゃく' : hu === 8 ? 'はっぴゃく' : D[hu] + 'ひゃく';
  if (te) out += (te === 1 ? '' : D[te]) + 'じゅう';
  if (on) out += D[on];
  return out;
}

/** Counters: the kanji, what it counts, things to count, and the readings for 1 to 10 (alternatives split by /). */
export interface Counter { c: string; what: string; things: string[]; g?: string; n: string[]; q: string }
export const COUNTERS: Counter[] = [
  { c: 'つ', what: 'general things (the native count)', things: ['りんご', 'みかん', 'たまご', 'いす'], q: 'いくつ', n: ['ひとつ', 'ふたつ', 'みっつ', 'よっつ', 'いつつ', 'むっつ', 'ななつ', 'やっつ', 'ここのつ', 'とお'] },
  { c: '人', what: 'people', things: ['がくせい', 'こども', 'ともだち', 'ひと'], g: 'nin', q: 'なんにん', n: ['ひとり', 'ふたり', 'さんにん', 'よにん', 'ごにん', 'ろくにん', 'ななにん/しちにん', 'はちにん', 'きゅうにん', 'じゅうにん'] },
  { c: '本', what: 'long, thin things (pens, bottles, umbrellas)', things: ['ペン', 'かさ', 'ビール', 'えんぴつ'], q: 'なんぼん', n: ['いっぽん', 'にほん', 'さんぼん', 'よんほん', 'ごほん', 'ろっぽん', 'ななほん', 'はっぽん/はちほん', 'きゅうほん', 'じゅっぽん/じっぽん'] },
  { c: '枚', what: 'flat things (paper, shirts, stamps, tickets)', things: ['きって', 'シャツ', 'かみ', 'きっぷ'], q: 'なんまい', n: ['いちまい', 'にまい', 'さんまい', 'よんまい', 'ごまい', 'ろくまい', 'ななまい', 'はちまい', 'きゅうまい', 'じゅうまい'] },
  { c: '匹', what: 'small animals (cats, dogs, fish)', things: ['ねこ', 'いぬ', 'さかな'], q: 'なんびき', n: ['いっぴき', 'にひき', 'さんびき', 'よんひき', 'ごひき', 'ろっぴき', 'ななひき', 'はっぴき/はちひき', 'きゅうひき', 'じゅっぴき/じっぴき'] },
  { c: '冊', what: 'books and magazines', things: ['ほん', 'ざっし', 'ノート'], q: 'なんさつ', n: ['いっさつ', 'にさつ', 'さんさつ', 'よんさつ', 'ごさつ', 'ろくさつ', 'ななさつ', 'はっさつ', 'きゅうさつ', 'じゅっさつ/じっさつ'] },
  { c: '杯', what: 'cups and glasses of drink', things: ['コーヒー', 'みず', 'おちゃ'], q: 'なんばい', n: ['いっぱい', 'にはい', 'さんばい', 'よんはい', 'ごはい', 'ろっぱい', 'ななはい', 'はっぱい/はちはい', 'きゅうはい', 'じゅっぱい/じっぱい'] },
  { c: '台', what: 'machines and vehicles', things: ['くるま', 'じてんしゃ', 'パソコン'], q: 'なんだい', n: ['いちだい', 'にだい', 'さんだい', 'よんだい', 'ごだい', 'ろくだい', 'ななだい', 'はちだい', 'きゅうだい', 'じゅうだい'] },
  { c: '個', what: 'small things (eggs, sweets)', things: ['たまご', 'あめ', 'ケーキ'], q: 'なんこ', n: ['いっこ', 'にこ', 'さんこ', 'よんこ', 'ごこ', 'ろっこ', 'ななこ', 'はっこ/はちこ', 'きゅうこ', 'じゅっこ/じっこ'] },
  { c: '歳', what: 'age (also written 才)', things: [], g: 'sai', q: 'なんさい', n: ['いっさい', 'にさい', 'さんさい', 'よんさい', 'ごさい', 'ろくさい', 'ななさい', 'はっさい', 'きゅうさい', 'じゅっさい/じっさい'] },
  { c: '回', what: 'times (how often)', things: [], g: 'kai', q: 'なんかい', n: ['いっかい', 'にかい', 'さんかい', 'よんかい', 'ごかい', 'ろっかい', 'ななかい', 'はっかい/はちかい', 'きゅうかい', 'じゅっかい/じっかい'] },
  { c: '階', what: 'floors of a building', things: [], q: 'なんがい', n: ['いっかい', 'にかい', 'さんがい/さんかい', 'よんかい', 'ごかい', 'ろっかい', 'ななかい', 'はっかい/はちかい', 'きゅうかい', 'じゅっかい/じっかい'] },
  { c: '時', what: 'o’clock', things: [], g: 'ji', q: 'なんじ', n: ['いちじ', 'にじ', 'さんじ', 'よじ', 'ごじ', 'ろくじ', 'しちじ', 'はちじ', 'くじ', 'じゅうじ'] },
  { c: '分', what: 'minutes', things: [], q: 'なんぷん', n: ['いっぷん', 'にふん', 'さんぷん', 'よんぷん', 'ごふん', 'ろっぷん', 'ななふん', 'はっぷん/はちふん', 'きゅうふん', 'じゅっぷん/じっぷん'] },
];
/** Days of the month 1 to 31, with all the special ones. */
export const DAYS = ['', 'ついたち', 'ふつか', 'みっか', 'よっか', 'いつか', 'むいか', 'なのか', 'ようか', 'ここのか', 'とおか', 'じゅういちにち', 'じゅうににち', 'じゅうさんにち', 'じゅうよっか', 'じゅうごにち',
  'じゅうろくにち', 'じゅうしちにち', 'じゅうはちにち', 'じゅうくにち', 'はつか', 'にじゅういちにち', 'にじゅうににち', 'にじゅうさんにち', 'にじゅうよっか', 'にじゅうごにち', 'にじゅうろくにち', 'にじゅうしちにち',
  'にじゅうはちにち', 'にじゅうくにち', 'さんじゅうにち', 'さんじゅういちにち'];
export const MONTHS = ['', 'いちがつ', 'にがつ', 'さんがつ', 'しがつ', 'ごがつ', 'ろくがつ', 'しちがつ', 'はちがつ', 'くがつ', 'じゅうがつ', 'じゅういちがつ', 'じゅうにがつ'];
/** Minutes in kana: 5 → ごふん, 30 → さんじゅっぷん (also さんじっぷん), 0 → ''. */
export function minKana(m: number): string[] {
  if (!m) return [''];
  const ten = Math.floor(m / 10), one = m % 10, mins = COUNTERS.find((c) => c.c === '分')!.n;
  if (!one) return (ten === 1 ? mins[9] : D[ten] + mins[9]).split('/');
  return mins[one - 1].split('/').map((x) => (ten ? (ten === 1 ? '' : D[ten]) + 'じゅう' : '') + x);
}
export const hourKana = (h: number) => (h <= 10 ? COUNTERS.find((c) => c.c === '時')!.n[h - 1] : h === 11 ? 'じゅういちじ' : 'じゅうにじ');
