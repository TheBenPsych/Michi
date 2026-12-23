import { h } from './ui';
import { S } from './store';

/** Shiru, the Shirube dragon (drawn by scripts/art/build_shiru.py into public/shiru/).
 * Where he belongs: at the edges of study, one of him per screen. He greets, marks what is finished and keeps empty pages company.
 * He never appears while a question is open, never reacts to a wrong answer and never nags. 'long' is kept for finishing a level. */
export type Pose = 'hold' | 'think' | 'hello' | 'seal' | 'sleep' | 'read' | 'write' | 'listen' | 'fly' | 'long';
/** What each pose shows, and its width for a height of 1. */
export const POSES: Record<Pose, [string, number]> = {
  hold: ['holding his pearl', 1.01], think: ['thinking', 1.01], hello: ['waving hello', 1.01], seal: ['holding up the name seal', 1.01], sleep: ['asleep', 1.273],
  read: ['reading a book', 1.01], write: ['writing with a brush', 1.01], listen: ['listening', 1.01], fly: ['flying after his pearl', 1.6], long: ['as the long dragon, rising through the clouds', 0.701],
};
export function shiru(pose: Pose, size = 140, cls = ''): HTMLElement {
  const img = document.createElement('img');
  img.src = `shiru/${pose}.svg${S.settings.motion ? '' : '#still'}`;
  img.alt = `Shiru the dragon, ${POSES[pose][0]}`; img.className = `shiru ${cls}`.trim(); img.width = Math.round(size * POSES[pose][1]); img.height = size; img.decoding = 'async';
  img.style.width = `${img.width}px`; // wide layouts stretch a page's children
  return img;
}
/** Shiru beside a line or two of text, for pages with nothing on them yet. */
export const shiruRow = (pose: Pose, ...kids: (Node | null)[]) => h('div', { class: 'shiru-row' }, shiru(pose, 92), h('div', { class: 'tx' }, ...kids));
