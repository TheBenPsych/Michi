/** Awards, records, monthly badges and the numbers behind the look back at a year. Everything is worked out from real learning
 * already saved, so nothing can be bought, hurried or lost: a level that was reached once stays, and missing a day costs nothing. */
import { S, save, today, DAY } from '../store';
import { CHAPTERS, STEPS, where } from '../data/content';
import { isKanji } from '../data/kana';

const items = (kind: string) => Object.entries(S.items).filter(([id]) => id.startsWith(kind));
const kanji = () => items('k:').filter(([id]) => isKanji(id.slice(2))).length, letters = () => S.kana.filter((k) => !isKanji(k)).length;
const chapters = () => (S.step >= STEPS.length ? CHAPTERS.length : where(S.step).ch);
export const daysStudied = () => new Set([...Object.keys(S.log).map(Number), ...S.stepDays]).size;
export interface Award { id: string; who: string; name: string; tint: string; levels: number[]; count: () => number; /** What the number is, after it: "50 words met". */ what: string; how: string }
export const AWARDS: Award[] = [
  { id: 'letters', who: 'student', name: 'Letter learner', tint: '#8A63E0', levels: [10, 25, 46, 71, 104, 142, 200], count: letters, what: 'letters you can read', how: 'Learn hiragana and katakana.' },
  { id: 'words', who: 'mika', name: 'Word packer', tint: '#F0523D', levels: [10, 50, 100, 250, 500, 1000, 2000, 3500, 5000, 6500], count: () => items('w:').length, what: 'words met', how: 'Meet new words in your lessons.' },
  { id: 'kanji', who: 'aya', name: 'Kanji painter', tint: '#2EA86B', levels: [5, 25, 80, 200, 400, 750, 1200, 2136], count: kanji, what: 'kanji learned', how: 'Learn kanji in your lessons.' },
  { id: 'fixed', who: 'yuta', name: 'Mistake detective', tint: '#F5B31F', levels: [5, 20, 50, 100, 250, 500, 1000], count: () => Object.values(S.items).filter((i) => i.wrong > 0 && i.s >= 7).length, what: 'mistakes you put right', how: 'Remember something for a week that you once got wrong.' },
  { id: 'deep', who: 'ishida', name: 'Long memory', tint: '#8C9A3B', levels: [10, 50, 100, 250, 500, 1000, 2500, 5000], count: () => Object.values(S.items).filter((i) => i.s >= 21).length, what: 'things that will stay for weeks', how: 'Review until something stays with you for three weeks.' },
  { id: 'grammar', who: 'kato', name: 'Sentence builder', tint: '#3D6BE0', levels: [3, 10, 25, 50, 100, 200, 400], count: () => items('g:').length, what: 'grammar patterns met', how: 'Learn new patterns in your lessons.' },
  { id: 'chapters', who: 'lin', name: 'Path walker', tint: '#17A3A0', levels: [1, 3, 7, 13, 25, 50, 104, 250, 500, 978], count: chapters, what: 'chapters finished', how: 'Finish chapters of the course.' },
  { id: 'days', who: 'kenji', name: 'Here again', tint: '#4C7BEA', levels: [3, 10, 25, 50, 100, 200, 365], count: daysStudied, what: 'days of study', how: 'Study on any day. The days don’t have to be in a row.' },
  { id: 'talk', who: 'ryo', name: 'Small talker', tint: '#E8569A', levels: [5, 15, 30, 60, 100, 200], count: () => items('p:').length, what: 'phrases you can say', how: 'Learn phrases for real conversations.' },
  { id: 'real', who: 'haruka', name: 'Out in the world', tint: '#FF8A1F', levels: [1, 5, 15, 40, 100], count: () => Object.keys(S.cando).length, what: 'things done for real', how: 'Use your Japanese outside the app and tick it in the can-do log.' },
  { id: 'reads', who: 'sato', name: 'Bookworm', tint: '#B9783C', levels: [1, 5, 15, 40, 100], count: () => Object.keys(S.reads).length + Object.keys(S.told).length, what: 'stories finished', how: 'Finish stories on the path and in the library.' },
  { id: 'writes', who: 'fumi', name: 'Letter writer', tint: '#A584D6', levels: [1, 5, 15, 40, 100], count: () => Object.keys(S.journal).length, what: 'texts of your own', how: 'Write your own text in a chapter’s writing task.' },
];
export const awardOf = (id: string) => AWARDS.find((a) => a.id === id)!;
/** How many levels of an award have been reached, ever. */
export const levelsOf = (a: Award) => (S.won[a.id] ?? []).length;
export interface Won { award: Award; level: number }

/* ---------- months ---------- */
export const monthKey = (day: number) => new Date(day * DAY).toISOString().slice(0, 7);
/** Days of study that earn the month's badge: fewer for someone who studies less often. */
export const monthGoal = () => (S.settings.rhythm === 'daily' ? 12 : S.settings.rhythm === 'often' ? 6 : 4);
export const daysIn = (key: string) => Object.keys(S.log).filter((d) => monthKey(+d) === key).length;
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/** Who stands on each month's badge, and its colours. The thing beside them is drawn in badges.ts. */
export const MONTH: { who: string; tint: string; what: string }[] = [
  { who: 'kenji', tint: '#E4483A', what: 'New Year kite' }, { who: 'tanaka', tint: '#7C5BD6', what: 'Lucky beans' }, { who: 'aya', tint: '#EE7FA6', what: 'Plum blossom' }, { who: 'mika', tint: '#F58FB0', what: 'Cherry blossom' },
  { who: 'yuta', tint: '#2F8FE0', what: 'Carp streamer' }, { who: 'lin', tint: '#5B74D8', what: 'Rainy season' }, { who: 'ryo', tint: '#3A3F9E', what: 'Fireworks' }, { who: 'fumi', tint: '#2EA86B', what: 'Watermelon' },
  { who: 'kato', tint: '#34406E', what: 'Harvest moon' }, { who: 'haruka', tint: '#D9572B', what: 'Maple leaves' }, { who: 'ishida', tint: '#E0A21F', what: 'Ginkgo leaf' }, { who: 'sato', tint: '#3E8FB8', what: 'First snow' },
];
export const monthsWon = () => Object.keys(S.won).filter((k) => k.startsWith('m:')).map((k) => k.slice(2)).sort().reverse();

/* ---------- counting ---------- */
/** Totals now: words, kanji, letters, steps. */
export const totals = () => [items('w:').length, kanji(), letters(), S.step];
const FIRST_YEAR = 2026; // everything in 2026 was learned in 2026: the course began that autumn
/** Look at everything learned and note the levels reached since last time. Returns only the new ones, the best level of each award.
 * The very first look fills in what was earned before awards existed, quietly. */
export function tally(now = today()): { awards: Won[]; month: string | null } {
  const first = !S.won._, awards: Won[] = []; let month: string | null = null, changed = first;
  if (first) S.won._ = [now];
  for (const a of AWARDS) {
    const had = S.won[a.id] ?? [], n = a.levels.filter((l) => a.count() >= l).length;
    if (n > had.length) { S.won[a.id] = [...had, ...Array(n - had.length).fill(first ? 0 : now)]; changed = true; if (!first) awards.push({ award: a, level: n }); }
  }
  for (const key of new Set(Object.keys(S.log).map((d) => monthKey(+d)))) if (!S.won[`m:${key}`] && daysIn(key) >= monthGoal()) { S.won[`m:${key}`] = [first ? 0 : now]; changed = true; if (!first && key === monthKey(now)) month = key; }
  const y = +monthKey(now).slice(0, 4); if (!S.yr[y]) { S.yr[y] = y <= FIRST_YEAR ? [0, 0, 0, 0] : totals(); changed = true; }
  if (changed) save();
  return { awards, month };
}
/** Won in the last two days: worth a small "New". */
export const isNew = (key: string, now = today()) => { const d = S.won[key]?.at(-1) ?? 0; return d > 0 && now - d < 2; };

/* ---------- records ---------- */
export interface Rec { who: string; tint: string; n: number; name: string; sub: string }
const date = (d: number) => new Date(d * DAY).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
export function records(): Rec[] {
  const out: Rec[] = [], best = Object.entries(S.log).sort((a, b) => b[1] - a[1])[0];
  if (best) out.push({ who: 'kenji', tint: '#4C7BEA', n: best[1], name: best[1] === 1 ? 'Answer in one day' : 'Answers in one day', sub: date(+best[0]) });
  const per: Record<number, number> = {}; for (const d of S.stepDays) per[d] = (per[d] ?? 0) + 1;
  const st = Object.entries(per).sort((a, b) => b[1] - a[1])[0]; if (st) out.push({ who: 'lin', tint: '#17A3A0', n: st[1], name: st[1] === 1 ? 'Step in one day' : 'Steps in one day', sub: date(+st[0]) });
  const s = Math.round(Math.max(0, ...Object.values(S.items).map((i) => i.s))); if (s > 1) out.push({ who: 'ishida', tint: '#8C9A3B', n: s, name: 'Days of memory', sub: 'your strongest item' });
  return out;
}

/* ---------- the look back ---------- */
/** The year that can be looked back on: from December until the end of January. */
export const yearToSee = (now = today()) => { const [y, m] = monthKey(now).split('-').map(Number); return m === 12 ? y : m === 1 ? y - 1 : null; };
export function yearOf(y: number) {
  const days = Object.entries(S.log).filter(([d]) => monthKey(+d).startsWith(`${y}-`)), by: Record<string, number> = {};
  for (const [d] of days) by[monthKey(+d)] = (by[monthKey(+d)] ?? 0) + 1;
  const top = Object.entries(by).sort((a, b) => b[1] - a[1])[0], end = S.yr[y + 1] ?? totals(), from = S.yr[y] ?? [0, 0, 0, 0], [words, kan, lets, steps] = end.map((n, i) => Math.max(0, n - (from[i] ?? 0)));
  return { days: days.length, answers: days.reduce((n, [, c]) => n + c, 0), top: top ? { name: MONTHS[+top[0].slice(5) - 1], days: top[1] } : null, words, kanji: kan, letters: lets, steps };
}
