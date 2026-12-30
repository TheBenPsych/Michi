/** The animated cast inside our drawings: write who() where someone stands, then people() puts them there. They wave when the picture comes alive. */
import { fig } from '../cozy/figs';
import { castEl, isCast, type CastEl } from '../cast';

/** Someone with their feet at (x, floor), h tall, in the units of the drawing around them. */
export const who = (key: string, x: number, floor: number, h: number) => `<g data-who="${key},${x},${floor},${h}"></g>`;
/** The character behind a speaker's name, or none (then the window keeps its cat or its plant). */
export const castOf = (name: string) => { const k = name === 'New student' ? 'student' : name.replace(/^(Mr|Ms|Mrs) /, '').toLowerCase().replace(/ō/g, 'o').replace(/ū/g, 'u'); return isCast(k) ? k : ''; };
export function people<T extends HTMLElement>(pic: T): T {
  const all: CastEl[] = [];
  for (const g of pic.querySelectorAll<SVGGElement>('g[data-who]')) {
    const [key, x, floor, h] = g.dataset.who!.split(','), el = castEl(key), [, , bw, bh] = el.getAttribute('viewBox')!.split(' ').map(Number), k = +h / bh;
    el.setAttribute('x', `${+x - (bw * k) / 2}`); el.setAttribute('y', `${+floor - (bh - 12) * k}`); el.setAttribute('width', `${bw * k}`); el.setAttribute('height', h);
    g.append(el); all.push(el);
  }
  // The cozy cast (src/cozy): "key,pose,x,y,w" places the left top corner and the width.
  const cozy = [...pic.querySelectorAll<SVGGElement>('g[data-fig]')].map((g) => { const [key, pose, x, y, w] = g.dataset.fig!.split(','), f = fig(key, pose as 'do' | 'bust'); const [, , bw, bh] = f.getAttribute('viewBox')!.split(' ').map(Number); f.setAttribute('x', x); f.setAttribute('y', y); f.setAttribute('width', w); f.setAttribute('height', `${(+w * bh) / bw}`); g.append(f); return f; });
  if (cozy.length && !pic.classList.contains('go')) { const seen = new MutationObserver(() => { if (pic.classList.contains('go')) { seen.disconnect(); cozy.forEach((f) => f.play('hello')); } }); seen.observe(pic, { attributes: true, attributeFilter: ['class'] }); }
  if (all.length && !pic.classList.contains('go')) { const seen = new MutationObserver(() => { if (pic.classList.contains('go')) { seen.disconnect(); all.forEach((e) => e.play('hello')); } }); seen.observe(pic, { attributes: true, attributeFilter: ['class'] }); }
  return pic;
}
