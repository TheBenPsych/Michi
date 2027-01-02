/** The person who is with you in a lesson: they ask in a speech bubble, their mouth follows the voice, and they react to your answer. */
import { h } from '../ui';
import { speaker } from '../audio';
import { L } from '../data/content';
import { kanaOf } from '../data/kana';
import { look } from '../look/on';
import { leaving } from '../engine';
import { fig, type Fig } from './figs';

const MEN = new Set(['sato', 'kato', 'kenji', 'ryo', 'ishida', 'student']);
export const manly = (who: string) => MEN.has(who);
const PRAISE: Record<string, string[]> = {
  sato: ['Just right!', 'Ha, perfect!', 'You sound like a neighbour already.'], kato: ['Very good.', 'Exactly so.', 'Well done.'], mika: ['Yes, that’s it!', 'You got it!', 'Lovely!'], aya: ['Tick! Next one.', 'Correct, of course.', 'Yes! Off the list.'],
  nami: ['Smooth!', 'You caught it.', 'That’s the one. Next wave.'], kenji: ['Yes! And on time, too.', 'You’re faster than my train.', 'Exactly!'], yuta: ['Victory!', 'Hai! Got it!', 'Even my beetle knew that one.'],
  lin: ['We’re both learning!', 'Yes! Mochi agrees.', 'You remembered!'], haruka: ['Done. Next!', 'Fast. I like it.', 'Yes!'], tanaka: ['Coming right up. Correct!', 'Smooth.', 'That’s the one.'], fumi: ['Well now, look at you.', 'Of course you knew it.', 'Good, good.'],
};
const NEARLY = ['Nearly!', 'So close.', 'That one is tricky.'];
/** Several right answers one after another. */
const ROWS: Record<number, string> = { 3: 'Three in a row!', 5: 'Five in a row! You’re warm now.', 8: 'Eight in a row. Wow.', 12: 'Twelve in a row! I’m impressed.' };
let n = 0;

/** The vowels a voice makes, spread over the length of the clip. */
const vowels = (ro: string) => [...ro.toLowerCase().replace(/ō/g, 'oo').replace(/ū/g, 'uu').replace(/ā/g, 'aa').replace(/ī/g, 'ii').replace(/ē/g, 'ee').replace(/n(?![aiueoy])/g, 'N').replace(/[^aiueoN]/g, '')].map((c) => (c === 'N' ? 'n' : c));
const spoken = (src: string): string[] => {
  const k = /^kana\/([0-9a-f-]+?)(?:-s)?\.mp3$/.exec(src), v = /^voice\/(.+)-(?:f|m)q?(?:-s)?\.ogg$/.exec(src);
  if (k) return vowels(kanaOf(k[1].split('-').map((x) => String.fromCodePoint(parseInt(x, 16))).join(''))?.r ?? '');
  return v && L[v[1]] ? vowels(L[v[1]].chunks.map((c) => c[1]).join('')) : [];
};
/** Lend someone the voice until the page changes. */
export function lend(el: Fig, who: string) {
  speaker.male = manly(who);
  const start = (src: string, sec: number) => {
    const v = spoken(src); if (!v.length || !el.isConnected) return;
    const from = performance.now(), end = Math.max(0.3, sec - 0.2), step = end / v.length;
    el.say([...v.map((m, i) => [0.05 + i * step, m] as [number, string]), [end, 'n']], () => (performance.now() - from) / 1000);
  };
  speaker.start = start;
  const was = leaving.fn; leaving.fn = () => { was?.(); if (speaker.start === start) { speaker.start = undefined; speaker.male = false; } };
}
export const bubble = (...kids: (Node | string | null)[]) => h('div', { class: 'cz-bub' }, ...kids);
/** React to an answer: a jump and a word of praise, or a tilt of the head. */
export function reacts(el: Fig, bub: HTMLElement | null, who = look.host) {
  look.react = (ok, row = 0) => { el.play(ok ? 'yes' : 'no'); if (bub) bub.replaceChildren(h('p', null, ok && ROWS[row] ? ROWS[row] : ok ? (PRAISE[who] ?? PRAISE.mika)[n++ % 3] : NEARLY[n++ % 3])); };
}
/** Who is with you, and what they say. */
export function hostRow(...kids: (Node | string)[]) {
  const who = look.host, el = fig(who, 'stand'), text = kids.every((k) => typeof k === 'string' || (k as Element).tagName === 'B'), bub = bubble(...(text ? [h('p', null, ...kids)] : kids));
  lend(el, who); reacts(el, bub);
  return Object.assign(h('div', { class: 'cz-host' }, el, bub), { fig: el, bub });
}
/** Someone large, with the morning, the day or the evening behind them. */
export function stageOf(who: string, sky = 'day', mood = '') {
  const el = fig(who, 'stand'); lend(el, who); if (mood) setTimeout(() => el.play(mood), 300);
  return { el, box: h('div', { class: `cz-stage sky-${sky}` }, el) };
}
