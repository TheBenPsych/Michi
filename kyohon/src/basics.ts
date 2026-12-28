/** Everyday basics that have no chapter of their own, taught as a short extra inside a step that has nothing else new
 * (or right after the letters they build on): every small ゃ ゅ ょ sound, counting things, minutes, months, dates, counters.
 * The grammar notes live in content.ts (BASICS says which step each one belongs to); the words they use are word-bank words. */
import { BASICS } from './data/content';
import { kanaOf } from './data/kana';
import { h } from './ui';
import { S, meet } from './store';
import { sayKana, stopAudio } from './audio';
import { Card } from './engine';
import { choose, grammarNote, meaningOf, buildLine, practise, pick, shuffle, sayIt } from './cards';
import { missedWords } from './vocab';
import { look, skins } from './look/on';

/** Steps (0-based) that finish the small ゃ ゅ ょ sounds, in hiragana and in katakana. */
export const COMBO_STEP = { hira: 26, kata: 58 } as const;
const REST = { hira: ['に', 'ひ', 'み', 'り', 'ぎ', 'じ', 'び', 'ぴ'], kata: ['キ', 'ニ', 'ヒ', 'ミ', 'リ', 'ギ', 'ジ', 'ビ', 'ピ'] };
const TRY = { hira: ['みゃ', 'ぎょ', 'びゅ', 'りゅ'], kata: ['キャ', 'ヒュ', 'ギョ', 'ピュ'] };
/** The ones tested here, which then come back in review. */
export const COMBO_TEST = { hira: ['にゅ', 'ひゃ', 'りょ', 'じゃ'], kata: ['キュ', 'リュ', 'ミュ', 'ビュ'] };
const YOON = { hira: ['ゃ', 'ゅ', 'ょ'], kata: ['ャ', 'ュ', 'ョ'] };
type Script = keyof typeof REST;

/** Two near neighbours: the same letter with another small one, and another letter with the same small one. */
const near = (k: string, s: Script) => [k[0] + pick(YOON[s].filter((y) => y !== k[1]), 1)[0], pick(REST[s].filter((c) => c !== k[0]), 1)[0] + k[1]];
const read = (k: string, s: Script): Card => choose({ item: `k:${k}`, tag: 'read', prompt: 'One quick sound. How is it read?', look: ['sign', k], big: k, delay: true,
  opts: [{ label: kanaOf(k).r, ok: true }, ...near(k, s).map((x) => ({ label: kanaOf(x).r }))], ok: `Correct. ${k} is ${kanaOf(k).r}.`, no: `${k} is ${kanaOf(k).r}: ${k[0]} (${kanaOf(k[0]).r}) and a small ${k[1]}.` });
const listen = (k: string, s: Script): Card => choose({ item: `k:${k}`, tag: 'listen', prompt: 'Listen. Which one is it?', look: ['karuta', k], audio: () => sayKana(k),
  opts: [{ jp: k, ok: true }, ...near(k, s).map((jp) => ({ jp }))], ok: `Correct. ${k} is ${kanaOf(k).r}.`, no: `That was ${k}, ${kanaOf(k).r}.` });
export function comboCards(s: Script): Card[] {
  const rule: Card = {
    tag: 'read',
    build(run, body) {
      if (look.on && skins.small && s === 'hira') { COMBO_TEST[s].forEach((k) => meet(`k:${k}`)); return skins.small(run, body, REST[s], YOON[s]); }
      const grid = h('div', { class: 'opts', style: { gridTemplateColumns: 'repeat(3, 1fr)' } }, ...REST[s].flatMap((c) => YOON[s].map((y) => {
        const k = c + y; return h('button', { class: 'opt jp', lang: 'ja', 'aria-label': `Hear ${kanaOf(k).r}`, onclick: () => { stopAudio(); sayKana(k); } }, k, h('small', { lang: 'en' }, kanaOf(k).r));
      })));
      body.append(h('p', { class: 'ey' }, s === 'hira' ? 'Every small ゃ ゅ ょ sound' : 'Every small ャ ュ ョ sound'),
        h('div', { class: 'note' }, h('p', null, s === 'hira' ? 'The same rule works for every letter that ends in i. Drop the i and add ya, yu or yo: に (ni) + ゃ is にゃ, nya.' : 'It works the same way in katakana, for every letter that ends in i: キ (ki) + ャ is キャ, kya.'),
          h('p', null, s === 'hira' ? 'じ is the only odd one: じゃ is ja, not jya, the same as しゃ is sha.' : 'ジャ is ja, as じゃ is. You already know シャ, チャ and their rows.')),
        h('p', { class: 'hint' }, 'Tap each one to hear it. Say it as one quick sound, not two.'), grid);
      COMBO_TEST[s].forEach((k) => meet(`k:${k}`));
      run.footer('Got it', run.next);
    },
  };
  const [a, b, c, d] = TRY[s], tests = COMBO_TEST[s];
  return [rule, practise(read(a, s)), practise(listen(b, s)), practise(read(c, s)), practise(listen(d, s)),
    ...shuffle(tests).map((k) => practise(listen(k, s))), ...shuffle(tests).map((k, i) => (i % 2 ? listen(k, s) : read(k, s)))];
}

/** Which form is right: the sound changes that have to be learned one by one. */
const form = (item: string, prompt: string, right: string, wrong: string[]): Card => choose({ item, tag: 'read', cols: 1, prompt, opts: [{ jp: right, ok: true }, ...wrong.map((jp) => ({ jp }))], ok: `Correct. ${right}.`, no: `It is ${right}.` });
interface Unit { lines: string[]; forms: [string, string, string[]][]; say: { id: string; cue: string } }
const UNITS: Record<string, Unit> = {
  tsu: { lines: ['s_keeki_hitotsu', 's_koohii_futatsu', 's_pan_mittsu', 's_aisu_yottsu', 's_kukkii_itsutsu'],
    forms: [['Three cakes. Which word?', 'みっつ', ['ふたつ', 'いつつ']], ['Four coffees. Which word?', 'よっつ', ['いつつ', 'みっつ']]],
    say: { id: 's_koohii_futatsu', cue: 'You are at the counter with a friend. Ask for two coffees.' } },
  fun: { lines: ['s_7ji10pun', 's_3ji20pun', 's_9ji45fun', 's_6ji15fun', 's_8ji5fun'],
    forms: [['Ten minutes. Which is right?', 'じゅっぷん', ['じゅうふん', 'じゅうぶん']], ['Five minutes. Which is right?', 'ごふん', ['ごぷん', 'ごっぷん']]],
    say: { id: 's_7ji10pun', cue: 'Aya asks the time. Your phone says 7:10. Tell her.' } },
  gatsu: { lines: ['s_ichigatsu', 's_shigatsu', 's_shichigatsu_iku', 's_kugatsu', 's_hachigatsu_iku'],
    forms: [['April. Which is right?', 'しがつ', ['よんがつ', 'よがつ']], ['September. Which is right?', 'くがつ', ['きゅうがつ', 'ここのがつ']]],
    say: { id: 's_shichigatsu_iku', cue: 'A friend asks when your trip is. Say you are going to Japan in July.' } },
  nichi: { lines: ['s_shigatsu_mikka', 's_tsuitachi_yasumi', 's_futsuka_tesuto', 's_itsuka_iku', 's_gogatsu_yokka'],
    forms: [['The 2nd of the month. Which word?', 'ふつか', ['ふたつ', 'にじ']], ['The 4th of the month. Which word?', 'よっか', ['よっつ', 'みっか']]],
    say: { id: 's_shigatsu_mikka', cue: 'Mr Katō asks for the date. It is the 3rd of April. Tell him.' } },
  hon: { lines: ['s_shatsu_nimai', 's_wain_nihon', 's_pen_ippon', 's_hon_sansatsu', 's_nansatsu'],
    forms: [['Two shirts: シャツを ＿ ください. Which counter?', 'にまい', ['にほん', 'にさつ']], ['Three books: ほんを ＿ よみました. Which counter?', 'さんさつ', ['さんまい', 'さんぼん']]],
    say: { id: 's_shatsu_nimai', cue: 'You are in a clothes shop. Ask for two of the shirts.' } },
};
export const BASIC_LINES = Object.fromEntries(Object.entries(UNITS).map(([k, u]) => [k, u.lines]));
export function unitCards(id: string): Card[] {
  const u = UNITS[id], g = `g:${id}`, ls = u.lines, [f1, f2] = u.forms.map(([p, r, w]) => form(g, p, r, w));
  return [grammarNote(id, ls.slice(0, 4)), practise(meaningOf(ls[0], ls, g)), practise(buildLine(ls[1], ls, g)), practise(f1), practise(meaningOf(ls[2], ls, g)),
    f2, meaningOf(ls[3], ls, g), buildLine(ls[4], ls, g), sayIt({ ...u.say, text: false, item: g })];
}
/** The second five of a set come a chapter later, with a few lines that use them. */
const AGAIN: Record<number, [string, string[]]> = {
  76: ['tsu', ['s_kukkii_too', 's_kiwi_muttsu', 's_keeki_nanatsu', 's_pan_yattsu']],
  120: ['nichi', ['s_juugatsu_tooka', 's_hachigatsu_youka', 's_muika_kaeru', 's_nanoka_tesuto']],
};
const againCards = ([id, ls]: [string, string[]]): Card[] => [practise(meaningOf(ls[0], ls, `g:${id}`)), practise(buildLine(ls[1], ls, `g:${id}`)), meaningOf(ls[2], ls, `g:${id}`), buildLine(ls[3], ls, `g:${id}`)];
export const AGAIN_LINES = Object.values(AGAIN).flatMap(([, ls]) => ls);

/** The extra cards of step n (0-based), or none. */
export function basicsCards(n: number): Card[] {
  if (n === COMBO_STEP.hira) return comboCards('hira');
  if (n === COMBO_STEP.kata) return comboCards('kata');
  return BASICS[n] ? unitCards(BASICS[n]) : AGAIN[n] ? againCards(AGAIN[n]) : [];
}
/** For a learner who was already past a step when something was added to it, or when a word moved: one basic and up to
 * three words at the start of today's step, until nothing is missing. */
export function missedCards(n: number): Card[] {
  const combo = (Object.keys(COMBO_STEP) as Script[]).find((s) => COMBO_STEP[s] < n && !S.items[`k:${COMBO_TEST[s][0]}`]);
  const unit = combo ? undefined : Object.entries(BASICS).find(([at, id]) => +at < n && !S.items[`g:${id}`]);
  const cards = [...missedWords(n), ...(combo ? comboCards(combo) : unit ? unitCards(unit[1]) : [])];
  if (!cards.length) return [];
  return [{ tag: 'read', build(run, body) {
    if (look.on) skins.scene?.(body, 'catchup');
    body.append(h('p', { class: 'ey' }, 'New since you passed here'), h('h3', { class: 'lt' }, 'A short catch-up first'),
      h('p', { class: 'p' }, 'The course has been put in a better order, so a few things now belong to lessons you have already finished. Here are some of them, a few at a time.'));
    run.footer('Next', run.next);
  } }, ...cards];
}
