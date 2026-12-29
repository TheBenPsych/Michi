/** Small pieces every look is built from. */
import { h, ic } from '../ui';
import { S } from '../store';
import { strokesOf } from '../strokes';
import { dress, look } from './on';

/** True when things may move: the app's own switch and the system's reduced-motion setting both allow it. */
export const moves = () => S.settings.motion && !(typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches);
/** Markup we wrote ourselves (never text from a person) as an element. */
export function raw(html: string, cls = '', style = ''): HTMLElement { const d = document.createElement('div'); if (cls) d.className = cls; if (style) d.setAttribute('style', style); d.innerHTML = html; return d; }
export const svg = (inner: string, w: number, hh: number, cls = '', ex = '') => `<svg class="${cls}" viewBox="0 0 ${w} ${hh}" aria-hidden="true" ${ex}>${inner}</svg>`;
/** A picture that always fits the room it is given. */
export const art = (inner: string, w: number, hh: number, cls = '') => raw(svg(inner, w, hh, '', 'preserveAspectRatio="xMidYMid meet"'), `lk-art ${cls}`);
/** A letter drawn from its real pen strokes. Two letters said as one (きゃ) stand side by side, the small one a little lower. */
export const glyph = (k: string, sw = 7, cls = '') => {
  const ks = [...k], one = (x: string, w: number, n = 0) => strokesOf(x).map((d, i) => `<path d="${d}" pathLength="100" style="--i:${i + n}" stroke-width="${w.toFixed(1)}"/>`).join('');
  return `<g class="${cls}" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">${ks.length === 2 ? `<g transform="translate(-6 17) scale(.68)">${one(ks[0], sw / .68)}</g><g transform="translate(43 15) scale(.72)">${one(ks[1], sw / .72, strokesOf(ks[0]).length)}</g>` : one(k, sw)}</g>`;
};
export const glyphEl = (k: string, sw = 7, cls = '') => raw(svg(glyph(k, sw), 109, 109), `lk-gl ${cls}`);
/** One square of writing paper. */
export const cell = (cls: string, ...kids: (Node | null)[]) => h('div', { class: `lk-cell ${cls}` }, ...kids);
/** Dress the page and turn the card's body into a stage that fills it. */
export function stage(body: HTMLElement, name: string, tone = '') {
  const cozy = !!look.host && (name === 'cozy' || name === 'paper');
  dress(cozy ? 'cozy' : name, tone); body.className = `pg stage lk-${name}${cozy ? ' cz' : ''}`; body.replaceChildren(); return body;
}
/** What the learner is asked, at the top of the page. In a cozy lesson the person with you says it (set by cozy/skins.ts). */
export const heading: { host?: (...kids: (Node | string)[]) => HTMLElement } = {};
export const ask = (...kids: (Node | string)[]) => (look.host && heading.host ? heading.host(...kids) : h('p', { class: 'lk-h px' }, ...kids));
/** Round buttons: play, and play slowly. They keep the class "play", so the space bar works. */
export const sound = (fn: () => void, size = 'l', icon = 'sound') => h('button', { class: `play lk-p ${size}`, 'aria-label': 'Play', onclick: fn }, ic(icon, ''));
export const slow = (fn: () => void, size = 'm') => h('button', { class: `play lk-p slow ${size}`, 'aria-label': 'Play slowly', onclick: fn }, h('b', null, '½'));
export const waves = () => raw([.3, .6, .9, .5, 1, .7, .4, .8, .35].map((q, i) => `<i style="--q:${q};--i:${i}"></i>`).join(''), 'lk-wave');
export const t = (cls: string, ...kids: (Node | string | null)[]) => h('p', { class: cls }, ...kids);
/** The flower a Japanese teacher draws on good work. */
export const HANA = (w = 3.4) => `<g class="draw" fill="none" stroke="#D2462B" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"><path pathLength="100" d="M52 53C50 46 60 45 61 53C62 63 46 64 44 53C42 40 66 38 69 54C71 72 38 74 36 54C34 32 70 28 76 50"/><path pathLength="100" style="--i:1" d="M76 50C90 44 96 58 85 65C95 74 86 88 74 82C70 95 53 95 50 84C37 91 26 80 32 69C19 66 18 50 30 46C24 33 37 22 48 29C53 16 70 17 72 30C84 26 92 38 82 46"/></g>`;
/* Short names for drawing shapes; the pictures in art.ts and tricks.ts are written with them. */
export const P = (d: string, fill = 'none', s = '', sw = 0, ex = '') => `<path d="${d}" fill="${fill}"${s ? ` stroke="${s}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"` : ''} ${ex}/>`;
export const C = (x: number, y: number, r: number, c: string, ex = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${ex}/>`;
export const E = (x: number, y: number, rx: number, ry: number, c: string, ex = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" ${ex}/>`;
export const R = (x: number, y: number, w: number, hh: number, c: string, r = 0, ex = '') => `<rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="${r}" fill="${c}" ${ex}/>`;
export const G = (inner: string, at = '', cls = '', style = '') => `<g${at ? ` transform="${at}"` : ''}>${cls || style ? `<g class="${cls}" style="${style}">${inner}</g>` : inner}</g>`;
/** Moves from a to b when the picture comes alive (the class "go" on it or on anything around it). */
export const M = (inner: string, a: string, b: string, o = '50% 50%', cls = '') => `<g class="mv ${cls}" style="--a:${a};--b:${b};transform-origin:${o}">${inner}</g>`;
export const cloud = (x: number, y: number, s = 1, c = '#FFFCF6') => `<g transform="translate(${x} ${y}) scale(${s})"><rect y="20" width="100" height="26" rx="13" fill="${c}"/><circle cx="38" cy="22" r="20" fill="${c}"/><circle cx="64" cy="26" r="14" fill="${c}"/></g>`;
