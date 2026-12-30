/** The pictures of the awards and the monthly badges: one person in front of a plum-blossom shape or a round coin, with a wooden plate for the number. */
import { h } from '../ui';
import { C, E, P, R, S, dk, mix } from '../cast/engine';
import { fig } from './figs';
import { MONTH, MONTHS } from './awards';

const svg = (cls: string, box: string, body: string) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', box); s.setAttribute('class', cls); s.setAttribute('aria-hidden', 'true'); s.innerHTML = body; return s; };
/** Five round petals, like the plum blossom a teacher draws around good work. */
const petals = (r: number, c: string) => Array.from({ length: 5 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI * 2) / 5; return C(+(60 + Math.cos(a) * r).toFixed(1), +(62 + Math.sin(a) * r).toFixed(1), 27, c); }).join('') + C(60, 62, 30, c);
const flower = (t: string) => svg('bg', '0 0 120 124', `<g transform="translate(0 4)">${petals(31, dk(t, 0.32))}</g>${petals(31, t)}<g transform="translate(60 62) scale(.84) translate(-60 -62)">${petals(31, mix(t, '#FFFFFF', 0.42))}</g>`);
const coin = (t: string) => svg('bg', '0 0 120 124', `${C(60, 66, 57, dk(t, 0.35))}${C(60, 61, 57, mix(t, '#FFFFFF', 0.2))}${C(60, 61, 49, t)}`);

/** One small thing from each month, drawn beside the person (60 by 60). */
const THING: (() => string)[] = [
  () => S('M30 40Q22 50 30 58', '#FFF1DC', 2.4) + P('M30 2L50 22L30 44L10 22Z', '#FFF6E6') + P('M30 2L50 22H10Z', '#F0523D') + C(30, 23, 6, '#FFC93C'),
  () => P('M10 26H50L46 52Q45 56 40 56H20Q15 56 14 52Z', '#C98A4E') + R(8, 22, 44, 8, 4, '#A66A34') + [[18, 18], [27, 14], [36, 16], [43, 19], [31, 20]].map(([x, y]) => E(x, y, 5, 4.4, '#F6DFA4')).join(''),
  () => S('M8 56Q24 40 50 8', '#8A5A3A', 5) + [[20, 36, 11], [40, 22, 12]].map(([x, y, r]) => Array.from({ length: 5 }, (_, i) => { const a = i * 1.2566 - 1.57; return C(+(x + Math.cos(a) * r * .55).toFixed(1), +(y + Math.sin(a) * r * .55).toFixed(1), r * .5, '#FF5F8F'); }).join('') + C(x, y, r * .3, '#FFE08A')).join(''),
  () => [[22, 24, 17], [44, 44, 11]].map(([x, y, r]) => Array.from({ length: 5 }, (_, i) => { const a = i * 1.2566 - 1.57; return C(+(x + Math.cos(a) * r * .58).toFixed(1), +(y + Math.sin(a) * r * .58).toFixed(1), r * .5, '#FFE3EC'); }).join('') + C(x, y, r * .26, '#F0527F')).join(''),
  () => S('M8 4V58', '#FFE9C4', 4) + C(8, 4, 4, '#FFC93C') + P('M10 12Q34 6 56 16L48 24L56 34Q34 38 10 30Z', '#F0523D') + C(19, 20, 4.4, '#FFFFFF') + C(20, 20, 2.2, '#2A2027') + S('M28 14Q33 21 28 30M37 13Q42 22 37 32', '#FFC2B4', 3),
  () => P('M6 30C8 12 20 6 30 6S52 12 54 30Q48 25 42 30Q36 25 30 30Q24 25 18 30Q12 25 6 30Z', '#FFC93C') + P('M22 28Q22 12 30 6Q38 12 38 28Q34 26 30 30Q26 26 22 28Z', dk('#FFC93C', .14)) + S('M30 28V50Q30 56 36 55', '#FFF1DC', 4),
  () => Array.from({ length: 10 }, (_, i) => { const a = i * .6283; return S(`M${(30 + Math.cos(a) * 9).toFixed(1)} ${(30 + Math.sin(a) * 9).toFixed(1)}L${(30 + Math.cos(a) * 24).toFixed(1)} ${(30 + Math.sin(a) * 24).toFixed(1)}`, i % 2 ? '#FFD84D' : '#FF7FA8', 5); }).join('') + C(30, 30, 4, '#FFFFFF'),
  () => P('M4 20H56C56 40 44 54 30 54S4 40 4 20Z', '#1F7F4D') + P('M8 18H52C52 36 42 47 30 47S8 36 8 18Z', '#F7F4DE') + P('M11 16H49C49 33 40 43 30 43S11 33 11 16Z', '#F2564B') + [[21, 24], [31, 22], [40, 25], [26, 33], [35, 33]].map(([x, y]) => E(x, y, 1.7, 2.6, '#2A2027')).join(''),
  () => C(32, 26, 23, '#FFE58F') + C(25, 20, 4, '#F2CE66') + C(39, 32, 5.5, '#F2CE66') + S('M10 58Q12 40 22 34M18 58Q20 46 30 42', '#E9D9A8', 3) + E(23, 33, 3, 6, '#F6E7BE', 'transform="rotate(50 23 33)"') + E(31, 41, 3, 6, '#F6E7BE', 'transform="rotate(50 31 41)"'),
  () => P('M30 4L35 17L46 12L43 24L56 27L45 35L48 46L34 42L30 48L26 42L12 46L15 35L4 27L17 24L14 12L25 17Z', '#FFC24A', 'stroke="#FFC24A" stroke-width="3" stroke-linejoin="round"') + S('M30 20V58', '#8A3A1C', 3) + S('M30 34L42 26M30 34L18 26', '#D98A20', 2.4),
  () => P('M30 40C14 40 4 30 5 14Q18 4 28 10L30 22L32 10Q42 4 55 14C56 30 46 40 30 40Z', '#FFE066', 'stroke="#FFE066" stroke-width="3" stroke-linejoin="round"') + S('M30 38Q30 50 24 58', '#C9921A', 4) + S('M30 36L16 18M30 36L44 18', '#EDBE34', 2.4),
  () => C(30, 42, 17, '#F4F9FF') + C(30, 19, 12, '#FFFFFF') + C(26, 17, 1.8, '#2A2027') + C(34, 17, 1.8, '#2A2027') + P('M30 20L41 23L30 24Z', '#FF8A1F') + R(18, 28, 24, 6, 3, '#F0523D') + R(35, 30, 6, 13, 3, dk('#F0523D', .15)) + R(20, 6, 20, 5, 2.5, '#3A4680') + R(23, -4, 14, 12, 3, '#3A4680'),
];
const plate = (n: string) => h('b', { class: 'bg-n', 'aria-hidden': 'true' }, n);
/** An award. n = the level's number, or empty while nothing is won yet (then it is only a shape waiting to be filled). */
export function awardPic(who: string, tint: string, n: string, won = true): HTMLElement {
  return h('span', { class: `cz-badge${won ? '' : ' off'}`, style: `--t:${tint}` }, h('span', { class: 'bg-in' }, flower(tint), h('span', { class: 'bg-who' }, fig(who, 'bust'))), n ? plate(n) : null);
}
/** The badge of a month (0 = January). */
export function monthPic(m: number, won = true): HTMLElement {
  const o = MONTH[m]; const el = h('span', { class: `cz-badge coin${won ? '' : ' off'}`, style: `--t:${o.tint}`, role: 'img', 'aria-label': `${MONTHS[m]}: ${o.what}` }, h('span', { class: 'bg-in' }, coin(o.tint), h('span', { class: 'bg-who' }, fig(o.who, 'bust')), svg(m === 8 ? 'bg-thing up' : 'bg-thing', '0 -6 60 68', THING[m]())));
  return el;
}
