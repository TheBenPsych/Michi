/** Doors, places, stamps and signs for chapter 7 (the class wall) and chapter 8 (the café near the station). */
import { P, C, R, E as El, G } from './kit';
import { W, INK, DB, DK, RED, YE, L, jp, frame } from './ends-ch4';

/** A crane in flight, as on old screens. */
const crane = (x: number, y: number, s: number, r = 0) => G(P('M0 0C-30 -10 -70 -54 -96 -60C-70 -20 -50 8 -10 16Z', W) + P('M0 0C6 -36 40 -70 70 -84C62 -44 44 -8 14 14Z', W) + P('M-96 -60C-92 -48 -84 -38 -76 -30L-62 -36C-74 -46 -84 -54 -96 -60ZM70 -84C70 -70 66 -56 62 -46L48 -52C58 -62 64 -72 70 -84Z', INK) + P('M-14 14C10 24 40 16 58 -6L82 -14L60 0C46 24 14 34 -16 22L-44 34Z', W) + C(80, -13, 6, RED) + L('M86 -14L98 -16', '#5F7482', 4) + L('M-30 24L-62 40', INK, 4), `translate(${x} ${y}) rotate(${r}) scale(${s})`);
const pine = (x: number, y: number, s: number) => G([[0, 0, 64], [-46, 18, 44], [48, 16, 46]].map(([a, b, r]) => El(a, b, r, r * .46, '#2F7468')).join('') + [[-8, -12, 44], [36, 0, 34], [-44, 6, 30]].map(([a, b, r]) => El(a, b, r, r * .4, '#4F9A6B')).join(''), `translate(${x} ${y}) scale(${s})`);
/** Wisteria: long bunches that get thinner. */
const wis = (x: number, y: number, n: number, s = 1) => G(Array.from({ length: n }, (_, i) => { const w = 22 * (1 - i / (n + 2)); return C(-w * .6, i * 17, w * .62, '#9C86D6') + C(w * .6, i * 17 + 5, w * .62, '#7B66BE') + C(0, i * 17 + 9, w * .5, '#C3B4EC'); }).join(''), `translate(${x} ${y}) scale(${s})`);
const swallow = (x: number, y: number, s: number, r: number) => G(P('M0 0C-16 -22 -50 -32 -70 -28C-44 -20 -30 -6 -20 8L-62 34L-12 20C10 26 32 16 40 4L52 0L40 -6C30 -12 14 -10 0 0Z', INK) + P('M34 6C26 16 10 20 -4 16C8 12 22 10 34 6Z', W) + C(40, 0, 5, RED), `translate(${x} ${y}) rotate(${r}) scale(${s})`);
const leaves = [[40, 60, 44], [120, 40, 52], [176, 76, 36], [84, 92, 34]].map(([x, y, r]) => El(x, y, r, r * .5, '#4F9A6B')).join('') + [[70, 40, 34], [150, 64, 32]].map(([x, y, r]) => El(x, y, r, r * .46, '#7FC08C')).join('');

export const DOORS78: [string, string][] = [
  [frame(true, '#E9C46A', crane(96, 210, 1) + crane(70, 380, .62, -8) + L('M-10 640C40 600 60 560 110 548', DB, 16) + pine(100, 540, 1) + pine(20, 610, .9) + P('M0 704V650C70 620 130 660 195 636V704Z', '#2F7468')),
    frame(false, '#E9C46A', C(132, 120, 46, RED) + crane(96, 320, .8, 6) + L('M210 600C160 580 130 560 100 520', DB, 16) + pine(110, 510, .9) + pine(170, 590, 1) + P('M0 704V636C60 656 130 620 195 650V704Z', '#2F7468'))],
  [frame(true, '#F3EAD2', L('M-10 40C60 20 130 60 200 30', DB, 13) + leaves + wis(38, 100, 13) + wis(96, 110, 16, 1.05) + wis(154, 112, 11, .95) + swallow(100, 500, 1, -8) + P('M0 704V600C60 580 130 616 195 590V704Z', '#A9CDB4')),
    frame(false, '#F3EAD2', L('M-10 30C60 60 130 20 200 44', DB, 13) + leaves + wis(40, 104, 10) + wis(100, 104, 14) + wis(158, 114, 17, 1.05) + swallow(82, 430, .72, 14) + P('M0 704V590C60 616 130 580 195 600V704Z', '#A9CDB4'))],
];
const sheet = (x: number, y: number, r: number, c: string, hair: string, n = 3) => G(R(0, 0, 84, 104, W, 2) + R(10, 12, 28, 32, c) + P('M12 44C12 34 36 34 36 44Z', '#5F7482') + C(24, 27, 8, '#F3C39B') + P('M15 27A9 9 0 0 1 33 27C28 22 20 22 15 27Z', hair) + L('M46 18H74M46 30H66', '#C9BFAE', 5) + Array.from({ length: n }, (_, i) => L(`M12 ${58 + i * 13}H${72 - (i % 2) * 14}`, '#DDD2BD', 5)).join('') + C(42, 3, 5, RED), `translate(${x} ${y}) rotate(${r})`);
export const PLACES78: string[] = [
  // The class wall, with everybody's introduction on it
  R(-900, -300, 2190, 1200, '#F3E3C4') + R(-900, 330, 2190, 700, '#B9753F') + R(-900, 318, 2190, 14, DB) + R(24, 30, 344, 252, DB, 5) + R(34, 40, 324, 232, '#C99762', 2) + sheet(52, 54, -3, '#F6BFC4', '#2A2226') + sheet(152, 50, 2, '#A9DCEF', '#4A2D26') + sheet(254, 56, -2, '#CDE5C9', '#3B2430') + sheet(100, 164, 3, '#F9D99A', '#2A2226', 2) + sheet(206, 162, -4, '#D9CDEE', '#8C4F2C', 2)
  + G(R(0, 0, 150, 14, '#8C4F2C', 4) + L('M16 14V80M134 14V80', '#6B3A20', 9) + R(28, -10, 50, 10, '#3E7FD0', 2) + R(34, -19, 44, 9, YE, 2), 'translate(30 352)') + G(R(0, 0, 150, 14, '#8C4F2C', 4) + L('M16 14V80M134 14V80', '#6B3A20', 9), 'translate(224 352)'),
  // A small café: cakes behind glass and a menu on the wall
  R(-900, -300, 2190, 1200, '#EBCBB4') + R(-900, 330, 2190, 700, '#8C6A52') + R(26, 28, 150, 124, DB, 5) + R(34, 36, 134, 108, '#33454E', 2) + jp(101, 76, 'ケーキ', 27, W) + jp(101, 116, 'ココア', 27, '#FFE9A8') + [220, 330].map((x) => L(`M${x} -300V60`, INK, 4) + P(`M${x - 28} 86C${x - 28} 56 ${x + 28} 56 ${x + 28} 86Z`, RED) + C(x, 90, 9, '#FFF1BF')).join('') + R(206, 126, 170, 8, DB, 3) + [226, 266, 306, 346].map((x, i) => R(x - 12, 102, 24, 24, ['#3E7FD0', W, '#3F9268', W][i], 4) + L(`M${x + 12} 108C${x + 20} 108 ${x + 20} 119 ${x + 12} 119`, ['#3E7FD0', W, '#3F9268', W][i], 4)).join('')
  + R(-900, 214, 2190, 16, DK) + R(-900, 230, 2190, 130, '#B9753F') + R(40, 172, 310, 150, '#DDF1FA', 8) + R(40, 172, 310, 150, 'none', 8, `stroke="${DB}" stroke-width="9"`) + R(48, 246, 294, 7, DB)
  + [[84, 240], [154, 240], [224, 240], [294, 240]].map(([x, y], i) => El(x, y + 3, 28, 5, W) + P(`M${x - 22} ${y}V${y - 26}L${x + 22} ${y - 34}V${y}Z`, ['#F9E0B4', '#7B3F26', '#F9E0B4', '#9CCB7A'][i]) + P(`M${x - 22} ${y - 26}L${x + 22} ${y - 34}V${y - 24}L${x - 22} ${y - 16}Z`, W) + C(x + 4, y - 38, 7, [RED, W, YE, RED][i])).join('') + [100, 196, 290].map((x, i) => El(x, 312, 38, 6, W) + P(`M${x - 28} 310C${x - 30} 276 ${x + 30} 276 ${x + 28} 310Z`, ['#F29BB0', '#F2C06B', '#8D6BB8'][i])).join(''),
];
export const ICON78: ((c: string) => string)[] = [
  (c) => L('M-20 -24H20V24H-20ZM-10 -12H10M-10 0H10M-10 12H2', c, 4.5), (c) => L('M-6 -14L-16 -6H-26V8H-16L-6 16ZM4 -8C10 -2 10 4 4 10M12 -16C24 -6 24 8 12 18', c, 4.5), (c) => L('M0 -26A9 9 0 0 1 9 -17V-2A9 9 0 0 1 -9 -2V-17A9 9 0 0 1 0 -26ZM-17 -4A17 17 0 0 0 17 -4M0 13V24M-10 24H10', c, 4.5), (c) => L('M-20 0L-6 14L22 -16', c, 7),
  (c) => jp(0, 17, 'ア', 44, c), (c) => L('M-24 2L14 -16L26 -6L-10 12ZM-24 2V18L-10 26V12M-10 26L26 10V-6M4 -16C4 -26 16 -26 16 -16', c, 4.5), (c) => L('M-22 10V-4M-22 -4L-8 -4V-16C-8 -22 0 -22 0 -16V0L18 4C24 6 24 12 22 18L18 26H-4L-16 12', c, 4.5), (c) => L('M-14 -4H14L0 26ZM-14 -4A14 14 0 0 1 14 -4M-8 -4L6 14M8 -4L-6 14', c, 4.5), (c) => L('M-22 -6H14V8C14 18 6 22 -4 22C-14 22 -22 18 -22 8ZM14 -2C26 -4 26 12 13 10M-12 -14C-16 -19 -8 -22 -12 -27M4 -14C0 -19 8 -22 4 -27', c, 4.5),
];
export const SIGNS78: Record<string, string> = {
  nametag: L('M195 -20V44', '#3E7FD0', 10) + L('M150 -20L195 44L240 -20', '#3E7FD0', 10) + R(180, 40, 30, 22, '#8A97A3', 4) + `<g class="lit">${R(76, 58, 238, 164, W, 12)}${R(76, 58, 238, 40, '#D6402B', 12)}${R(76, 84, 238, 14, '#D6402B')}${R(150, 72, 90, 9, '#8E2718', 4)}${jp(195, 184, 'みか', 72)}</g>`,
  cakesign: L('M96 236L128 40M294 236L262 40', DB, 14) + `<g class="lit">${R(84, 24, 222, 176, DB, 8)}${R(96, 36, 198, 152, '#2F4A3E', 3)}${jp(195, 108, 'ケーキ', 54, W)}${G(P('M-40 6L22 -16L46 -4L-14 20Z', W) + P('M-40 6L-14 20V40L-40 26Z', '#F4D3A0') + P('M-14 20L46 -4V16L-14 40Z', '#F9E0B4') + C(4, -8, 8, RED), 'translate(192 146)')}</g>`,
};
