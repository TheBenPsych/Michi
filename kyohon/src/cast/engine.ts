/** The cast engine: draws a character from simple shapes and moves it with springs. No libraries.
 *  A character (Person) is data: its shapes, its resting pose and its own moves. The entries are in people.ts and later.ts. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- a character is a bag of optional shapes; every one is read with a default
export type Person = { name: string; jp: string; kind: string; [k: string]: any };
/** Every number that describes a pose; see REST. */
export type Pose = Record<string, number>;
/** A move changes the target pose T at time t (seconds). len is how long it lasts. */
export type Move = ((t: number, T: Pose, c: Toon, m: Playing) => void) & { len?: number; label?: string };
interface Playing { f: Move; t: number; len: number; name: string }
/** Speech: [seconds, mouth shape], where the shape is a vowel or n (closed). */
export type Mouths = [number, string][];

export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v)), lerp = (a: number, b: number, t: number) => a + (b - a) * t, n1 = (v: number) => Math.round(v * 10) / 10;
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mix = (a: string, b: string, t: number) => { const x = hex(a), y = hex(b); return '#' + x.map((v, i) => Math.round(lerp(v, y[i], t)).toString(16).padStart(2, '0')).join(''); };
export const dk = (c: string, t = 0.16) => mix(c, '#2A1420', t);
export const E = (cx: number, cy: number, rx: number, ry: number, f: string, x = '') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${f}" ${x}/>`;
export const C = (cx: number, cy: number, r: number, f: string, x = '') => E(cx, cy, r, r, f, x);
export const R = (x: number, y: number, w: number, h: number, r: number, f: string, e = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${e}/>`;
export const P = (d: string, f: string, x = '') => `<path d="${d}" fill="${f}" ${x}/>`;
export const S = (d: string, c: string, w: number, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
export const mir = (s: string) => s + `<g transform="scale(-1 1)">${s}</g>`;
/** A swinging part: hair, ears, tails, scarves. px,py is where it hangs from, k how loosely. */
export const sw = (px: number, py: number, k: number, s: string, extra = '') => `<g data-sw="${px},${py},${k}" ${extra}>${s}</g>`;
/** A rounded head. a,b = squareness of the top; c,d = squareness of the jaw. */
export const blob = (w: number, h: number, a = 0.56, b = 0.56, c = 0.56, d = 0.56) => `M${-w} 0C${-w} ${-h * a} ${-w * b} ${-h} 0 ${-h}C${w * b} ${-h} ${w} ${-h * a} ${w} 0C${w} ${h * c} ${w * d} ${h} 0 ${h}C${-w * d} ${h} ${-w} ${h * c} ${-w} 0Z`;
/** A body: tw/bw half widths at shoulder and hem, h tall, hem at y 0. r = shoulder roundness, o = how round the sides bulge. */
const trunk = (tw: number, bw: number, h: number, r = 0.7, o = 0) => { const s = tw * r; return `M${-tw + s} ${-h}H${tw - s}Q${tw} ${-h} ${tw + (bw - tw) * 0.12} ${-h + s}Q${lerp(tw, bw, 0.55) + o} ${-h * 0.45} ${bw} -5Q${bw} 2 ${bw - 7} 3Q0 7 ${-bw + 7} 3Q${-bw} 2 ${-bw} -5Q${-lerp(tw, bw, 0.55) - o} ${-h * 0.45} ${-tw - (bw - tw) * 0.12} ${-h + s}Q${-tw} ${-h} ${-tw + s} ${-h}Z`; };

const INK = '#33211F';
const REST: Pose = { y: 0, cr: 0, sx: 0, sq: 1, lean: 0, hr: 0, hx: 0, hy: 0, lx: 0, ly: 0, lid: 0, low: 0, br: 0, ba: 0, bs: 0, joy: 0, mo: 0, mw: 0, mr: 0, ms: 0.7, mk: 0, Lx: 0.2, Ly: 0.92, Rx: 0.2, Ry: 0.92, foot: 0, puff: 0, ear: 0, tail: 0 };
// Springs: [stiffness, damping]. Quick for eyes and mouth, softer for the body, so parts arrive at different times.
const SPR: Record<string, 0 | [number, number]> = { y: 0, sq: [420, 17], cr: [300, 22], lean: [130, 13], hr: [150, 12], hx: [150, 14], hy: [190, 14], sx: [120, 15], lx: [500, 40], ly: [500, 40], lid: [900, 55], low: [500, 40], br: [320, 20], ba: [300, 22], bs: [300, 22], mo: [520, 44], mw: [380, 38], mr: [380, 38], ms: [300, 26], mk: [200, 22], foot: [140, 14], puff: [160, 12], ear: [120, 8], tail: [70, 7] };
// Mouth shapes for speech. Kept small and close to each other, so the mouth glides from one to the next instead of flapping.
const VIS: Record<string, Pose> = { a: { mo: 0.72, mw: 0, mr: 0 }, i: { mo: 0.26, mw: 0.3, mr: 0 }, u: { mo: 0.24, mw: -0.4, mr: 0.8 }, e: { mo: 0.44, mw: 0.16, mr: 0 }, o: { mo: 0.5, mw: -0.32, mr: 0.8 }, n: { mo: 0, mw: -0.05, mr: 0 } };
/** Arms swing round the shoulder: a is the angle (0 hangs down, 90 points outwards, minus is across the body), r the reach. */
type Arm = { a: number; r: number; va: number; vr: number };
const polar = (x: number, y: number) => ({ a: (Math.atan2(x, y) * 180) / Math.PI, r: Math.hypot(x, y) });
const smooth = (v: number, a: number, b: number) => { const u = clamp((v - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
/** Which way the elbow points: out for a hanging arm or a hand on the chest, down for a hand held out, out again overhead.
 *  In between the arm is seen end-on and looks straight, so the elbow never jumps from one side to the other. */
const elbow = (deg: number) => { const a = ((((deg + 180) % 360) + 360) % 360) - 180; return a < -90 ? 1 - 2 * smooth(a, -168, -128) : -1 + 2 * smooth(a, 14, 58); };

// The hands, drawn hanging down from the wrist at 0,0
const HAND: Record<string, (s: string) => string> = {
  m: (s) => S('M4 3L8 7', s, 6) + P('M-7.5 0Q-8.5 15 0 16Q8.5 15 7.5 0Q0 -5 -7.5 0Z', s),
  o: (s) => S('M5 3L12 5M-5 8L-8 17M-1.5 9L-2 20M3 8L4.5 18', s, 5.4) + C(0, 5, 8, s),
  p: (s) => S('M-3 8L-3.5 23', s, 5.6) + S('M5 3L9 8', s, 5.4) + C(0, 5, 8, s),
  t: (s) => S('M4 1L13 -4', s, 6) + R(-8, -3, 16, 16, 7, s),
  f: (s) => S('M-3 2L5 8', s, 6) + R(-8, -3, 16, 16, 7, s),
  w: (s) => S('M-7 -2L-10 17M0 0L0 23M7 -2L9 17', s, 10),
};

export class Toon {
  static n = 0;
  readonly el: SVGGElement;
  id: string; base: Pose; p: Pose; v: Pose = {}; t: number; blinkAt: number; lookAt: number; look = [0, 0]; hands: Record<string, string> = {};
  /** What the hands do when no move says otherwise, as [L, R] shapes. */
  rest: Record<string, string>;
  move: Playing | null = null;
  private swing = 0; private sv = 0; private vy = 0; private bob = 0; private wasJoy: boolean | undefined;
  private vis: { list: Mouths; clock?: () => number; t: number } | null = null;
  private hs: Record<string, string> = { L: '', R: '' };
  private arms: Record<'L' | 'R', Arm>; private depth: number;
  private q: Record<string, SVGElement> = {};
  private sws: { e: SVGElement; x: number; y: number; k: number; part: string }[];
  constructor(readonly d: Person, base: Pose = {}) {
    this.id = 'cast' + ++Toon.n; this.rest = { L: d.handL || 'm', R: d.handR || 'm' };
    this.base = { ...REST, ...d.rest, ...base }; this.p = { ...this.base }; for (const k in SPR) this.v[k] = 0;
    this.arms = { L: { ...polar(this.p.Lx, this.p.Ly), va: 0, vr: 0 }, R: { ...polar(this.p.Rx, this.p.Ry), va: 0, vr: 0 } };
    // An open mouth stops short of the chin
    const m = d.mouth || {}; this.depth = Math.min(m.h || 25, Math.max(12, (d.hh - (m.y || 20) - 3) / 0.75));
    this.t = Math.random() * 9; this.blinkAt = 1 + Math.random() * 3; this.lookAt = 1 + Math.random() * 2;
    const el = this.el = document.createElementNS('http://www.w3.org/2000/svg', 'g'); el.innerHTML = this.build();
    el.querySelectorAll<SVGElement>('[data-k]').forEach((e) => { this.q[e.dataset.k!] = e; });
    this.sws = [...el.querySelectorAll<SVGElement>('[data-sw]')].map((e) => { const [x, y, k] = e.dataset.sw!.split(',').map(Number); return { e, x, y, k, part: e.dataset.part || '' }; });
    this.paint();
  }
  private build(): string {
    const d = this.d, i = this.id, sk = d.skin, skS = d.skS || mix(sk, '#D8674A', 0.24);
    const e = d.eye || {}, rx = e.rx || 8, ry = e.ry || 10, white = e.w || '#FFFFFF', lidc = d.lidc || mix(sk, '#B5583E', 0.16), pr = e.p || ry * 0.62;
    const eye = (s: number) => `<g transform="translate(${s * e.x + (e.cx || 0)} ${e.y || 0})"><g data-k="eo${s}"><clipPath id="${i}e${s}"><ellipse rx="${rx}" ry="${ry}"/></clipPath><g clip-path="url(#${i}e${s})"><ellipse rx="${rx}" ry="${ry}" fill="${white}"/><g data-k="pu${s}">${E(0, 0, pr * 0.86, pr, INK)}${C(pr * 0.32, -pr * 0.4, pr * 0.3, '#FFF')}</g><path data-k="lo${s}" fill="${lidc}"/><path data-k="up${s}" fill="${lidc}" stroke="${INK}" stroke-width="${e.line || 2}"/></g>${e.lash ? S(s > 0 ? `M${rx - 1.5} ${-ry * 0.55}L${rx + 4} ${-ry * 0.9}` : `M${-rx + 1.5} ${-ry * 0.55}L${-rx - 4} ${-ry * 0.9}`, INK, 2.4) : ''}</g><path data-k="jo${s}" d="M${-rx} ${ry * 0.3}Q0 ${-ry * 0.95} ${rx} ${ry * 0.3}" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round" style="display:none"/></g>`;
    const bw = d.browW || 3.4, bx = d.brow === 0 ? 0 : 1, brow = (s: number) => bx ? `<g data-k="br${s}" data-x="${s * e.x + (e.cx || 0)}" data-y="${(e.y || 0) - ry - (d.browUp || 6)}">${S(s > 0 ? 'M-7 1Q0 -3 7 1' : 'M-7 1Q0 -3 7 1', d.browC || dk(d.hair || INK, 0.1), bw)}</g>` : '';
    const m = d.mouth || {}, mouth = d.beak ? '' : `<g data-k="mg" transform="translate(${m.x || 0} ${m.y || 20})"><clipPath id="${i}m"><path data-k="mc"/></clipPath><path data-k="m" fill="#7A2430" stroke="${m.c || '#7A2F2B'}" stroke-width="${m.s || 3}" stroke-linecap="round" stroke-linejoin="round"/><g clip-path="url(#${i}m)"><path data-k="te" fill="#FFF"/><ellipse data-k="to" rx="${(m.w || 11) * 0.62}" ry="7" fill="#F0787A"/></g></g>`;
    const cheeks = d.cheek === 0 ? '' : mir(E(-(e.x + rx * 1.02), (m.y || 20) - 6, 6.5, 4.4, d.cheek || '#F0806A', 'opacity=".42"'));
    const face = `<g data-k="face">${d.faceUnder || ''}${cheeks}${eye(-1)}${eye(1)}${brow(-1)}${brow(1)}${d.muzzle || ''}${mouth}<g data-k="nose">${d.nose === 0 ? '' : d.nose || S('M1 5Q5 10 0 11', skS, 3)}</g>${d.faceOver || ''}</g>`;
    const ears = d.ears === 0 ? '' : mir(E(-d.hw, 3, 7, 9, sk) + E(-d.hw - 0.5, 4, 3.4, 5, skS));
    const head = `<g data-k="head">${d.hairBack || ''}${ears}<path d="${d.head || blob(d.hw, d.hh, 0.6, 0.6, 0.6, 0.55)}" fill="${sk}"/>${d.headOver || ''}${face}<g data-k="hf">${d.hairFront || ''}</g></g>`;
    const body = d.body || trunk(d.tw, d.bw, d.bh, d.shR, d.o), side = d.shade === 0 ? '' : `<path d="M${d.bw * 0.5 + 2} 8Q${d.bw * 0.62} ${-d.bh * 0.4} ${d.tw * 0.62} ${-d.bh - 6}H${d.bw + 60}V12Z" fill="${dk(d.top, 0.13)}"/>`;
    const torso = `<clipPath id="${i}b"><path d="${body}"/></clipPath><path d="${body}" fill="${d.top}"/><g clip-path="url(#${i}b)">${side}${d.wear || ''}</g>${d.on || ''}`;
    const arm = (s: number) => `<g data-k="arm${s}"${d.noArm ? ' style="display:none"' : ''}><path data-k="as${s}" fill="none" stroke-linecap="round"/>${d.kim ? `<path data-k="ak${s}"/>` : ''}<path data-k="ac${s}" fill="none" stroke-linecap="round"/><g data-k="hg${s}"><g data-k="hp${s}">${(s < 0 ? d.propL : d.propR) || ''}</g><g data-k="hh${s}"></g></g></g>`;
    const shoe = d.foot || `<path d="M-9 -9Q0 -13 7 -8Q15 -6 15 -1Q15 1 12 1H-8Q-11 1 -11 -2Z" fill="${d.shoe}"/>`;
    const legs = d.leg ? [-1, 1].map((s) => `<path data-k="l${s}" fill="none" stroke="${s > 0 ? dk(d.bot, 0.14) : d.bot}" stroke-width="${d.lw || 15}" stroke-linecap="butt" stroke-linejoin="round"/>${d.sock ? `<path data-k="k${s}" fill="none" stroke="${d.sock}" stroke-width="${d.lw - 1}"/>` : ''}<g data-k="f${s}"><g transform="scale(${s} 1)">${shoe}</g></g>`).join('') : '';
    return `<ellipse data-k="sh" cx="0" cy="1" rx="${d.bw + 14}" ry="7" fill="#3A2614" opacity=".17"/><g data-k="all">${d.legsOver ? '' : legs}<g data-k="tor">${d.back || ''}<path data-k="neck" fill="none" stroke="${d.neckC || skS}" stroke-width="${d.neckW || 17}" stroke-linecap="${d.neckL > 20 ? 'round' : 'butt'}"/>${d.hairLow ? `<g data-k="hlow">${d.hairLow}</g>` : ''}${d.headBehind ? head : ''}${torso}${d.headBehind ? '' : head}${d.front || ''}${arm(-1)}${arm(1)}</g>${d.legsOver ? legs : ''}</g>`;
  }
  /** Start a move by name. */
  play(name: string) { const f = (this.d.moves && this.d.moves[name]) || MOVES[name]; if (!f) return; this.move = { f, t: 0, len: (f.len || 2) / (this.d.tempo || 1), name }; }
  /** Speak: list of [seconds, vowel]. clock is an optional function giving the audio time. */
  say(list: Mouths, clock?: () => number) { this.vis = { list, clock, t: 0 }; this.play('talk'); if (this.move) this.move.len = list[list.length - 1][0] + 0.25; }
  hush() { this.vis = null; if (this.move && this.move.name === 'talk') this.move = null; }
  update(dt: number) {
    dt = Math.min(dt, 0.034); const d = this.d, T = { ...this.base }, tempo = d.tempo || 1; this.t += dt; const t = this.t;
    // Alive while waiting: breathing, small shifts of weight, glances and blinks
    const br = Math.sin(t * 1.9 * tempo); T.sq += br * 0.011; T.hy += -br * 1.1; T.hr += Math.sin(t * 0.7 * tempo + 1) * 1.6; T.lean += Math.sin(t * 0.52 * tempo) * 0.9; T.Ly += br * 0.012; T.Ry += br * 0.012; T.tail += Math.sin(t * 1.3 * tempo) * 0.35;
    if (t > this.lookAt) { this.lookAt = t + 1.2 + Math.random() * 3; this.look = Math.random() < 0.55 ? [0, 0] : [(Math.random() - 0.5) * 1.5, (Math.random() - 0.5) * 0.7]; }
    T.lx += this.look[0]; T.ly += this.look[1]; T.hr += this.look[0] * 2; this.hands = { ...this.rest };
    let bl = 0; if (t > this.blinkAt) { const u = (t - this.blinkAt) / 0.17; if (u >= 1) this.blinkAt = t + (Math.random() < 0.18 ? 0.12 : 1.8 + Math.random() * 3.4); else bl = 1; }
    if (this.move) { const m = this.move; m.t += dt; if (m.t >= m.len) { this.move = null; } else m.f(m.t * tempo, T, this, m); }
    if (this.vis) { const s = this.vis; s.t = s.clock ? s.clock() : s.t + dt; let cur = 'n'; for (const [at, v] of s.list) { if (at <= s.t) cur = v; else break; } const V = VIS[cur]; const g = d.gab || 1; T.mo = V.mo * g; T.mw = V.mw; T.mr = V.mr; T.ms = Math.min(T.ms, 0.6); if (s.t > s.list[s.list.length - 1][0] + 0.25) this.vis = null; }
    if (bl) T.lid = 1;
    const p = this.p, v = this.v, soft = d.soft || 1, steps = 2, h = dt / steps, hr0 = p.hr, y0 = p.y;
    for (let s = 0; s < steps; s++) for (const k in SPR) { const sp = SPR[k]; if (!sp) continue; const fast = k === 'lid' || k[0] === 'm' || k === 'lx' || k === 'ly' ? 1 : soft; v[k] += ((T[k] - p[k]) * sp[0] * fast - v[k] * sp[1] * Math.sqrt(fast)) * h; p[k] += v[k] * h; }
    for (const K of ['L', 'R'] as const) {
      const m = this.arms[K], g = polar(T[K + 'x'], T[K + 'y']); let da = g.a - m.a; while (da > 210) da -= 360; while (da < -210) da += 360; const ta = m.a + da, tr = g.r * (1 - 0.3 * Math.min(1, Math.abs(da) / 90)); // the arm folds a little on a long swing
      for (let s = 0; s < steps; s++) { m.va = clamp(m.va + ((ta - m.a) * 130 * soft - m.va * 17 * Math.sqrt(soft)) * h, -560, 560); m.a += m.va * h; m.vr += ((tr - m.r) * 130 * soft - m.vr * 19 * Math.sqrt(soft)) * h; m.r += m.vr * h; }
    }
    p.y = T.y; p.joy = T.joy;
    // Hair, ears and tails lag behind the head
    const push = dt ? ((p.hr - hr0) / dt) * -0.9 - v.lean * 0.5 - v.sx * 0.6 : 0; this.sv += ((push - this.swing) * 90 - this.sv * 9) * dt; this.swing += this.sv * dt; this.vy = dt ? (p.y - y0) / dt : 0; this.bob = lerp(this.bob, clamp(this.vy * 0.06, -16, 16), 0.25);
    this.paint();
  }
  private paint() {
    const d = this.d, q = this.q, p = this.p, set = (k: string, a: string, val: string | number) => { q[k]?.setAttribute(a, String(val)); };
    const sq = clamp(p.sq, 0.7, 1.3), leg = d.leg || 0, hipY = -(leg + (d.lift || 0)) + p.cr * leg * 0.55;
    set('all', 'transform', `translate(${n1(p.sx)} ${n1(-p.y)}) scale(${(1 / Math.sqrt(sq)).toFixed(3)} ${sq.toFixed(3)})`);
    set('sh', 'transform', `translate(${n1(p.sx)} 0) scale(${clamp(1 - p.y / 160, 0.4, 1).toFixed(3)} 1)`);
    set('tor', 'transform', `translate(0 ${n1(hipY)}) rotate(${p.lean.toFixed(2)})`);
    if (leg) for (const s of [-1, 1]) {
      const air = clamp(p.y, 0, 24), lift = s === (d.liftLeg || 1) ? p.foot : 0, hx = s * (d.fx || 11), fx = hx + s * (d.toe || 1) * 2 - lift * s * 6, fy = air * 0.18 - lift * leg * 0.42, L = leg + (d.lift || 0), D = Math.max(1, -hipY + fy), bend = Math.sqrt(Math.max(0, L * L - D * D)) * 0.5;
      const top = hipY - 6 + Math.sin((p.lean * Math.PI) / 180) * hx;
      set('l' + s, 'd', `M${n1(hx)} ${n1(top)}Q${n1((hx + fx) / 2 + s * bend * 1.4)} ${n1((hipY + fy) / 2)} ${n1(fx)} ${n1(fy - 5)}`);
      if (d.sock) set('k' + s, 'd', `M${n1(fx)} ${n1(fy - 15)}V${n1(fy - 5)}`);
      set('f' + s, 'transform', `translate(${n1(fx)} ${n1(fy)}) rotate(${n1(s * (air * 0.7 + lift * 22))})`);
    }
    const nl = d.neckL || 0, hy = -(d.bh + nl + d.hh - (d.ov === undefined ? 6 : d.ov)) + p.hy, hx = (d.hx || 0) + p.hx;
    set('head', 'transform', `translate(${n1(hx)} ${n1(hy - (this.bob) * 0.15)}) rotate(${p.hr.toFixed(2)} 0 ${n1(d.hh * 0.8)})`);
    if (d.hairLow) set('hlow', 'transform', `translate(${n1(hx)} ${n1(hy - (this.bob) * 0.15)}) rotate(${p.hr.toFixed(2)} 0 ${n1(d.hh * 0.8)})`);
    const ny = d.neckTop === undefined ? d.hh * 0.6 : d.neckTop;
    set('neck', 'd', nl > 20 ? `M0 ${-d.bh + 8}C${n1(-14 - p.hr * 0.4)} ${n1(-d.bh - nl * 0.4)} ${n1(hx + 12)} ${n1(-d.bh - nl * 0.6 + p.hy * 0.5)} ${n1(hx + (d.neckX || 0))} ${n1(hy + ny)}` : `M0 ${-d.bh + 9}L${n1(hx * 0.8)} ${n1(hy + ny)}`);
    set('face', 'transform', `translate(${n1(p.lx * 3.2)} ${n1(p.ly * 2.6)})`); set('nose', 'transform', `translate(${n1(p.lx * 1.8)} ${n1(p.ly * 1.2)})`); set('hf', 'transform', `translate(${n1(-p.lx * 0.9)} 0)`);
    const e = d.eye || {}, rx = e.rx || 8, ry = e.ry || 10, joy = p.joy > 0.5;
    for (const s of [-1, 1]) {
      if (joy !== this.wasJoy) { q['eo' + s].style.display = joy ? 'none' : ''; q['jo' + s].style.display = joy ? '' : 'none'; }
      set('pu' + s, 'transform', `translate(${n1(clamp(p.lx, -1.2, 1.2) * rx * 0.42 + (e.in || 0) * -s)} ${n1(clamp(p.ly, -1.2, 1.2) * ry * 0.36)})`);
      const lid = clamp(p.lid, 0, 1), a = -ry - 3 + lid * (2 * ry + 3.2), cur = lerp(-ry * 0.42, 4, clamp(lid * 1.2, 0, 1));
      set('up' + s, 'd', `M${-rx - 3} ${-ry - 4}H${rx + 3}V${n1(a)}Q0 ${n1(a + cur)} ${-rx - 3} ${n1(a)}Z`);
      const lw = clamp(p.low, 0, 1), b = ry + 3 - lw * ry * 1.1; set('lo' + s, 'd', `M${-rx - 3} ${ry + 4}H${rx + 3}V${n1(b)}Q0 ${n1(b - ry * 0.6 * (lw ? 1 : 0))} ${-rx - 3} ${n1(b)}Z`);
      const g = q['br' + s]; if (g) g.setAttribute('transform', `translate(${g.dataset.x} ${n1(+g.dataset.y! - p.br * 6 - (s > 0 ? p.bs * 6 : 0))}) rotate(${n1(-s * p.ba * 18)})`);
    }
    this.wasJoy = joy;
    if (!d.beak) {
      const m = d.mouth || {}, W = m.w || 11, w = W * (1 + 0.38 * p.mw) * (1 - 0.1 * p.mo), o = clamp(p.mo, 0, 1.2), r = clamp(p.mr, 0, 1), depth = this.depth, yc = -p.ms * 3.4 * (1 - r), c = p.ms * 7.5 * (1 - r), tY = yc + c * (1 - o * 0.55) - o * (3 + r * 9), bY = yc + c + o * depth * (1 - r * 0.35), k = 0.72 + r * 0.28, kb = 0.94;
      const path = `M${n1(-w)} ${n1(yc)}C${n1(-w * k)} ${n1(tY)} ${n1(w * k)} ${n1(tY)} ${n1(w)} ${n1(yc)}C${n1(w * lerp(k, kb, o))} ${n1(bY)} ${n1(-w * lerp(k, kb, o))} ${n1(bY)} ${n1(-w)} ${n1(yc)}Z`;
      set('m', 'd', path); set('mc', 'd', path); set('mg', 'transform', `translate(${m.x || 0} ${m.y || 20}) rotate(${n1(p.mk * 9)})`);
      const top = yc * 0.25 + tY * 0.75, bot = yc * 0.25 + bY * 0.75, gap = bot - top, th = Math.min(4, gap * 0.3) * (1 - r);
      // Teeth follow the curve of the upper lip, and only show in a mouth that is well open
      set('te', 'd', gap > 7 && th > 1 ? `M${-W * 2} ${n1(Math.min(top, yc) - 6)}H${W * 2}V${n1(yc + th * 0.4)}Q0 ${n1(2 * (top + th) - yc)} ${-W * 2} ${n1(yc + th * 0.4)}Z` : '');
      set('to', 'cy', gap > 6 ? n1(bot + 2.5) : 99); set('to', 'cx', 0);
    } else { q.beakL && q.beakL.setAttribute('transform', `rotate(${n1(p.mo * 24)} ${d.beak[0]} ${d.beak[1]})`); }
    if (q.puff) q.puff.setAttribute('transform', `translate(${d.puffAt[0]} ${d.puffAt[1]}) scale(${(0.55 + p.puff * 0.75).toFixed(3)})`);
    for (const s of this.sws) { const own = s.part === 'tail' ? p.tail * 14 : s.part === 'earL' ? -p.ear * 26 : s.part === 'earR' ? p.ear * 26 : 0; s.e.setAttribute('transform', `translate(0 ${n1((this.bob) * Math.abs(s.k) * 0.5)}) rotate(${n1(clamp(this.swing * 0.2 * s.k, -34, 34) + own)} ${s.x} ${s.y})`); }
    const A = d.arm || 60, aw = d.aw || 14, sl = d.sl === undefined ? 0.84 : d.sl, col = d.sleeve || dk(d.top, 0.1);
    for (const s of [-1, 1]) {
      const K = s < 0 ? 'L' : 'R', Sx = s * (d.tw - (d.shIn || 5)), Sy = -d.bh + (d.shY || 15), m = this.arms[K], th = (m.a * Math.PI) / 180, len = clamp(m.r, 0.12, 1) * A, ux = s * Math.sin(th), uy = Math.cos(th);
      // Two bones of the same length: the elbow sits to one side of the line from shoulder to hand
      const tx = ux * len, ty = uy * len, Hx = Sx + tx, Hy = Sy + ty, L = A * 0.52, b = Math.sqrt(Math.max(0, L * L - (len * len) / 4)) * elbow(m.a) * s, cx = Sx + tx / 2 - uy * b, cy = Sy + ty / 2 + ux * b;
      const a = (Math.atan2(Hy - cy, Hx - cx) * 180) / Math.PI - 90, bend = 0.5, ax = lerp(cx, Sx, bend), ay = lerp(cy, Sy, bend), ex = lerp(cx, Hx, bend), ey = lerp(cy, Hy, bend), a0 = (1 - bend) / 2, a1 = 1 - a0;
      // Straight upper arm, round elbow, straight forearm; u is how far along the arm (0 shoulder, 1 wrist)
      const at = (u: number) => { if (u <= a0) return [lerp(Sx, ax, u / a0), lerp(Sy, ay, u / a0)]; if (u >= a1) return [lerp(ex, Hx, (u - a1) / a0), lerp(ey, Hy, (u - a1) / a0)]; const w = (u - a0) / (a1 - a0); return [lerp(lerp(ax, cx, w), lerp(cx, ex, w), w), lerp(lerp(ay, cy, w), lerp(cy, ey, w), w)]; };
      const seg = (u: number) => { const e2 = at(u), w = clamp((u - a0) / (a1 - a0), 0, 1), q2 = w < 1 ? at(u) : [ex, ey]; return u <= a0 ? `M${n1(Sx)} ${n1(Sy)}L${n1(e2[0])} ${n1(e2[1])}` : `M${n1(Sx)} ${n1(Sy)}L${n1(ax)} ${n1(ay)}Q${n1(lerp(ax, cx, w))} ${n1(lerp(ay, cy, w))} ${n1(q2[0])} ${n1(q2[1])}${u > a1 ? `L${n1(e2[0])} ${n1(e2[1])}` : ''}`; };
      set('as' + s, 'd', seg(1)); set('as' + s, 'stroke', d.armC || d.skin); set('as' + s, 'stroke-width', aw * 0.74);
      set('ac' + s, 'd', sl ? seg(sl) : ''); set('ac' + s, 'stroke', col); set('ac' + s, 'stroke-width', aw);
      if (d.kim) { const a1 = at(0.3), a2 = at(0.86), dr = 24; set('ak' + s, 'd', `M${n1(a1[0])} ${n1(a1[1])}L${n1(a2[0])} ${n1(a2[1])}Q${n1(a2[0] + this.swing * -0.06)} ${n1(a2[1] + dr)} ${n1(a2[0] - s * 4 + this.swing * -0.1)} ${n1(a2[1] + dr)}L${n1(a1[0] + s * 3)} ${n1(a1[1] + dr * 0.8)}Z`); set('ak' + s, 'fill', dk(d.top, 0.2)); set('ak' + s, 'stroke', dk(d.top, 0.2)); set('ak' + s, 'stroke-width', 6); set('ak' + s, 'stroke-linejoin', 'round'); }
      set('hg' + s, 'transform', `translate(${n1(Hx)} ${n1(Hy)}) rotate(${n1(a)}) scale(${s * (d.handS || 1)} ${d.handS || 1})`);
      set('hp' + s, 'transform', `rotate(${n1(-a * s)})`);
      const shp = (this.hands || {})[K] || 'm'; if (shp !== this.hs[K]) { this.hs[K] = shp; q['hh' + s].innerHTML = HAND[d.wing ? 'w' : shp](d.handC || d.skin); }
    }
  }
}

/* ---------- moves: each one changes the target pose T at time t ---------- */
export const ease = (t: number, a: number, b: number) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
export const hop = (t: number, T: Pose, at: number, dur: number, h: number) => { const pre = at - 0.16; if (t > pre && t < at) { T.sq = 0.84; T.cr = 0.5; } else if (t >= at && t < at + dur) { const u = (t - at) / dur; T.y = 4 * h * u * (1 - u); T.sq = u < 0.35 ? 1.12 : 1.03; } else if (t >= at + dur && t < at + dur + 0.12) { T.sq = 0.82; T.cr = 0.45; } };
/** Hand position that touches the chin (dx, dy move it from there). */
export const chin = (c: Toon, dx = 0, dy = 0): [number, number] => { const d = c.d, A = d.arm || 60, Sx = d.tw - (d.shIn || 5), hy = -(d.bh + (d.neckL || 0) + d.hh - 6); return [(-Sx + 8 + dx) / A, (hy + d.hh * 0.86 + 12 + dy - (-d.bh + (d.shY || 15))) / A]; };
/** A move with its length in seconds and, for a character's own move, its name. */
export const mv = (f: Move, len: number, label?: string): Move => Object.assign(f, { len, label });
export const MOVES: Record<string, Move> = {
  hello: mv((t, T, c) => { const on = t < 1.75; if (on) { c.hands.R = 'o'; T.Rx = 0.72 + Math.sin(t * 13) * 0.2; T.Ry = -0.72; T.hr = 7 + Math.sin(t * 6.5) * 2; T.lean = -3; T.br = 0.8; T.ms = 1; T.mo = t < 0.75 ? 0.55 : 0.12; T.lx = T.ly = 0; T.tail += Math.sin(t * 9); T.ear = 0.3; } if (t < 0.14) { T.sq = 0.9; } }, 2.1),
  yes: mv((t, T, c) => { hop(t, T, 0.2, 0.42, 34); hop(t, T, 0.86, 0.3, 14); if (t > 0.12 && t < 1.65) { c.hands.L = c.hands.R = 'o'; T.Lx = T.Rx = 0.62; T.Ly = T.Ry = -0.85 + Math.sin(t * 12) * 0.06; T.joy = 1; T.ms = 1.1; T.mo = 0.8; T.br = 1; T.hr = Math.sin(t * 6) * 6; T.tail += Math.sin(t * 14) * 1.2; T.ear = -0.4; } }, 1.95),
  no: mv((t, T, c) => { if (t < 1.15) { T.hr = -11; T.lean = 3; T.hx = -3; T.ba = -0.8; T.br = 0.7; T.ms = 0.12; T.mw = -0.3; T.mk = 0.9; T.lx = 0.3; T.ly = 0.1; c.hands.L = c.hands.R = 'o'; T.Lx = T.Rx = 0.72; T.Ly = T.Ry = 0.12; T.sq = 0.97; T.ear = 0.9; } else if (t < 2.3) { T.ms = 0.9; T.br = 0.6; T.hy += Math.sin((t - 1.15) * 11) * 4; T.Rx = 0.35; T.Ry = 0.05; c.hands.R = 't'; T.lx = T.ly = 0; T.low = 0.25; } }, 2.5),
  think: mv((t, T, c) => { if (t < 2.5) { [T.Rx, T.Ry] = chin(c); c.hands.R = 'm'; T.hr = 7; T.lx = -0.9; T.ly = -0.9; T.bs = 0.9; T.br = 0.1; T.ms = 0.1; T.mk = -0.8; T.mw = -0.25; T.lean = 2; T.tail += Math.sin(t * 3); T.Lx = 0.02; T.Ly = 0.62; if (t > 1.2) { T.lx = 0.8; T.hr = -5; } } else if (t < 3.3) { T.br = 1.3; T.ms = 1; T.mo = 0.5; c.hands.R = 'p'; T.Rx = 0.5; T.Ry = -0.8; T.sq = 1.05; T.lx = T.ly = 0; T.ear = -0.5; } }, 3.5),
  // Talking is mostly the face. One hand lifts for a while, then the other; a hand that is carrying something stays put.
  talk: mv((t, T, c, m) => {
    const end = m.len * (c.d.tempo || 1), u = t % 2.8, out = 1 - ease(t, end - 0.55, end - 0.15), up = ease(u, 0.1, 0.55) * (1 - ease(u, 1.9, 2.4)) * out;
    const free = (['R', 'L'] as const).filter((K) => !c.d['prop' + K]), K = free[Math.floor(t / 2.8) % (free.length || 1)];
    T.hr += Math.sin(t * 2.6) * 2 * out; T.br += 0.25 * out; T.lx *= 0.3; T.ly *= 0.3; T.lean += Math.sin(t * 1.7) * out; T.tail += Math.sin(t * 5) * 0.4;
    if (K) { T[K + 'x'] = lerp(T[K + 'x'], 0.4, up); T[K + 'y'] = lerp(T[K + 'y'], 0.22 + Math.sin(t * 5) * 0.03, up); if (up > 0.5) c.hands[K] = 'o'; }
  }, 3),
};
