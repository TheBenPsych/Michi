/** Everything the app remembers, kept on the phone only (localStorage). */
import LIGHT_IDS from './data/light.json';
import { kanaOf } from './data/kana';
export interface Item {
  /** Memory strength in days: roughly how long until the chance of recalling it drops to 90%. */
  s: number;
  /** Day it was last answered (or first met). */
  last: number;
  due: number; seen: number; wrong: number;
  /** Old ladder step, kept in step with s for the chart dots. */
  box: number;
  /** The letter it was last mixed up with, and the wrong count when it was last rescued. */
  conf?: string; rescued?: number;
  /** Set on a word once it has been shown in kanji (kanjiwords.ts). */
  kj?: 1;
}
export type Rhythm = 'daily' | 'often' | 'sometimes';
export type Size = 2 | 6 | 15;
export interface Settings { theme: 'auto' | 'light' | 'dark'; /** Set once dark became the normal look (December 2026): an 'auto' saved before that was only the old default. */ dk?: 1; /** Vibration, and what drifts past the path in each season (both on unless turned off). */ buzz?: boolean; season?: boolean; lightPal: string; darkPal: string; sfx: boolean; motion: boolean; speech: boolean; strict: boolean; paper: boolean; warm: 3 | 5 | 10; text: 0 | 1 | 2; rhythm: Rhythm; size: Size; remind: number; /** Reader furigana: only over kanji not yet learned, over all, or none. */ furi: 'new' | 'all' | 'none'; /** Flat pictures without the paper-cut shadows and grain. */ simple: boolean; /** Pitch-accent line over the kana on word cards. */ pitch?: boolean; /** Quiet mode: answer by keyboard only, no microphone. */ quiet?: boolean; /** Flashcard front: the Japanese, the English, or either. */ flash?: 'ja' | 'en' | 'mix' }
/** A word saved from the dictionary (reviewed as item d:word|reading). */
export interface Saved { w: string; r: string; en: string; day: number; /** The sentence it was saved from. */ from?: From }
/** Where a word was met: the word as it stood there, the sentence, its English and its course line when it is a whole line. */
export interface From { t: string; ja: string; en?: string; line?: string }
/** A text pasted or shared into the reader. */
export interface Text { id: number; title: string; text: string; day: number }
export interface State {
  started: boolean;
  /** Steps of Chapter 1 finished (0 to 5). */
  step: number;
  /** Where the learner stopped inside the current step. */
  pos: number;
  /** Kana the learner has been taught (or showed they know in the level check). */
  kana: string[];
  /** Kana known when the current step was started, so a resumed step is rebuilt the same way. */
  base: string[];
  items: Record<string, Item>;
  warmDay: number;
  /** Last day anything was studied, and the day the welcome-back screen was last handled. */
  lastDay: number; backDay: number;
  /** The learner's own memory hooks, by item id. */
  hooks: Record<string, string>;
  /** Answers given on each day (day number to count), for the activity strip, the monthly badges and the look back at a year. */
  log: Record<number, number>;
  /** Words saved from the dictionary, by "word|reading". */
  saved: Record<string, Saved>;
  /** The reading pile: texts pasted or shared in, newest first. */
  texts: Text[];
  /** Days on which each kind of mistake happened ("form:te", "pair:wa_ga"…), newest last, for Mistake patterns. */
  slips: Record<string, number[]>;
  /** Can-do log: chapter number to the day the learner said they did it for real, outside the app. */
  cando: Record<number, number>;
  /** Path stories heard: chapter number (0-based) to the day of the first time. */
  told: Record<number, number>;
  /** Awards (cozy/awards.ts): the day each level was reached, by award, and the days of the monthly badges. Never taken away. */
  won: Record<string, number[]>;
  /** What there was at the start of each year, for the look back: words, kanji, letters, steps. */
  yr: Record<number, number[]>;
  /** The learner's own character: skin, hair, hair colour, beard, glasses, hat, top. Empty until they make one. */
  you: number[];
  /** JLPT plan: the level and test date (YYYY-MM-DD) the learner is aiming for, if any. */
  plan: { level: 'N5' | 'N4' | 'N3' | 'N2' | 'N1'; date: string } | null;
  /** New steps a day the learner is aiming for, and the days on which steps were finished (newest last), to compare. */
  pace: number; stepDays: number[];
  /** Practice tools the learner has opened since they unlocked, so new ones can say "New". */
  tools: string[];
  /** The learner's own answers about themselves (aboutme.ts), by topic key. */
  me: Record<string, string>;
  /** What the learner wrote for each chapter's writing task (serial.ts), by 1-based chapter. */
  journal: Record<string, string>;
  /** True once an extra review has been done since the last new step: the next plan then always offers the new step. */
  caught: boolean;
  /** Library reads: story id -> [day, characters per minute] for each timed read. */
  reads: Record<string, [number, number][]>;
  /** Quick swaps: run id -> best time in seconds, without looking. */
  swaps: Record<string, number>;
  /** Things the learner wanted to say but couldn't (Shelf), newest first. */
  gaps: { en: string; day: number }[];
  /** Corrections from a partner or tutor (Words > Corrections); each is also a review item x:{id}. */
  fixes: { id: number; said: string; fix: string; note: string; day: number }[];
  /** Minutes spent outside the app (Me > Beyond the app), by skill, and today's ticked plan items. */
  out: Record<'read' | 'listen' | 'talk' | 'write', number>;
  outDay: { day: number; done: string[] };
  /** When progress was last started over or replaced from a file (0: never). Sync then takes that copy instead of merging. */
  born: number;
  settings: Settings;
}
// Storage keys keep the old Kyōhon names so progress carries over to Shirube.
const KEY = 'kyohon.v1', DEVKEY = 'kyohon.dev', DEVFLAG = 'kyohon.devmode';
const flag = () => { try { return localStorage.getItem(DEVFLAG) === '1'; } catch { return false; } };
/** Dev tools: while on, everything is saved to a separate sandbox copy, and the real progress is left untouched. */
export const dev = { on: flag() };
/** The secret code that unlocks dev tools (typed on the Me page). */
export const DEV_CODE = 'shirube-dev';
export const fresh = (): State => ({ born: 0, started: false, step: 0, pos: 0, kana: [], base: [], items: {}, warmDay: 0, lastDay: 0, backDay: 0, hooks: {}, log: {}, saved: {}, texts: [], slips: {}, cando: {}, told: {}, won: {}, yr: {}, you: [], plan: null, pace: 1, stepDays: [], tools: [], me: {}, journal: {}, caught: false, reads: {}, swaps: {}, gaps: [], fixes: [], out: { read: 0, listen: 0, talk: 0, write: 0 }, outDay: { day: 0, done: [] },
  settings: { theme: 'dark', dk: 1, lightPal: 'paper', darkPal: 'night', sfx: true, motion: true, speech: true, strict: false, paper: false, warm: 3, text: 0, rhythm: 'daily', size: 6, remind: -1, furi: 'new', simple: false } });
export const DAY = 86400000;
export const today = (now = Date.now()) => Math.floor((now - new Date(now).getTimezoneOffset() * 60000) / DAY);
const GAPS = [1, 2, 4, 7, 14, 30];
const boxOf = (s: number) => (s >= 21 ? 4 : s >= 7 ? 3 : s >= 3 ? 2 : s >= 1.5 ? 1 : 0);
/** Fill in anything an older save is missing. */
export function normalise(s: State): State {
  const f = fresh();
  const st: State = { ...f, ...s, hooks: { ...s.hooks }, log: { ...s.log }, saved: { ...s.saved }, texts: [...(s.texts ?? [])], slips: { ...s.slips }, cando: { ...s.cando }, told: { ...s.told }, won: { ...s.won }, yr: { ...s.yr }, you: [...(s.you ?? [])], tools: [...(s.tools ?? [])], stepDays: [...(s.stepDays ?? [])], me: { ...s.me }, journal: { ...s.journal }, reads: { ...s.reads }, swaps: { ...s.swaps }, gaps: [...(s.gaps ?? [])], fixes: [...(s.fixes ?? [])], out: { ...f.out, ...s.out }, outDay: { ...f.outDay, ...s.outDay }, settings: { ...f.settings, ...s.settings } };
  if (!s.settings?.dk) { st.settings.dk = 1; if (st.settings.theme === 'auto') st.settings.theme = 'dark'; }
  // Items saved by the old fixed ladder get a strength that matches their step on it.
  for (const it of Object.values(st.items)) if (it.s == null) { it.s = GAPS[Math.max(0, it.box - 1)] ?? 1; it.last = it.due - GAPS[Math.min(it.box, GAPS.length - 1)]; }
  if (!st.lastDay) st.lastDay = Math.max(0, ...Object.values(st.items).map((i) => i.last));
  return st;
}
function load(): State {
  try { const raw = localStorage.getItem(dev.on ? DEVKEY : KEY) ?? (dev.on ? localStorage.getItem(KEY) : null); if (raw) return normalise(JSON.parse(raw) as State); } catch { /* first run */ }
  return fresh();
}
export const S: State = load();
/** Called after every save (sync.ts sends the change on a little later). */
export const saved: { hook: () => void } = { hook: () => {} };
export const save = () => { saved.hook(); try { localStorage.setItem(dev.on ? DEVKEY : KEY, JSON.stringify(S)); } catch { /* storage full or blocked */ } };
/** Turn dev tools on: start a sandbox that is a copy of the real progress. */
export function devOn() { try { localStorage.setItem(DEVKEY, JSON.stringify(S)); localStorage.setItem(DEVFLAG, '1'); } catch { /* blocked */ } dev.on = true; }
/** Turn dev tools off: throw the sandbox away and go back to the real progress exactly as it was. */
export function devOff() {
  try { localStorage.removeItem(DEVFLAG); localStorage.removeItem(DEVKEY); } catch { /* blocked */ }
  dev.on = false;
  Object.assign(S, fresh(), load());
}
/** Dev only: jump to the start of any step, knowing every kana the steps before it teach. */
export function devJump(step: number, kana = '') {
  if (!dev.on) return;
  S.step = step; S.pos = 0; S.started = true;
  for (const k of kana) if (!S.kana.includes(k)) S.kana.push(k);
  save();
}
export const reset = () => { Object.assign(S, fresh(), { born: Date.now() }); save(); };

/** Progress as a file, to move it between the phone and the computer. */
export const exportState = () => JSON.stringify({ app: 'kyohon', version: 1, saved: new Date().toISOString(), state: S });
/** Replace this device's progress with a file made by exportState. Returns false if the file is not Kyōhon progress. */
export function importState(text: string): boolean {
  try {
    const f = JSON.parse(text) as { app?: string; state?: State };
    if (f.app !== 'kyohon' || !f.state || typeof f.state.items !== 'object' || !Array.isArray(f.state.kana)) return false;
    Object.assign(S, fresh(), normalise(f.state), { born: Date.now() }); save();
    return true;
  } catch { return false; }
}

const newItem = (now: number): Item => ({ s: 1, last: now, due: now + 1, seen: 0, wrong: 0, box: 0 });
export const knows = (k: string) => S.kana.includes(k);
export function learnKana(ks: string[]) { for (const k of ks) { if (!S.kana.includes(k)) S.kana.push(k); S.items[`k:${k}`] ||= newItem(today()); } save(); }
/** Sound words taught late in the course (src/data/light.json, from chapter 605): studied and practised in their lesson,
 * but not tested and not brought back in review, so the review time goes to everyday words instead. */
export const LIGHT = new Set<string>((LIGHT_IDS as string[]).map((id) => `g:${id}`));
export function meet(id: string) { if (LIGHT.has(id)) return; S.items[id] ||= newItem(today()); save(); }

/** Things the learner knew before Shirube (level check). They come up for a first look spread over the next weeks, about eight a
 * day, so the check does not turn into one huge review. */
export function seed(ids: string[], now = today()) {
  const fresh = ids.filter((id) => !S.items[id] && !LIGHT.has(id)), days = Math.min(365, Math.max(14, Math.ceil(fresh.length / 8)));
  for (const id of fresh) { const s = 5 + Math.round(Math.random() * (days - 5)); S.items[id] = { s, last: now, due: now + s, seen: 1, wrong: 0, box: boxOf(s) }; }
  save();
}

/** Chance (0 to 1) that the item is still remembered today. Strength s is the day count where it falls to 90%. */
export function recall(it: Item, now = today()) { return Math.pow(0.9, Math.max(0, now - it.last) / Math.max(0.5, it.s)); }
/** Record a first-try answer. Each item keeps its own strength: easy items space out faster, and a slip after a long gap only steps back a little. */
export function grade(id: string, ok: boolean, now = today()) {
  if (LIGHT.has(id)) return;
  const it = (S.items[id] ||= newItem(now));
  const r = recall(it, now);
  it.seen++;
  if (ok) {
    // Remembering something that was close to fading strengthens it most.
    const ease = 2.6 - 0.25 * Math.min(it.wrong, 4);
    it.s = Math.min(365, Math.max(it.s + 1, it.s * (1 + (ease - 1) * (1.4 - r))));
  } else {
    it.wrong++;
    // Forgetting after a long gap is normal: keep part of the strength it had built.
    it.s = Math.max(1, it.s * (r < 0.8 ? 0.5 : 0.3));
  }
  it.last = now;
  it.due = now + (ok ? Math.max(1, Math.round(it.s)) : 1);
  it.box = boxOf(it.s);
  S.lastDay = now;
  S.log[now] = (S.log[now] ?? 0) + 1;
  for (const d of Object.keys(S.log)) if (Number(d) < now - 800) delete S.log[Number(d)];
  save();
}
/** Flashcard ratings, Anki-style: 1 Again, 2 Hard, 3 Good, 4 Easy. The new strength in days, worked out the same way as grade(). */
export function rated(it: Item | undefined, r: 1 | 2 | 3 | 4, now = today()): number {
  const b = it ?? newItem(now), rc = recall(b, now);
  if (r === 1) return Math.max(1, b.s * (rc < 0.8 ? 0.5 : 0.3));
  const ease = 2.6 - 0.25 * Math.min(b.wrong, 4), good = Math.min(365, Math.max(b.s + 1, b.s * (1 + (ease - 1) * (1.4 - rc))));
  return r === 2 ? Math.max(1, Math.min(good, b.s * 1.2)) : r === 4 ? Math.min(365, good * 1.5) : good;
}
/** Days until a card comes back after rating it r. */
export const nextIn = (it: Item | undefined, r: 1 | 2 | 3 | 4, now = today()) => (r === 1 ? 1 : Math.max(1, Math.round(rated(it, r, now))));
export function rate(id: string, r: 1 | 2 | 3 | 4, now = today()) {
  const s = rated(S.items[id], r, now), days = nextIn(S.items[id], r, now);
  grade(id, r > 1, now);
  const it = S.items[id]; it.s = s; it.due = now + days; it.box = boxOf(s); save();
}
/** An item as it was before an answer, so a mistaken tap can be taken back completely. */
export interface Graded { it?: Item; day: number; last: number; n: number }
export const snapshot = (id: string, now = today()): Graded => ({ it: S.items[id] && { ...S.items[id] }, day: now, last: S.lastDay, n: S.log[now] ?? 0 });
export function ungrade(id: string, was: Graded) {
  if (was.it) S.items[id] = was.it; else delete S.items[id];
  S.lastDay = was.last; if (was.n) S.log[was.day] = was.n; else delete S.log[was.day];
  save();
}
/** Remember which letter an item was mixed up with, for the lookalike rescue. */
export function confuse(id: string, other: string) { const it = S.items[id]; if (it && `k:${other}` !== id) { it.conf = other; save(); } }

/** Which items a review can actually ask about; set by cards.ts (canQuiz). Items with no question, like a small ゃ on its own, are
 * practised inside words, so they must never sit in the review list: nothing could ever clear them. */
export const reviewable: { can: (id: string) => boolean } = { can: () => true };
export const reviewIds = () => Object.keys(S.items).filter((id) => !LIGHT.has(id) && reviewable.can(id));
/** Items to bring back today, the most faded first, never more than the cap (no backlog is ever shown). */
export function dueItems(cap: number, now = today()): string[] {
  return reviewIds().map((id) => [id, S.items[id]] as const).filter(([, it]) => it.due <= now)
    .sort((a, b) => recall(a[1], now) - recall(b[1], now) || b[1].wrong - a[1].wrong).slice(0, cap).map(([id]) => id);
}
/** The items most likely to fade next, due or not: used by the 2-minute session. */
export function fadingFirst(n: number, now = today()): string[] {
  return reviewIds().sort((a, b) => recall(S.items[a], now) - recall(S.items[b], now)).slice(0, n);
}
/** New steps a day over the last week (over the days since the first step, for someone who has just started). */
export function realPace(now = today()): number {
  const week = S.stepDays.filter((d) => now - d < 7); if (!week.length) return 0;
  return week.length / Math.min(7, Math.max(2, now - Math.min(...S.stepDays) + 1));
}
/** How many review items fit a session. Less regular learners get a little more review; more than one step a day teaches more, so
 * the review grows with it, up to three times. The two-minute session stays two minutes. */
export function reviewCap(size: Size, now = today()): number {
  if (size === 2) return 8;
  const base = ({ daily: 20, often: 24, sometimes: 28 } as const)[S.settings.rhythm];
  return Math.round(base * Math.min(3, Math.max(1, realPace(now)))) + (size === 15 ? 20 : 0);
}
export const weak = (id: string) => { const it = S.items[id]; return !!it && it.wrong > 0 && it.s < 3; };

/** Solid, fading or new, for the memory map. */
export type Strength = 'solid' | 'fading' | 'new';
export function strength(id: string, now = today()): Strength {
  const it = S.items[id];
  if (!it || it.seen === 0) return 'new';
  return recall(it, now) >= 0.85 && it.s >= 3 ? 'solid' : 'fading';
}

/** Days since the learner last studied (0 if today or never). */
export const away = (now = today()) => (S.lastDay ? now - S.lastDay : 0);

/** The quick fade check: a spread of up to n items, oldest-strength, recent and often-missed, instead of the whole overdue pile. */
export function fadeSample(n = 8, now = today()): string[] {
  const ids = reviewIds().filter((id) => S.items[id].seen > 0);
  const by = (f: (id: string) => number) => [...ids].sort((a, b) => f(a) - f(b));
  const picked: string[] = [];
  const lists = [by((id) => recall(S.items[id], now)), by((id) => -S.items[id].wrong), by((id) => -S.items[id].last)];
  for (let i = 0; picked.length < Math.min(n, ids.length); i++) { const l = lists[i % 3], x = l.find((id) => !picked.includes(id)); if (x) picked.push(x); }
  return picked;
}
/**
 * After the fade check, estimate what faded from the sample and reschedule everything else that is overdue.
 * Items like the ones remembered are spread out over the coming week; the rest come back a few per day.
 */
export function applyFadeCheck(results: Record<string, boolean>, now = today()) {
  const sampled = Object.keys(results), right = sampled.filter((id) => results[id]).length;
  const rate = sampled.length ? right / sampled.length : 1;
  const overdue = reviewIds().filter((id) => !(id in results) && S.items[id].due <= now)
    .sort((a, b) => recall(S.items[a], now) - recall(S.items[b], now));
  overdue.forEach((id, i) => {
    const it = S.items[id], keep = recall(it, now) >= 0.5 && rate >= 0.6;
    if (keep) it.due = now + 2 + (i % 6);
    else { it.s = Math.max(1, it.s * 0.5); it.due = now + 1 + Math.floor(i / 5); }
    it.box = boxOf(it.s);
  });
  S.backDay = now; save();
  const all = reviewIds().filter((id) => S.items[id].seen > 0);
  const gone = sampled.filter((id) => !results[id]).length / Math.max(1, sampled.length);
  const solid = all.filter((id) => strength(id, now) === 'solid').length / Math.max(1, all.length);
  return { solid: Math.round(solid * 100), gone: Math.round(gone * 100), fading: Math.max(0, 100 - Math.round(solid * 100) - Math.round(gone * 100)), back: overdue.filter((id) => S.items[id].due <= now + 3).slice(0, 6) };
}

/** Rescue a letter that keeps being missed: 3 more misses since it was last rescued, and the lookalike already taught. */
export function needsRescue(): [string, string] | null {
  for (const [id, it] of Object.entries(S.items)) {
    if (!id.startsWith('k:') || it.wrong - (it.rescued ?? 0) < 3) continue;
    const other = it.conf ?? kanaOf(id.slice(2))?.like;
    if (other && knows(other)) return [id.slice(2), other];
  }
  return null;
}
export function markRescued(k: string) { const it = S.items[`k:${k}`]; if (it) { it.rescued = it.wrong; save(); } }

/** Note a kind of mistake (kept for 60 days, at most 40 per kind). */
export function slip(kind: string) { const d = today(); S.slips[kind] = [...(S.slips[kind] ?? []).filter((x) => x > d - 60), d].slice(-40); save(); }
