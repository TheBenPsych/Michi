/** Moves the cozy cast. A figure is a drawing whose moving parts carry data-r; every frame its act() says where they go.
 * Arms and legs are two bones each (ik), so hands reach things and feet stay on the ground. */
import { F } from './heads';

export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const ease = (t: number, a: number, b: number) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); };
/** On between a and b, easing in and out over d seconds. */
export const pulse = (t: number, a: number, b: number, d = 0.3) => ease(t, a, a + d) - ease(t, b - d, b);
export const sin = (t: number, per: number, ph = 0) => Math.sin(((t / per) + ph) * Math.PI * 2);
/** A curve through [time, value] points that repeats every per, smooth where it joins itself. */
export function loop(t: number, per: number, k: [number, number][]): number {
  const u = ((t % per) + per) % per, n = k.length; let i = n - 1; for (let j = 0; j < n; j++) if (k[j][0] <= u) i = j; else break;
  if (u < k[0][0]) i = n - 1;
  const at = (j: number): [number, number] => { const m = ((j % n) + n) % n, w = Math.floor(j / n); return [k[m][0] + w * per, k[m][1]]; };
  const b = u < k[0][0] ? -1 : i, [t0, v0] = at(b - 1), [t1, v1] = at(b), [t2, v2] = at(b + 1), [t3, v3] = at(b + 2), d = t2 - t1 || 1, s = (u - t1) / d;
  const m1 = ((v2 - v0) / (t2 - t0)) * d, m2 = ((v3 - v1) / (t3 - t1)) * d, s2 = s * s, s3 = s2 * s;
  return (2 * s3 - 3 * s2 + 1) * v1 + (s3 - 2 * s2 + s) * m1 + (-2 * s3 + 3 * s2) * v2 + (s3 - s2) * m2;
}
const f1 = (v: number) => (Math.round(v * 10) / 10).toString();
export type Mood = 'hello' | 'yes' | 'no' | 'think' | '';
export type Mouths = [number, string][];
/** What the face is doing this frame. */
export interface Look { low?: number; x?: number; y?: number; brow?: number; joy?: boolean; mouth?: string }
export type Act = (r: Rig, t: number) => void;
/** Anyone on the page's clock. */
export interface Mover { readonly svg: SVGSVGElement; step(dt: number): void }
export type Fig = SVGSVGElement & { rig: Mover; play(m: string): void; say(list: Mouths, clock?: () => number): void };
const VOWS = 'aiueo';

export class Rig {
  private parts = new Map<string, SVGElement>(); private was = new Map<string, string>(); private mos = new Map<string, SVGElement>();
  private spr = new Map<string, [number, number]>(); private shape = 'n'; private blinkAt = 1.2; private gaze: [number, number] = [0, 0]; private gazeAt = 2;
  t: number; dt = 0; mood: Mood = ''; moodT = 0; look: Look = {}; talking = 0; private lips: { list: Mouths; clock: () => number; at: number } | null = null;
  constructor(readonly k: string, readonly svg: SVGSVGElement, private act: Act, readonly seed: number) {
    this.t = seed;
    svg.querySelectorAll<SVGElement>('[data-r]').forEach((e) => this.parts.set(e.dataset.r!, e)); svg.querySelectorAll<SVGElement>('[data-mo]').forEach((e) => this.mos.set(e.dataset.mo!, e));
  }
  private set(n: string, a: string, v: string) { const key = `${n}|${a}`; if (this.was.get(key) === v) return; this.was.set(key, v); this.parts.get(n)?.setAttribute(a, v); }
  /** Puts a part at x,y, turned r degrees, scaled. */
  at(n: string, x: number, y: number, r = 0, sx = 1, sy = sx) { this.set(n, 'transform', `translate(${f1(x)} ${f1(y)})${r ? ` rotate(${f1(r)})` : ''}${sx !== 1 || sy !== 1 ? ` scale(${sx.toFixed(3)} ${sy.toFixed(3)})` : ''}`); }
  /** Turns (and stretches) a part around a point of the drawing. */
  turn(n: string, px: number, py: number, r = 0, sx = 1, sy = sx, dx = 0, dy = 0) { this.set(n, 'transform', `translate(${f1(px + dx)} ${f1(py + dy)})${r ? ` rotate(${f1(r)})` : ''}${sx !== 1 || sy !== 1 ? ` scale(${sx.toFixed(3)} ${sy.toFixed(3)})` : ''} translate(${f1(-px)} ${f1(-py)})`); }
  d(n: string, d: string) { this.set(n, 'd', d); }
  show(n: string, on: number | boolean) { this.set(n, 'opacity', (+on).toFixed(2)); }
  /** A bent arm or leg from a to b. side says which way the elbow or knee points. Gives back the elbow and the angle of the lower bone. */
  ik(n: string, ax: number, ay: number, bx: number, by: number, l1: number, l2: number, side: 1 | -1): { x: number; y: number; a: number; bx: number; by: number } {
    let dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy) || 0.01; const far = (l1 + l2) * 0.995;
    if (d > far) { bx = ax + (dx / d) * far; by = ay + (dy / d) * far; dx = bx - ax; dy = by - ay; d = far; }
    const c = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), a = Math.atan2(dy, dx) + side * Math.acos(c), x = ax + Math.cos(a) * l1, y = ay + Math.sin(a) * l1;
    this.d(n, `M${f1(ax)} ${f1(ay)}L${f1(x)} ${f1(y)}L${f1(bx)} ${f1(by)}`);
    return { x, y, a: (Math.atan2(by - y, bx - x) * 180) / Math.PI, bx, by };
  }
  /** Follows a target with a little weight: overshoots and settles. */
  sp(n: string, to: number, k = 120, c = 13): number {
    const s = this.spr.get(n); if (!s || !this.dt) { this.spr.set(n, [to, 0]); return to; }
    for (let i = 0, m = 3, h = this.dt / m; i < m; i++) { s[1] += ((to - s[0]) * k - s[1] * c) * h; s[0] += s[1] * h; }
    return s[0];
  }
  /** The head, at its own size s, nodding around its neck. */
  head(x: number, y: number, r = 0, s = 1) { this.set('hd', 'transform', `translate(${f1(x)} ${f1(y + 38 * s)}) rotate(${f1(r)}) scale(${s}) translate(0 -38)`); }
  play(m: Mood) { this.mood = m; this.moodT = 0; }
  say(list: Mouths, clock?: () => number) { const t0 = this.t; this.lips = { list, clock: clock ?? (() => this.t - t0), at: this.t }; }
  private mouth(m: string) { if (m === this.shape) return; this.shape = m; this.mos.forEach((g, k) => { g.style.display = k === m ? '' : 'none'; }); this.at('bk', 0, 0, 0); this.turn('bk', 20, 12, m === 'n' || m === 'hm' ? 0 : m === 'a' || m === 'ha' ? 11 : 7); }
  step(dt: number) {
    this.dt = dt; this.t += dt; this.look = {};
    if (this.mood) { this.moodT += dt; if (this.moodT > (this.mood === 'think' ? 3 : 1.7)) { this.mood = ''; this.moodT = 0; } }
    let lip = '';
    if (this.lips) { const at = this.lips.clock(), l = this.lips.list; if (this.t - this.lips.at > 8 || at > l[l.length - 1][0] + 0.15) this.lips = null; else { lip = 'n'; for (const [s, v] of l) if (s <= at) lip = v; } }
    this.talking = this.sp('talk', lip && VOWS.includes(lip) ? 1 : 0, 160, 18);
    this.act(this, this.t);
    // the face: a look from the act, the mood on top, and blinking in between
    const f = F[this.k], L = this.look, joy = this.mood === 'yes' || !!L.joy;
    if (this.t > this.gazeAt) { this.gazeAt = this.t + 1.4 + Math.random() * 2.6; this.gaze = Math.random() < 0.45 ? [0, 0] : [Math.random() * 5 - 2.5, Math.random() * 3 - 1.5]; }
    if (this.t > this.blinkAt + 0.24) this.blinkAt = this.t + 1.6 + Math.random() * 3.2;
    const b = this.t > this.blinkAt ? 1 - Math.abs((this.t - this.blinkAt) / 0.12 - 1) : 0;
    const low = this.sp('low', this.mood === 'no' ? Math.max(0, f.low - 0.15) : this.mood === 'hello' ? f.low * 0.5 : L.low ?? f.low, 200, 24), [, , , r] = f.eyes, drop = lerp(clamp(low), 1.06, clamp(b * 1.5)) * r * 2.1;
    this.at('lid0', 0, drop); this.at('lid1', 0, drop);
    const gx = this.sp('gx', clamp(this.mood === 'think' ? 2.5 : L.x ?? this.gaze[0], -4, 3.2), 260, 24), gy = this.sp('gy', clamp(this.mood === 'think' ? -4 : L.y ?? this.gaze[1], -4.5, 4.5), 260, 24);
    this.at('pu0', gx, gy); this.at('pu1', gx * 0.72, gy);
    this.at('brow', 0, this.sp('br', this.mood === 'no' || this.mood === 'think' ? -4 : this.mood === 'hello' ? -3 : joy ? -2 : -(L.brow ?? 0), 220, 17));
    this.set('open', 'style', joy ? 'display:none' : ''); this.set('joy', 'style', joy ? '' : 'display:none');
    this.mouth(lip && lip !== 'n' ? lip : this.mood === 'yes' ? 'ha' : this.mood === 'no' || this.mood === 'think' ? 'hm' : L.mouth ?? 'n');
  }
}

/* ---------- one clock for everyone on the page ---------- */
const live = new Map<Mover, { on: boolean; seen: boolean; gone: number }>(); let running = false, last = 0;
export const still = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const watch = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver((es) => { for (const e of es) { const s = live.get((e.target as Fig).rig); if (s) s.on = e.isIntersecting; } }, { rootMargin: '40px' });
function tick(now: number) {
  const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016); last = now;
  for (const [r, s] of live) {
    if (!r.svg.isConnected) { if (s.seen || ++s.gone > 240) { live.delete(r); watch?.unobserve(r.svg); } continue; }
    if (!s.seen) { s.seen = true; if (!r.svg.closest('.motion')) { live.delete(r); continue; } }
    if (s.on) r.step(dt);
  }
  if (live.size) requestAnimationFrame(tick); else { running = false; last = 0; }
}
/** How many are moving on screen now. */
export const lively = () => { let n = 0; for (const s of live.values()) if (s.on && s.seen) n++; return n; };
export function start(r: Mover) { live.set(r, { on: true, seen: false, gone: 0 }); watch?.observe(r.svg); if (!running && typeof requestAnimationFrame === 'function') { running = true; requestAnimationFrame(tick); } }
