/** Wrong answers that make the learner understand the whole sentence. Choices are in English, so one known word used to give the
 * answer away; the wrong ones now talk about the same things as the right one. */
import { L, GRAMMAR, STEPS } from './data/content';
import SEEN from './data/reuse.json';
import KANJI from './data/kanjiagain.json';
import POINTS from './data/grammaragain.json';

const COMMON = new Set('a an the to of in on at is am are was were be been it its i you he she we they my your his her our their me him them this that and or but so for with as do does did not no yes will would can could have has had there here what who when where how very just too from by if up out about'.split(' '));
/** The words that carry the meaning, roughly without their endings: "eating" and "eats" are both eat. */
export const gist = (en: string) => new Set((en.toLowerCase().replace(/[’']\w+/g, '').match(/[a-z]+/g) ?? []).filter((w) => !COMMON.has(w)).map((w) => w.replace(/(ing|ed|es|s|e)$/, '') || w));
/** Two sentences that say nearly the same thing can't stand against each other. */
export function sameGist(a: Set<string>, b: Set<string>): boolean { let n = 0; for (const w of a) if (b.has(w)) n++; return n / Math.max(1, a.size + b.size - n) > 0.6; }

/** How many steps away a wrong answer may come from, so none stands out as far too hard or too easy. */
export const REACH = 300;
let index: { ens: string[]; ats: number[]; gists: Set<string>[]; by: Map<string, number[]> } | null = null;
function lines() {
  if (index) return index;
  const taught = new Map<string, number>(), at = new Map<string, number>();
  STEPS.forEach((s, i) => s.items.forEach((x) => { if (!taught.has(x)) taught.set(x, i); }));
  const add = (id: string, n: number | undefined) => { if (n != null && L[id]?.chunks.length > 1 && !at.has(L[id].en)) at.set(L[id].en, n); };
  for (const e of SEEN as { id: string; at: number; w?: string }[]) if (e.w) add(e.id, e.at);
  for (const g of GRAMMAR) for (const id of g.examples) add(id, taught.get(`g:${g.id}`));
  for (const e of KANJI as { id: string; k: string }[]) add(e.id, taught.get(`k:${e.k}`));
  for (const e of POINTS as { id: string; g: string }[]) add(e.id, taught.get(`g:${e.g}`));
  const ens = [...at.keys()], ats = [...at.values()], gists = ens.map(gist), by = new Map<string, number[]>();
  gists.forEach((g, i) => { for (const w of g) { const a = by.get(w); if (a) a.push(i); else by.set(w, [i]); } });
  return (index = { ens, ats, gists, by });
}
/** Up to n English sentences from around step `at` that share their rarer words with this one, but mean something else. */
export function closest(en: string, n: number, at: number, not: string[] = []): string[] {
  const { ens, ats, gists, by } = lines(), mine = gist(en), score = new Map<number, number>();
  for (const w of mine) { const a = by.get(w); if (a) for (const i of a) score.set(i, (score.get(i) ?? 0) + 1 / Math.log2(2 + a.length)); }
  const out: string[] = [], taken = [mine, ...not.map(gist)], len = en.length;
  const best = [...score].filter(([i]) => ens[i] !== en && Math.abs(ats[i] - at) <= REACH && !not.includes(ens[i]) && ens[i].length > len * 0.55 && ens[i].length < len * 1.7).map(([i, s]) => [i, s - Math.abs(ens[i].length - len) / (3 * len) + Math.random() / 10] as const).sort((a, b) => b[1] - a[1]);
  for (const [i] of best.slice(0, 30)) { if (out.length === n) break; if (taken.some((g) => sameGist(g, gists[i]))) continue; out.push(ens[i]); taken.push(gists[i]); }
  return out;
}
/** The step an English sentence belongs to (for the tests). */
export const stepOf = (en: string) => { const { ens, ats } = lines(), i = ens.indexOf(en); return i < 0 ? -1 : ats[i]; };
