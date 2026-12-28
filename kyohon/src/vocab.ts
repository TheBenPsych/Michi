/** The word bank: common words from the JLPT lists that the chapters need but never teach as words (src/data/vocab.json).
 * The order is the lesson: up to chapter 104 every word was placed by hand in a step whose topic it fits and after the
 * grammar it needs (no dictionary-form verbs before the dictionary form); from chapter 105 on, common words come before
 * rare ones, each chapter's words are close in meaning and to its story, and sound-alikes never meet within 4 chapters. Each step that has
 * some teaches them first, before its own lesson: meet two at a time, practise by ear and by reading, then a short check. */
import V from './data/vocab.json';
import { L, WORDS } from './data/content';
import { Card } from './engine';
import { meetWord, pickPic, spell, choose, pick, shuffle } from './cards';
import { sayLine } from './audio';
import { S } from './store';
import { askKanji, named } from './kanjiwords';

const BY = new Map<number, string[]>();
for (const v of V as { id: string; at: number }[]) BY.set(v.at, [...(BY.get(v.at) ?? []), v.id]);
const BANK = (V as { id: string; at: number }[]).map((v) => v.id);
export const VOCAB_STEPS = [...BY.keys()];

/** Graded: read the meaning, pick the word. */
const whichWord = (id: string, pool: string[]): Card => {
  const ids = [id, ...pick(pool.filter((x) => x !== id && L[x].en !== L[id].en && L[x].ja !== L[id].ja), 2)], kanji = ids.every(askKanji);
  return { spells: { id, cue: 'mean' }, ...choose({
    item: `w:${id}`, tag: 'read', prompt: `Which word means “${L[id].en}”?`, cols: 1,
    opts: ids.map((x) => ({ jp: kanji ? askKanji(x)! : L[x].ja, ok: x === id })),
    ok: `Correct. ${named(id)} · ${L[id].en}`, no: `${named(id)} means ${L[id].en}.`,
  }) };
};

/** The word-bank cards for step n (0-based), or none. */
export function vocabCards(n: number): Card[] {
  const ids = BY.get(n);
  return ids ? teach(ids, n) : [];
}
/** Bank words from steps before n that this learner never met, because the words were moved after they passed: the first few. */
export const missedWords = (n: number, most = 3): Card[] => {
  const ids = (V as { id: string; at: number }[]).filter((v) => v.at < n && !S.items[`w:${v.id}`]).slice(0, most).map((v) => v.id);
  return ids.length ? teach(ids, n) : [];
};
function teach(ids: string[], n: number): Card[] {
  // Distractors: these words and the bank words just before them.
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
