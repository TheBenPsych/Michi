/** The level check: finds the chapter to start from for someone who already knows some Japanese, anywhere from N5 to N1.
 * It checks hiragana, then katakana, then asks six questions at a time (words, kanji, grammar, listening) from one stretch of
 * the course after another: big jumps ahead while they go well, then closer in. Nobody is ever moved back, and what the skipped
 * chapters teach goes into review, spread over the coming weeks so it gets checked without piling up. */
import { h, ic } from './ui';
import { show, runSession, Card } from './engine';
import { S, save, learnKana, grade, seed } from './store';
import { STEPS, STEP_KANA, STEP_ITEMS, CHAPTERS, LEVEL_END } from './data/content';
import { ALL, KALL, Kana } from './data/kana';
import { typeSound, shuffle, pick } from './cards';
import { sfx } from './audio';
import { shiru, shiruRow } from './shiru';
import { JLEVELS, Range, newTally, wordQs, readingQs, grammarQs, listeningQs } from './jlpt';

const endOf = (ch: number) => STEPS.indexOf(CHAPTERS[ch - 1].steps.at(-1)!) + 1;
/** Chapters (1-based) where the check may place someone: the end of each stretch. */
export const MARKS = [14, 20, 30, 40, 50, 59, 74, 89, 104, 150, 200, 250, 302, 380, 458, 590, 720, 850, CHAPTERS.length];
/** The first marks tried, in order, while everything goes well: the end of each big stage. */
const JUMPS = [1, 5, 8, 12, 14, 16, 18];
export const stretch = (i: number): Range => [i ? endOf(MARKS[i - 1]) : endOf(6), endOf(MARKS[i])];

/** Which mark to try next. `lo` is the best mark passed (-1: none), `hi` the lowest mark failed (MARKS.length: none).
 * Returns null once they meet. */
export function nextMark(lo: number, hi: number): number | null {
  if (hi - lo <= 1) return null;
  if (hi === MARKS.length) return JUMPS.find((j) => j > lo) ?? null;
  return Math.floor((lo + hi) / 2);
}
/** Six questions on one stretch, with an "I don't know" on each so nobody has to guess. Five right passes. */
export const PASS = 5;
export function block(i: number) {
  const at = stretch(i), tally = newTally(), kanji = readingQs(at, 1, tally), gram = grammarQs(at, 2, tally, 0), hear = listeningQs(at, 1, tally);
  const qs = [...kanji, ...gram, ...hear].filter((q) => q.wrong?.length === 3);
  qs.push(...wordQs(at, 6 - qs.length, tally));
  const cards = shuffle(qs).map(({ card }): Card => ({ ...card, build(run, body) {
    card.build(run, body);
    body.append(h('button', { class: 'link c idk', onclick: () => { if (!body.querySelector('.opts.done')) run.next(); } }, 'I don’t know this one'));
  } }));
  return { cards, right: () => Object.values(tally).reduce((n, [ok]) => n + ok, 0) };
}
/** Marks everything before a step as known and moves there. Never moves back. */
export function placeAt(step: number) {
  if (step <= S.step) return;
  const kana = [...(STEP_KANA[step - 1] ?? '')];
  seed([...new Set([...kana.map((k) => `k:${k}`), ...STEP_ITEMS.slice(0, step).flat()])]);
  learnKana(kana);
  S.step = step; S.pos = 0; S.started = true; save();
}

const page = (ey: string, title: string, text: (string | null)[], ...foot: (HTMLElement | null)[]): void => void show(
  h('div', { class: 'pg' }, h('div', { class: 'mid' }, ey.endsWith('finished') ? shiru('hello', 150) : null, h('p', { class: 'ey' }, ey), h('h2', { class: 'lt' }, title), ...text.map((t) => (t ? h('p', { class: 'p muted' }, t) : null)))),
  h('div', { class: 'ft' }, ...foot));
const btn = (t: string, go: () => void) => h('button', { class: 'btn', onclick: go }, t);
const link = (t: string, go: () => void) => h('button', { class: 'link c', onclick: go }, t);
const levelAt = (ch: number) => JLEVELS.find((l) => ch - 1 <= LEVEL_END[l]) ?? 'N1';

export function levelCheck(back: () => void, home: () => void) {
  show(h('div', { class: 'top' }, h('button', { class: 'x', 'aria-label': 'Back', onclick: back }, ic('back', '')), h('h2', null, 'Level check'), h('span', { class: 'sp' })),
    h('div', { class: 'pg' },
      shiruRow('think', h('p', { class: 'p' }, 'This finds the right chapter to start from, so you skip what you already know. It takes 2 to 15 minutes: the more you know, the longer it goes.')),
      h('div', { class: 'card' }, h('b', null, 'What it asks'), h('span', { class: 'hint' }, 'First hiragana, then katakana, then words, kanji, grammar and listening that get harder, up to N1.'),
        h('span', { class: 'hint' }, 'Do not guess: “I don’t know this one” is always there, and a good guess would only put you too far ahead.')),
      S.step ? h('p', { class: 'hint' }, `You are on chapter ${chapterNow()}. The check can only move you forward.`) : null),
    h('div', { class: 'ft' }, btn('Start', () => kana('hiragana', ALL, back, home))));
}
const chapterNow = () => { let n = 0; while (n < CHAPTERS.length - 1 && endOf(n + 1) <= S.step) n++; return n + 1; };

/** Twelve letters first. Nearly all right means the script is known; a few wrong means every other letter is asked as well. */
function kana(name: 'hiragana' | 'katakana', list: Kana[], back: () => void, home: () => void): void {
  const next = (): void => (name === 'hiragana' ? kana('katakana', KALL, back, home) : levels(-1, MARKS.length, home));
  if (list.every((k) => S.kana.includes(k.k))) return next();
  const got: string[] = [], first = pick(list, 12), quit = () => back();
  const ask = (ks: Kana[], done: () => void) => runSession({ cards: ks.map((k) => typeSound(k.k, { onResult: (ok) => { if (ok) got.push(k.k); }, skip: (run) => run.next() })), noRetry: true, onExit: quit, onDone: done });
  const keep = () => { learnKana(got); got.forEach((k) => grade(`k:${k}`, true)); S.started = true; save(); };
  const end = () => {
    keep(); sfx('done');
    const here = S.step ? `chapter ${chapterNow()}` : 'chapter 1';
    page('Level check finished', `You know ${got.length} of ${list.length} ${name}`, [got.length ? `You go on from ${here}. It skips teaching the letters you know and keeps the words, speaking and listening.` : `No problem. The chapters teach every letter from the start.`,
      name === 'katakana' ? 'Later chapters are written with both scripts, so learn the rest of the katakana first. You can take this check again at any time from Settings.' : null], btn('Go to my course', home));
  };
  ask(first, () => {
    if (got.length >= 11) { learnKana(list.map((k) => k.k)); S.started = true; save(); return next(); }
    if (got.length <= 2) return end();
    page('Level check', `${got.length} of 12 right`, [`You know some ${name}. Now the other ${list.length - 12} letters, so the course only teaches the ones you need.`], btn('Go on', () => ask(shuffle(list.filter((k) => !first.includes(k))), end)), link('Stop here', end));
  });
}

function levels(lo: number, hi: number, home: () => void) {
  // Stretches already finished in the course count as passed.
  while (lo + 1 < MARKS.length && endOf(MARKS[lo + 1]) <= S.step) lo++;
  const i = nextMark(lo, Math.max(hi, lo + 1));
  if (i == null) return result(lo, home);
  const from = i ? MARKS[i - 1] + 1 : 7, lv = levelAt(MARKS[i]);
  page('Level check', lo < 0 && hi === MARKS.length ? 'You can read both scripts' : `Next: ${lv}, chapters ${from} to ${MARKS[i]}`,
    [lo < 0 && hi === MARKS.length ? 'Now six questions at a time on words, kanji, grammar and listening.' : hi === MARKS.length ? 'That went well, so the next six questions jump ahead.' : 'These six questions narrow it down.'],
    btn('Go on', () => {
      const b = block(i);
      runSession({ cards: b.cards, noRetry: true, onExit: () => result(lo, home), onDone: () => (b.right() >= PASS ? levels(i, hi, home) : levels(lo, i, home)) });
    }), link('Stop here', () => result(lo, home)));
}
function result(lo: number, home: () => void) {
  sfx('done');
  const step = lo < 0 ? 0 : endOf(MARKS[lo]);
  if (!step && !S.step) return page('Level check finished', 'Start at chapter 1', ['The letters you know are skipped, so the first chapters go quickly. If one feels too easy, open it and tap “Already know this chapter? Test out”.'], btn('Go to my course', home));
  if (step <= S.step) return page('Level check finished', `Chapter ${chapterNow()} is the right place`, ['Nothing changes: you are already where the check would put you. If a single chapter feels easy, open it and tap “Already know this chapter? Test out”.'], btn('Go to my course', home));
  if (step >= STEPS.length) return page('Level check finished', 'You know the whole course', ['Everything up to the end of N1 went well. The course is marked as finished, and its words, kanji and grammar are in your review.'], btn('Go to my course', () => { placeAt(step); home(); }), link('Leave my place as it is', home));
  const ch = MARKS[lo] + 1, lv = levelAt(ch);
  page('Level check finished', `Start at chapter ${ch}`, [`That is ${lv}: “${CHAPTERS[ch - 1].title}”.`, `Chapters ${chapterNow()} to ${ch - 1} are marked as finished. You can still open any of them, and what they teach comes up in your review over the next weeks, so gaps show themselves.`],
    btn(`Start at chapter ${ch}`, () => { placeAt(step); home(); }), link(S.step ? 'Leave my place as it is' : 'Start from chapter 1 instead', home));
}
