/** Seen again: words that the course would otherwise never use after teaching them come back later, in a new
 * sentence a few chapters on and in a short reading passage at a chapter review (src/data/reuse.json). */
import R from './data/reuse.json';
import KA from './data/kanjiagain.json';
import GA from './data/grammaragain.json';
import { L, STEP_KANA, STEPS, GRAMMAR, CHAPTERS } from './data/content';
import CU from './data/culture.json';
import { h } from './ui';
import { KANJI } from './data/kana';
import { Card } from './engine';
import { choose, rl, pick, playBtn, voiceOf } from './cards';
import SC from './data/shortcuts.json';
import WR from './data/written.json';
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

/** Grammar seen again (src/data/grammaragain.json, scripts/grammaragain.py): N3-N1 grammar, adverbs and sound words that
 * would otherwise rarely appear after their lesson come back in a new sentence about 40 steps later. */
interface GEntry { id: string; g: string }
const gStep = new Map<string, number>();
STEPS.forEach((s, i) => s.items.forEach((x) => { if (x.startsWith('g:') && !gStep.has(x)) gStep.set(x, i); }));
export const GRAMMAR_AGAIN = (GA as GEntry[]).filter((e) => gStep.has(`g:${e.g}`)).map((e) => ({ ...e, at: Math.min(gStep.get(`g:${e.g}`)! + 40, STEPS.length - 1) }));
const GBY = new Map<number, GEntry[]>();
for (const e of GRAMMAR_AGAIN) { const a = GBY.get(e.at) ?? []; a.push(e); GBY.set(e.at, a); }
const gTitle = new Map(GRAMMAR.map((g) => [g.id, g.title]));
const grammarCard = (e: GEntry): Card => {
  const others = pick(GRAMMAR_AGAIN.filter((x) => x.id !== e.id && L[x.id].en !== L[e.id].en), 2).map((x) => x.id);
  return choose({ item: `g:${e.g}`, tag: 'listen', cols: 1, prompt: 'Listen and read. What does it mean?',
    note: { title: 'Grammar seen again', text: gTitle.get(e.g) ?? '' },
    audio: () => sayLine(e.id, voice(e.id)), pre: () => rl(e.id),
    opts: [{ label: L[e.id].en, ok: true }, ...others.map((x) => ({ label: L[x].en }))], ok: `Correct. ${L[e.id].en}`, no: `It means: ${L[e.id].en}` });
};

/** The seen-again cards for step n (0-based), shown at the start of the step. */
/** Culture notes (src/data/culture.json): a short English note on life in Japan at the start of every 16th chapter or
 * so, tied to that part of the story. Ungraded; written in English and romaji so it never shows untaught kana or kanji. */
interface CEntry { ch: number; title: string; text: string }
const chFirst: number[] = []; { let f = 0; for (const c of CHAPTERS) { chFirst.push(f); f += c.steps.length; } }
export const CULTURE = (CU as CEntry[]).map((e) => ({ ...e, at: chFirst[e.ch] }));
const CBY = new Map(CULTURE.map((e) => [e.at, e]));
const cultureCard = (e: CEntry): Card => ({ tag: 'read', build(run, body) {
  body.append(h('p', { class: 'ey' }, 'Culture note'), h('h3', { class: 'lt' }, e.title), h('div', { class: 'note' }, h('p', null, e.text)));
  run.footer('Got it', run.next);
} });
/** Spoken shortcuts (src/data/shortcuts.json, scripts/shortcuts.py): ちゃう, なきゃ, とく... A note a few steps after the
 * full form (and casual speech) is taught, then a practice card 10 steps later: hear the short form, pick the full one. */
interface SEntry { key: string; g?: string; ch?: number; title: string; pattern: string; note: string; ex: { id: string; full: string }[] }
const plainAt = gStep.get('g:plain') ?? 0;
export const SHORTCUTS = (SC as SEntry[]).map((e) => ({ ...e, at: e.g ? Math.max(gStep.get(`g:${e.g}`) ?? 0, plainAt) + 4 : chFirst[e.ch!] + 1 }));
const SBY = new Map<number, Card[]>();
const addS = (n: number, c: Card) => SBY.set(n, [...(SBY.get(n) ?? []), c]);
const fulls = SHORTCUTS.flatMap((e) => e.ex.map((x) => x.full));
for (const e of SHORTCUTS) {
  addS(e.at, { tag: 'read', build(run, body) {
    body.append(h('p', { class: 'ey' }, 'Spoken shortcut'), h('h3', { class: 'lt' }, e.title.replace(/^Spoken shortcut · /, '')),
      h('div', { class: 'note' }, h('p', null, h('b', null, e.pattern)), h('p', null, e.note)),
      h('p', { class: 'hint' }, 'How people say it, and the full form. Tap ▶ to hear it.'),
      ...e.ex.map((x) => h('div', { class: 'dl' }, h('div', null, rl(x.id), h('div', { class: 'hint' }, `= ${x.full}  ·  ${L[x.id].en}`)), playBtn(() => sayLine(x.id, voiceOf(x.id))))));
    run.footer('Got it', run.next);
  } });
  for (const x of e.ex.slice(0, 2)) addS(Math.min(e.at + 10, STEPS.length - 1), choose({ tag: 'listen', cols: 1, prompt: 'Listen. Which is the full form of what you hear?',
    note: { title: 'Spoken shortcut', text: e.pattern }, audio: () => sayLine(x.id, voiceOf(x.id)), pre: () => rl(x.id),
    opts: [{ label: x.full, ok: true }, ...pick(fulls.filter((f) => f !== x.full), 2).map((label) => ({ label }))], ok: `Correct. ${L[x.id].en}`, no: `The full form is ${x.full}. ${L[x.id].en}` }));
}
/** Written style (src/data/written.json, scripts/written.py): notes on である, news and essay style at ch200/300/450,
 * then 16 short articles in that style from N3 to N1, each with a question. */
const WRITTEN = WR as { notes: { ch: number; title: string; pattern: string; note: string; ex: string[] }[]; articles: { ch: number; id: string; title: string; q: string; a: string; no: string[] }[] };
const exList = (ids: string[]) => ids.map((id) => h('div', { class: 'dl' }, h('div', null, rl(id), h('div', { class: 'hint' }, L[id].en)), playBtn(() => sayLine(id, voiceOf(id)))));
for (const e of WRITTEN.notes) addS(chFirst[e.ch] + 1, { tag: 'read', build(run, body) {
  body.append(h('p', { class: 'ey' }, 'Written Japanese'), h('h3', { class: 'lt' }, e.title), h('div', { class: 'note' }, h('p', null, h('b', null, e.pattern)), h('p', null, e.note)),
    h('p', { class: 'hint' }, 'Examples. Tap ▶ to hear each one.'), ...exList(e.ex));
  run.footer('Got it', run.next);
} });
export const ARTICLES = WRITTEN.articles.map((e) => ({ ...e, at: chFirst[e.ch] + 2 }));
for (const e of ARTICLES) addS(e.at, choose({ tag: 'read', cols: 1, prompt: `Read the article: “${e.title}”. ${e.q}`,
  note: { title: 'Written Japanese', text: 'Plain and である style, as in newspapers and essays. Tap ▶ to hear it read.' },
  audio: () => sayLine(e.id, voiceOf(e.id)), pre: () => rl(e.id),
  opts: [{ label: e.a, ok: true }, ...e.no.map((label) => ({ label }))], ok: `Correct. ${e.a}.`, no: `It was: ${e.a}.` }));
export const WRITTEN_NOTES = WRITTEN.notes;
export const reuseCards = (n: number): Card[] => [...(CBY.has(n) ? [cultureCard(CBY.get(n)!)] : []), ...(SBY.get(n) ?? []), ...(BY.get(n) ?? []).map((e) => (e.w ? sentence(e) : passage(e))), ...(KBY.get(n) ?? []).map(kanjiCard), ...(GBY.get(n) ?? []).map(grammarCard)];
export const REUSE = R as Entry[];
