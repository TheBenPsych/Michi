/** Seen again: words that the course would otherwise never use after teaching them come back later, in a new
 * sentence a few chapters on and in a short reading passage at a chapter review (src/data/reuse.json). */
import R from './data/reuse.json';
import { L } from './data/content';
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

/** The seen-again cards for step n (0-based), shown at the start of the step. */
export const reuseCards = (n: number): Card[] => (BY.get(n) ?? []).map((e) => (e.w ? sentence(e) : passage(e)));
export const REUSE = R as Entry[];
