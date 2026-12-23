/** The animated cast, ready to use: castEl() for one character on its own, spot() + fill() for people inside a story picture.
 *  Everyone breathes, blinks and looks around while on screen. With motion switched off (Settings, or the phone's own setting) they hold still. */
import { Toon, clamp, mv, type Mouths, type Person, type Pose } from './engine';
import { PEOPLE } from './later';
import { EXTRAS, stranger } from './extras';

export type { Mouths } from './engine';
const NS = 'http://www.w3.org/2000/svg';
export const isCast = (key: string) => key in PEOPLE || key in EXTRAS;
const look = (who: string): Person => PEOPLE[who] || EXTRAS[who] || stranger(who);

/* ---------- one clock for everyone on screen ---------- */
const live = new Map<Toon, { on: boolean; seen: number }>();
let running = false, last = 0;
const still = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const inPic = new WeakMap<Element, Toon[]>();
/** Only pictures on screen move. */
const eyes = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver((es) => {
  for (const e of es) for (const t of inPic.get(e.target) || []) { const s = live.get(t); if (s) s.on = e.isIntersecting; }
}, { rootMargin: '60px' });
function tick(now: number) {
  // About 30 pictures a second is smooth for this kind of movement and easy on a phone.
  if (now - last < 30) { requestAnimationFrame(tick); return; }
  const dt = last ? (now - last) / 1000 : 0.033; last = now;
  for (const [t, s] of live) {
    if (!t.el.isConnected) { if (s.seen < 0 || ++s.seen > 300) live.delete(t); continue; }
    if (s.seen >= 0) { s.seen = -1; if (!t.move && (!t.el.closest('.motion') || still())) { live.delete(t); continue; } }
    if (s.on) t.update(dt);
  }
  if (live.size) requestAnimationFrame(tick); else { running = false; last = 0; }
}
function start(t: Toon, svg: Element) {
  live.set(t, { on: true, seen: 0 }); inPic.set(svg, [...(inPic.get(svg) || []).filter((o) => o !== t), t]); eyes?.observe(svg);
  if (!running) { running = true; requestAnimationFrame(tick); }
}

/* ---------- a character on its own ---------- */
export type CastEl = SVGSVGElement & { play(move: string): void; say(mouths: Mouths, clock?: () => number): void };
/** A character as its own picture. move: hello, yes, no (a friendly "nearly"), think, talk or sig (their own move). size is the height in pixels. */
export function castEl(who: string, opts: { move?: string; size?: number } = {}): CastEl {
  const d = look(who), t = new Toon(d), h = height(d) + 44, w = Math.max(h * 0.72, d.bw * 2 + 70), svg = document.createElementNS(NS, 'svg') as CastEl;
  svg.setAttribute('viewBox', `${-w / 2} ${12 - h} ${w} ${h}`); svg.setAttribute('class', 'cast'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', d.name);
  if (opts.size) { svg.setAttribute('height', String(opts.size)); svg.setAttribute('width', String(Math.round((opts.size * w) / h))); }
  svg.append(t.el); svg.style.overflow = 'visible'; // tails and waving arms may reach past the edge
  const quiet = () => still() || (svg.isConnected && !svg.closest('.motion'));
  svg.play = (m) => { if (quiet()) return; t.play(m); start(t, svg); };
  svg.say = (list, clock) => { if (quiet()) return; t.say(list, clock); start(t, svg); };
  start(t, svg); if (opts.move && !still()) t.play(opts.move);
  return svg;
}

/* ---------- people inside a story picture ---------- */
export type Expr = 'smile' | 'neutral' | 'puzzled' | 'talk';
export type Stance = 'stand' | 'sit' | 'walk' | 'run' | 'bow';
export type Arms = { l?: [number, number]; r?: [number, number]; wave?: boolean; pose?: Stance; expr?: Expr; shadow?: boolean };
const height = (d: Person) => (d.leg || 0) + d.bh + (d.neckL || 0) + d.hh * 2 - (d.ov === undefined ? 6 : d.ov);
/** How high a chair seat is above the ground, as a share of a person's height. */
const SEAT = 0.145;

/** Marks where someone stands in a picture; fill() draws them when the picture is shown. Feet at (cx, ground), h tall, arm targets in picture coordinates. */
export function spot(who: string, cx: number, ground: number, h: number, a: Arms = {}): string {
  const at = (p?: [number, number]) => (p ? `${(p[0] - cx).toFixed(1)},${(p[1] - ground).toFixed(1)}` : '');
  return `<g class="toon" transform="translate(${cx.toFixed(1)} ${ground.toFixed(1)})" data-cast="${[who, h.toFixed(1), a.pose || '', a.expr || '', at(a.l), at(a.r), a.wave ? 1 : '', a.shadow === false ? 1 : ''].join(';')}"></g>`;
}
const waving = mv((t, T) => { T.Rx += Math.sin(t * 9) * 0.16; }, Infinity);
const chatting = mv((t, T, c) => { const on = Math.sin(t * 1.3) > -0.5; T.mo = on ? 0.26 + Math.sin(t * 13) * 0.12 + Math.sin(t * 8.3) * 0.14 : 0; if (on) T.hr += Math.sin(t * 2.6) * 2; if (c.d.tail) T.tail += 0.2; }, Infinity);

/** Draws everyone marked by spot() inside a picture. */
export function fill(pic: Element) {
  const seen: Record<string, number> = {};
  for (const g of pic.querySelectorAll<SVGGElement>('g[data-cast]')) {
    const [who, hs, pose, expr, l, r, wave, noShadow] = g.dataset.cast!.split(';'), h = +hs;
    // Several strangers in the same clothes (a queue, a uniform) are different people.
    const n = (seen[who] = (seen[who] || 0) + 1);
    let d = look(n > 1 && who[0] === '#' ? `${who}~${n}` : who); const full = height(d); let k = (h * 0.96 * clamp((full / 235) ** 0.35, 0.9, 1.08)) / full;
    const base: Pose = {}, r0: Pose = d.rest || {};
    if (pose === 'sit' && d.leg) {
      const shin = Math.min(d.leg, full * SEAT), lap = d.leg > 32 ? d.bot : d.top, w = d.bw - 2;
      k *= Math.sqrt((full * 0.95) / (full - d.leg + shin));
      d = { ...d, leg: shin, front: `${d.front || ''}<rect x="${-w}" y="-13" width="${w * 2}" height="19" rx="9.500" fill="${lap}"/><path d="M${-w + 7} 2.500H${w - 7}" stroke="#2A1420" stroke-opacity=".16" stroke-width="5" stroke-linecap="round"/>` };
    } else if (pose === 'walk') { d = { ...d, toe: 7 }; base.foot = 0.3; }
    else if (pose === 'run') { d = { ...d, toe: 12 }; base.foot = 0.6; base.lean = 7; base.y = 4; }
    else if (pose === 'bow') { base.lean = -22; base.hr = -9; base.lid = 0.7; base.ly = 0.8; }
    const mood = r0.ms ?? 0.7;
    if (expr === 'neutral') base.ms = Math.min(mood, 0.15);
    else if (expr === 'puzzled') { base.ms = -0.1; base.ba = -0.7; base.br = 0.4; base.hr = 6; base.mk = 0.6; }
    else if (expr === 'talk') { base.mo = 0.5; base.ms = Math.max(mood, 0.6); }
    // A hand that has something to do in the picture puts down what it usually carries.
    const aim = (s: 1 | -1, p: string) => {
      if (!p) return; const [x, y] = p.split(',').map(Number), A = d.arm || 60, K = s < 0 ? 'L' : 'R';
      base[K + 'x'] = (s * (x / k - s * (d.tw - (d.shIn || 5)))) / A; base[K + 'y'] = (y / k + (d.leg || 0) + d.bh - (d.shY || 15)) / A;
      d = { ...d, ['prop' + K]: '', ['hand' + K]: 'm' };
    };
    aim(-1, l); aim(1, r);
    if (wave && !r) { base.Rx = 0.72; base.Ry = -0.72; d = { ...d, propR: '', handR: 'o' }; } else if (wave) d = { ...d, handR: 'o' };
    const t = new Toon(d, base); t.el.setAttribute('transform', `scale(${k.toFixed(4)})`); if (noShadow) t.el.querySelector('[data-k="sh"]')?.remove();
    g.replaceChildren(t.el);
    if (wave || expr === 'talk') t.move = { f: wave ? waving : chatting, t: 0, len: Infinity, name: 'loop' };
    start(t, pic);
  }
}
