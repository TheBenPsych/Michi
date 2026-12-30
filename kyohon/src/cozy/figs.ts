/** The cozy cast, ready to use: fig(who, 'do') is someone busy on the chapter path, fig(who, 'bust') is the same person beside you in a lesson. */
import { E, P, R, S, dk, mix } from '../cast/engine';
import { F, TOPS, W, YOU, head, youFace } from './heads';
import { ACT, BLU, CAST, DRAW, G, GRN, IND, L, LIL, MAG, OLI, ORA, RED, SAT, TEA, YEL, cup, grip, lens, mug, open, paw, puff, toast, watch } from './bodies';
import { actStand, drawStand } from './stand';
import { Rig, lerp, sin, start, still, type Act, type Fig, type Mood, type Mouths } from './rig';
export { CAST } from './bodies';
export type { Fig } from './rig';

export const NAMES: Record<string, string> = { mika: 'Mika', kenji: 'Kenji', aya: 'Aya', sato: 'Mr Sato', kato: 'Mr Katō', yuta: 'Yuta', fumi: 'Grandma Fumi', lin: 'Lin', ryo: 'Ryō', haruka: 'Haruka', tanaka: 'Ms Tanaka', ishida: 'Mr Ishida', student: 'New student', you: 'You' };

/* ---------- from the waist up (200 by 196) ---------- */
const torso = (c: string) => P('M46 200C42 152 58 124 94 122C130 122 144 152 142 200Z', c) + P('M46 200C42 152 58 124 86 122C72 144 68 174 72 200Z', dk(c, 0.15));
const neck = (k: string, w = 26) => R(93 - w / 2, 100, w, 40, 10, dk(F[k].skin, 0.12));
/** Behind the body, the body, the colour of the arm, and what the raised hand holds (0,0 = the hand). wave = an empty hand. */
interface Bust { body: string; arm: string; held: string; w?: number; wave?: boolean; far?: string }
const BUST: Record<string, () => Bust> = {
  mika: () => ({ arm: RED, wave: true, held: open(F.mika.skin, 12), body: neck('mika') + torso(RED) + P('M70 128Q92 146 118 128L124 138Q94 162 64 138Z', dk(RED, 0.2)) }),
  kenji: () => ({ arm: BLU, held: `<g transform="translate(5 -17) rotate(10) scale(1.050)">${toast()}</g>` + `<g transform="rotate(-60)">${grip(F.kenji.skin, 12)}</g>`, body: neck('kenji') + torso(BLU) + S('M100 126V200', W, 3.6) + P('M70 124Q94 142 120 124L120 138Q96 154 68 138Z', dk(BLU, 0.24)) + S('M120 132Q90 166 74 200', '#FFC93C', 6) }),
  aya: () => ({ arm: GRN, held: S('M8 -36L-8 32', '#C98242', 7) + P('M3 -34L14 -32Q16 -46 14 -52Q6 -46 3 -34Z', '#2A2027') + grip(F.aya.skin, 11.5), body: neck('aya') + torso(GRN) + P('M80 122L100 150L116 125Z', W) }),
  sato: () => ({ arm: SAT, w: 23, far: '#345AAE', held: `<g transform="translate(4 2) scale(1.200)">${cup()}${E(0, -21.5, 11, 2.8, '#A9C75A')}</g>` + paw('#5B3A2B', 13), body: P('M28 200C22 146 50 116 96 116C146 116 168 150 162 200Z', '#C98A4E') + P('M64 200C58 162 76 136 108 136C138 138 148 168 144 200Z', '#F8E2BA') + P('M28 200C22 146 48 118 88 116C68 142 60 172 66 200Z', '#3A62B8') + P('M128 122C156 134 166 164 162 200H142C148 172 142 144 122 120Z', SAT) + S('M88 116C74 140 66 166 68 200', W, 5.5) }),
  kato: () => ({ arm: '#DDE4F1', w: 24, far: '', held: `<g transform="rotate(8)">${R(-13, -38, 32, 42, 4, '#2F63C8')}${R(-9, -34, 5, 34, 2, '#1F4A9E')}${S('M2 -24H12M2 -17H10', '#BFD2F7', 3)}</g>` + S('M-11 4L0 -8M-3 10L11 -2', '#4B5272', 9), body: P('M30 200C30 164 56 146 96 146C136 146 160 168 158 200Z', F.kato.skin) + P('M34 200C36 172 60 160 82 168C98 176 96 192 90 200Z', '#CDD6E7') }),
  yuta: () => ({ arm: YEL, held: `<g transform="translate(11 -36) rotate(17)">${lens()}</g>` + grip(F.yuta.skin, 11), body: S('M52 146V200', '#2B8C9E', 22) + neck('yuta') + torso(YEL) + S('M70 126Q62 160 68 200M116 126Q124 160 120 200', '#2B8C9E', 8) }),
  fumi: () => ({ arm: LIL, held: `<g transform="translate(6 -12) rotate(14)">${P('M0 6L-26 -22Q0 -44 26 -22Z', '#FFE9D2', 'stroke="#FFE9D2" stroke-width="4" stroke-linejoin="round"')}${P('M0 6L-9 -32Q0 -36 9 -32Z', RED)}${S('M0 6L-17 -26M0 6L17 -26M0 6V18', '#8A5A3A', 2.6)}</g>` + grip(F.fumi.skin, 11), body: neck('fumi') + torso(LIL) + P('M78 122L98 152L116 124Z', '#FFF1DC') + E(98, 164, 4, 4, '#FFE08A') + E(99, 184, 4, 4, '#FFE08A') }),
  lin: () => ({ arm: TEA, wave: true, held: open(F.lin.skin, 12), body: neck('lin') + torso(TEA) + S('M98 126V200', '#FFF1DC', 3.6) + S('M70 128Q62 162 68 200M118 128Q124 162 122 200', '#D9682A', 8) }),
  ryo: () => ({ arm: MAG, wave: true, held: open(F.ryo.skin, 12.5), body: neck('ryo') + torso(MAG) + P('M76 122L98 166L118 124Z', '#FFF7EA') + P('M68 124Q94 144 122 125L124 138Q94 160 66 138Z', '#FFD84D') + P('M74 140L64 182L84 180L92 148Z', dk('#FFD84D', 0.1)) }),
  haruka: () => ({ arm: ORA, held: S('M-13 10L4 18', '#D6F25A', 7) + `<g transform="translate(2 -4) rotate(14)">${R(-9, -8, 20, 19, 8, F.haruka.skin)}${S('M-4 -6L-5 -17', F.haruka.skin, 7)}${S('M3 -3H9M3 2H9M3 7H8', dk(F.haruka.skin, 0.25), 2)}</g>`, body: neck('haruka') + torso(ORA) + P('M72 126Q94 144 118 126L118 138Q94 154 70 138Z', dk(ORA, 0.22)) }),
  tanaka: () => ({ arm: '#F08A3C', far: '#D9742C', held: `<g transform="translate(7 2) scale(1.200)">${mug()}</g>` + `<path data-r="st" d="M0 0q-5 -6 0 -11t0 -11" fill="none" stroke="var(--steam,#CDBFB2)" stroke-width="3.200" stroke-linecap="round"/>` + paw('#5B2A22', 12), body: P('M42 200C38 150 56 120 96 118C136 118 150 152 146 200Z', '#F08A3C') + P('M74 122L98 154L120 124Z', '#FFF1DE') + P('M54 162Q96 152 138 162L142 200H50Z', IND) + S('M66 162L76 124M128 161L118 124', IND, 8) }),
  you: () => { youFace(); const c = TOPS[YOU.v[6]]; return { arm: c, wave: true, held: open(F.you.skin, 12.5), body: neck('you') + torso(c) + P('M70 126Q94 144 120 126L122 138Q94 158 66 138Z', dk(c, 0.22)) }; },
  student: () => ({ arm: '#7A5BD0', wave: true, held: open(F.student.skin, 12), body: S('M50 146V200', '#E2653F', 22) + neck('student') + torso('#7A5BD0') + P('M72 126Q94 144 118 126L122 137Q94 158 67 137Z', dk('#7A5BD0', 0.2)) + S('M70 130Q62 162 68 200M118 130Q124 162 122 200', '#F08A5D', 8) }),
  ishida: () => ({ arm: '#A3B86C', w: 21, far: dk('#A3B86C', 0.1), held: `<g transform="translate(7 -22) scale(1.350)">${watch()}</g>` + paw('#A3B86C', 12), body: P('M96 118C40 112 14 150 18 200H96Z', OLI) + P('M46 138L74 128L82 160L60 176L36 164Z', mix(OLI, '#E8E6A0', 0.28)) + S('M96 118C40 112 14 150 18 200', dk(OLI, 0.25), 5) + P('M58 200C52 152 68 128 100 126C134 128 150 154 146 200Z', '#EFE3B4') + S('M95 134Q96 112 100 100', '#A3B86C', 40) + P('M68 134Q98 154 128 132L134 144L108 158L100 148L82 160Z', W) + P('M94 148H108L112 200H92Z', '#A6303F') + S('M93 166L110 160M92 184L111 178', '#D96A72', 4) }),
};
const HEADAT: Record<string, [number, number, number]> = { you: [92, 82, 1.18], student: [92, 84, 1.15], mika: [92, 80, 1.2], kenji: [92, 82, 1.2], aya: [92, 82, 1.18], sato: [92, 78, 1.18], kato: [92, 60, 1.24], yuta: [92, 84, 1.12], fumi: [92, 82, 1.15], lin: [92, 82, 1.18], ryo: [92, 78, 1.18], haruka: [92, 82, 1.18], tanaka: [88, 78, 1.15], ishida: [92, 78, 1.18] };
const drawBust = (k: string) => { const b = BUST[k](), w = b.w ?? 20; return `<g data-r="bo">${b.body}${k === 'kato' ? `<path data-r="neck" fill="none" stroke="#4B5272" stroke-width="30" stroke-linecap="round"/>${S('M74 152Q100 168 128 148', '#E5402F', 17)}${G('scarf', P('M84 158L76 188L94 184Z', dk('#E5402F', 0.15)))}` : ''}${b.far === '' ? '' : L('armB', b.far ?? dk(b.arm, 0.08), w)}${head(k)}${L('armA', b.arm, w)}${G('hA', b.held)}</g>`; };
const actBust = (k: string): Act => {
  const [hx, hy, hs] = HEADAT[k], empty = !!BUST[k]().wave, slow = ({ kenji: 0.8, yuta: 0.75, ishida: 1.4, fumi: 1.25, kato: 1.2 } as Record<string, number>)[k] ?? 1, big = k === 'sato' || k === 'kato' || k === 'ishida' ? 6 : 0;
  return (r, t) => {
    const m = r.mood, q = r.moodT, b = sin(t, 3.4 * slow), sway = sin(t, 5.6 * slow), hi = m === 'hello', yes = m === 'yes', no = m === 'no', th = m === 'think';
    // the jump: crouch, up, land soft
    const j = yes ? (q < 0.12 ? -q / 0.12 : q < 0.5 ? Math.sin(((q - 0.12) / 0.38) * Math.PI) * 1.6 : q < 0.62 ? -Math.sin(((q - 0.5) / 0.12) * Math.PI) * 0.7 : q < 0.92 ? Math.sin(((q - 0.62) / 0.3) * Math.PI) * 0.8 : 0) : 0, up = r.sp('jump', j, 900, 42);
    r.turn('bo', 94, 200, sway * 0.6 + r.sp('ln', no ? -2.5 : hi ? 2.5 : 0, 90, 12), 1 - up * 0.022 + b * 0.004, 1 + up * 0.03 - b * 0.006, 0, -Math.max(0, up) * 13);
    // the arm: resting low, raised to say hello, up high when you are right, a finger to the chin while thinking, and a little beat with the voice
    const wv = hi ? Math.sin(q * 13) * Math.min(1, q * 4) : 0, beat = r.talking * 4, tx = hi ? (empty ? 168 + wv * 9 : 170) : yes ? (empty ? 170 : 173) : th ? 158 : no ? 172 : 168, ty = hi ? (empty ? 104 : 116) : yes ? 104 : th ? 132 : no ? 146 : 140;
    const long = k === 'kato' || k === 'tanaka'; // a long beak or nose: what they hold stays below it
    const x = r.sp('ax', tx + sway * 1.2 + big, 130, 13), y = r.sp('ay', (long ? Math.max(ty, k === 'kato' ? 146 : 132) : ty) + b * 1.6 - beat, 130, 13), a = r.sp('ar', hi && empty ? wv * 17 + 6 : yes ? (empty ? -4 : 0) : no && empty ? 34 : empty ? 14 : 0, 170, 12);
    r.ik('armA', 129 + big, 150 + (big ? 2 : 0), x - 3, y + 9, 33, 38, 1); r.at('hA', x, y, a); if (k === 'tanaka') puff(r, 'st', t, 7, -28);
    r.d('armB', `M58 ${(150 + b * 0.8).toFixed(1)}Q${(42 - Math.max(0, up) * 6).toFixed(1)} 174 56 206`);
    const nod = r.talking * 2.4, hr = r.sp('hr', (no ? -8 + Math.sin(q * 7) * 3 * Math.max(0, 1 - q) : hi ? 4 + wv * 1.6 : yes ? -4 : th ? -7 : sway * 1.8) + nod, 95, 11), ly = b * 1 + r.talking * 1.2 - up * 1.5;
    r.head(hx, hy + ly, hr, hs); if (k === 'kato') { r.d('neck', `M100 ${lerp(152, 150, up)}C114 128 108 114 102 104Q98 ${94 + ly} ${98 + hr * 0.3} ${80 + ly}`); r.turn('scarf', 88, 160, r.sp('sc', b * 2 - up * 14, 80, 6)); }
    const h = r.sp('hair', hr * -0.9 + up * -8, 70, 6); if (k === 'sato') r.turn('leaf', 4, -46, h * 1.6); else if (k === 'aya') r.turn('pony', -24, -36, h * 1.3); else if (k === 'lin') r.turn('pony', -34, 12, h); else if (k === 'kenji') r.turn('quiff', 20, -30, h * 0.6);
    if (k === 'ishida') r.at('sec', 0, 0, Math.floor(t) * 6);
  };
};

let made = 0;
/** The whole person at what they are doing ('do'), on their feet beside you ('stand'), or from the waist up ('bust'). It moves while it is on screen, inside something with the class "motion". */
export function fig(k: string, pose: 'do' | 'stand' | 'bust' = 'bust'): Fig {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg') as Fig;
  s.setAttribute('viewBox', pose === 'do' ? '0 0 240 232' : pose === 'stand' ? '10 0 164 248' : '8 0 192 196'); s.setAttribute('class', `fig ${pose} is-${k}`); s.setAttribute('role', 'img'); s.setAttribute('aria-label', NAMES[k] ?? k);
  s.innerHTML = pose === 'do' ? G('all', DRAW[k]()) : pose === 'stand' ? drawStand(k) : drawBust(k);
  const act = pose === 'bust' ? actBust(k) : pose === 'stand' ? actStand(k) : (r: Rig, t: number) => { ACT[k](r, t); const q = r.moodT, j = r.mood === 'yes' ? (q < 0.13 ? -q / 0.13 : q < 0.55 ? Math.sin(((q - 0.13) / 0.42) * Math.PI) * 1.5 : q < 0.7 ? -Math.sin(((q - 0.55) / 0.15) * Math.PI) * 0.8 : 0) : 0, u = r.sp('all', j, 900, 42); r.turn('all', 118, 214, 0, 1 - u * 0.03, 1 + u * 0.035, 0, -Math.max(0, u) * 13); };
  const r = new Rig(k, s, act, (CAST.indexOf(k) * 1.7 + made++ * 0.9) % 6 + 0.3); s.rig = r; r.step(0);
  const quiet = () => still() || (s.isConnected && !s.closest('.motion'));
  s.play = (m) => { if (!quiet()) r.play((m === 'sig' ? 'hello' : m) as Mood); };
  s.say = (list: Mouths, clock) => { if (!quiet()) r.say(list, clock); };
  if (!still()) start(r); return s;
}
