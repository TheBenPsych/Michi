/** What everyone is up to: the whole drawing (240 by 232, floor at 214) and how it moves. */
import { C, E, P, R, S, dk, mix } from '../cast/engine';
import { F, INK, W, head } from './heads';
import { ease, lerp, loop, pulse, sin, type Act, type Rig } from './rig';

export const RED = '#F2543D', BLU = '#3D7BF0', GRN = '#2FAE73', YEL = '#FFC928', LIL = '#9A6AD6', TEA = '#17A3A0', MAG = '#E0408A', ORA = '#FF8A1F', IND = '#3F479E', OLI = '#6F7D3C', SAT = '#4D78D2';
/** A moving group, and a moving arm or leg. */
export const G = (n: string, s: string) => `<g data-r="${n}">${s}</g>`, L = (n: string, c: string, w = 17) => `<path data-r="${n}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const pill = (x: number, y: number, rx: number, ry = 7) => R(x - rx, y - ry, rx * 2, ry * 2, ry, 'var(--shade,#2A2027)', 'opacity=".15"');
/** A hand closed around something, an open one, and one at rest; all around 0,0. */
export const grip = (c: string, r = 9) => `<g transform="scale(${r / 9})">${R(-9, -9, 18, 18, 7.5, c)}${S('M1 -3.500H7M1 1.500H7', dk(c, 0.2), 1.8)}${S('M-5 -6Q0 -10 5 -9', dk(c, 0.09), 5)}</g>`;
/** An open hand, palm towards you. The thumb is on the side of the head: as drawn for an arm on the right of the picture; side = -1 for one on the left. */
export const open = (c: string, r = 9, side: 1 | -1 = 1) => `<g transform="scale(${(-r / 9) * side} ${r / 9})">${S('M-5 -4L-7 -14M0 -5L-0.500 -16M5 -4L6 -14', c, 5)}${S('M4 3L12.500 -3', c, 5.2)}${R(-8, -7, 16, 16, 7, c)}${S('M4.500 -2.500Q-0.500 0 1 5.500', dk(c, 0.16), 1.8)}</g>`;
export const rest = (c: string, r = 9) => `<g transform="scale(${r / 9})">${R(-9, -7, 19, 14, 7, c)}${S('M3 -1.500H8M3 2.500H8', dk(c, 0.2), 1.7)}${S('M-3 -6L4 -9', c, 5)}</g>`;
export const paw = (c: string, r = 11) => C(0, 0, r, c) + S(`M1 ${-r * 0.35}H${r * 0.7}M1 ${r * 0.25}H${r * 0.7}`, mix(c, '#FFFFFF', 0.22), 1.8);
/** A shoe with its ankle at 0,0, sole 7 below. */
const shoe = (c: string, sole = W) => P('M-10 -11H4Q18 -7 19 2Q19 6 14 6H-9Q-13 6 -13 1V-8Q-13 -11 -10 -11Z', c) + R(-13, 2, 32, 5, 2.5, sole);
export const cup = (c = '#7FA9DC') => P('M-14 -22H14L12 -3Q11 0 8 0H-8Q-11 0 -12 -3Z', c) + P('M-14 -22H-4L-5 0H-8Q-11 0 -12 -3Z', dk(c, 0.1)) + E(0, -22, 14, 4, dk(c, 0.16));
export const mug = (c = '#5FBFAE') => S('M12 -17Q22 -17 20 -10Q18 -5 11 -6', c, 4) + R(-13, -22, 26, 22, 5, c) + R(-13, -22, 8, 22, 4, dk(c, 0.09)) + E(0, -21.5, 12, 3.2, '#6B3F2A');
export const watch = () => C(0, -15, 4, 'none', 'stroke="#C8962E" stroke-width="3"') + C(0, 0, 13, '#E0AE3F') + C(0, 0, 9.5, '#FFFDF4') + S('M0 0L4 2', INK, 2.2) + G('sec', S('M0 0V-7', '#C8453A', 1.8));
const steam = (n: string) => `<path data-r="${n}" d="M0 0q-5 -6 0 -11t0 -11" fill="none" stroke="var(--steam,#CDBFB2)" stroke-width="3.200" stroke-linecap="round"/>`;
export const puff = (r: Rig, n: string, t: number, x: number, y: number, ph = 0) => { const u = (t / 2.4 + ph) % 1; r.at(n, x + Math.sin(u * 7) * 2, y - u * 15, 0, 1, 0.7 + u * 0.4); r.show(n, Math.sin(u * Math.PI) * 0.9); };
const deg = Math.PI / 180;

export const DRAW: Record<string, () => string> = {
  sato: () => pill(112, 215, 98, 8) + P('M20 200Q22 188 40 188H168Q184 188 186 200Q186 214 168 214H38Q20 214 20 200Z', '#3E5C9A') + S('M34 206H172', '#6F8CC7', 3)
    + G('tail', P('M50 190C16 196 2 164 14 142C28 122 52 136 54 162Z', '#B57A42') + P('M14 142C28 122 46 132 52 150C38 146 24 148 9 160C8 152 10 147 14 142Z', '#5B3A2B')) + G('body', P('M40 186C32 140 52 100 94 100C138 100 154 142 146 188C126 200 62 200 40 186Z', '#C98A4E') + G('belly', P('M66 192C58 156 74 122 104 122C132 124 142 158 136 192C116 199 84 199 66 192Z', '#F8E2BA')) + P('M40 186C32 140 50 102 88 100C70 126 62 160 70 194C58 192 46 190 40 186Z', '#3A62B8') + P('M122 108C146 120 152 156 146 188C142 191 136 193 130 194C138 166 134 132 116 108Z', SAT) + S('M88 100C76 122 70 142 68 168', W, 5))
    + G('ftA', E(66, 197, 22, 12, '#5B3A2B')) + G('ftB', E(134, 199, 22, 11, '#5B3A2B')) + L('armB', '#345AAE', 21) + G('hB', paw('#5B3A2B')) + head('sato')
    + R(192, 206, 46, 7, 3.5, '#8A5A3A') + G('cup', cup() + `<clipPath id="satoTea"><ellipse cx="0" cy="-22" rx="11.500" ry="3"/></clipPath><g clip-path="url(#satoTea)">${G('tea', E(0, 0, 12, 3.4, '#A9C75A'))}</g>`) + G('st0', steam('st')) + `<path data-r="flow" fill="none" stroke="#A9C75A" stroke-width="4.500" stroke-linecap="round"/>`
    + L('armA', SAT, 21) + G('pot', `<g transform="translate(12 18)">${P('M-20 -8H18Q24 14 8 18H-12Q-26 14 -20 -8Z', '#C8453A')}${G('lidp', R(-10, -14, 20, 7, 3.5, '#A23226') + C(-1, -17, 4, '#A23226'))}${S('M18 2L31 -5', '#C8453A', 7)}${S('M-16 -8Q0 -34 14 -9', '#8A5A3A', 4.5)}</g>`) + G('hA', paw('#5B3A2B')),
  kato: () => pill(112, 214, 50, 6) + S('M116 160V210M116 211L138 213M116 211L102 215', '#636A88', 6) + L('leg', dk('#636A88', 0.2), 6) + L('toe', dk('#636A88', 0.2), 5) + G('body', G('tail', P('M46 128C30 148 34 172 50 180C56 170 74 168 88 154Z', '#4B5272')) + P('M44 132C52 108 84 102 112 100C140 98 152 118 142 144C130 168 92 174 70 162C54 154 42 144 44 132Z', F.kato.skin) + G('wing', P('M54 134C62 114 90 110 106 126C118 140 100 162 78 158C62 156 50 148 54 134Z', '#CDD6E7') + S('M74 146Q86 150 96 142M70 136Q84 140 96 132', '#B4BFD6', 3)))
    + `<path data-r="neck" fill="none" stroke="#4B5272" stroke-width="22" stroke-linecap="round"/>` + head('kato') + S('M106 110Q124 122 143 108', '#E5402F', 13) + G('scarf', P('M112 112L104 136L118 132Z', dk('#E5402F', 0.15)))
    + G('book', P('M154 120L184 128V166L154 156Z', '#2F63C8') + P('M184 128L214 116V152L184 166Z', '#4F86EA') + P('M158 116L184 124L210 112V117L184 129L158 121Z', W) + `<path data-r="page" fill="#FFFDF4" stroke="#D9D3C4" stroke-width="1.500" stroke-linejoin="round"/>` + G('wingA', P('M94 134C110 158 138 160 168 152L166 142C142 144 126 136 116 124Z', '#DDE4F1') + S('M156 143L172 142M156 149L171 151', '#4B5272', 7))),
  tanaka: () => pill(112, 213, 66, 7) + G('tail', P('M88 180C52 200 12 184 12 146C12 122 30 104 44 112C40 134 58 150 92 152Z', '#E07A2E') + P('M12 146C12 122 30 104 44 112C42 122 44 130 50 137C36 134 22 138 12 150Z', '#FFE3C2')) + L('legB', '#5B2A22', 15) + L('legA', '#5B2A22', 15) + R(86, 199, 34, 15, 7.5, '#5B2A22') + R(114, 200, 34, 15, 7.5, '#4A2019')
    + G('up', P('M78 182C70 140 82 100 110 98C140 98 150 140 142 182C122 192 98 192 78 182Z', '#F08A3C') + P('M96 102L114 128L130 104Z', '#FFF1DE') + P('M86 134Q112 126 142 134L146 186Q116 198 80 186Z', IND) + P('M86 134Q92 132 98 131L94 190Q86 189 80 186Z', dk(IND, 0.18)) + S('M94 134L100 102M134 133L126 101', IND, 6) + R(106, 150, 26, 20, 6, mix(IND, '#FFFFFF', 0.2)) + S('M112 150V142', '#FFE08A', 4) + L('armB', '#D9742C') + G('hB', paw('#5B2A22', 9)) + head('tanaka'))
    + G('tray', G('mug', mug()) + `<g transform="translate(-14 0)">${P('M-14 0V-13L14 -8V0Z', '#FFE3A6')}${P('M-14 -13L14 -8V-12L-12 -18Q-14 -18 -14 -16Z', '#FFF7EA')}${G('berry', C(-6, -20, 4.5, '#E5402F'))}</g>` + R(-37, 0, 74, 6, 3, '#8A5A3A')) + steam('st') + L('armA', '#F08A3C') + G('hA', paw('#5B2A22', 9)),
  ishida: () => pill(112, 214, 74, 7) + G('up', S('M96 178V200', dk('#A3B86C', 0.2), 22) + R(80, 198, 40, 17, 8.5, dk('#A3B86C', 0.2))) + S('M132 178V200', '#A3B86C', 22) + G('tap', R(117, 199, 40, 17, 8.5, '#A3B86C'))
    + G('body', P('M104 92C54 88 32 124 36 156C40 184 66 196 104 194Z', OLI) + P('M60 112L84 104L94 128L78 148L54 138ZM50 152L74 160L78 184Q56 180 46 160Z', mix(OLI, '#E8E6A0', 0.28), 'stroke-linejoin="round"') + P('M88 160L104 152V190L92 189Z', mix(OLI, '#E8E6A0', 0.2)) + S('M104 92C54 88 32 124 36 156C40 184 66 196 104 194', dk(OLI, 0.25), 5) + P('M92 192C84 150 86 104 116 98C146 98 158 142 150 190C132 200 108 200 92 192Z', '#EFE3B4') + S('M112 154Q130 160 151 154M108 174Q130 181 152 174', '#D8C88C', 3))
    + `<path data-r="neck" fill="none" stroke="#A3B86C" stroke-width="32" stroke-linecap="round"/>` + P('M98 108Q124 124 152 104L156 114L134 126L128 118L114 128Z', W) + G('tie', P('M124 118H134L138 150L130 160L122 150Z', '#A6303F') + S('M124 132L136 128M123 144L138 139', '#D96A72', 3)) + G('case', R(-25, 10, 50, 32, 7, '#7A4A2E') + R(-25, 22, 50, 5, 0, '#5B3521') + R(-4, 20, 8, 9, 2, '#E0AE3F') + S('M-9 10Q-9 0 0 0Q9 0 9 10', '#5B3521', 5)) + L('armB', dk('#A3B86C', 0.1), 18) + G('hB', paw(dk('#A3B86C', 0.1), 10)) + head('ishida')
    + `<path data-r="chain" fill="none" stroke="#C8962E" stroke-width="2.600"/>` + L('armA', '#A3B86C', 18) + G('watch', `<g transform="scale(1.200)">${watch()}</g>`) + G('hA', paw('#A3B86C', 10)),
};

export const ACT: Record<string, Act> = {
  // sits on her moving box, swings her legs, takes three bites, then starts a new rice ball
  sato: (r, t) => {
    const T = 7.4, u = t % T, tip = pulse(u, 0.9, 3.5, 0.6), b = sin(t, 3.6), pour = u > 1.45 && u < 3.05, full = ease(u, 1.6, 3.1), away = ease(u, 6.4, 6.8), back = ease(u, 6.9, 7.35), drum = u > 4.1 && u < 5.9;
    const hx = 170, hy = 112 - pulse(u, 0.5, 3.9, 0.6) * 7 + b, rot = r.sp('pot', tip * 25 + (pour ? sin(t, 0.5) * 0.8 : 0), 110, 13), q = rot * deg, sx = hx + Math.cos(q) * 44 - Math.sin(q) * 13, sy = hy + Math.sin(q) * 44 + Math.cos(q) * 13;
    r.ik('armA', 126, 126 + b, hx - 2, hy + 5, 27, 32, 1); r.at('hA', hx, hy, rot * 0.5); r.at('pot', hx, hy, rot); r.turn('lidp', -1, -8, pour ? sin(t, 0.16) * 2 : 0);
    const cx = u < 6.85 ? 216 + away * 26 : 216 + (1 - back) * 26; r.at('cup', cx, 206); r.show('cup', u < 6.85 ? 1 - away : back); r.at('tea', 0, lerp(-13, -21.5, u > 6.85 ? 0 : full)); puff(r, 'st', t, 0, 0); r.at('st0', cx, 180); r.show('st0', u < 6.4 ? ease(u, 2.4, 3.4) : 0);
    const top = sy + ease(u, 2.95, 3.2) * 50, bot = lerp(sy, 184 - full * 2, ease(u, 1.42, 1.62)); r.d('flow', u > 1.42 && u < 3.2 ? `M${sx.toFixed(1)} ${Math.min(top, bot).toFixed(1)}Q${(sx + 3).toFixed(1)} ${((top + bot) / 2).toFixed(1)} 216 ${bot.toFixed(1)}` : '');
    const hit = drum ? Math.abs(sin(t, 0.72)) : 0, jig = r.sp('jig', drum && hit < 0.25 ? 1 : 0, 500, 9); r.turn('belly', 102, 190, 0, 1 + jig * 0.03 + b * 0.006, 1 - jig * 0.02);
    const px = lerp(80, 92, r.sp('dr', drum ? 1 : 0, 90, 15)) - hit * 11, py = 165 - hit * 9; r.ik('armB', 58, 126 + b, px - 6, py, 27, 27, 1); r.at('hB', px, py, drum ? 10 : 0); r.turn('body', 94, 192, 0, 1 + b * 0.004, 1 - b * 0.007); r.turn('tail', 48, 186, r.sp('tail', drum ? sin(t, 0.72) * 9 : sin(t, 2.6) * 6, 80, 9));
    for (const [n, x, ph] of [['ftA', 66, 0], ['ftB', 134, 0.5]] as const) r.turn(n, x, 208, drum ? sin(t, 0.72, ph) * 9 : 0);
    const h = pour ? 7 : drum ? sin(t, 0.72) * 5 : sin(t, 4.4) * 2; r.head(96, 64 + b, r.sp('sh', h, 90, 11), 1.1); r.turn('leaf', 4, -46, r.sp('leaf', h * -1.6 + sin(t, 2.2) * 5, 70, 6)); r.look = pour ? { x: 3, y: 4, low: 0.25 } : drum ? { joy: true, mouth: 'ha' } : {};
  },
  // follows the lines, turns the page, and stretches the leg he is not using
  kato: (r, t) => {
    const T = 6.4, u = t % T, turn = ease(u, 4.6, 5.5), b = sin(t, 3.8), scan = ((u * 0.62) % 1), read = u < 4.4, nod = read ? (scan < 0.85 ? scan / 0.85 : 1 - (scan - 0.85) / 0.15) * 5 + Math.floor(u * 0.62) * 1.6 : 0, up = pulse(u, 5.4, 6.4, 0.35);
    const hx = 124 + r.sp('hx', read ? nod * 0.5 : -up * 3, 50, 10), hy = 36 + b * 0.8 + r.sp('hy', read ? 2 : -up * 4, 50, 10), hr = r.sp('hr', read ? 9 + nod * 0.8 : 2 - up * 8, 60, 10);
    r.head(hx, hy, hr, 1.12); r.d('neck', `M122 ${(118 + b * 0.5).toFixed(1)}C${137 - (hx - 124) * 0.5} ${100 + b} ${(135 - (hx - 124)).toFixed(1)} 86 ${(hx + 2).toFixed(1)} ${(hy + 38).toFixed(1)}Q${(hx - 5).toFixed(1)} ${(hy + 26).toFixed(1)} ${(hx - 1).toFixed(1)} ${(hy + 14).toFixed(1)}`);
    const lift = pulse(u, 2.2, 4.4, 0.7), kx = 88 - lift * 7, ky = 184 - lift * 10, fx = 110 - lift * 7, fy = 190 - lift * 17; r.d('leg', `M102 158L${kx} ${ky}L${fx} ${fy}`); r.d('toe', `M${fx} ${fy}l${9 - lift * 3} ${3 + sin(t, 0.5) * lift * 4}M${fx} ${fy}l${6 - lift} ${-6 + sin(t, 0.5) * lift * 3}`);
    r.turn('body', 116, 162, 0, 1, 1 + b * 0.008); r.turn('wing', 70, 130, up * 9 + b); r.turn('tail', 70, 150, b * 2 + up * 6); r.turn('book', 184, 160, b * 0.7, 1, 1, 0, b * 0.6); r.turn('wingA', 116, 130, -pulse(u, 4.5, 5.4, 0.3) * 6); r.turn('scarf', 112, 112, sin(t, 2.9) * 4 + up * 7);
    const k = Math.cos(turn * Math.PI), rise = Math.sin(turn * Math.PI) * 15; r.d('page', turn > 0.02 && turn < 0.98 ? `M184 127Q${184 + k * 13} ${121 - rise} ${184 + k * 25} ${117 - rise * 0.6}V${150 - rise * 0.6}Q${184 + k * 13} ${154 - rise} 184 162Z` : '');
    r.look = up > 0.3 ? { low: 0.2, x: 2, y: -2 } : { x: 1 + (nod / 13) * 2, y: 4, low: 0.42 };
  },
  // carries it all on one paw; the cup trembles, she does not
  tanaka: (r, t) => {
    const s = sin(t, 2.8), b = Math.abs(sin(t, 2.8, 0.25)), x = s * 5, u = t % 6.2, slip = u > 3.2 && u < 3.55 ? 1 : 0, off = r.sp('slip', slip * 9, 90, 7);
    r.d('legB', `M${98 + x} 176Q${96 + x * 0.6} 188 98 200`); r.d('legA', `M${124 + x} 176Q${127 + x * 0.6} 188 126 200`); r.turn('up', 112, 186, s * 2.2, 1, 1, x, b * 1.6); r.turn('tail', 84, 172, r.sp('tl', sin(t, 1.4) * 9 + slip * 14, 60, 7), 1, 1, x, 0);
    const tx = 193 + x * 0.35, ty = 132 - b * 2.5 - off * 0.5, tr = r.sp('tray', -s * 2.4 + off * 0.9, 90, 7); r.at('tray', tx, ty, tr); r.at('mug', 15 + r.sp('mg', -off * 0.7, 60, 6), 0, r.sp('mr', slip * 16, 160, 6)); r.at('berry', 0, -Math.max(0, r.sp('be', slip * 9, 200, 8))); puff(r, 'st', t, tx + 15, ty - 28);
    r.ik('armA', 134 + x, 120 + b, tx - 6, ty + 13, 34, 32, 1); r.at('hA', tx - 2, ty + 12); r.ik('armB', 86, 118, 84, 155, 26, 24, 1); r.at('hB', 88, 157); r.head(108, 60, -s * 2 + r.sp('th', slip * 9, 80, 10), 1.02);
    r.look = u > 3.2 && u < 4.4 ? { x: 3.2, y: 4, low: 0.05, brow: 5, mouth: 'o' } : u > 4.4 && u < 5.4 ? { joy: true } : {};
  },
  // looks at the watch, looks at you, taps his foot
  ishida: (r, t) => {
    const T = 7, u = t % T, w = 1 - pulse(u, 2.9, 6, 0.6), b = sin(t, 4.2), k = r.sp('w', w, 38, 11), tap = u > 3.3 && u < 5.8 ? Math.max(0, sin(t, 0.55)) : 0; r.turn('tap', 118, 214, -tap * 13);
    r.turn('body', 116, 196, 0, 1, 1 + b * 0.007); r.at('up', 0, 0); const hr = 1 + k * 11, hx = 131 + k * 3, hy = 57 + k * 4 + b * 0.7; r.head(hx, hy, hr + (tap ? 0 : 0), 1.02); r.d('neck', `M116 105Q132 94 ${(hx + 5).toFixed(1)} ${(hy + 26).toFixed(1)}`); r.turn('tie', 129, 118, b * 1.4);
    const px = lerp(178, 186, k), py = lerp(150, 131, k) + b; r.ik('armA', 144, 126 + b * 0.5, px - 5, py + 2, 29, 27, 1); r.at('hA', px, py); r.at('watch', px + 10, py - 14, lerp(18, 0, k)); r.at('sec', 0, 0, Math.floor(t * 1) * 30 + ease(t % 1, 0, 0.12) * 30 - 30);
    r.d('chain', `M142 160Q${px - 20} ${py + 44} ${px + 2} ${py + 8}`); r.at('case', 59, 168 + b * 0.5, r.sp('cs', sin(t, 2.9) * 3 + tap * 4, 40, 4)); r.ik('armB', 98, 124 + b * 0.5, 61, 160 + b * 0.5, 28, 28, 1); r.at('hB', 60, 167 + b * 0.5);
    r.look = w > 0.5 ? { x: 3, y: 4 } : { x: 0, y: -0.5, low: 0.34, brow: u > 4 ? 4 : 0, mouth: 'hm' };
  },
};
/** Everyone, in the order you meet them. */
export const CAST = ['nami', 'mika', 'kenji', 'aya', 'sato', 'kato', 'yuta', 'fumi', 'lin', 'ryo', 'haruka', 'tanaka', 'ishida'];
