/** Colours and small parts the word pictures share. fi = appears when the word is said, fo = goes away then. */
import { P, C, E, R, G } from './kit';

export const INK = '#2B2520', W = '#FFFCF6', RED = '#E5533C', RD = '#C8412D', BR = '#A65A35', DB = '#7B3F26', BL = '#3E7FD0', BD = '#2A5C9E', YE = '#F2B632', GR = '#3F9268', GL = '#7FC08C', ST = '#5F7482', SK = '#A9DCEF';
export const L = (d: string, c: string, w = 6, ex = '') => P(d, 'none', c, w, ex);
export const fi = (s: string, d = 0) => `<g class="fi" style="--t:${d}s">${s}</g>`, fo = (s: string) => `<g class="fo">${s}</g>`;
export const shade = (y = 274, rx = 110) => E(150, y, rx, 11, '#2B2520', 'opacity=".12"');
export const ray = (x: number, y: number, r0: number, r1: number, n: number, c: string, w = 7, from = 0, span = 360) => Array.from({ length: n }, (_, i) => { const a = ((from + (span / n) * i) * Math.PI) / 180; return L(`M${(x + r0 * Math.cos(a)).toFixed(1)} ${(y + r0 * Math.sin(a)).toFixed(1)}L${(x + r1 * Math.cos(a)).toFixed(1)} ${(y + r1 * Math.sin(a)).toFixed(1)}`, c, w); }).join('');
export const star = (x: number, y: number, r: number, c = '#FFD66B') => P('M' + Array.from({ length: 10 }, (_, i) => { const a = (Math.PI / 5) * i - Math.PI / 2, q = i % 2 ? r * .45 : r; return `${(x + q * Math.cos(a)).toFixed(1)} ${(y + q * Math.sin(a)).toFixed(1)}`; }).join('L') + 'Z', c, c, r * .22);
/** Carries the ground out to the sides of a wide window. */
export const side = (y: number, c: string) => R(-1200, y, 1145, 400, c) + R(355, y, 1145, 400, c);
export const steam = (xs: number[], y: number, c = W) => fi(xs.map((x, i) => L(`M${x} ${y}C${x - 12} ${y - 16} ${x + 12} ${y - 28} ${x} ${y - 46}`, c, 7, `class="steam" style="--i:${i}"`)).join(''), .2);
export const FLOOR = R(-1200, 236, 2700, 500, 'var(--ground)');
export function raindrops() { return [[20, 20], [64, 70], [250, 30], [286, 96], [22, 150], [276, 190], [30, 236], [262, 262]].map(([x, y], i) => `<g transform="translate(${x} ${y})"><path class="fall" style="--i:${i}" d="M0 0L-5 26" stroke="#F2FBFF" stroke-width="5" stroke-linecap="round"/></g>`).join(''); }
