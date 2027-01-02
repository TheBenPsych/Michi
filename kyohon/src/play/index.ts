/** Where the playful lesson cards go: chapters 4 to 20 so far. They come after the lesson has taught and practised the same thing,
 * and none of them is graded (the lesson's own questions are). */
import type { Card } from '../engine';
import { where } from '../data/content';
import { actCard } from './act';
import { handCard, sendCard } from './hand';
import { taleCard, TALES } from './tale';
import { fadeCard, fadeLines } from './fade';

/** The chapters (0-based) with playful lessons, and with the finish page that depends on how it went. */
export const playFor = (ch: number) => ch >= 3 && ch < 20;
/** By step (0-based): what is played after the step's own practice. */
export const PLAYS: Record<number, () => Card[]> = {
  18: () => [handCard('age25'), handCard('age26')],
  23: () => [handCard('clock3'), handCard('clock9')], 24: () => [handCard('clock4')], 28: () => [actCard('umbrella')],
  38: () => [handCard('order2'), handCard('order3')], 41: () => [actCard('cakeThere'), actCard('cakeFar')],
  49: () => [handCard('pay500'), handCard('pay800')], 50: () => [handCard('pay1500')], 60: () => [actCard('notmine')],
  68: () => [actCard('crab')], 71: () => [handCard('two'), handCard('three')], 73: () => [sendCard()],
};
/** A step's cards with the playful ones in place: in the middle of its own questions, so a long lesson has a change halfway. */
export function withPlays(cards: Card[], n: number): Card[] {
  const { ch, i, count } = where(n); if (!playFor(ch)) return cards;
  const out = [...cards], mine = PLAYS[n]?.() ?? [], last = i === count - 1, lines = last && !TALES[ch] ? fadeLines(cards.flatMap((c) => (c.gap ? [c.gap.id, ...c.gap.pool] : []))) : null;
  // after the first graded question: by then everything here has been taught and practised
  if (mine.length) { const g = out.findIndex((c) => c.item && !c.practice), at = g < 0 ? out.length : Math.max(g + 1, out.reduce((m, c, k) => (c.gap && c.practice ? k + 1 : m), 0)); out.splice(at, 0, ...mine); }
  if (lines) out.push(fadeCard(lines));
  if (last && TALES[ch]) out.push(taleCard(ch));
  return out;
}
