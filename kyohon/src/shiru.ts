import { h } from './ui';
import { S } from './store';
import { tanukiFig, type ACTS } from './tanuki';

/** Shiru, the Shirube tanuki (drawn and moved by src/tanuki.ts).
 * Where he belongs: at the edges of study, one of him per screen. He greets, marks what is finished and keeps empty pages company.
 * He never appears while a question is open, never reacts to a wrong answer and never nags. 'long' is kept for finishing a level. */
export type Pose = keyof typeof ACTS;
/** What each pose shows. */
export const POSES: Record<Pose, string> = {
  hold: 'drumming on his belly', think: 'thinking', hello: 'waving hello', seal: 'holding up a flower for good work', sleep: 'asleep',
  read: 'reading a book', write: 'writing with a brush', listen: 'listening to music', fly: 'changing shape', long: 'turned into Mount Fuji',
};
export function shiru(pose: Pose, size = 140, cls = ''): HTMLElement {
  const s = tanukiFig(pose, `Shiru the tanuki, ${POSES[pose]}`, S.settings.motion);
  s.setAttribute('class', `shiru ${cls}`.trim()); s.setAttribute('width', `${size}`); s.setAttribute('height', `${size}`);
  s.style.width = `${size}px`; // wide layouts stretch a page's children
  return s as unknown as HTMLElement;
}
/** Shiru beside a line or two of text, for pages with nothing on them yet. */
export const shiruRow = (pose: Pose, ...kids: (Node | null)[]) => h('div', { class: 'shiru-row' }, shiru(pose, 92), h('div', { class: 'tx' }, ...kids));
