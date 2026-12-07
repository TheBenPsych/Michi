/** The word bank: everyday N5/N4 words that the Genki-range chapters use or need but never taught as words
 * (src/data/vocab.json, chosen from the JLPT word lists against the course in the 2026-12 review). Each step that has
 * some teaches them first, before its own lesson: meet two at a time, practise by ear and by reading, then a short check. */
import V from './data/vocab.json';
import { L, WORDS } from './data/content';
import { Card } from './engine';
import { meetWord, pickPic, spell, choose, pick, shuffle } from './cards';
import { sayLine } from './audio';

const BY = new Map<number, string[]>();
for (const v of V as { id: string; at: number }[]) BY.set(v.at, [...(BY.get(v.at) ?? []), v.id]);
const BANK = (V as { id: string; at: number }[]).map((v) => v.id);
export const VOCAB_STEPS = [...BY.keys()];

/** Graded: read the meaning, pick the word. */
const whichWord = (id: string, pool: string[]): Card => choose({
  item: `w:${id}`, tag: 'read', prompt: `Which word means “${L[id].en}”?`, cols: 1,
  opts: [{ jp: L[id].ja, ok: true, play: () => sayLine(id) }, ...pick(pool.filter((x) => x !== id && L[x].en !== L[id].en && L[x].ja !== L[id].ja), 2).map((x) => ({ jp: L[x].ja }))],
  ok: `Correct. ${L[id].ja} · ${L[id].en}`, no: `${L[id].ja} means ${L[id].en}.`,
});

/** The word-bank cards for step n (0-based), or none. */
export function vocabCards(n: number): Card[] {
  const ids = BY.get(n);
  if (!ids) return [];
  // Distractors: this step's words and the bank words just before them.
  const at = BANK.indexOf(ids[0]), pool = [...ids, ...BANK.slice(Math.max(0, at - 6), at)];
  if (pool.length < 4) pool.push(...WORDS.filter((w) => w.step - 1 < n && !pool.includes(w.id)).slice(-6).map((w) => w.id));
  const cards: Card[] = [];
  for (let i = 0; i < ids.length; i += 2) {
    const pair = ids.slice(i, i + 2);
    cards.push(...pair.map((id, j) => meetWord(id, [i + j + 1, ids.length])), ...shuffle(pair).map((id) => pickPic(id, pool, 'hear')));
  }
  cards.push(...shuffle(ids).map((id) => pickPic(id, pool, 'read')));
  cards.push(...shuffle(ids).map((id, i) => (i % 2 ? spell(id, 'audio') : whichWord(id, pool))));
  return cards;
}
