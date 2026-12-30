/** The cast on their feet: fig(who, 'stand') is the whole person beside you in a lesson (200 by 250, floor at 236).
 * Everyone has their own outline and way of standing, stays almost still, and now and then does one small thing that is only theirs.
 * Arms turn at the shoulder and elbow by angle, never by a jump: up = 0 hanging, 90 straight out, 180 overhead; bend = the forearm on top of that (minus = in across the body). */
import { C, E, P, R, S, dk, mix } from '../cast/engine';
import { F, TOPS, W, YOU, head, youFace } from './heads';
import { BLU, G, GRN, IND, L, LIL, MAG, OLI, ORA, RED, SAT, TEA, YEL, cup, grip, mug, open, paw, puff, watch } from './bodies';
import { clamp, ease, pulse, sin, type Act, type Rig } from './rig';

const X = 90, FLOOR = 229, D = Math.PI / 180;
/** up, bend, an open hand?, behind the back? */
type Arm = [number, number, (0 | 1)?, (0 | 1)?];
const ARM = {
  hang: [7, -8], hip: [44, -98], back: [26, -72, 0, 1], front: [20, -84], pocket: [18, -34], strap: [28, -170], cross: [18, -112], chest: [26, -142],
  offer: [22, 92, 1], up: [150, 14, 1], fist: [108, 54], wave: [70, 76, 1], shrug: [24, 78, 1], wide: [92, 18, 1], chin: [38, -166], hold: [10, 74], sip: [78, 130], raise: [74, 58], wrist: [36, -138], flap: [70, 30],
} satisfies Record<string, Arm>;
type A = keyof typeof ARM;
interface Who {
  /** the head: how high and how large */ hy: number; hs?: number; hx?: number;
  /** shoulders: half the width, height, bone length, arm width */ sh: [number, number, number, number];
  arm: string; hand: string; hands?: (c: string) => string; held?: string;
  hip: number; leg: string; lw: number; shoe: string; feet?: [number, number]; behind?: string; body: string; over?: string;
  /** left and right arm at rest */ rest: [A, A]; talk?: A; hello?: A; cheer: 'jump' | 'pump' | 'clap' | 'spin' | 'wide';
  /** the small thing that is only theirs, u = 0 to 1 */ sig: (r: Rig, u: number, o: Pose) => void; every: number; slow?: number;
}
interface Pose { a: Arm; b: Arm; lean: number; hr: number; dy: number; sx: number }

/** Shoulders, sides and hem in one round shape, with the far side in shade. */
const top = (a: number, b: number, y1: number, y2: number, c: string) => { const l = `M${X - b} ${y2 - 5}C${X - b} ${y1 + (y2 - y1) * 0.42} ${X - a - 2} ${y1 + 3} ${X - a + 13} ${y1 - 1}`;
  return P(`${l}Q${X} ${y1 - 7} ${X + a - 13} ${y1 - 1}C${X + a + 2} ${y1 + 3} ${X + b} ${y1 + (y2 - y1) * 0.42} ${X + b} ${y2 - 5}Q${X + b} ${y2 + 1} ${X + b - 6} ${y2 + 1}Q${X} ${y2 + 6} ${X - b + 6} ${y2 + 1}Q${X - b} ${y2 + 1} ${X - b} ${y2 - 5}Z`, c)
    + P(`${l}Q${X - a + 8} ${y1 + 20} ${X - b + 15} ${y2 + 3}L${X - b + 6} ${y2 + 1}Q${X - b} ${y2 + 1} ${X - b} ${y2 - 5}Z`, dk(c, 0.14)); };
const roll = (y: number, c: string, w = 17) => P(`M${X - w} ${y - 6}Q${X + 3} ${y + 7} ${X + w + 5} ${y - 6}L${X + w + 6} ${y + 4}Q${X + 3} ${y + 18} ${X - w - 2} ${y + 4}Z`, dk(c, 0.2));
const vee = (y: number, c: string, d = 26) => P(`M${X - 13} ${y - 5}L${X + 6} ${y + d}L${X + 22} ${y - 5}Z`, c);
const boot = (c: string, sole = W) => P('M-8 -9H4Q15 -6 16 2Q16 5 12 5H-7Q-10 5 -10 1V-6Q-10 -9 -8 -9Z', c) + R(-10, 2, 27, 5, 2.5, sole);
const mitt = (c: string) => R(-7.5, -10, 15, 17, 7, c) + S('M-5 -2L-8.500 -6', c, 5);
const swell = (u: number) => Math.sin(clamp(u) * Math.PI);

export const WHO: Record<string, () => Who> = {
  mika: () => ({ hy: 76, sh: [25, 122, 27, 17], arm: RED, hand: F.mika.skin, hip: 178, leg: '#3F4A8A', lw: 15, shoe: '#FFF1DC', body: R(X - 24, 168, 48, 20, 8, '#3F4A8A') + top(27, 37, 114, 176, RED) + roll(114, RED) + S(`M${X - 31} 171Q${X} 179 ${X + 32} 171`, dk(RED, 0.2), 5),
    rest: ['hip', 'hang'], cheer: 'jump', every: 8, sig: (r, u, o) => { const s = swell(u) > 0.25; if (s) { o.a = ARM.up; o.b = ARM.up; r.look.joy = true; } o.hr -= swell(u) * 8; o.dy -= swell(u) * 4; } }),
  kenji: () => ({ hy: 69, sh: [22, 114, 28, 15], arm: BLU, hand: F.kenji.skin, hip: 168, leg: dk(BLU, 0.32), lw: 15, shoe: '#FFC93C', feet: [-15, 12], body: R(X - 21, 156, 42, 22, 8, dk(BLU, 0.32)) + top(25, 24, 106, 164, BLU) + S(`M${X + 5} 106V165`, W, 3.4) + roll(106, BLU, 15) + S(`M${X + 22} 112Q${X} 140 ${X - 20} 160`, '#FFC93C', 6) + P(`M${X - 36} 154Q${X - 34} 148 ${X - 27} 149L${X - 12} 155Q${X - 8} 158 ${X - 10} 164L${X - 15} 178Q${X - 18} 184 ${X - 25} 182L${X - 38} 177Q${X - 43} 174 ${X - 41} 168Z`, '#F5A623'),
    over: '', rest: ['pocket', 'hang'], cheer: 'pump', every: 7, slow: 0.85, sig: (r, u, o) => { if (u > 0.08 && u < 0.86) { o.a = ARM.wrist; r.look.y = 4; r.look.x = -1; r.look.brow = 2; r.look.mouth = u > 0.4 ? 'o' : 'hm'; } o.hr += swell(u) * 7; } }),
  aya: () => ({ hy: 76, sh: [22, 121, 27, 14], arm: GRN, hand: F.aya.skin, hip: 196, leg: '#FFD9BC', lw: 10, shoe: '#8C3F1D', feet: [-9, 9], body: P(`M${X - 22} 164C${X - 26} 186 ${X - 32} 200 ${X - 33} 206Q${X} 216 ${X + 32} 206C${X + 30} 192 ${X + 24} 178 ${X + 22} 164Z`, '#F2DDB4') + P(`M${X - 22} 164C${X - 26} 186 ${X - 32} 200 ${X - 33} 206Q${X - 26} 209 ${X - 18} 210C${X - 14} 194 ${X - 10} 180 ${X - 9} 164Z`, '#DDC293') + top(24, 25, 113, 170, GRN) + vee(113, W, 24),
    rest: ['cross', 'cross'], cheer: 'pump', every: 9, sig: (r, u, o) => { if (u > 0.05 && u < 0.7) { o.a = [36, -164]; r.look.low = 0.7; } o.hr -= swell(u) * 6; r.look.brow = 3; } }),
  sato: () => ({ hy: 73, hs: 0.92, sh: [33, 133, 26, 21], arm: SAT, hand: '#5B3A2B', hands: (c) => paw(c, 10), held: `<g transform="scale(.95)">${cup()}${E(0, -21.5, 11, 2.8, '#A9C75A')}</g>`, hip: 204, leg: '#5B3A2B', lw: 19, shoe: '#4A2F28', feet: [-18, 18],
    behind: G('tail', P('M62 206C30 214 14 192 24 166C30 152 48 154 50 170C52 184 58 190 72 190Z', '#A66B38') + P('M21 184C18 172 22 160 32 158L42 158C48 160 50 166 50 172Q34 172 21 184Z', '#5B3A2B')), body: P('M42 206C32 160 50 114 90 112C132 114 150 160 138 206Q90 220 42 206Z', '#C98A4E') + P('M62 208C52 166 66 132 96 130C124 134 130 172 120 209Q92 215 62 208Z', '#F8E2BA') + P('M42 206C32 160 50 114 84 112C66 136 58 172 64 211Q52 210 42 206Z', '#3A62B8') + P('M106 114C134 122 148 162 138 206Q132 209 125 210C132 176 126 140 102 113Z', SAT) + S('M84 113C68 138 60 172 66 210', W, 5),
    rest: ['hang', 'hold'], talk: 'raise', hello: 'raise', cheer: 'pump', every: 8, slow: 1.2, sig: (r, u, o) => { if (u > 0.05 && u < 0.72) { o.a = ARM.sip; r.look.low = 1; } if (u > 0.72) r.look.joy = true; o.hr -= pulse(u, 0.2, 0.7, 0.15) * 9; } }),
  kato: () => ({ hy: 46, hx: 104, hs: 0.96, sh: [26, 136, 25, 19], arm: '#DDE4F1', hand: '#4B5272', hands: (c) => S('M-6 2L-9 -11M0 0V-14M6 2L9 -10', c, 6.5), hip: 188, leg: '#5B6284', lw: 6.5, shoe: '', feet: [-9, 9],
    behind: G('tail', P('M62 172C40 178 26 194 22 210C40 214 62 206 76 192Z', '#4B5272')), body: P('M50 176C46 142 66 120 92 120C122 122 134 150 126 176C118 196 98 202 82 200C64 198 52 190 50 176Z', F.kato.skin) + P('M50 176C46 142 66 120 88 120C68 138 62 170 74 198C60 196 52 188 50 176Z', '#CDD6E7'), over: '<path data-r="neck" fill="none" stroke="#4B5272" stroke-width="23" stroke-linecap="round"/>' + S('M76 124Q96 136 116 121', '#E5402F', 13) + G('scarf', P('M80 126L72 156L88 153Z', dk('#E5402F', 0.15))),
    rest: ['hang', 'hang'], hello: 'wide', cheer: 'jump', every: 10, slow: 1.3, sig: (r, u, o) => { const s = swell(u); if (u > 0.1 && u < 0.8) { o.a = ARM.flap; o.b = ARM.flap; o.a = [60 + Math.sin(u * 40) * 22, 26]; o.b = [60 + Math.sin(u * 40) * 22, 26]; } o.dy -= s * 5; r.look.brow = 3; } }),
  yuta: () => ({ hy: 128, hs: 0.98, sh: [19, 176, 17, 13], arm: YEL, hand: F.yuta.skin, hip: 208, leg: F.yuta.skin, lw: 11, shoe: RED, feet: [-10, 10], behind: R(X - 34, 168, 44, 40, 14, '#2B8C9E') + R(X - 38, 182, 16, 20, 7, '#1F6C7B'), body: R(X - 18, 198, 36, 17, 7, '#4A5FA8') + top(20, 22, 168, 204, YEL) + S(`M${X - 10} 168Q${X - 14} 186 ${X - 12} 203M${X + 13} 168Q${X + 17} 186 ${X + 14} 203`, '#2B8C9E', 6),
    rest: ['strap', 'strap'], cheer: 'jump', every: 6, slow: 0.75, sig: (r, u, o) => { o.dy -= Math.abs(Math.sin(u * Math.PI * 4)) * 7; r.look.mouth = 'ha'; r.look.brow = 2; } }),
  fumi: () => ({ hy: 102, hs: 0.94, sh: [30, 150, 23, 18], arm: LIL, hand: F.fumi.skin, hip: 214, leg: '#F1E3D0', lw: 12, shoe: '#E86A8A', feet: [-12, 12], body: top(31, 40, 138, 218, '#6A4B8C') + P(`M${X - 40} 213C${X - 40} 172 ${X - 33} 141 ${X - 18} 137C${X - 14} 160 ${X - 12} 190 ${X - 10} 222Q${X - 40} 222 ${X - 40} 213Z`, dk(LIL, 0.12)) + P(`M${X + 40} 213C${X + 40} 172 ${X + 33} 141 ${X + 18} 137C${X + 20} 160 ${X + 20} 190 ${X + 18} 222Q${X + 40} 222 ${X + 40} 213Z`, LIL) + C(X + 4, 170, 3.4, '#FFE08A') + C(X + 4, 186, 3.4, '#FFE08A'),
    rest: ['front', 'front'], cheer: 'clap', every: 8, slow: 1.3, sig: (r, u, o) => { r.look.joy = true; r.look.mouth = 'ha'; o.dy += Math.sin(u * 44) * 1.6 * swell(u); o.hr -= swell(u) * 7; } }),
  lin: () => ({ hy: 77, sh: [19, 121, 27, 14], arm: '#FFF1DC', hand: F.lin.skin, hip: 196, leg: F.lin.skin, lw: 10, shoe: '#E8703A', feet: [-10, 10], body: top(21, 21, 113, 150, '#FFF1DC') + P(`M${X - 17} 134C${X - 20} 160 ${X - 38} 184 ${X - 41} 199Q${X} 214 ${X + 42} 199C${X + 38} 180 ${X + 24} 160 ${X + 21} 134Z`, TEA) + P(`M${X - 17} 134C${X - 20} 160 ${X - 38} 184 ${X - 41} 199Q${X - 34} 203 ${X - 24} 205C${X - 18} 184 ${X - 6} 160 ${X - 6} 134Z`, dk(TEA, 0.15)) + S(`M${X - 11} 114L${X - 12} 138M${X + 15} 114L${X + 15} 138`, TEA, 6.5) + C(X - 12, 139, 3, '#FFE08A') + C(X + 15, 139, 3, '#FFE08A'),
    rest: ['back', 'back'], cheer: 'spin', every: 7, sig: (r, u, o) => { o.lean += Math.sin(u * Math.PI * 3) * 5 * swell(u); o.hr += Math.sin(u * Math.PI * 3) * 7 * swell(u); r.look.joy = u > 0.3 && u < 0.75; } }),
  ryo: () => ({ hy: 70, sh: [30, 118, 28, 18], arm: MAG, hand: F.ryo.skin, hip: 172, leg: '#39407A', lw: 15, shoe: '#FFD84D', feet: [-24, 24], body: R(X - 23, 160, 46, 22, 9, '#39407A') + top(35, 26, 107, 170, MAG) + P(`M${X - 9} 104L${X - 4} 173H${X + 14}L${X + 19} 104Z`, '#FFF7EA') + P(`M${X - 18} 104Q${X + 4} 122 ${X + 24} 104L${X + 25} 116Q${X + 4} 134 ${X - 20} 117Z`, '#FFD84D') + P(`M${X - 12} 116L${X - 19} 148L${X - 3} 147L${X + 2} 122Z`, dk('#FFD84D', 0.1)),
    rest: ['hip', 'chest'], cheer: 'wide', every: 7, sig: (r, u, o) => { if (u > 0.06 && u < 0.85) { o.a = [96 + Math.sin(u * 14) * 9, 22, 1]; r.look.low = 1; r.look.mouth = u < 0.7 ? 'a' : 'n'; r.look.brow = 3; } o.lean -= swell(u) * 5; o.hr -= swell(u) * 9; } }),
  haruka: () => ({ hy: 76, sh: [26, 121, 27, 16], arm: ORA, hand: F.haruka.skin, hip: 176, leg: '#4B3F78', lw: 15, shoe: '#D6F25A', feet: [-16, 16], body: R(X - 22, 164, 44, 22, 9, '#4B3F78') + top(29, 26, 113, 172, ORA) + roll(113, ORA, 16) + P(`M${X - 12} 150Q${X + 3} 146 ${X + 18} 150L${X + 21} 166H${X - 15}Z`, dk(ORA, 0.15)) + S(`M${X - 2} 122V136M${X + 9} 122V136`, W, 2.6),
    rest: ['hip', 'hip'], cheer: 'pump', every: 8, slow: 0.9, sig: (r, u, o) => { const s = swell(u); if (u > 0.05 && u < 0.85) o.a = [168, -26]; o.lean -= s * 9; o.hr -= s * 6; if (u > 0.3 && u < 0.7) r.look.joy = true; } }),
  tanaka: () => ({ hy: 74, hx: 87, hs: 0.93, sh: [25, 121, 26, 16], arm: '#F08A3C', hand: '#5B2A22', hands: (c) => paw(c, 9.5), held: `<g transform="scale(.95)">${mug()}</g><path data-r="st" d="M0 0q-5 -6 0 -11t0 -11" fill="none" stroke="var(--steam,#CDBFB2)" stroke-width="3" stroke-linecap="round"/>`, hip: 194, leg: '#5B2A22', lw: 14, shoe: '#5B2A22', feet: [-12, 12],
    behind: G('tail', P('M74 200C40 214 8 194 14 156C18 138 34 130 40 146C44 164 56 176 80 176Z', '#D9742C') + P('M14 164C12 144 26 128 38 142Q41 150 38 158Q26 154 14 164Z', '#FFF1DE')), body: top(26, 32, 113, 200, '#F08A3C') + vee(114, '#FFF1DE', 30) + P(`M${X - 20} 144Q${X + 3} 139 ${X + 25} 144C${X + 30} 166 ${X + 34} 184 ${X + 35} 200Q${X} 210 ${X - 31} 200C${X - 30} 182 ${X - 26} 164 ${X - 20} 144Z`, IND) + S(`M${X - 17} 146L${X - 13} 113M${X + 22} 146L${X + 19} 113`, IND, 6) + R(X - 8, 166, 24, 17, 5, mix(IND, W, 0.2)),
    rest: ['hip', 'hold'], talk: 'raise', hello: 'raise', cheer: 'pump', every: 7, slow: 1.05, sig: (r, u, o) => { const s = swell(u); r.look.low = 0.75; o.hr += s * 7; r.look.mouth = 'n'; r.turn('tail', 74, 190, Math.sin(u * 19) * 15 * s); } }),
  student: () => ({ hy: 76, sh: [24, 121, 26, 16], arm: '#8D6BE4', hand: F.student.skin, hip: 180, leg: '#3E6FB0', lw: 15, shoe: '#FFF1DC', feet: [-11, 11], behind: R(X - 40, 116, 46, 58, 18, '#E2653F') + R(X - 45, 142, 18, 26, 8, '#B94C2A'), body: R(X - 24, 166, 48, 22, 9, '#3E6FB0') + top(26, 29, 113, 176, '#8D6BE4') + roll(113, '#8D6BE4', 16) + S(`M${X - 12} 116Q${X - 18} 142 ${X - 15} 174M${X + 18} 116Q${X + 23} 142 ${X + 20} 174`, '#F08A5D', 7),
    rest: ['hang', 'strap'], cheer: 'jump', every: 8, sig: (r, u, o) => { if (u > 0.05 && u < 0.8) o.a = [56, 84 + Math.sin(u * 30) * 16, 1]; o.hr += swell(u) * 8; r.look.brow = 3; } }),
  you: () => { youFace(); const c = TOPS[YOU.v[6]]; return { hy: 76, sh: [26, 121, 27, 17], arm: c, hand: F.you.skin, hip: 176, leg: '#46507E', lw: 16, shoe: '#FFF1DC', feet: [-14, 14], body: R(X - 24, 164, 48, 22, 9, '#46507E') + top(29, 29, 112, 172, c) + roll(112, c), rest: ['pocket', 'hang'], cheer: 'jump', every: 9, sig: (r, u, o) => { if (u > 0.05 && u < 0.8) { o.a = ARM.chin; r.look.x = 1; r.look.y = -4; } o.hr -= swell(u) * 6; } }; },
  ishida: () => ({ hy: 76, hs: 0.94, sh: [27, 128, 25, 17], arm: '#A3B86C', hand: '#A3B86C', hands: (c) => paw(c, 9.5), hip: 200, leg: '#93A85D', lw: 21, shoe: '#7F934C', feet: [-15, 17], behind: P('M84 112C38 108 18 146 24 188C28 206 58 212 92 206Z', OLI) + P('M42 134L64 126L70 154L52 168L34 156Z', mix(OLI, '#E8E6A0', 0.28)) + P('M34 172L52 176L58 200Q40 202 34 194Z', mix(OLI, '#E8E6A0', 0.2)) + S('M84 112C38 108 18 146 24 188', dk(OLI, 0.25), 5), body: top(29, 32, 116, 206, '#EFE3B4') + P(`M${X - 17} 112Q${X + 4} 128 ${X + 25} 112L${X + 29} 122L${X + 12} 134L${X + 4} 126L${X - 8} 135Z`, W) + P(`M${X} 126H${X + 10}L${X + 14} 178L${X + 5} 187L${X - 4} 178Z`, '#A6303F') + S(`M${X - 1} 146L${X + 12} 141M${X - 2} 163L${X + 13} 158`, '#D96A72', 3.4),
    rest: ['hip', 'hang'], cheer: 'clap', every: 10, slow: 1.5, sig: (r, u, o) => { if (u > 0.08 && u < 0.85) { o.a = ARM.hold; r.look.y = 4; } o.hr += swell(u) * 5; r.at('sec', 0, 0, Math.floor(r.t) * 6); }, held: `<g transform="translate(0 -4) scale(.95)">${watch()}</g>` }),
};

export const drawStand = (k: string) => {
  const w = WHO[k](), hand = (w.hands ?? mitt)(w.hand), [, , , aw] = w.sh, lit = mix(w.arm, W, 0.07), far = dk(w.arm, 0.1);
  const arm = (n: 'A' | 'B', c: string, layer: '' | 'b') => `<g data-r="ar${n}${layer}">${L(`arm${n}${layer}`, c, aw)}${G(`h${n}${layer}`, layer ? '' : `<g data-r="m${n}">${hand}</g><g data-r="o${n}">${w.hands ? hand : open(w.hand, 8.5, n === 'A' ? 1 : -1)}</g>`)}</g>`;
  const foot = w.shoe ? boot(w.shoe, k === 'sato' || k === 'tanaka' || k === 'ishida' ? w.shoe : W) : S('M-8 5H13M0 5L10 0', w.leg, 5);
  return `<ellipse data-r="fl" cx="${X + 2}" cy="236" rx="46" ry="9" fill="var(--floor,#D8D0C0)"/><g data-r="all">${L('legB', dk(w.leg, 0.13), w.lw)}${G('fB', foot)}${L('legA', w.leg, w.lw)}${G('fA', foot)}<g data-r="bo">${w.behind ?? ''}${arm('B', far, 'b')}${arm('A', far, 'b')}${w.body}${w.over ?? ''}${arm('B', far, '')}${head(k)}${w.held ? G('held', w.held) : ''}${arm('A', lit, '')}</g></g>`;
};

export const actStand = (k: string): Act => {
  const w = WHO[k](), slow = w.slow ?? 1, [sw, sy, bone] = w.sh, [fb, fa] = w.feet ?? [-13, 13], hs = w.hs ?? 0.95, hx = w.hx ?? X + 3, holds = !!w.held && k !== 'ishida';
  let hold = 0;
  /** One arm: s is 1 for the arm on the right, -1 for the one on the left. */
  const limb = (r: Rig, n: 'A' | 'B', s: 1 | -1, p: Arm, lift: number) => {
    const u = r.sp(`u${n}`, p[0], 95, 13) * D, b = r.sp(`e${n}`, p[1], 75, 11) * D, x = X + s * sw, y = sy + lift, ex = x + s * Math.sin(u) * bone, ey = y + Math.cos(u) * bone, hx1 = ex + s * Math.sin(u + b) * bone, hy1 = ey + Math.cos(u + b) * bone;
    const d = `M${x.toFixed(1)} ${y.toFixed(1)}L${ex.toFixed(1)} ${ey.toFixed(1)}L${hx1.toFixed(1)} ${hy1.toFixed(1)}`, back = !!p[3] || (p === ARM.pocket);
    r.d(`arm${n}`, d); r.d(`arm${n}b`, d); r.show(`ar${n}`, !back); r.show(`ar${n}b`, back);
    const px = hx1 + s * Math.sin(u + b) * 5, py = hy1 + Math.cos(u + b) * 5; r.at(`h${n}`, px, py, s * (180 - (u + b) / D)); r.show(`o${n}`, !!p[2]); r.show(`m${n}`, !p[2]); return [px, py];
  };
  return (r, t) => {
    const m = r.mood, q = r.moodT, br = sin(t, 3.6 * slow), sway = sin(t, 7.5 * slow), tk = r.talking; hold = tk > 0.12 ? 0.55 : Math.max(0, hold - r.dt);
    const o: Pose = { a: ARM[w.rest[1]], b: ARM[w.rest[0]], lean: sway * 0.9, hr: sway * 1.6, dy: 0, sx: 1 };
    // their own small thing, only while nothing else is going on
    const per = w.every, at = (t + r.seed * 1.3) % per, len = 2.2 * Math.sqrt(slow); if (k === 'tanaka' || k === 'sato') r.turn('tail', 70, 192, sin(t, 3.8) * 5); if (!m && !hold && r.dt && at < len) w.sig(r, at / len, o);
    if (hold && !m) { o.a = holds ? ARM[w.talk ?? 'hold'] : [ARM.offer[0] + tk * 5, ARM.offer[1] - tk * 14, 1]; o.lean += 1.6; if (w.talk) o.a = [ARM.hold[0] + 14 + tk * 6, ARM.hold[1] + 12]; }
    let up = 0, cr = 0; // height off the ground, and how deep the knees bend
    if (m === 'hello') { const wv = Math.sin(q * 12) * Math.min(1, q * 3); o.a = holds ? ARM.raise : k === 'kato' ? [100 + wv * 12, 30] : k === 'yuta' ? [98, 44 + wv * 20, 1] : [ARM.wave[0], ARM.wave[1] + wv * 20, 1]; o.lean += 2.5; o.hr += 5 + wv * 1.5; }
    if (m === 'think') { o.a = holds ? o.a : ARM.chin; o.hr -= 8; }
    if (m === 'no') { const s = ease(q, 0, 0.25) - ease(q, 1.2, 1.7); if (!holds) o.a = ARM.shrug; o.b = ARM.shrug; o.hr -= 11 * s; o.dy -= 2.5 * s; o.lean -= 2 * s; r.look.brow = 4; }
    if (m === 'yes') {
      const hop = (a: number, h: number) => { const v = (q - a) / 0.42; if (v > -0.3 && v < 0) cr = Math.max(cr, 1 + v / 0.3); if (v >= 0 && v < 1) up = Math.max(up, 4 * v * (1 - v) * h); if (v >= 1 && v < 1.35) cr = Math.max(cr, Math.sin(((v - 1) / 0.35) * Math.PI) * 0.9); };
      if (w.cheer === 'jump') { hop(0.14, 26); hop(0.74, 15); if (q < 1.35) o.a = o.b = k === 'yuta' ? [122, 24, 1] : ARM.up; if (k === 'kato') { o.a = [100 + Math.sin(q * 22) * 34, 20]; o.b = o.a; } }
      if (w.cheer === 'pump') { hop(0.3, 13); o.a = q < 0.24 ? [24, holds ? 74 : 120] : q < 1.3 ? (holds ? [112, 58] : [ARM.fist[0] + Math.sin(q * 13) * 9, ARM.fist[1]]) : o.a; o.lean += q < 0.24 ? -5 : 3; }
      if (w.cheer === 'clap') { const c = Math.sin(q * 19); if (q < 1.3) { o.a = o.b = [44 + c * 16, -118 + c * 34]; } o.dy -= Math.abs(Math.sin(q * 10.5)) * 5 * (q < 1.3 ? 1 : 0); }
      if (w.cheer === 'wide') { hop(0.16, 12); if (q < 1.45) { o.a = ARM.wide; o.b = ARM.wide; } o.lean += swell((q - 0.6) / 0.9) * 13; o.hr += swell((q - 0.6) / 0.9) * 12; }
      if (w.cheer === 'spin') { hop(0.14, 17); o.sx = q > 0.2 && q < 0.95 ? Math.cos(ease(q, 0.2, 0.95) * Math.PI * 4) : 1; if (q < 1.4) { o.a = [78, 30, 1]; o.b = [78, 30, 1]; } }
    }
    const lean = r.sp('ln', o.lean, 80, 11), dy = r.sp('dy', o.dy, 260, 22), low = r.sp('cr', cr, 700, 40) * 9, sq = r.sp('sq', cr * 1 - Math.min(1, up / 14) * 0.6, 420, 20), by = low + dy - up;
    r.turn('all', X, 200, 0, Math.abs(o.sx) < 0.42 ? (o.sx < 0 ? -0.42 : 0.42) : o.sx, 1);
    r.turn('fl', X + 2, 236, 0, 1 - Math.min(0.35, up / 60), 1 - Math.min(0.35, up / 60));
    r.turn('bo', X, w.hip, lean, 1 + sq * 0.035, 1 - sq * 0.045 + br * 0.006, sway * 0.9, by);
    // feet stay where they are until the jump lifts them
    const ll = (FLOOR - 4 - w.hip) / 2 + 0.35, tap = k === 'kenji' && !m && !up && at > len && at < len + 2.4 ? Math.max(0, Math.sin((at - len) * 10.5)) * 14 : 0, tuck = Math.min(1, up / 12), foot = (n: 'A' | 'B', x: number, s: 1 | -1) => {
      const one = k === 'kato' && n === 'B' ? r.sp('one', m === 'yes' || m === 'hello' ? 0 : 1, 60, 10) : 0, fy = FLOOR - up * 0.85 - one * 22, fx = X + x + one * 8;
      r.ik(`leg${n}`, X + s * Math.min(13, Math.abs(x) * 0.75) + sway * 0.9, w.hip + by * 0.9, fx, fy - 4, ll, ll, s === 1 ? -1 : 1); r.at(`f${n}`, fx, fy, tuck * 24 * (n === 'A' ? 1 : 0.7) - (n === 'A' ? tap : 0) + one * 34);
    };
    foot('B', fb, -1); foot('A', fa, 1);
    const lift = m === 'no' ? -3 * Math.min(1, q * 5) : 0, [ax, ay] = limb(r, 'A', 1, o.a, lift - br * 0.5); limb(r, 'B', -1, o.b, lift - br * 0.5);
    if (w.held) { const see = k !== 'ishida' || r.sp('see', o.a === ARM.hold ? 1 : 0, 200, 26) > 0.5; r.show('held', see); r.at('held', ax + 4, ay + (k === 'ishida' ? -10 : 9), pulse(at / len, 0.2, 0.62, 0.12) * (k === 'sato' && !m && !hold && r.dt ? -34 : 0)); if (k === 'tanaka') puff(r, 'st', t, 2, -24); }
    const hr = r.sp('hr', o.hr - lean * 0.5 + tk * 2.6, 85, 10.5), hy = w.hy + r.sp('hy', -up * 0.1 + low * 0.25 + tk * 1.3 + br * 0.6, 300, 20);
    r.head(hx, hy, hr, hs);
    if (k === 'kato') { r.d('neck', `M96 128C112 108 104 96 ${hx - 2} ${hy + 20}Q${hx - 4} ${hy + 14} ${hx - 3 + hr * 0.2} ${hy + 6}`); r.turn('scarf', 84, 130, r.sp('sc', br * 2 + up * 1.2, 80, 6)); }
    const h = r.sp('hair', hr * -0.9 + up * 0.9 - low, 70, 6); if (k === 'sato') r.turn('leaf', 4, -46, h * 1.6); else if (k === 'aya') r.turn('pony', -24, -36, h * 1.3); else if (k === 'lin') r.turn('pony', -34, 12, h); else if (k === 'kenji') r.turn('quiff', 20, -30, h * 0.6);
  };
};
