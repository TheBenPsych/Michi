/** What everyone is up to: the whole drawing (240 by 232, floor at 214) and how it moves. */
import { C, E, P, R, S, dk, mix } from '../cast/engine';
import { strokesOf } from '../strokes';
import { F, INK, W, head } from './heads';
import { clamp, ease, lerp, loop, pulse, sin, type Act, type Rig } from './rig';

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
export const lens = () => S('M0 18V42', '#C98242', 7) + C(0, 0, 17, '#BFE8F2', 'opacity=".65"') + C(0, 0, 17, 'none', 'stroke="#54607A" stroke-width="4.500"') + S('M-8 -4Q-6 -10 0 -10', W, 3);
export const watch = () => C(0, -15, 4, 'none', 'stroke="#C8962E" stroke-width="3"') + C(0, 0, 13, '#E0AE3F') + C(0, 0, 9.5, '#FFFDF4') + S('M0 0L4 2', INK, 2.2) + G('sec', S('M0 0V-7', '#C8453A', 1.8));
export const toast = () => R(-15, -13, 30, 27, 8, '#C98242') + R(-12, -10, 24, 21, 6, '#F7D79A');
const steam = (n: string) => `<path data-r="${n}" d="M0 0q-5 -6 0 -11t0 -11" fill="none" stroke="var(--steam,#CDBFB2)" stroke-width="3.200" stroke-linecap="round"/>`;
export const puff = (r: Rig, n: string, t: number, x: number, y: number, ph = 0) => { const u = (t / 2.4 + ph) % 1; r.at(n, x + Math.sin(u * 7) * 2, y - u * 15, 0, 1, 0.7 + u * 0.4); r.show(n, Math.sin(u * Math.PI) * 0.9); };
const deg = Math.PI / 180;

/* ---------- Aya's letter, laid flat on the paper ---------- */
type Pt = [number, number];
function trace(d: string, n = 18): Pt[] {
  if (typeof document === 'undefined') return [[50, 50], [51, 51]];
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path') as SVGPathElement; p.setAttribute('d', d); if (!p.getTotalLength) return [[50, 50], [51, 51]];
  const len = p.getTotalLength(); return Array.from({ length: n }, (_, i) => { const q = p.getPointAtLength((len * i) / (n - 1)); return [q.x, q.y]; });
}
const PAPER = ([x, y]: Pt): Pt => [139 + x * 0.6 + y * 0.12, 200 - x * 0.09 + y * 0.145];
let letter: Pt[][] | null = null;
const strokes = () => (letter ??= strokesOf('あ').map((d) => trace(d).map(PAPER)));

/* ---------- Kenji's run ---------- */
const STRIDE = 0.64, SOLE = 203;
/** One foot through a stride: on the ground it slides back under him, then it kicks up behind and swings through. p from 0 to 1. */
const footX = (p: number) => loop(p, 1, [[0, 38], [0.18, 6], [0.38, -36], [0.52, -54], [0.66, -32], [0.8, 16], [0.91, 42]]);
const footY = (p: number) => loop(p, 1, [[0, 1], [0.1, 0], [0.24, 0], [0.38, 9], [0.52, 38], [0.66, 48], [0.8, 34], [0.92, 13]]);
const footR = (p: number) => loop(p, 1, [[0, -20], [0.08, 0], [0.24, 2], [0.38, 48], [0.52, 82], [0.68, 56], [0.82, 6], [0.93, -20]]);

export const DRAW: Record<string, () => string> = {
  mika: () => pill(120, 213, 82, 9) + P('M56 142L132 156V218L58 205Q52 204 52 198V146Q52 141 56 142Z', '#D9A066') + P('M132 156L186 141Q190 140 190 144V196Q190 200 186 201L132 218Z', '#BC8350') + P('M56 141L110 129Q112 128 116 129L186 139Q190 140 186 142L132 156Z', '#EBBB82') + P('M84 148L96 150V166L90 162L84 164Z', '#F7DDB4') + S('M66 180L88 185M66 190L80 193', '#A8713F', 3.5)
    + L('legA', '#3F4A8A', 18) + G('shoA', shoe('#FFC93C')) + G('body', P('M88 146C84 112 92 92 114 90C138 90 146 112 146 142C132 154 104 156 88 146Z', RED) + P('M88 146C84 112 92 92 110 90C100 104 98 130 104 152C98 151 92 149 88 146Z', dk(RED, 0.14)) + P('M98 96Q114 110 134 96L138 104Q116 122 94 104Z', dk(RED, 0.2)))
    + L('legB', '#4F5CA6', 18) + G('shoB', shoe('#FFC93C')) + L('armB', dk(RED, 0.08)) + G('hB', rest(F.mika.skin)) + head('mika') + G('crumb', C(0, 0, 1.8, '#E9DFD0') + C(6, 3, 1.4, '#E9DFD0')) + L('armA', RED)
    + G('ball', G('b0', P('M0 -17Q4 -17 7 -12L16 6Q18 13 11 13H-11Q-18 13 -16 6L-7 -12Q-4 -17 0 -17Z', W, 'stroke="#D8CDD6" stroke-width="2.500"')) + G('b1', P('M4 -14L16 6Q18 13 11 13H-11Q-18 13 -16 6L-12 -3Q-7 1 -5 -4Q0 -3 0 -8Q5 -9 4 -14Z', W, 'stroke="#D8CDD6" stroke-width="2.500" stroke-linejoin="round"')) + G('b2', P('M13 0L16 6Q18 13 11 13H-11Q-18 13 -16 6Q-12 7 -10 3Q-5 6 -2 2Q3 5 6 0Q10 3 13 0Z', W, 'stroke="#D8CDD6" stroke-width="2.500" stroke-linejoin="round"')) + R(-7, 3, 14, 10, 2, '#27433A')) + G('hA', grip(F.mika.skin)),
  kenji: () => G('gsh', pill(0, 0, 54, 6)) + [0, 1, 2, 3].map((i) => G(`go${i}`, R(-11, -2, 22, 4, 2, 'var(--dash,#9DB9EC)'))).join('') + G('dust', C(0, 0, 5, 'var(--dash,#9DB9EC)') + C(-9, -3, 3.5, 'var(--dash,#9DB9EC)')) + [0, 1, 2].map((i) => G(`wind${i}`, R(-15, -2.5, 30, 5, 2.5, 'var(--dash,#9DB9EC)'))).join('')
    + G('upB', L('armB', dk(BLU, 0.2)) + G('hB', grip(dk(F.kenji.skin, 0.06)))) + L('legB', dk(BLU, 0.24), 17) + G('shoB', `<g transform="translate(0 3)">${shoe('#E9EDF6', '#E5674A')}</g>`) + L('legA', BLU, 18) + G('shoA', `<g transform="translate(0 3)">${shoe(W, '#FF7F5E')}</g>`)
    + G('up', P('M97 150C93 122 101 98 124 94C146 94 149 118 140 152C126 163 107 161 97 150Z', BLU) + P('M97 150C93 122 101 98 118 95C108 114 106 138 110 158C104 157 100 154 97 150Z', dk(BLU, 0.15)) + S('M118 98Q124 126 122 157', W, 3.4) + S('M134 100Q112 124 100 150', '#FFC93C', 5)
      + G('bag', `<g transform="translate(94 158) rotate(8)">${R(-20, -12, 34, 28, 8, '#FFC93C')}${P('M-20 -4Q-20 -12 -12 -12H6Q14 -12 14 -4L-3 4Z', '#E5A82A')}</g>`)
      + head('kenji', P('M7 24Q17 19 28 22Q30 34 17 35Q7 34 7 24Z', F.kenji.lip) + G('toast', toast()) + P('M8 23Q17 19 27 22L27 27Q17 25 9 28Z', W)) + L('armA', BLU) + G('hA', grip(F.kenji.skin))),
  aya: () => pill(116, 212, 96, 9) + G('pap', P('M121 199L203 187Q206 186 208 188L229 207Q231 210 228 211L137 225Q134 226 132 224L118 203Q117 200 121 199Z', '#8A4B37') + P('M130 202L199 191L218 208L142 219Z', '#FFFDF4') + [0, 1, 2].map((i) => `<path data-r="ink${i}" fill="none" stroke="${INK}" stroke-width="3.400" stroke-linecap="round" stroke-linejoin="round"/>`).join(''))
    + G('body', P('M62 180C56 146 66 114 92 110C118 110 126 138 120 182C104 192 76 192 62 180Z', GRN) + P('M62 180C56 146 66 114 86 111C74 134 74 164 82 188C74 187 66 184 62 180Z', dk(GRN, 0.16)) + P('M84 111L100 134L110 113Z', W)) + P('M42 204C36 184 54 170 84 172Q128 168 142 186Q148 200 134 206Q112 211 60 210Q46 212 42 204Z', '#1F6B4F') + S('M64 200Q98 200 130 196', dk('#1F6B4F', 0.25), 3) + E(46, 204, 13, 8, '#F7F0E4')
    + L('armB', dk(GRN, 0.1)) + G('hB', rest(F.aya.skin)) + head('aya') + G('bru', S('M4 -26L15 -96', '#C98242', 6.5) + P('M-2 -26L8 -24Q7 -10 0 0Q-4 -12 -2 -26Z', INK)) + L('armA', GRN) + G('hA', grip(F.aya.skin)),
  sato: () => pill(112, 215, 98, 8) + P('M20 200Q22 188 40 188H168Q184 188 186 200Q186 214 168 214H38Q20 214 20 200Z', '#3E5C9A') + S('M34 206H172', '#6F8CC7', 3)
    + G('tail', P('M50 190C16 196 2 164 14 142C28 122 52 136 54 162Z', '#B57A42') + P('M14 142C28 122 46 132 52 150C38 146 24 148 9 160C8 152 10 147 14 142Z', '#5B3A2B')) + G('body', P('M40 186C32 140 52 100 94 100C138 100 154 142 146 188C126 200 62 200 40 186Z', '#C98A4E') + G('belly', P('M66 192C58 156 74 122 104 122C132 124 142 158 136 192C116 199 84 199 66 192Z', '#F8E2BA')) + P('M40 186C32 140 50 102 88 100C70 126 62 160 70 194C58 192 46 190 40 186Z', '#3A62B8') + P('M122 108C146 120 152 156 146 188C142 191 136 193 130 194C138 166 134 132 116 108Z', SAT) + S('M88 100C76 122 70 142 68 168', W, 5))
    + G('ftA', E(66, 197, 22, 12, '#5B3A2B')) + G('ftB', E(134, 199, 22, 11, '#5B3A2B')) + L('armB', '#345AAE', 21) + G('hB', paw('#5B3A2B')) + head('sato')
    + R(192, 206, 46, 7, 3.5, '#8A5A3A') + G('cup', cup() + `<clipPath id="satoTea"><ellipse cx="0" cy="-22" rx="11.500" ry="3"/></clipPath><g clip-path="url(#satoTea)">${G('tea', E(0, 0, 12, 3.4, '#A9C75A'))}</g>`) + G('st0', steam('st')) + `<path data-r="flow" fill="none" stroke="#A9C75A" stroke-width="4.500" stroke-linecap="round"/>`
    + L('armA', SAT, 21) + G('pot', `<g transform="translate(12 18)">${P('M-20 -8H18Q24 14 8 18H-12Q-26 14 -20 -8Z', '#C8453A')}${G('lidp', R(-10, -14, 20, 7, 3.5, '#A23226') + C(-1, -17, 4, '#A23226'))}${S('M18 2L31 -5', '#C8453A', 7)}${S('M-16 -8Q0 -34 14 -9', '#8A5A3A', 4.5)}</g>`) + G('hA', paw('#5B3A2B')),
  kato: () => pill(112, 214, 50, 6) + S('M116 160V210M116 211L138 213M116 211L102 215', '#636A88', 6) + L('leg', dk('#636A88', 0.2), 6) + L('toe', dk('#636A88', 0.2), 5) + G('body', G('tail', P('M46 128C30 148 34 172 50 180C56 170 74 168 88 154Z', '#4B5272')) + P('M44 132C52 108 84 102 112 100C140 98 152 118 142 144C130 168 92 174 70 162C54 154 42 144 44 132Z', F.kato.skin) + G('wing', P('M54 134C62 114 90 110 106 126C118 140 100 162 78 158C62 156 50 148 54 134Z', '#CDD6E7') + S('M74 146Q86 150 96 142M70 136Q84 140 96 132', '#B4BFD6', 3)))
    + `<path data-r="neck" fill="none" stroke="#4B5272" stroke-width="22" stroke-linecap="round"/>` + head('kato') + S('M106 110Q124 122 143 108', '#E5402F', 13) + G('scarf', P('M112 112L104 136L118 132Z', dk('#E5402F', 0.15)))
    + G('book', P('M154 120L184 128V166L154 156Z', '#2F63C8') + P('M184 128L214 116V152L184 166Z', '#4F86EA') + P('M158 116L184 124L210 112V117L184 129L158 121Z', W) + `<path data-r="page" fill="#FFFDF4" stroke="#D9D3C4" stroke-width="1.500" stroke-linejoin="round"/>` + G('wingA', P('M94 134C110 158 138 160 168 152L166 142C142 144 126 136 116 124Z', '#DDE4F1') + S('M156 143L172 142M156 149L171 151', '#4B5272', 7))),
  yuta: () => pill(122, 212, 84, 7) + G('bug', G('bl', S('M-8 6L-12 11M1 7L1 12M9 6L13 11', '#6B4026', 2.6)) + G('br2', S('M-4 6L-7 11M5 7L7 12', '#6B4026', 2.6)) + E(0, 0, 13, 8, '#96603A') + S('M0 -8V6', '#6B4026', 2) + C(13, 1, 5, '#6B4026') + G('ant', S('M15 -2L22 -9', '#6B4026', 2.6)))
    + S('M134 176L124 196', dk(F.yuta.skin, 0.1), 13) + `<g transform="translate(124 201)">${shoe(W, '#2F4A8F')}</g>` + S('M92 174L136 168', dk('#2F4A8F', 0.2), 20) + G('body', G('bag', `<g transform="rotate(16 74 140)">${R(46, 108, 42, 56, 12, '#2B8C9E')}${R(46, 108, 42, 30, 12, '#37A8BC')}${R(62, 132, 10, 12, 3, '#FFE08A')}</g>`) + P('M72 176C70 140 84 112 112 110C136 112 136 136 122 170C110 186 84 188 72 176Z', YEL) + P('M72 176C70 140 84 112 106 110C92 130 86 160 92 184C82 184 74 181 72 176Z', dk(YEL, 0.13)) + S('M96 114Q92 134 98 152', '#2B8C9E', 6))
    + S('M86 180L126 176', '#2F4A8F', 22) + S('M122 182L104 197', F.yuta.skin, 13) + S('M124 178L118 183', '#2F4A8F', 20) + S('M104 197L102 200', W, 13) + `<g transform="translate(100 202)">${shoe(W, '#2F4A8F')}</g>` + L('armB', dk(YEL, 0.08), 16) + G('hB', rest(F.yuta.skin, 8)) + head('yuta') + G('lens', lens()) + L('armA', YEL, 16) + G('hA', grip(F.yuta.skin, 8.5)),
  fumi: () => pill(114, 214, 90, 7) + S('M58 204V214M152 204V214', '#7A4E33', 9) + P('M34 108Q32 78 60 76H96Q120 78 120 108V190H42Q34 160 34 108Z', '#E7A93C') + P('M34 108Q32 78 60 76H72Q54 86 56 116L62 190H42Q34 160 34 108Z', dk('#E7A93C', 0.14)) + R(40, 172, 126, 34, 14, '#D9962B')
    + L('legA', dk('#5A4C86', 0.15), 16) + G('shoA', shoe('#FF9BB0', dk('#FF9BB0', 0.2))) + G('body', P('M70 172C64 144 72 122 96 118C122 118 132 142 128 172C112 182 86 182 70 172Z', LIL) + P('M70 172C64 144 72 122 90 118C80 138 78 160 84 179C78 178 73 175 70 172Z', dk(LIL, 0.15)) + P('M88 118L100 134L110 119Z', '#FFF1DC')) + L('legB', '#5A4C86', 16) + G('shoB', shoe('#FF9BB0', dk('#FF9BB0', 0.2)))
    + `<path data-r="yarn" fill="none" stroke="${RED}" stroke-width="3" stroke-linecap="round"/>` + G('woolb', C(0, 0, 13, RED) + S('M-10 -5Q0 -9 10 -1M-10 3Q-1 -1 8 8M-4 -11Q6 -5 4 11', dk(RED, 0.2), 2.4)) + G('knit', P('M0 0L28 4L25 58Q10 65 -5 58Z', RED) + P('M-1 12L27 16L26 28L-2 24ZM-3 36L26 40L25 52L-4 48Z', '#FFE9D2')) + G('nA', S('M-20 -14L26 12', '#8A5A3A', 4) + C(-21, -15, 4, '#FFC93C')) + G('nB', S('M22 -18L-22 16', '#8A5A3A', 4) + C(23, -19, 4, '#FFC93C'))
    + L('armB', dk(LIL, 0.08)) + G('hB', grip(F.fumi.skin, 8.5)) + L('armA', LIL) + G('hA', grip(F.fumi.skin, 8.5)) + head('fumi'),
  lin: () => pill(126, 213, 104, 7) + `<g transform="rotate(-4 50 150)">${R(28, 120, 44, 78, 16, '#F0803C')}${R(24, 158, 34, 36, 10, '#D9682A')}${R(38, 112, 24, 12, 6, '#8A5A3A')}</g>` + G('body', P('M62 184C56 148 66 114 92 110C120 110 128 140 122 184C104 194 76 194 62 184Z', TEA) + P('M62 184C56 148 66 114 86 111C74 134 74 164 82 190C74 189 66 187 62 184Z', dk(TEA, 0.16)) + S('M98 112Q104 146 102 186', '#FFF1DC', 3.2) + S('M80 114Q72 140 78 166', '#D9682A', 6))
    + S('M112 192L58 200', dk('#5B4A8A', 0.18), 21) + S('M74 190L124 200', '#6A58A0', 21) + `<g transform="translate(48 206)">${shoe('#FFE08A')}</g>` + G('foot', shoe('#FFE08A')) + L('armB', dk(TEA, 0.08)) + G('hB', rest(F.lin.skin)) + head('lin')
    + G('ctail', S('M0 0Q18 -6 12 -28', '#E9C99E', 9)) + G('cat', P('M-20 0C-24 -28 -18 -46 0 -48C18 -44 26 -22 24 0Q24 1 22 1H-18Q-20 1 -20 0Z', '#F7DDB9') + P('M8 -44C20 -36 26 -18 24 0Q24 1 22 1H10C14 -16 14 -32 8 -44Z', '#E9A45A') + S('M-10 -5H-18', '#E2C399', 9)) + L('cpaw', '#F7DDB9', 10)
    + G('chead', P('M-20 -8L-19 -25Q-18 -29 -14 -26L-4 -17ZM20 -8L19 -25Q18 -29 14 -26L4 -17Z', '#F7DDB9') + P('M4 -17L14 -26Q18 -29 19 -25L20 -8Z', '#E9A45A') + E(0, 0, 22, 18, '#F7DDB9') + P('M4 -18C16 -18 22 -10 22 0C12 0 4 -8 4 -18Z', '#E9A45A') + G('ceye', E(-10, -2, 4, 5, INK) + E(6, -2, 4, 5, INK) + C(-11, -4, 1.4, W) + C(5, -4, 1.4, W)) + P('M-5 4H1L-2 7Z', '#E58A86') + S('M-7 10Q-4 12 -2 8Q0 12 4 10', '#8A6A5A', 2))
    + L('armA', TEA) + G('fish', P('M-22 0Q-8 -12 7 0Q-8 12 -22 0Z', '#7FB2D9') + P('M4 0L15 -8Q17 0 15 8Z', '#5E93BD') + C(-15, -1.5, 1.8, INK)) + G('hA', grip(F.lin.skin)),
  ryo: () => R(16, 197, 200, 32, 16, '#FFE27A', 'opacity=".5"') + pill(114, 213, 56, 7) + L('legB', dk('#4B2A55', 0.15), 19) + G('shoB', shoe('#33283A', '#F7E3B8')) + L('legA', '#4B2A55', 19) + G('shoA', shoe('#33283A', '#F7E3B8'))
    + G('up', P('M84 160C78 128 86 98 112 95C140 95 146 126 140 160C124 170 100 170 84 160Z', MAG) + P('M84 160C78 128 86 98 106 95C94 116 92 144 98 167C92 166 87 163 84 160Z', dk(MAG, 0.15)) + P('M100 97L116 130L130 98Z', '#FFF7EA') + S('M116 130L117 164', dk(MAG, 0.25), 3) + P('M98 94Q116 108 134 95L136 104Q116 118 96 104Z', '#FFD84D') + G('scarf', P('M102 106L92 134L106 132L112 110Z', dk('#FFD84D', 0.1)))
      + L('armB', dk(MAG, 0.08), 18) + G('hB', `<g transform="rotate(-14)">${R(-4, -18, 26, 34, 3, '#FFFDF4')}${S('M1 -10H17M1 -3H17M1 4H11', '#C9B9A2', 2.4)}</g>` + grip(F.ryo.skin)) + head('ryo') + L('armA', MAG, 18) + G('hA', open(F.ryo.skin, 10))),
  haruka: () => G('gsh', pill(0, 0, 72, 7)) + L('legA', dk('#3A3550', 0.2), 18) + `<g transform="translate(156 206)">${shoe('#D6F25A')}</g>` + G('ball', C(98, 168, 45, '#8E7CE0') + P('M98 123A45 45 0 0 0 98 213C70 204 62 188 62 168C62 148 72 130 98 123Z', dk('#8E7CE0', 0.13)) + S('M108 128Q136 140 138 166', '#B6A8F2', 5))
    + G('up', P('M74 132C68 104 78 82 100 80C124 80 132 104 126 134C110 144 88 142 74 132Z', ORA) + P('M74 132C68 104 78 82 94 80C84 100 82 122 88 140C82 139 77 136 74 132Z', dk(ORA, 0.14))) + L('legB', '#4A4468', 18) + `<g transform="translate(138 208)">${shoe('#D6F25A')}</g>` + G('lap', R(120, 122, 38, 5, 2.5, '#8D97AB') + P('M156 126L174 92Q176 89 172 89H170Q168 89 167 91L152 122Z', '#C3CAD8'))
    + G('up2', P('M88 82Q100 92 114 82L112 90Q100 100 88 90Z', dk(ORA, 0.22)) + L('armA', ORA, 16) + G('hA', rest(F.haruka.skin, 8.5)) + L('armB', dk(ORA, 0.08), 16) + G('hB', rest(F.haruka.skin, 8.5)) + head('haruka')),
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
  mika: (r, t) => {
    const T = 5.2, u = t % T, n = Math.floor(t / T) % 3, bite = pulse(u, 1.5, 3, 0.42), chew = u > 2.7 && u < 4.6, b = sin(t, 3.2) * 1, fresh = n === 0 ? ease(u, 0, 0.6) : 1;
    r.turn('body', 116, 150, 0, 1 + b * 0.006, 1 - b * 0.01);
    for (const [q, hx, hy, kx, ky, ph] of [['A', 126, 143, 158, 146, 0.5], ['B', 106, 146, 134, 150, 0]] as const) { const a = sin(t, 1.9, ph) * 17 + 2, x = kx - Math.sin(a * deg) * 46, y = ky + Math.cos(a * deg) * 46; r.d(`leg${q}`, `M${hx} ${hy}Q${kx + 4} ${ky - 6} ${kx} ${ky + 10}L${x.toFixed(1)} ${y.toFixed(1)}`); r.at(`sho${q}`, x, y + 6, a * 0.8 + sin(t, 1.9, ph + 0.2) * 7); }
    const hx = lerp(lerp(150, 172, fresh), 150, bite), hy = lerp(lerp(150, 104, fresh), 87, bite) + b, a = r.ik('armA', 134, 108 + b, hx - 3, hy + 3, 26, 25, 1);
    r.at('hA', hx, hy, lerp(-50, -78, bite)); r.at('ball', hx + lerp(5, 3, bite), hy - lerp(15, 13, bite), lerp(10, -30, bite)); void a;
    const st = n + (u > 2.35 ? 1 : 0); r.show('b0', st === 0); r.show('b1', st === 1); r.show('b2', st >= 2); r.show('ball', n === 2 && u > 2.6 ? 0 : fresh); if (n === 2 && u > 2.6) { const g = ease(u, 2.6, 3.4); r.ik('armA', 134, 108 + b, lerp(150, 150, g), lerp(87, 146, g), 26, 25, 1); r.at('hA', lerp(152, 152, g), lerp(85, 146, g), lerp(-78, 40, g)); }
    r.d('armB', `M98 ${(108 + b).toFixed(1)}Q76 124 78 140`); r.at('hB', 76, 145, 180);
    const j = chew ? Math.sin(t * 15) * 1.2 : 0; r.head(114, 54 + b + j * 0.6, -3 + bite * 7 + (chew ? sin(t, 1.1) * 3 : sin(t, 4.1) * 2));
    r.at('crumb', 152, 92 + ease(u, 2.35, 3) * 34); r.show('crumb', u > 2.35 && u < 2.9);
    r.look = { mouth: bite > 0.5 && u < 2.35 ? 'ha' : chew ? (Math.sin(t * 15) > 0 ? 'hm' : 'n') : 'n', joy: u > 3.3 && u < 4.4, ...(bite > 0.3 ? { x: 3, y: 3 } : {}) };
  },
  // a real run: feet push off the ground, both feet leave it, and everything he carries bounces after him
  kenji: (r, t) => {
    const p = (t / STRIDE) % 1, hop = Math.cos((p - 0.45) * Math.PI * 4), hy = 145 - hop * 6, lean = 10 + hop * 1.5;
    for (const [q, ph, hx] of [['A', 0, 120], ['B', 0.5, 114]] as const) { const f = (p + ph) % 1, k = r.ik(`leg${q}`, hx, hy, hx + footX(f) - 2, SOLE - footY(f), 33, 34, -1); r.at(`sho${q}`, k.bx, k.by, footR(f)); }
    const up = (n: string) => r.turn(n, 116, 151, lean, 1, 1, 0, hy - 151); up('up'); up('upB');
    for (const [q, ph, x] of [['A', 0.5, 130], ['B', 0, 116]] as const) { const s = Math.cos((p + ph) * Math.PI * 2), a = 100 - s * 50, e = a - 84 - s * 14, ex = x + Math.cos(a * deg) * 22, ey = 109 + Math.sin(a * deg) * 22, wx = ex + Math.cos(e * deg) * 19, wy = ey + Math.sin(e * deg) * 19; r.d(`arm${q}`, `M${x} 109L${ex.toFixed(1)} ${ey.toFixed(1)}L${wx.toFixed(1)} ${wy.toFixed(1)}`); r.at(`h${q}`, wx + Math.cos(e * deg) * 6, wy + Math.sin(e * deg) * 6, e - 10); }
    const lag = r.sp('lag', hy, 190, 11) - hy; r.turn('bag', 104, 146, -lag * 3.4 + 6, 1, 1, 0, lag * 0.5); r.turn('quiff', 20, -30, lag * 1.5 - 3); r.head(130, 56 + lag * 0.18, 2 - lean * 0.6 + lag * 0.4, 1.08); r.at('toast', 29, 33 + lag * 0.25, 8 + lag * 1.8, 0.95);
    const v = 135; for (let i = 0; i < 4; i++) { const w = 268, x = w - ((t * v + i * 67) % w) - 14; r.at(`go${i}`, x, 221 + (i % 2) * 5, 0, i % 2 ? 0.55 : 1, 1); r.show(`go${i}`, clamp(Math.min(x, 240 - x) / 40) * 0.85); }
    for (let i = 0; i < 3; i++) { const q = (t * 1.5 + i * 0.37) % 1; r.at(`wind${i}`, 58 - q * 50, 96 + i * 28, 0, 0.5 + Math.sin(q * Math.PI) * 0.6, 1); r.show(`wind${i}`, Math.sin(q * Math.PI)); }
    const d = ((p + 0.58) * 2) % 1; r.at('dust', 88 - d * 26, 207 - d * 9, 0, 0.5 + d * 0.9); r.show('dust', (1 - d) * 0.8); r.at('gsh', 118, 214, 0, 1 - (hop + 1) * 0.09, 1);
    r.look = { x: 3, y: 0, brow: 2, low: 0.2 };
  },
  // writes the letter stroke by stroke, looks at it, does not like it, takes a new sheet
  aya: (r, t) => {
    const T = 9.5, u = t % T, ss = strokes(), out = ease(u, 8.1, 8.6), into = ease(u, 8.75, 9.3); let tip: Pt = [150, 176], down = 0;
    ss.forEach((pts, i) => {
      const a = 0.7 + i * 1.75, k = clamp((u - a) / 1.15), e = k * k * (3 - 2 * k), m = e * (pts.length - 1), j = Math.floor(m), q = pts[Math.min(j, pts.length - 1)], z = pts[Math.min(j + 1, pts.length - 1)], x = lerp(q[0], z[0], m - j), y = lerp(q[1], z[1], m - j);
      r.d(`ink${i}`, k > 0 && u < 8.7 ? `M${[...pts.slice(0, j + 1), [x, y] as Pt].map((v) => `${v[0].toFixed(1)} ${v[1].toFixed(1)}`).join('L')}` : '');
      if (u >= a - 0.6 && u < a + 1.15) { const g = ease(u, a - 0.6, a); tip = i ? [lerp(ss[i - 1].at(-1)![0], x, g), lerp(ss[i - 1].at(-1)![1], y, g) - Math.sin(g * Math.PI) * 14] : [lerp(166, x, g), lerp(172, y, g)]; down = k > 0 ? 1 : 0; }
    });
    const end = 0.7 + 1.75 * 2 + 1.15, last = ss.at(-1)?.at(-1) ?? [170, 205], back = ease(u, end, end + 0.7); if (u >= end) tip = [lerp(last[0], 166, back), lerp(last[1], 172, back)]; if (u < 0.1) tip = [166, 172];
    const x = r.sp('tx', tip[0], 420, 34), y = r.sp('ty', tip[1], 420, 34), rot = r.sp('tr', down ? (x - 172) * 0.25 : 6, 60, 12), hx = x + 8 + rot * 0.95, hy = y - 57, b = sin(t, 3.4), hate = u > end + 0.5 && u < 8;
    r.at('bru', x, y, rot); r.ik('armA', 112, 128 + b * 0.6, hx - 7, hy + 2, 30, 30, 1); r.at('hA', hx, hy, 8 + rot * 0.6); r.turn('body', 92, 186, 0, 1, 1 + b * 0.008);
    const nx = out && u < 8.7 ? out * 70 : u >= 8.7 ? (1 - into) * -50 : 0; r.at('pap', nx, 0); r.show('pap', u < 8.7 ? 1 - out : into);
    r.d('armB', 'M74 126Q58 150 80 172'); r.at('hB', 88, 178, 14);
    r.head(98, 76 + b * 0.8, hate ? 2 + sin(t, 0.55) * (u < 6.9 ? 5 : 0) - (u > 6.9 ? 6 : 0) : 8 + (x - 172) * 0.05, 1.12); r.turn('pony', -24, -36, r.sp('pony', sin(t, 3) * 3 + (hate ? sin(t, 0.55, 0.2) * 9 : 0), 90, 7));
    r.look = hate ? { low: u > 6.9 ? 0.6 : 0.3, mouth: 'hm', brow: -2, x: u > 6.9 ? 0 : 3, y: u > 6.9 ? -3 : 4 } : { x: 3, y: 4 };
  },
  // lifts, pours, the cup fills, and then he drums on his belly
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
  // the beetle walks, he follows it with the glass, then it takes off its hat, so to speak
  yuta: (r, t) => {
    const T = 8, u = t % T, goes = ease(u, 0.4, 2.6) - ease(u, 4.6, 6.8), dir = u < 4.4 ? 1 : -1, walk = (u > 0.5 && u < 2.5) || (u > 4.7 && u < 6.7), bx = 184 + goes * 26, flip = r.sp('flip', dir, 160, 18), wig = u > 2.7 && u < 4.4;
    r.at('bug', bx, 205 + (walk ? -Math.abs(Math.sin(t * 16)) * 1.3 : 0), 0, Math.abs(flip) < 0.15 ? 0.15 : flip, 1); r.turn('bl', 0, 4, walk ? Math.sin(t * 22) * 16 : 0); r.turn('br2', 0, 4, walk ? -Math.sin(t * 22) * 16 : 0); r.turn('ant', 14, 0, wig ? Math.sin(t * 13) * 18 : sin(t, 1.2) * 6);
    const lx = r.sp('lx', bx - 2, 30, 8), ly = r.sp('ly', wig ? 181 : 175, 40, 9) + sin(t, 2.2), hx = 156 + (lx - 184) * 0.62, hy = 150 + (ly - 175) * 0.6, a = Math.atan2(-(hx - lx), hy - ly) / deg, b = sin(t, 2.7), lean = r.sp('lean', (lx - 190) * 0.16 + (wig ? 4 : 0), 60, 11);
    r.at('lens', lx, ly, a); const gx = lx - Math.sin(a * deg) * 36, gy = ly + Math.cos(a * deg) * 36; r.turn('body', 96, 180, lean, 1, 1 + b * 0.009);
    const s = lean * deg, sx = 96 + 22 * Math.cos(s) + 54 * Math.sin(s), sy = 180 + 22 * Math.sin(s) - 54 * Math.cos(s); r.ik('armA', sx, sy, gx - 5, gy - 2, 25, 24, 1); r.at('hA', gx, gy, -30 + (lx - 190) * 0.4);
    r.d('armB', `M${sx - 18} ${sy + 3}Q96 158 122 164`); r.at('hB', 128, 166, 10); r.head(sx + 4, sy - 53 + b * 0.5, 11 + lean * 1.1 + (wig ? sin(t, 1.7) * 3 : 0), 1.08); r.turn('bag', 80, 140, r.sp('bag', -lean * 0.6 + b * 0.8, 70, 7));
    r.look = { x: 3.2, y: 4.2, brow: wig ? 5 : 1, mouth: wig ? 'o' : 'n', low: 0 };
  },
  // two needles, one long scarf, no hurry; now and then she checks on you over the top
  fumi: (r, t) => {
    const T = 7, u = t % T, peek = pulse(u, 4.8, 6.6, 0.4), sp = 0.62, w = 1 - peek, k = Math.sin((t / sp) * Math.PI * 2) * w, k2 = Math.cos((t / sp) * Math.PI * 2) * w, b = sin(t, 3.6), cx = 147, cy = 148 + b * 0.4;
    r.at('nA', cx - 4 + k2 * 1.6, cy + k * 1.8, k * 8); r.at('nB', cx + 5 - k2 * 1.6, cy - k * 1.8, -k * 8); const ax = cx + 17 - k2 * 2.4, ay = cy - 3 - k * 2.6, bx = cx - 18 + k2 * 2.4, by = cy + 5 + k * 2.6;
    r.at('hA', ax, ay, -16 - k * 8); r.at('hB', bx, by, k * 8); r.ik('armA', 116, 133 + b, ax - 7, ay + 2, 26, 26, 1); r.ik('armB', 80, 133 + b, bx - 6, by, 27, 27, 1);
    r.turn('knit', 14, 0, r.sp('kn', k * 1.6, 120, 6)); r.at('knit', cx - 12, cy + 3 + k * 0.8, r.sp('kn', k * 1.8, 120, 6));
    const pull = r.sp('pull', (t % 2.1) < 0.35 ? 1 : 0, 80, 9), wx = 206 - pull * 6; r.at('woolb', wx, 201, -pull * 46 - Math.floor(t / 2.1) * 40); r.d('yarn', `M${cx + 14} ${cy + 6}Q${188 - pull * 4} ${lerp(172, 158, pull)} ${wx - 6} 192`);
    for (const [q, hx, hy, kx, ky, ph] of [['A', 118, 171, 150, 176, 0.5], ['B', 98, 173, 132, 180, 0]] as const) { const a = sin(t, 2.4, ph) * 7, x = kx - Math.sin(a * deg) * 20 + 2, y = ky + Math.cos(a * deg) * 18; r.d(`leg${q}`, `M${hx} ${hy}Q${kx + 2} ${ky - 9} ${kx + 2} ${ky + 6}L${x.toFixed(1)} ${y.toFixed(1)}`); r.at(`sho${q}`, x, y + 8, a * 1.4); }
    r.turn('body', 100, 176, 0, 1, 1 + b * 0.008); r.head(104, 82 + b, 7 - peek * 9 + k * 0.7, 1.02); r.look = peek > 0.4 ? { low: 0.3, x: 0, y: -1, brow: 4 } : { x: 3, y: 4, low: 0.5 };
  },
  // dangles the fish; Mochi watches, stretches, and takes a swipe at it
  lin: (r, t) => {
    const T = 6.6, u = t % T, b = sin(t, 3.3), up = pulse(u, 2.6, 4.4, 0.35), fx = 160 + sin(t, 1.65) * 7 * (1 - up) + up * 5, fy = 102 - up * 13 + Math.abs(sin(t, 1.65, 0.25)) * 3, swipe = u > 2.9 && u < 4.2 ? Math.max(0, Math.sin((u - 2.9) * 9.6)) : 0;
    const hx = r.sp('fx', fx, 90, 12), hy = r.sp('fy', fy, 90, 12); r.ik('armA', 114, 128 + b, hx - 3, hy + 6, 31, 31, 1); r.at('hA', hx, hy, -40 + (hx - 160)); r.at('fish', hx + 9, hy - 11, -24 + r.sp('dang', (hx - fx) * 9 + sin(t, 0.8) * 7, 90, 6));
    r.d('armB', 'M74 128Q58 156 82 176'); r.at('hB', 90, 182, 14); r.turn('body', 92, 188, 0, 1, 1 + b * 0.008); r.turn('foot', 0, 0, 0); r.at('foot', 134, 206, sin(t, 1.65) * 4 - 2);
    const st = r.sp('cs', up, 150, 13), hdx = 200 - st * 7 + (hx - 160) * 0.35, hdy = 151 - st * 17 + Math.abs(b) * 0.6; r.at('cat', 204, 212, -st * 5, 1 - st * 0.09, 1 + st * 0.3 - b * 0.008); r.at('chead', hdx, hdy, 16 + (hx - 160) * 0.7 + st * 9); r.at('ceye', (hx - 168) * 0.12, -1);
    r.d('cpaw', swipe > 0.02 || st > 0.2 ? `M${190 - st * 3} ${182 - st * 12}L${lerp(186, 178, swipe).toFixed(1)} ${lerp(168, 128, swipe).toFixed(1)}` : 'M190 180L188 204'); r.at('ctail', 224, 207, r.sp('ct', st > 0.5 ? sin(t, 0.45) * 16 : sin(t, 1.8) * 14, 90, 9));
    r.head(96, 74 + b, 4 + up * -4 + (hx - 160) * 0.25, 1.1); r.turn('pony', -34, 12, r.sp('lp', sin(t, 3.4) * 3 - up * 5, 60, 6)); r.look = up > 0.4 ? { joy: true, mouth: 'ha' } : { x: 3, y: hdy > 145 ? 2 : 0 };
  },
  // one monologue, three gestures, no audience
  ryo: (r, t) => {
    const T = 7.2, u = t % T, A = u < 2.3 ? 0 : u < 4.6 ? 1 : 2, sway = [6, -7, 11][A], x = r.sp('sw', sway, 42, 9), dip = r.sp('dip', [0, 5, 2][A], 60, 9), b = sin(t, 1.7), lean = r.sp('le', [-5, 7, 9][A], 50, 9), talk = Math.floor(t * 7.5);
    for (const [q, hx, fx] of [['B', 102, 96], ['A', 122, A === 2 ? 152 : 143]] as const) { const f = r.sp(`f${q}`, fx, 60, 13), lift = q === 'A' ? Math.max(0, r.sp('ft', u > 4.55 && u < 4.8 ? 9 : 0, 200, 16)) : 0, k = r.ik(`leg${q}`, hx + x * 0.5, 156 + dip, f, 199 - lift, 24, 24, -1); r.at(`sho${q}`, k.bx, 206 - lift, 0); }
    r.turn('up', 112, 160, lean, 1, 1, x * 0.5, dip);
    const [hx, hy, hr] = ([[184, 50, 18], [138, 60, -62], [206, 100, 82]] as const)[A], px = r.sp('px', hx, 95, 12), py = r.sp('py', hy + b * 3, 95, 12); r.ik('armA', 134, 111, px - 1, py + 9, 34, 33, 1); r.at('hA', px, py, r.sp('pr', hr + b * 6, 90, 9));
    const s = r.sp('sc', A === 1 ? 1 : 0, 70, 12); r.ik('armB', 92, 114, 102 - s * 12, 145 + s * 6, 27, 26, 1); r.at('hB', 108 - s * 14, 146 + s * 6, s * 24 + b * 2); r.turn('scarf', 106, 106, r.sp('scf', -lean * 1.2 + b * 4, 55, 5));
    r.head(114, 52, r.sp('hh', [-12, 9, -4][A] + b * 2.5, 70, 10), 1.08); const m = 'aoeia uah'[talk % 9]; r.look = { mouth: A === 1 ? (u < 3 ? 'hm' : m === ' ' ? 'n' : m === 'h' ? 'ha' : m) : m === ' ' || m === 'h' ? 'ha' : m, joy: A === 1 && u > 2.8, x: 3, y: A === 0 ? -4 : 0, brow: 3 };
  },
  // bounces, types in bursts, reads what she wrote
  haruka: (r, t) => {
    const T = 6, u = t % T, per = 0.86, v = Math.abs(Math.sin((t / per) * Math.PI)), y = -v * 9, sq = Math.pow(1 - v, 4), type = u < 3.7, b = r.sp('up', y, 700, 40);
    r.turn('ball', 98, 213, 0, 1 + sq * 0.075, 1 - sq * 0.105, 0, y * 0.32); r.at('gsh', 116, 213, 0, 1 - v * 0.08, 1); const lag = r.sp('lag', b, 170, 13) - b, dy = b + sq * 7;
    r.turn('up', 100, 140, 0, 1 + sq * 0.03, 1 - sq * 0.04, 0, dy); r.turn('up2', 100, 140, 0, 1, 1, 0, dy); r.at('lap', 0, dy * 0.8 + lag * 0.3);
    for (const [q, hx, hy, kx, fx, fy] of [['A', 110, 133, 154, 155, 194], ['B', 98, 136, 138, 137, 194]] as const) { const ky = hy + 10 + dy * 0.55; r.d(`leg${q}`, `M${hx} ${(hy + dy).toFixed(1)}Q${kx + 2} ${(ky - 12 + dy * 0.2).toFixed(1)} ${kx} ${(ky + 6).toFixed(1)}L${fx} ${fy}`); }
    const tp = (ph: number) => (type ? Math.max(0, Math.sin(t * 26 + ph)) * 4 : 0), st = r.sp('st', u > 4 && u < 5.6 ? 1 : 0, 70, 12);
    r.ik('armA', 112, 99, 139 - st * 2, 112 - tp(0), 24, 22, 1); r.at('hA', 145 - st * 2, 113 - tp(0), 8); const hx = lerp(131, 118, st), hy = lerp(117 - tp(2.6), 76, st); r.ik('armB', 84, 98, hx - 6, hy + st * 5, 26, 30, 1); r.at('hB', hx, hy, lerp(8, -70, st));
    r.head(102, 42 + lag * 0.35, (type ? 7 : 3) - st * 4 + lag * 0.5 + (u > 5 && u < 5.7 ? sin(t, 0.4) * 4 : 0), 1); r.look = st > 0.5 ? { x: 2, y: -2 + ((t * 3) % 3), low: 0.35, mouth: 'hm' } : { x: 3, y: 3.5, low: 0.35 };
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
export const CAST = ['mika', 'kenji', 'aya', 'sato', 'kato', 'yuta', 'fumi', 'lin', 'ryo', 'haruka', 'tanaka', 'ishida'];
