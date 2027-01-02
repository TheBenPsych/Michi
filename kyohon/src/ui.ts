import { pic, solid } from './icons';
type Child = Node | string | number | null | undefined | false | Child[];
type Attrs = Record<string, unknown> | null;

/** Tiny DOM builder: h('button', { class: 'btn', onclick: fn }, 'Go') */
export function h<K extends keyof HTMLElementTagNameMap>(tag: K, attrs?: Attrs, ...kids: Child[]): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v as EventListener);
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else el.setAttribute(k, v === true ? '' : String(v));
  }
  append(el, kids);
  return el;
}
export function append(el: Node, kids: Child[]) {
  for (const c of kids.flat(9 as 1)) if (c != null && c !== false) el.appendChild(c instanceof Node ? c : document.createTextNode(String(c)));
}
export const svgEl = (tag: string, attrs: Record<string, string | number>) => {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  return el;
};
export const clear = (el: Element) => { while (el.firstChild) el.removeChild(el.firstChild); return el; };
export const jp = (text: string, cls = '') => h('span', { class: `jp ${cls}`, lang: 'ja' }, text);
export const pct = (n: number, d: number) => (d ? Math.round((100 * n) / d) : 0);
export const bar = (fraction: number, cls = '') => h('div', { class: `bar ${cls}` }, h('div', { style: { width: `${Math.max(0, Math.min(1, fraction)) * 100}%` } }));

/** A word shown large. Longer words get smaller letters (--n) so they stay on one line. */
export const bigWord = (t: string) => h('div', { class: `kbig jp ${[...t].length > 1 ? 'two' : ''}`, lang: 'ja', style: `--n:${[...t].length}` }, t);

/** Line icons used across the app (24px grid, stroke = currentColor). */
const PATHS: Record<string, string> = {
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  back: '<path d="M15 6l-6 6 6 6"/>',
  lock: '<rect x="5.5" y="11" width="13" height="9" rx="2.5"/><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3"/>',
  chev: '<path d="M9 6l6 6-6 6"/>',
  play: '<path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="none"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  sound: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12"/>',
  pen: '<path d="M4 20l4-1 11-11-3-3L5 16z"/>',
  ear: '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="5" height="7" rx="2"/><rect x="16" y="14" width="5" height="7" rx="2"/>',
  redo: '<path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 4v5h-5"/>',
  home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  book: '<path d="M12 6c-2-1.5-5-2-8-1.5v14c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-14c-3-.5-6 0-8 1.5z"/><path d="M12 6v14"/>',
  cards: '<rect x="3" y="7" width="13" height="14" rx="3"/><path d="M8 3h10a3 3 0 0 1 3 3v11"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4.2-4.2"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
  today: '<path d="M4 11 L12 4 L20 11 V20 H4Z"/><path d="M10 20 V14 H14 V20"/>',
  course: '<path d="M4 5 H10 Q12 5 12 7 V20 Q12 18 10 18 H4Z"/><path d="M20 5 H14 Q12 5 12 7 V20 Q12 18 14 18 H20Z"/>',
  practice: '<path d="M5 17 L15 7 L18 10 L8 20 H5Z"/><path d="M14 6 L17 3 L21 7 L18 10"/>',
  shelf: '<circle cx="11" cy="11" r="6"/><path d="M16 16 L20 20"/>',
  // A gear: eight square teeth round a solid ring, with a hole in the middle (not rays, which read as a sun).
  gear: '<path d="M19.0 12.6 L21.7 13.7 L20.0 17.6 L17.4 16.5 L16.5 17.4 L17.6 20.0 L13.7 21.7 L12.6 19.0 L11.4 19.0 L10.3 21.7 L6.4 20.0 L7.5 17.4 L6.6 16.5 L4.0 17.6 L2.3 13.7 L5.0 12.6 L5.0 11.4 L2.3 10.3 L4.0 6.4 L6.6 7.5 L7.5 6.6 L6.4 4.0 L10.3 2.3 L11.4 5.0 L12.6 5.0 L13.7 2.3 L17.6 4.0 L16.5 6.6 L17.4 7.5 L20.0 6.4 L21.7 10.3 L19.0 11.4Z" stroke-linejoin="miter" stroke-width="1.8"/><circle cx="12" cy="12" r="2.8" stroke-width="1.8"/>',
  me: '<circle cx="12" cy="8" r="4"/><path d="M4 21 Q4 14 12 14 Q20 14 20 21"/>',
};
/** A coloured picture from the icon family. */
export const picEl = (name: string, cls = 'ico pic'): HTMLElement => { const s = document.createElement('span'); s.style.lineHeight = '0'; s.innerHTML = pic(name, cls); return s; };
/** Names that have a coloured picture in icons.ts. */
const PICS: Record<string, string> = { today: 'today', course: 'course', practice: 'practice', pen: 'practice', shelf: 'shelf', me: 'me', sound: 'sound', mic: 'mic', redo: 'review', book: 'story', cards: 'words', search: 'search', ear: 'listen', radio: 'radio', test: 'test', mistakes: 'mistakes' };
/** The size class 'ico' alone means the coloured picture; any other class (buttons, small links) means one colour. */
export function ic(name: keyof typeof PATHS | string, cls = 'ico'): HTMLElement {
  const s = document.createElement('span');
  s.style.lineHeight = '0';
  const big = PICS[name];
  if (big && (cls === 'ico' || name === 'sound' || name === 'mic')) { s.innerHTML = cls === 'ico' ? pic(big, 'ico pic') : solid(big, cls); return s; }
  s.innerHTML = `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PATHS[name] ?? ''}</svg>`;
  return s;
}

/** "More" notes: a sheet from the bottom on a phone, a panel on the right on a wide screen. Esc, the scrim or Close shuts it. */
export function moreSheet(title: string, kids: Child[]) {
  document.querySelector('.msheet')?.remove();
  const close = () => { wrap.remove(); window.removeEventListener('keydown', esc, true); };
  const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
  const card = h('div', { class: 'msheet-card', role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
    h('div', { class: 'msheet-hd' }, h('b', null, title), h('button', { class: 'link', onclick: close }, 'Close')), ...kids);
  const wrap = h('div', { class: 'msheet', onclick: (e: Event) => { if (e.target === wrap) close(); } }, card);
  window.addEventListener('keydown', esc, true);
  document.body.append(wrap);
  (card.querySelector('button') as HTMLElement | null)?.focus();
}
/** The "More" button that opens it. */
export const moreBtn = (title: string, kids: () => Child[]) => h('button', { class: 'morebtn', onclick: () => moreSheet(title, kids()) }, 'More', h('span', { 'aria-hidden': 'true' }, ' ›'));
/** An English translation kept back until it is tapped, so the Japanese is read first. */
export const enTap = (en: string): HTMLElement => { const b = h('button', { class: 'entap', onclick: (e: Event) => { e.stopPropagation(); b.replaceWith(h('small', null, en)); } }, 'Show English'); return b; };
