/** Seen again: words that the course would otherwise never use after teaching them come back later, in a new
 * sentence a few chapters on and in a short reading passage at a chapter review (src/data/reuse.json). */
import R from './data/reuse.json';
import KA from './data/kanjiagain.json';
import { L, STEP_KANA, STEPS } from './data/content';
import { KANJI } from './data/kana';
import { Card } from './engine';
import { choose, rl, pick } from './cards';
import { sayLine } from './audio';

interface Entry { at: number; id: string; w?: string; ws?: string[]; q?: string; a?: string; no?: string[] }
const BY = new Map<number, Entry[]>();
for (const e of R as Entry[]) { const a = BY.get(e.at) ?? []; a.push(e); BY.set(e.at, a); }
const SENTS = (R as Entry[]).filter((e) => e.w).map((e) => e.id);
const voice = (id: string) => (L[id].voices[0] === 'm' ? 'm' : 'f');
const words = (ws: string[]) => ws.filter((w) => L[w]).map((w) => `${L[w].ja} (${L[w].en})`).join(', ');

const sentence = (e: Entry): Card => {
  const others = pick(SENTS.filter((x) => x !== e.id && L[x].en !== L[e.id].en), 2);
  return choose({ item: `w:${e.w}`, tag: 'listen', cols: 1, prompt: 'Listen and read. What does it mean?',
    note: { title: 'Seen again', text: words([e.w!]) },
    audio: () => sayLine(e.id, voice(e.id)), pre: () => rl(e.id),
    opts: [{ label: L[e.id].en, ok: true }, ...others.map((x) => ({ label: L[x].en }))], ok: `Correct. ${L[e.id].en}`, no: `It means: ${L[e.id].en}` });
};
const passage = (e: Entry): Card => choose({ tag: 'read', cols: 1, prompt: `Read and listen. ${e.q}`,
  note: { title: 'Words from before', text: words(e.ws ?? []) },
  audio: () => sayLine(e.id, voice(e.id)), pre: () => rl(e.id),
  opts: [{ label: e.a!, ok: true }, ...(e.no ?? []).map((label) => ({ label }))], ok: `Correct. ${e.a}.`, no: `It was: ${e.a}. ${L[e.id].en}` });

/** Kanji seen again (src/data/kanjiagain.json, scripts/kanjiagain.py): kanji the course would otherwise show in only a
 * few sentences come back in a new sentence about 20 steps after they are taught. The sentence is shown with the kanji
 * the learner knows (rl), so this is reading practice: no sound until the answer. */
interface KEntry { id: string; k: string }
const taught = new Map<string, number>();
STEP_KANA.forEach((ks, i) => { for (const c of ks) if (!taught.has(c)) taught.set(c, i); });
export const KANJI_AGAIN = (KA as KEntry[]).map((e) => ({ ...e, at: Math.min((taught.get(e.k) ?? 0) + 20, STEPS.length - 1) }));
const KBY = new Map<number, (KEntry & { at: number })[]>();
for (const e of KANJI_AGAIN) { const a = KBY.get(e.at) ?? []; a.push(e); KBY.set(e.at, a); }
const meanOf = new Map(KANJI.map((k) => [k.k, k.mean]));
const kanjiCard = (e: KEntry): Card => {
  const others = pick(KANJI_AGAIN.filter((x) => x.id !== e.id && L[x.id].en !== L[e.id].en), 2).map((x) => x.id);
  return choose({ item: `k:${e.k}`, tag: 'read', cols: 1, prompt: 'Read it. What does it mean?',
    note: { title: 'Kanji seen again', text: `${e.k}: ${meanOf.get(e.k) ?? ''}` }, pre: () => rl(e.id),
    opts: [{ label: L[e.id].en, ok: true }, ...others.map((x) => ({ label: L[x].en }))],
    ok: `Correct. ${L[e.id].en}`, no: `It means: ${L[e.id].en} (${L[e.id].ja})` });
};

/** The seen-again cards for step n (0-based), shown at the start of the step. */
export const reuseCards = (n: number): Card[] => [...(BY.get(n) ?? []).map((e) => (e.w ? sentence(e) : passage(e))), ...(KBY.get(n) ?? []).map(kanjiCard)];
export const REUSE = R as Entry[];
