/** Joins the progress of two devices that both moved on since they last matched. `base` is the copy they last shared, so a word
 * deleted on one device stays deleted and a word added on either is kept. With no base (a device linked for the first time)
 * everything from both is kept. */
import { State, Item, fresh } from './store';

type Rec<T> = Record<string, T>;
const same = (a: unknown, b: unknown) => a === b || JSON.stringify(a) === JSON.stringify(b);
/** Merge keyed values one by one; `both` decides when both sides changed the same key. */
function rec<T>(base: Rec<T>, mine: Rec<T>, theirs: Rec<T>, both: (m: T, t: T, b: T | undefined) => T): Rec<T> {
  const out: Rec<T> = {};
  for (const k of new Set([...Object.keys(theirs), ...Object.keys(mine)])) {
    const b = base[k], m = mine[k], t = theirs[k];
    if (m === undefined) { if (b === undefined || !same(b, t)) out[k] = t; } // deleted here, unless it changed there since
    else if (t === undefined) { if (b === undefined || !same(b, m)) out[k] = m; }
    else out[k] = same(m, t) || same(b, t) ? m : same(b, m) ? t : both(m, t, b);
  }
  return out;
}
/** Lists of things with a key, merged like records. The result is newest first. */
function list<T>(base: T[], mine: T[], theirs: T[], key: (x: T) => string, when: (x: T) => number): T[] {
  const by = (l: T[]) => Object.fromEntries(l.map((x) => [`_${key(x)}`, x])) as Rec<T>;
  return Object.values(rec(by(base), by(mine), by(theirs), (m) => m)).sort((a, b) => when(b) - when(a));
}
/** The answer given last wins; the same day, the one with more answers behind it. */
const item = (m: Item, t: Item) => (m.last !== t.last ? (m.last > t.last ? m : t) : m.seen >= t.seen ? m : t);
const longer = <T>(m: T[], t: T[]) => (m.length >= t.length ? m : t);
const union = (a: string[], b: string[]) => [...new Set([...a, ...b])];
/** Days noted on both devices: mine, and what the other one added since the base. */
function days(b: number[], m: number[], t: number[]) {
  const left = [...b], added = t.filter((d) => { const i = left.indexOf(d); if (i < 0) return true; left.splice(i, 1); return false; });
  return [...m, ...added].sort((x, y) => x - y);
}
/** The same progress written the same way, whatever order it was stored in. Settings are left out: they stay each device's own. */
export const canon = (s: State) => JSON.stringify({ ...s, settings: 0 }, (_, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1))) : v));

export function merge(base: State | null, mine: State, theirs: State): State {
  // Started over (or opened a progress file) on one device since they last matched: that copy is the one to keep.
  if (base && mine.born !== theirs.born) return mine.born > theirs.born ? mine : { ...theirs, settings: mine.settings };
  const b = base ?? fresh(), first = !base;
  // Answers and minutes add up from both sides; on a first link they may be the same ones, moved over by file.
  const count = (m: number, t: number, was = 0) => (first ? Math.max(m, t) : Math.max(m, t, m + t - was));
  // The device further along the course decides the place in it.
  const ahead = mine.step !== theirs.step ? (mine.step > theirs.step ? mine : theirs) : mine.pos >= theirs.pos ? mine : theirs;
  const pickOne = <K extends keyof State>(k: K): State[K] => (first ? theirs[k] : same(theirs[k], b[k]) ? mine[k] : theirs[k]);
  return {
    ...theirs, ...mine,
    born: Math.max(mine.born, theirs.born), started: mine.started || theirs.started,
    step: ahead.step, pos: ahead.pos, base: ahead.base, caught: ahead.caught,
    kana: union(mine.kana, theirs.kana), tools: union(mine.tools, theirs.tools),
    items: rec(b.items, mine.items, theirs.items, item),
    warmDay: Math.max(mine.warmDay, theirs.warmDay), lastDay: Math.max(mine.lastDay, theirs.lastDay), backDay: Math.max(mine.backDay, theirs.backDay),
    hooks: rec(b.hooks, mine.hooks, theirs.hooks, (m) => m), saved: rec(b.saved, mine.saved, theirs.saved, (m) => m), me: rec(b.me, mine.me, theirs.me, (m) => m),
    journal: rec(b.journal, mine.journal, theirs.journal, (m, t) => (m.length >= t.length ? m : t)),
    log: rec(b.log as Rec<number>, mine.log as Rec<number>, theirs.log as Rec<number>, count), out: rec(b.out as Rec<number>, mine.out as Rec<number>, theirs.out as Rec<number>, count) as State['out'],
    slips: rec(b.slips, mine.slips, theirs.slips, longer), reads: rec(b.reads, mine.reads, theirs.reads, longer), swaps: rec(b.swaps ?? {}, mine.swaps ?? {}, theirs.swaps ?? {}, (m, t) => Math.min(m, t)), cando: rec(b.cando as Rec<number>, mine.cando as Rec<number>, theirs.cando as Rec<number>, (m, t) => Math.min(m, t)),
    told: rec((b.told ?? {}) as Rec<number>, (mine.told ?? {}) as Rec<number>, (theirs.told ?? {}) as Rec<number>, (m, t) => Math.min(m, t)),
    // An award counts from the first day either device had it, and is never lost.
    won: rec({}, mine.won ?? {}, theirs.won ?? {}, (m, t) => longer(m, t).map((d, i) => Math.min(d, m[i] ?? d, t[i] ?? d))), yr: rec({} as Rec<number[]>, (mine.yr ?? {}) as Rec<number[]>, (theirs.yr ?? {}) as Rec<number[]>, (m, t) => m.map((x, i) => Math.min(x, t[i] ?? x))) as State['yr'], you: pickOne('you') ?? [],
    texts: list(b.texts, mine.texts, theirs.texts, (x) => String(x.id), (x) => x.id), fixes: list(b.fixes, mine.fixes, theirs.fixes, (x) => String(x.id), (x) => x.id),
    gaps: list(b.gaps, mine.gaps, theirs.gaps, (x) => x.en, (x) => x.day),
    stepDays: (first ? longer(mine.stepDays, theirs.stepDays) : days(b.stepDays, mine.stepDays, theirs.stepDays)).slice(-200),
    outDay: mine.outDay.day === theirs.outDay.day ? { day: mine.outDay.day, done: union(mine.outDay.done, theirs.outDay.done) } : mine.outDay.day > theirs.outDay.day ? mine.outDay : theirs.outDay,
    plan: pickOne('plan'), pace: pickOne('pace'),
    // Text size, theme and reminders stay each device's own. A device with nothing on it yet starts with the other's.
    settings: first && !mine.step && !Object.keys(mine.items).length ? theirs.settings : mine.settings,
  };
}
