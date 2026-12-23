/** The start and finish of a chapter: painted doors that open on its place, a page of stamps, a scroll, and a real sign you can now read. */
import { h, ic } from '../ui';
import { show } from '../engine';
import { sfx } from '../audio';
import { shiru } from '../shiru';
import { dress } from './on';
import { t, raw, svg, P, C, R, E as El, G, cloud, moves } from './kit';

const W = '#FFFCF6', INK = '#2B2520', DB = '#7B3F26', DK = '#5E2E1B', RED = '#D6402B', YE = '#F2B632';
const L = (d: string, c: string, w = 6, ex = '') => P(d, 'none', c, w, ex);
const jp = (x: number, y: number, s: string, z: number, c = INK) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="var(--jp)" font-size="${z}" font-weight="700" fill="${c}">${s}</text>`;
const foot = (...b: HTMLElement[]) => h('div', { class: 'ft' }, ...b);
const btn = (label: string, fn: () => void, cls = 'btn') => h('button', { class: cls, onclick: fn }, label);
/** A whole screen in one of the looks. */
function page(name: string, kids: (Node | null)[], ft: HTMLElement) { const pg = h('div', { class: `pg stage lk-${name}` }, ...kids); show(pg, ft); dress(name); return pg; }

/* ---------- the painted doors, one pair for each chapter ---------- */
const frame = (l: boolean, paper: string, inner: string) => R(0, 0, 195, 704, paper) + inner + R(0, 0, 195, 14, DK) + R(0, 690, 195, 14, DK) + R(l ? 0 : 185, 0, 10, 704, DK) + R(l ? 188 : 0, 0, 7, 704, DK) + C(l ? 166 : 29, 452, 13, DK) + C(l ? 166 : 29, 452, 7, '#C48A12');
const sea = (y: number) => R(0, y, 195, 160, '#3E7FB8') + P(`M0 ${y + 20}Q24 ${y + 6} 48 ${y + 20}T96 ${y + 20}T144 ${y + 20}T195 ${y + 20}V704H0Z`, '#2F5D8A') + L(`M0 ${y + 56}Q24 ${y + 42} 48 ${y + 56}T96 ${y + 56}T144 ${y + 56}T195 ${y + 56}M-20 ${y + 92}Q4 ${y + 78} 28 ${y + 92}T76 ${y + 92}T124 ${y + 92}T172 ${y + 92}T220 ${y + 92}`, '#8FC3E3', 5);
const pad = (x: number, y: number, r: number, c: string) => El(x, y, r, r * .42, c);
const bloom = (x: number, y: number, r: number, c: string) => G(Array.from({ length: 5 }, (_, i) => C(+(r * .75 * Math.cos(i * 1.2566 - 1.57)).toFixed(1), +(r * .75 * Math.sin(i * 1.2566 - 1.57)).toFixed(1), r * .58, c)).join('') + C(0, 0, r * .3, '#F9D27A'), `translate(${x} ${y})`);
const leafM = (x: number, y: number, s: number, r: number, c: string) => P('M0 -26L6 -10L22 -16L14 -2L28 8L10 10L6 24L0 14L-6 24L-10 10L-28 8L-14 -2L-22 -16L-6 -10Z', c, c, 3, `transform="translate(${x} ${y}) rotate(${r}) scale(${s})"`);
const DOORS: [string, string][] = [
  [frame(true, '#F2CE79', L('M196 640V330C180 260 120 250 90 190', DB, 18) + pad(90, 180, 64, '#2F7468') + pad(140, 250, 60, '#3F9268') + pad(60, 238, 44, '#1F5F4A') + pad(170, 330, 48, '#2F7468') + sea(560)),
    frame(false, '#F2CE79', C(110, 170, 52, RED) + L('M34 280Q48 268 56 280Q64 268 78 280M80 320Q94 308 102 320Q110 308 124 320M20 350Q34 338 42 350Q50 338 64 350', INK, 4) + L('M-2 640V330C10 290 40 300 60 280', DB, 18) + pad(66, 270, 52, '#3F9268') + sea(560))],
  [frame(true, '#E9DCC0', P('M0 704V520C60 470 130 500 195 450V704Z', '#6C7FA6') + P('M0 704V600C70 560 130 590 195 560V704Z', '#4A5C86') + L('M-10 90C50 100 110 130 196 120M60 104C80 150 120 170 150 176', DB, 13) + leafM(40, 130, 1.1, 10, '#C8412D') + leafM(96, 164, 1.3, -20, '#E0662E') + leafM(150, 200, 1.1, 30, '#C8412D') + leafM(130, 96, 1, 60, '#E9912E') + leafM(70, 280, .8, 80, '#E0662E')),
    frame(false, '#E9DCC0', C(96, 190, 60, '#FBF3D6') + C(96, 190, 60, 'none', 'stroke="#D9C38F" stroke-width="4"') + P('M0 704V450C60 420 130 470 195 440V704Z', '#6C7FA6') + P('M0 704V560C70 530 130 580 195 560V704Z', '#4A5C86') + leafM(50, 330, .9, 40, '#C8412D') + leafM(146, 390, .8, -30, '#E9912E') + leafM(30, 90, .9, 0, '#E0662E'))],
  [frame(true, '#BFDCC8', L('M-10 560C40 470 60 380 196 330M70 440C60 360 90 300 80 220M130 366C150 330 150 290 170 260', DB, 13) + [[80, 220, 26], [62, 330, 22], [120, 380, 24], [170, 256, 26], [30, 500, 24], [160, 344, 18]].map(([x, y, r]) => bloom(x, y, r, '#EC7F9A')).join('') + P('M0 704V640C60 620 130 640 195 624V704Z', '#5FA877')),
    frame(false, '#BFDCC8', L('M-2 330C60 310 110 340 200 260M90 326C100 280 90 240 110 200', DB, 13) + [[110, 196, 26], [60, 318, 22], [150, 300, 26], [180, 262, 18]].map(([x, y, r]) => bloom(x, y, r, '#EC7F9A')).join('') + P('M0 704V624C60 640 130 612 195 640V704Z', '#5FA877') + G(P('M-40 40V6C-40 -16 -30 -24 -26 -32L-29 -56L-11 -43H11L29 -56L26 -32C32 -22 44 -4 44 20V40Z', INK) + L('M42 34C66 36 70 8 58 -4', INK, 11), 'translate(96 590)'))],
];
const glow = (x: number, y: number, w: number, hh: number) => R(x, y, w, hh, '#FFD98A', 3) + L(`M${x + w / 2} ${y}V${y + hh}M${x} ${y + hh * .45}H${x + w}`, '#B9753F', 4);
const PLACES: string[] = [
  // A small street in Tokyo in the morning
  R(-900, -300, 2190, 1200, '#F9CFA2') + C(196, 190, 60, '#FFF0C2') + C(196, 190, 44, '#F9B53F') + cloud(40, 60, .8) + cloud(270, 92, .6) + P('M-900 250C-300 200 120 236 195 236C280 236 700 200 1290 250V900H-900Z', '#9BB98A')
  + R(-900, 200, 1040, 700, '#E9D3B0') + P('M-920 206H156L128 158H-900Z', '#5F7482') + R(20, 230, 76, 60, '#FFF1D6', 3) + L('M58 230V290M20 260H96', '#A9784E', 5) + R(-900, 306, 1040, 60, '#C9A87C') + R(108, 232, 22, 134, DB) + R(252, 176, 1040, 700, '#FFF1D6') + P('M236 182H1300V130H266Z', '#C8412D') + R(300, 212, 60, 52, '#A9DCEF', 3) + L('M330 212V264', W, 5) + R(300, 288, 62, 90, '#3F7F68', 3) + C(350, 334, 4, YE)
  + P('M150 900L188 262H204L262 900Z', '#CFC7BA') + P('M190 262H202L206 330H186Z', '#E4DED2') + R(168, 70, 9, 300, '#6E6457') + L('M146 92H200M152 112H194', '#6E6457', 7) + L('M-200 70C20 120 90 104 172 92C250 110 320 104 620 60', INK, 2.5) + G(R(0, 0, 34, 26, RED, 4) + L('M17 26V60', DK, 6) + R(6, 9, 20, 4, W), 'translate(236 330)') + P('M-900 366H142L118 900H-900Z', '#B8AE9F') + P('M236 372H1300V900H300Z', '#B8AE9F') + G(P('M0 0C-6 -26 8 -36 14 -48C22 -34 34 -26 28 0Z', '#4F9A6B') + P('M-2 0H30L26 24H2Z', '#A65A35'), 'translate(264 372)'),
  // An evening class near the station
  R(-900, -300, 2190, 1200, '#F1DDBD') + R(-900, 318, 2190, 700, '#B9753F') + R(-900, 306, 2190, 14, DB) + R(26, 84, 214, 132, DB, 4) + R(36, 94, 194, 112, '#2F6151', 2) + jp(133, 168, 'あいう', 46, '#EAF4EC') + R(120, 206, 40, 6, W, 2) + R(272, 60, 150, 156, W, 4) + R(282, 70, 130, 136, '#26345E') + C(340, 112, 20, '#FFE9A8') + C(300, 90, 2.5, W) + C(384, 150, 2.5, W) + R(282, 160, 130, 46, '#1B2647') + R(300, 172, 14, 12, '#FFD66B') + R(330, 178, 14, 12, '#FFD66B') + L('M347 70V206M282 138H412', W, 6)
  + C(133, 40, 22, W) + L('M133 40V27M133 40L142 45', INK, 4) + C(133, 40, 22, 'none', `stroke="${DB}" stroke-width="5"`) + [[30, 340, 1], [214, 340, 1], [118, 400, 1.15]].map(([x, y, s]) => G(R(0, 0, 130, 14, '#8C4F2C', 4) + L('M14 14V70M116 14V70', '#6B3A20', 9) + R(26, -9, 44, 9, '#3E7FD0', 2) + L('M86 -4H112', YE, 6), `translate(${x} ${y}) scale(${s})`)).join(''),
  // A café full of cats on the way to class
  R(-900, -300, 2190, 1200, '#F2A58A') + C(330, 70, 40, '#FBD9A8') + R(-900, 340, 2190, 700, '#8D8273') + R(-900, 330, 2190, 14, '#A79F90') + R(40, 40, 310, 300, '#5B7F8C') + R(24, 30, 342, 22, '#3E5E6A', 3) + R(110, 62, 170, 54, W, 8) + G(P('M-15 -8L-16 -22L-6 -15H6L16 -22L15 -8C15 8 8 14 0 14C-8 14 -15 8 -15 -8Z', INK), 'translate(162 92)') + G(El(0, 6, 11, 9, INK) + C(-13, -5, 4.5, INK) + C(-4.5, -11, 4.5, INK) + C(4.5, -11, 4.5, INK) + C(13, -5, 4.5, INK), 'translate(228 90)') + R(56, 150, 180, 132, '#FFE3A6', 4) + R(256, 150, 76, 190, DB, 3) + R(266, 162, 56, 82, '#FFE3A6', 3) + C(322, 262, 5, YE) + P('M44 132H346L360 156H30Z', RED) + [0, 1, 2, 3, 4].map((i) => P(`M${62 + i * 60} 132H${92 + i * 60}L${96 + i * 62} 156H${60 + i * 62}Z`, W)).join('')
  + G(P('M-26 60V20C-26 4 -19 -2 -16 -8L-19 -26L-6 -17H8L20 -26L18 -8C24 0 32 12 32 30V60Z', INK) + L('M30 56C48 58 50 38 42 30', INK, 8), 'translate(104 222)') + G(P('M-26 60V20C-26 4 -19 -2 -16 -8L-19 -26L-6 -17H8L20 -26L18 -8C24 0 32 12 32 30V60Z', '#EFA653') + L('M30 56C48 58 50 38 42 30', '#EFA653', 8), 'translate(182 222) scale(.9)') + R(48, 280, 196, 12, '#3E5E6A', 3) + G(R(0, 0, 60, 70, INK, 4) + R(6, 6, 48, 52, '#3B4A44', 2) + L('M14 20H44M14 32H36M14 44H42', W, 4) + L('M6 70L0 86M54 70L60 86', DB, 6), 'translate(64 322)') + glow(-60, 90, 70, 80) + R(-900, 60, 900, 280, '#C98A6A') + R(390, 90, 900, 250, '#B5735A'),
];
const place = (ch: number) => raw(svg(PLACES[ch], 390, 430, '', 'preserveAspectRatio="xMidYMid slice"'), 'lk-art place');
/** The place of a chapter, for its page in the Course tab: the whole scene, however wide the page is. */
export const coverArt = (ch: number) => raw(svg(PLACES[ch], 390, 352).replace('viewBox="0 0', 'viewBox="0 14'), 'lk-art place');

export interface Opening { ch: number; title: string; story: string; can: string; count: number; go: () => void; back: () => void }
export function openChapter(o: Opening) {
  const doors = h('div', { class: 'doors' }, raw(svg(DOORS[o.ch][0], 195, 704, '', 'preserveAspectRatio="none"'), 'leafl'), raw(svg(DOORS[o.ch][1], 195, 704, '', 'preserveAspectRatio="none"'), 'leafr'), h('div', { class: 'plate' }, h('small', null, 'Chapter'), h('b', null, String(o.ch + 1))));
  const text = h('div', { class: 'ctext' }, t('lk-ey', `Chapter ${o.ch + 1}`), h('h2', { class: 'lk-big' }, o.title), t('lk-p', o.story), h('div', { class: 'by' }, t('lk-ey', 'By the end'), t('lk-b', `You can ${o.can}.`)));
  const close = h('button', { class: 'x back1', 'aria-label': 'Back', onclick: o.back }, ic('back', ''));
  const open = () => { if (pg.classList.contains('open')) return; sfx('done'); pg.classList.add('open'); ft.replaceChildren(btn(`Start step 1 of ${o.count}`, o.go)); (ft.firstChild as HTMLElement).focus({ preventScroll: true }); };
  const ft = foot(btn('Open the doors', open)); doors.onclick = open;
  const pg = page('doors', [h('div', { class: 'view2' }, place(o.ch), doors), text, close], ft);
}

/* ---------- a page of stamps ---------- */
const bub = (x: number, y: number, f = 1) => `M${x - 17 * f} ${y - 12}H${x + 17 * f}V${y + 8}H${x - 2 * f}L${x - 10 * f} ${y + 17}V${y + 8}H${x - 17 * f}Z`;
const ICON: ((c: string) => string)[] = [
  (c) => L('M-26 14H26M-15 14A15 15 0 0 1 15 14M0 -12V-20M-16 -6L-22 -12M16 -6L22 -12M-14 22H14', c, 4.5), (c) => jp(0, 17, 'あ', 46, c), (c) => L('M-20 -4H20V20H-20ZM-24 -12H24V-4H-24ZM0 -12V20M0 -12C-6 -26 -18 -22 -14 -14M0 -12C6 -26 18 -22 14 -14', c, 4.5), (c) => jp(0, 17, 'か', 46, c), (c) => L(bub(0, -2), c, 4.5) + L('M-8 -5H8M-8 1H4', c, 4),
  (c) => L('M-24 10C-24 -2 24 -2 24 10V18H-24ZM-27 2C-24 -18 24 -18 27 2C16 -4 -16 -4 -27 2ZM-12 -12L-16 -4M2 -13L-2 -5M15 -11L12 -4', c, 4.5), (c) => L('M-24 -8H-2C-2 6 -6 12 -13 12C-20 12 -24 6 -24 -8ZM2 -8H24C24 6 20 12 13 12C6 12 2 6 2 -8ZM-13 -16C-16 -20 -10 -22 -13 -26M13 -16C10 -20 16 -22 13 -26', c, 4.5), (c) => jp(0, 17, 'た', 46, c), (c) => L('M-26 -6L0 -18L26 -6L0 6ZM-14 0V14C-6 20 6 20 14 14V0M26 -6V10', c, 4.5), (c) => L('M-22 -18H22V14H-22ZM-22 -2H22M-14 14L-20 24M14 14L20 24M-12 6H-8M8 6H12', c, 4.5),
  (c) => L('M-18 -22L-7 -14H7L18 -22V2C18 14 8 20 0 20C-8 20 -18 14 -18 2ZM-7 -2V1M7 -2V1M-3 8L0 10L3 8', c, 4.5), (c) => L('M0 -24V8M4 -20C18 -10 20 0 20 6H4ZM-4 -12C-14 -4 -16 2 -16 6H-4ZM-24 12H24L16 22H-16Z', c, 4.5), (c) => L('M-10 -8C-10 -24 12 -24 12 -9C12 0 0 0 0 9M0 19V20', c, 6), (c) => L('M-22 -10H22V20H-22ZM-8 -10L-14 -26M8 -10L14 -26M-12 2H12M-12 11H6', c, 4.5), (c) => L(bub(-8, -8), c, 4.5) + L('M16 -4H26V16H20V24L12 16H-2', c, 4.5),
];
const INKS = ['#D6402B', '#2F5D8A', '#1F6B4C', '#B0602A', '#75508F'], TILT = [-9, 6, -12, 8, -5], SPOT = [[100, 84], [250, 84], [175, 212], [100, 340], [250, 340]];
const mark = (n: number, i: number) => `<circle r="52" fill="none" stroke="${INKS[i % 5]}" stroke-width="5"/><circle r="43" fill="none" stroke="${INKS[i % 5]}" stroke-width="2"/>` + ICON[n % ICON.length](INKS[i % 5]);
const STAMP = El(70, 196, 66, 10, INK, 'opacity=".18" class="shade"') + P('M48 20C48 -6 92 -6 92 20C92 44 80 56 80 84H60C60 56 48 44 48 20Z', '#A65A35') + R(26, 84, 88, 26, DB, 8) + R(10, 108, 120, 34, DK, 8);
const NUM = ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight'];
export interface Stamped { /** The step within its chapter, the chapter's first step, and how many of its steps are finished. */ i: number; first: number; earned: number; count: number; ch: number; title: string; chapter: string; can: string; next: string; stats: [string, string][]; main: [string, () => void]; link?: [string, () => void] }
export function stampPage(o: Stamped) {
  const book = raw(svg(R(0, 8, 350, 420, 'var(--shadow)', 10) + R(0, 0, 350, 420, 'var(--leaf)', 10) + R(0, 0, 16, 420, 'var(--spine)', 8)
    + SPOT.slice(0, o.count).map(([x, y], i) => i === o.i ? `<g class="spot"><circle cx="${x}" cy="${y}" r="50" fill="none" stroke="var(--dots)" stroke-width="3" stroke-dasharray="7 8"/></g>` + G(mark(o.first + i, i), `translate(${x} ${y}) rotate(${TILT[i]})`, 'mk1') : i < o.earned ? G(mark(o.first + i, i), `translate(${x} ${y}) rotate(${TILT[i]})`) : `<circle cx="${x}" cy="${y}" r="50" fill="none" stroke="var(--dots)" stroke-width="3" stroke-dasharray="7 8"/><text x="${x}" y="${y + 9}" text-anchor="middle" font-family="var(--en)" font-size="25" font-weight="700" fill="var(--dots)">${i + 1}</text>`).join('')
    + G(STAMP + R(16, 142, 108, 10, INKS[o.i % 5], 3), `translate(${SPOT[o.i][0] - 70} ${SPOT[o.i][1] - 152})`, 'stamper', o.i < 2 ? `--x:${175 - SPOT[o.i][0]}px;--y:190px` : ''), 350, 430, '', 'preserveAspectRatio="xMidYMid meet"'), 'lk-art book');
  const head = h('div', { class: 'who1' }, h('h2', { class: 'lk-big' }, `Step ${o.i + 1} is done.`), t('lk-sub', `Chapter ${o.ch + 1}, ${o.title}`)), low = h('div', { class: 'slow1' }, t('lk-b c', o.can ? `${o.can}.` : `That was the last step of ${o.chapter}.`));
  const press = () => {
    if (pg.classList.contains('down')) return;
    pg.classList.add('down');
    window.setTimeout(() => {
      if (!pg.isConnected) return;
      sfx('done'); pg.classList.add('inked'); const got = Math.max(o.earned, o.i + 1), left = o.count - got;
      head.replaceChildren(h('h2', { class: 'lk-big' }, left ? `${NUM[got - 1]} of ${NUM[o.count - 1].toLowerCase()}.` : 'The page is full.'), t('lk-sub', left ? `${left === 1 ? 'One more' : `${NUM[left - 1]} more`} and the page is full.` : `All ${NUM[o.count - 1].toLowerCase()} stamps of chapter ${o.ch + 1}.`));
      low.replaceChildren(h('div', { class: 'three' }, ...o.stats.map(([a, b]) => h('div', null, h('b', null, a), h('span', null, b)))), o.next ? t('lk-sub c', o.next) : h('span'));
      ft.replaceChildren(...[btn(...o.main), o.link ? btn(o.link[0], o.link[1], 'link c') : null].filter((x): x is HTMLButtonElement => !!x));
    }, moves() ? 420 : 0);
  };
  const ft = foot(btn('Press the stamp', press)); book.onclick = press;
  const pg = page('stamps', [head, book, low], ft);
}

/* ---------- the scroll ---------- */
export interface Scroll { ch: number; title: string; can: string; letters: string[]; date: string; extra: (Node | null)[]; go: () => void }
export function scrollPage(o: Scroll) {
  const fl = (x: number, y: number, r: number) => `<svg viewBox="-38 -38 76 76" style="left:${x}%;top:${y}px;width:${r * 2}px" aria-hidden="true">${bloom(0, 0, 28, '#F29BB2')}</svg>`;
  page('scroll', [h('div', { class: 'hang' }, raw(fl(2, 60, 18) + fl(88, 110, 22) + fl(3, 300, 22) + fl(89, 330, 17), 'blooms'), h('i', { class: 'rod' }), h('div', { class: 'roll' }, t('lk-ey', `Chapter ${o.ch + 1}, complete`), h('h2', { class: 'lk-big' }, o.title), t('lk-p', `You can now ${o.can}.`), o.letters.length ? h('div', { class: 'got jp', lang: 'ja' }, ...o.letters.map((k) => h('span', null, k))) : null, t('lk-sub', o.date)), h('i', { class: 'rod' })),
    h('div', { class: 'lk-shiru' }, shiru('seal', 150)), ...o.extra], foot(btn('One more thing', o.go)));
}

/* ---------- a real sign ---------- */
const HANG = R(96, -300, 10, 330, '#1A252E') + R(284, -300, 10, 330, '#1A252E');
const SIGNS: Record<string, string> = {
  sign: HANG + `<g class="lit">${R(18, 26, 354, 190, W, 8)}${jp(195, 112, 'あおき', 74)}${R(18, 134, 354, 22, '#2C7A58')}${R(180, 134, 30, 22, '#B5432B')}<text x="195" y="196" text-anchor="middle" font-family="var(--en)" font-size="28" font-weight="700" letter-spacing="4" fill="${INK}">Aoki</text></g>`,
  noren: R(0, 6, 390, 16, DB) + R(20, 22, 350, 9, '#D9A85E', 4) + `<g class="lit">${R(30, 31, 162, 180, '#27498C', 3)}${R(198, 31, 162, 180, '#27498C', 3)}${jp(111, 152, 'す', 100, W)}${jp(279, 152, 'し', 100, W)}</g>`,
  catcafe: HANG + `<g class="lit">${R(48, 26, 294, 196, '#FFE3A6', 98)}${P('M112 34L116 -2L160 26ZM278 34L274 -2L230 26Z', '#FFE3A6', '#FFE3A6', 8)}${jp(195, 158, 'ねこ', 92)}${L('M66 116H40M68 138L44 146M324 116H350M322 138L346 146', '#FFE3A6', 6)}</g>`,
};
export const hasSign = (scene: string) => scene in SIGNS;
export function signPage(o: { scene: string; title: string; text: string; main: [string, () => void] }) {
  page('sign2', [h('div', { class: 'wall' }, raw(svg(SIGNS[o.scene], 390, 240), 'lk-art')), h('div', { class: 'ctext' }, t('lk-ey', 'Real Japan'), h('h2', { class: 'lk-big' }, o.title), t('lk-p', o.text))], foot(btn(...o.main)));
}
