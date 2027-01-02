/** The people drawn in our newer style (Nami, Mika, Kenji, Aya, Yuta, Grandma Fumi, Lin, Ryō, Haruka). Each has a file with one draw() and a set of poses;
 * here is when they take which pose: what they do while they wait, when they are busy on the path, and when you are right or not quite.
 * Springs carry them from pose to pose, so a list only says what comes next. Everyone knows the poses rest, hello, talk, crouch, up, proud and oops. */
import * as aya from './aya';
import * as fumi from './fumi';
import * as haruka from './haruka';
import * as kenji from './kenji';
import * as lin from './lin';
import * as mika from './mika';
import * as nami from './nami';
import * as ryo from './ryo';
import * as yuta from './yuta';
import { ids } from './kit';

export type Nums = Record<string, any>;
/** [when, pose], in seconds from the start of the list. */
type Beat = [number, string];
interface Acts { /** Waiting, again and again. */ idle: Beat[]; /** Busy, again and again. */ busy: Beat[]; yes: Beat[]; /** The same, for someone who was busy and has to stop first. */ stop?: Beat[]; no: Beat[]; hello?: Beat[] }
/** Where we are: pose since u, list since q, and what this person remembers. */
interface Now { pose: string; act: string; t: number; u: number; q: number; mem: Nums; near: boolean }
interface Who { draw(p: Nums): string; REST: Nums; P: Record<string, Nums>; player(): (pose: string, t: number, extra: Nums, hold: Nums) => Nums; acts: Acts;
  /** Small movements within a pose: e = where the springs should go, h = what is set at once. */ live(n: Now, e: Nums, h: Nums): void }

const g = Math.sin, PI = Math.PI, clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v)), soft = (u: number) => u * u * (3 - 2 * u);
/** A wave from the elbow, with the hand trailing behind it. */
const wave = (n: Now, e: Nums, speed: number, far: number, tilt: number, nod: number) => { const k = Math.min(1, n.u * 3), w = n.t * PI * speed; e.dBL = (e.dBL ?? 0) + g(w) * far * k; e.dAL = g(w - 0.4) * far * 0.2 * k; e.wL = g(w - 1) * far * 1.06 * k; e.tilt = tilt + g(w - 0.6) * nod; };
/** An open hand that keeps the beat of what is said. */
const beat = (n: Now, e: Nums, s: number, tilt: number, nod: number, arm = 0.3) => { const b = g(n.t * s), c = g(n.t * s * 0.5); e.tilt = tilt + b * nod; e.dBL = b * arm + c * 0.12; e.dAL = c * 0.1; e.wL = g(n.t * s - 0.9) * arm; };
/** One foot of a run, k = where in the stride: on the ground, then swinging forward. */
const stride = (k: number, near: number, far: number, high: number) => { const u = ((k % 1) + 1) % 1; if (u < 0.34) return [near - (u / 0.34) * (near + far), 0]; const v = (u - 0.34) / 0.66; return [-far + soft(v) * (near + far), g(Math.pow(v, 0.72) * PI) * high]; };

const PEOPLE: Record<string, Who> = {
  nami: { ...nami, acts: { idle: [[0, 'rest'], [6, 'look'], [7.6, 'rest'], [9, '']], busy: [[0, 'rest'], [2.6, 'look'], [4.2, 'rest'], [6, '']], yes: [[0, 'crouch'], [0.18, 'up'], [0.58, 'crouch'], [0.78, 'up'], [1.18, 'crouch'], [1.32, 'proud'], [3.2, '']], no: [[0, 'oops'], [2.3, '']] },
    live({ pose, act, t, q }, e, h) {
      const m = { ...nami.REST, ...(nami.P as Nums)[pose] };
      if (['rest', 'look', 'talk', 'proud'].includes(pose)) { const w = g(t * PI * 3) * (t % 5 < 3.4 ? 1 : 0.15); e.fan = m.fan + w * 20; e.fy = m.fy - w * 3; }
      if (pose === 'look') e.tap = Math.max(0, g(t * PI * 5)); if (pose === 'hello') e.hipx = -100 + g(t * PI * 3.8) * 20; if (pose === 'talk') e.tilt = 4 + g(t * 4) * 2.5;
      const j = act === 'yes' ? [0.28, 0.88].filter((k) => q >= k && q < k + 0.5).pop() : 0; h.splash = j ? (q - j) / 0.5 : 0;
    } },
  mika: { ...mika, acts: { idle: [[0, 'rest'], [5, 'bite'], [5.65, 'chew'], [7.2, 'rest'], [9, 'look'], [10, '']], busy: [[0, 'rest'], [1.4, 'bite'], [2.05, 'chew'], [3.7, 'look'], [4.8, '']], yes: [[0, 'crouch'], [0.2, 'up'], [0.6, 'crouch'], [0.8, 'up'], [1.2, 'crouch'], [1.34, 'proud'], [3.2, '']], no: [[0, 'oops'], [2.3, '']] },
    live({ pose, act, t, u, q, mem }, e, h) {
      if (pose === 'hello') e.hipx = -52 + g(t * PI * 4.4) * 14; if (pose === 'talk') { e.tilt = 4 + g(t * 4.4) * 3.5; e.fy = 6 + g(t * 4.4) * 9; }
      if (pose === 'bite') { if (u > 0.42) { e.mo = 0; if (!mem.bit) { mem.bit = true; mem.eaten = Math.min(2, (mem.eaten ?? 0) + 1); mem.grain = t; } } } else mem.bit = false;
      if (pose === 'chew') { e.tilt = -3 + g(t * 20) * 1.2; e.puff = 0.8 + g(t * 20) * 0.25; } h.chew = pose === 'chew' ? 0.05 + u : 0;
      if (pose === 'rest' || pose === 'look') { e.hipx = 20 + Math.cos(t * 5) * 6; e.hipy = 52 + g(t * 5) * 4; }
      const j = act === 'yes' ? [0.3, 0.92].filter((k) => q >= k && q < k + 0.6).pop() : 0; h.splash = j ? (q - j) / 0.6 : 0;
      // up goes the rice ball, and a whole one comes down
      const v = act === 'yes' ? (q - 0.87) / 0.9 : -1; if (v > 0 && v < 1) { h.oy = -600 * v * (1 - v); h.ox = 6 * g(v * PI); h.fan = v * 360; if (v > 0.5) mem.eaten = 0; } else { h.oy = h.ox = 0; if (v >= 1 && v < 1.05) h.fan = 6; }
      h.eaten = mem.eaten ?? 0; h.grain = h.eaten && t - (mem.grain ?? -9) < 4 ? 1 : 0;
    } },
  kenji: { ...kenji, acts: { idle: [[0, 'rest'], [5.5, 'watch'], [7, 'look'], [8, 'rest'], [9.5, '']], busy: [[0, 'run'], [1e9, '']], stop: [[0, 'skid'], [0.6, 'crouch'], [0.8, 'up'], [1.27, 'crouch'], [1.45, 'guts'], [3, '']], yes: [[0, 'crouch'], [0.2, 'up'], [0.67, 'crouch'], [0.85, 'guts'], [3, '']], no: [[0, 'oops'], [2.5, '']] },
    live({ pose, act, t, u, q }, e, h) {
      const CY = 0.5; h.wt = t; h.eaten = 1; h.held = pose === 'run' || (pose === 'skid' && u < 0.75) ? 1 : 0;
      if (pose === 'up' || pose === 'oops' || pose === 'hello') e.dBL = (pose === 'up' ? 0.9 : 0.45) * Math.exp(-u * 8); // arms going up fold at the elbow first
      if (pose === 'hello') wave({ t, u } as Now, e, 3.6, 0.36, 5, 1.6); if (pose === 'talk') { beat({ t } as Now, e, 5.2, 4, 2.6); e.dBR = g(t * 2.6 - 1) * 0.1; }
      if (pose === 'guts') { const k = u < 1.1 ? Math.abs(g(u * PI * 2.7)) : 0; e.dBL = k * 0.42; e.dAL = -k * 0.16; e.sq = 0.3 + k * 0.25; e.tilt = 6 - k * 3; }
      if (pose === 'oops') { e.dBL += g(t * 9) * 0.09; e.wL = g(t * 9 - 0.8) * 0.1; } if (pose === 'watch') { e.tilt = -7 + g(t * 3); e.dBL = u > 0.5 && u < 1 ? g((u - 0.5) * PI * 6) * 0.1 : 0; }
      if (pose === 'rest' || pose === 'look') { e.fan = 8 + g(t * 3) * 3; e.dBR = g(t * 2.4 - 0.8) * 0.05; e.dAL = g(t * 2.4) * 0.02; } h.tap = pose === 'watch' || pose === 'look' ? Math.max(0, g(t * PI * 7)) : 0;
      if (pose === 'run') {
        const a = stride(t / CY, 36, 42, 62), b = stride(t / CY + 0.5, 36, 42, 62), c = (t / CY) * 2 * PI, sw = g(c + 0.5); e.eL = e.eR = 1; e.hipx = 0; e.lean = 13 + g(c * 2) * 1.5; e.tilt = -5 + Math.cos(c * 2) * 2;
        Object.assign(h, { run: 1, fLx: 150 + a[0], legL: a[1], rL: 0, fRx: 172 + b[0], legR: b[1], rR: 0, y: -7 - 6 * Math.cos(c * 2 + 2.2), aL: PI / 2 + 0.25 + sw * 0.95, bL: -1.45 + g(c + 0.1) * 0.3, aR: PI / 2 - 0.25 - sw * 0.95, bR: -1.45 - g(c + 0.1) * 0.3, whoosh: Math.min(1, u * 2) });
      } else { h.run = 0; h.whoosh = act === 'busy' ? 0 : h.whoosh ?? 0; }
      const j = act === 'yes' ? [0.2, 0.85].filter((k) => q >= k).pop() : 0; h.boing = j && q - j < 1.4 ? g((q - j) * 22) * 0.45 * Math.exp(-(q - j) * 2.8) : 0;
    } },
  aya: { ...aya, acts: { idle: [[0, 'rest'], [6, 'look'], [7.2, 'rest'], [9, '']], busy: [[0, 'paint'], [3.2, 'rest'], [6.2, '']], yes: [[0, 'paint'], [1.08, 'proud'], [3.5, '']], no: [[0, 'oops'], [3, '']] },
    live({ pose, act, t, u, q, near, mem }, e, h) {
      h.near = near ? 1 : 0;
      if (pose === 'paint' && act === 'busy') { const a = bamboo(q); e.tip = a; e.ly = clamp((a[1] - 170) / 120, -1, 1); e.lean = 2 + (a[1] - 200) * 0.06; e.sq = 0.35 + Math.max(0, (a[1] - 200) * 0.009); }
      // right: the flower circle that Japanese teachers draw on perfect work
      if (pose === 'paint' && act === 'yes') { e.tip = aya.ringTip(soft(clamp((q - 0.25) / 0.75)), h.near); e.ly = -0.6; e.brow = 0.8; e.smile = 1.2; e.lean = (e.tip[0] - 280) * 0.09; e.sq = 0.2 + (e.tip[1] - 98) * 0.012; }
      // from wherever the brush was
      if (e.tip) { const k = act === 'yes' && mem.tip ? soft(clamp(q / 0.3)) : 1; if (q < 0.02) mem.from = mem.tip; if (k < 1 && mem.from) e.tip = [0, 1].map((i) => mem.from[i] + (e.tip[i] - mem.from[i]) * k); mem.tip = e.tip; } else if (q > 0.5) mem.tip = mem.from = null;
      if (pose === 'hello') { e.dBL = 0.4 * Math.exp(-u * 8); wave({ t, u } as Now, e, 3.4, 0.34, -3, 1.4); } if (pose === 'talk') beat({ t } as Now, e, 4.6, 3, 2.2, 0.28);
      if (pose === 'proud') { if (u < 0.42) { e.fy = -14; e.fx = 52; e.lid = 0.1; e.y = -10; } else if (u < 0.6) e.sq = 0.9; e.tilt = -6 + g(u * 3.2) * 2; e.hy = g(u * 6.4) * 1.5; }
      if (pose === 'oops') { if (u < 0.75) { e.ly = -1; e.brow = 0.5; e.smile = 0.2; } else { e.ly = -0.2; e.lid = 0.5; e.look = 0.3 + (u > 1.6 ? -0.9 : 0); } if (u > 0.72 && u < 0.95) { e.hy = 7; e.sq = 0.8; } }
      if (pose === 'rest') e.tilt = g(t * 1.6) * 1.4;
      h.bam = 0; if (act === 'busy') { STROKES.forEach(([s, l], i) => { if (q >= s) h.bam = i + soft(Math.min(1, (q - s) / l)); }); h.bamO = clamp((5.9 - q) * 2); } else h.bamO = 0;
      const yes = act === 'yes', sp = yes ? clamp((q - 1.13) / 0.42) : 0; h.spin = sp > 0 && sp < 1 ? PI * 2 * soft(sp) : 0; if (yes && q > 1.08 && q < 1.63) h.stand = clamp((q - 1.47) / 0.12);
      h.ring = yes && q > 0.25 ? Math.max(0.004, soft(clamp((q - 0.25) / 0.75))) : 0; h.pet = yes ? clamp((q - 1.35) / 0.6) : 0; h.ringO = yes ? clamp((3.4 - q) * 2.5) : 0;
      const k = act === 'no' ? (q - 0.45) / 0.25 : 0; h.dx = 164; h.drop = k > 0 && k < 1 ? 38 + k * k * 26 : 0; h.blot = act === 'no' && q > 0.7 ? Math.min(1, (q - 0.7) * 0.9) * clamp((3 - q) * 3) : 0;
    } },
  yuta: { ...yuta, acts: { idle: [[0, 'rest'], [5, 'raise'], [5.5, 'chop'], [5.85, 'raise'], [6.2, 'chop'], [6.6, 'rest'], [8, 'look'], [9.2, 'rest'], [10, '']], busy: [[0, 'raise'], [0.5, 'chop'], [0.85, 'raise'], [1.2, 'chop'], [1.6, 'rest'], [2.6, 'look'], [3.7, 'rest'], [4.6, '']], yes: [[0, 'crouch'], [0.22, 'up'], [0.82, 'crouch'], [1, 'proud'], [3.2, '']], no: [[0, 'oops'], [2.1, 'push'], [3.2, '']], hello: [[0, 'crouch'], [0.18, 'hello'], [2.3, '']] },
    live({ pose, act, t, u, q }, e, h) {
      h.wt = t; if (pose === 'rest') { const b = Math.abs(g(t * 3.1)); e.sq = 0.12 - b * 0.3; e.tilt = g(t * 1.55) * 3; e.dBR = g(t * 3.1) * 0.08; e.hy = -b * 1.5; } if (pose === 'look') { e.tilt = -5 + g(t * 2) * 1.5; e.look = -0.55; e.ly = 0.9; }
      if (pose === 'hello') { e.dBL = 0.35 * Math.exp(-u * 9); wave({ t, u } as Now, e, 4.6, 0.42, 5, 2.5); const hop = u < 1.26 ? Math.abs(g((u * PI) / 0.42)) : 0; e.y = -26 * hop; e.sq = hop > 0.1 ? -0.35 : 0.35; e.legL = e.legR = hop * 14; }
      if (pose === 'talk') { beat({ t } as Now, e, 6.2, 4, 3.2, 0.34); const c = g(t * 3.1); e.dBR = c * 0.2; e.sq = g(t * 6.2) * 0.14; e.lean = c * 2.5; }
      if (pose === 'proud') { const l = u < 1.5 ? Math.abs(g(u * 11)) : 0; e.hy = -l * 4; e.mo = 0.45 + l * 0.5; e.sq = 0.1 + l * 0.2; e.tilt = -5 + g(u * 4) * 2; e.dBR = g(u * 8) * 0.2; }
      if (pose === 'oops') { if (u < 0.6) { e.smile = 0; e.cap = 0; e.flop = Math.min(1, u * 2); e.lid = 0.05; e.brow = 0.9; e.mo = 0.12; e.look = 0.8; e.ly = 0.3; } else e.capr = -5 + g(u * 2) * 1.5; } if (pose === 'push') e.cap = u < 0.35 ? 0.9 : u < 0.6 ? -0.25 : 0;
      const k = act === 'yes' ? q - 0.42 : 0; h.boom = k > 0 ? k : 0; h.boomO = k > 0 ? clamp(1 - Math.max(0, k - 1.3) * 1.2) : 0;
    } },
  fumi: { ...fumi, acts: { idle: [[0, 'rest'], [5, 'look'], [6.2, 'rest'], [8, '']], busy: [[0, 'rest'], [3, 'look'], [4.2, 'rest'], [6, '']], yes: [[0, 'crouch'], [0.22, 'up'], [0.68, 'crouch'], [0.89, 'proud'], [4, '']], no: [[0, 'oops'], [3, '']] },
    live({ pose, act, t, u, q }, e, h) {
      h.wt = t; const knit = (sp: number, a: number) => { const w = t * sp; e.nA = g(w) * 0.24 * a; e.nB = g(w + 2) * 0.24 * a; e.dAL = g(w) * 0.07 * a; e.dBL = g(w - 0.6) * 0.12 * a; e.dAR = -g(w + 2) * 0.07 * a; e.dBR = -g(w + 1.4) * 0.12 * a; e.hy = g(w * 0.5) * 0.8; };
      if (pose === 'rest') { knit(9, 1); e.tilt = 2 + g(t * 1.4) * 1.6; } if (pose === 'look') knit(9, 0.8);
      if (pose === 'hello') { e.dBL = 0.35 * Math.exp(-u * 8); wave({ t, u } as Now, e, 2.7, 0.3, -4, 1.5); } if (pose === 'talk') beat({ t } as Now, e, 4.2, 3, 2.4, 0.26);
      if (pose === 'proud') { knit(26, 0.9); e.tilt = -5 + g(t * 6) * 2.5; e.lean = g(t * 3) * 2.5; e.sq = 0.1 + Math.abs(g(t * 6)) * 0.12; e.len = 1 + Math.min(0.42, u * 0.16); } // at top speed, and very pleased with herself
      if (pose === 'oops') { if (u < 0.6) { e.gl = 0; e.smile = 0.1; e.mo = 0.25; e.lid = 0.05; e.eL = 1; e.hipx = 2; e.hipy = 52; } else if (u > 2.1) { e.smile = 0.9; e.gl = 0.4; e.ly = 0; e.look = 0.2; e.tilt = -3 + g(t * 5) * 1.5; } else e.tilt = -6 + g(t * 2.4) * 1.5; }
      const k = act === 'yes' ? q - 0.34 : 0; h.pet = k > 0 ? k : 0; h.petO = k > 0 ? Math.min(1, k * 4) * clamp((3.5 - k) * 1.6) : 0;
    } },
  lin: { ...lin, acts: { idle: [[0, 'rest'], [6, 'look'], [7.4, 'rest'], [9, '']], busy: [[0, 'rest'], [2.8, 'look'], [4.2, 'proud'], [6, 'rest'], [7.6, '']], yes: [[0, 'crouch'], [0.22, 'up'], [1.42, 'crouch'], [1.56, 'proud'], [3.8, '']], no: [[0, 'oops'], [3, '']] },
    live({ pose, act, t, u, q }, e, h) {
      h.wt = t; if (pose === 'rest') { e.lt = g(t * 1.3) * 10; e.tilt = -2 + g(t * 1.5) * 1.8; e.la = -0.06 + g(t * 1.3 - 0.5) * 0.03; } // she twirls the leaf a little while she waits
      if (pose === 'look') { e.lt = g(u * 5) * 16; e.look = u > 0.8 ? -0.7 : 0.8; }
      if (pose === 'hello') { e.dBL = 0.4 * Math.exp(-u * 8); wave({ t, u } as Now, e, 3.7, 0.38, -5, 2); e.lt = g(t * 3) * 8; } if (pose === 'talk') { beat({ t } as Now, e, 5, 3, 2.5); e.lt = g(t * 2.5) * 7; }
      // up in a jump, then slowly down under the leaf
      if (pose === 'up') { e.dBL = 0.95 * Math.exp(-u * 8); const k = clamp((u - 0.3) / 0.85); e.y = -74 * (1 - soft(k) * 0.92); if (u > 0.3) { e.lean = g(u * 6) * 5; e.la = -0.5 + g(u * 6 - 0.5) * 0.12; e.legL = 30 + g(u * 13) * 16; e.legR = 34 - g(u * 13) * 16; e.sq = -0.3; e.dBL += -0.1 + g(u * 9) * 0.15; } }
      if (pose === 'crouch' && q > 1) e.dBL = 0.9 * Math.exp(-u * 7);
      if (pose === 'proud') { e.tilt = 6 + g(u * 3) * 2; e.bloom = 1 + g(u * 4) * 0.05; e.lt = g(u * 3) * 9; e.hy = g(u * 6) * 1.3; }
      // one big drop, right past the leaf
      if (pose === 'oops') { if (u < 0.5) Object.assign(e, { wet: 0, lid: 0.05, ly: -0.9, look: 0.1, brow: 1, smile: 0.3, mo: u > 0.3 ? 0.3 : 0, sq: 0 }); else if (u < 1.05) Object.assign(e, { lid: 1, sq: 0.9, hy: 5 }); else { e.look = u > 1.9 ? 0.5 : -0.35; e.ly = u > 1.9 ? -0.5 : 0.3; e.hy = 2; e.tilt = g(t * 14) * (u > 1.5 && u < 1.9 ? 3.5 : 0); } }
      const k = act === 'no' ? (q - 0.34) / 0.17 : 0; h.fall = k > 0 && k < 1 ? k : 0; h.fxx = 167; h.fyy = -8 + k * k * 40; h.pour = act === 'no' && q > 0.5 && q < 1.15 ? (q - 0.5) / 0.65 : 0;
    } },
  ryo: { ...ryo, acts: { idle: [[0, 'rest'], [6, 'look'], [7.3, 'rest'], [9, '']], busy: [[0, 'rest'], [2.4, 'look'], [3.7, 'rest'], [5, 'crouch'], [5.2, 'mie'], [6.9, 'rest'], [8.4, '']], yes: [[0, 'crouch'], [0.2, 'swing'], [1.47, 'up'], [1.8, 'mie'], [3.7, 'proud'], [4.7, '']], no: [[0, 'oops'], [3.4, '']] },
    live({ pose, act, t, u, q }, e, h) {
      // right: two full turns of the mane, each part after the one before it, as in the kabuki lion dance
      const turn = (v: number) => (act === 'yes' ? soft(clamp((v - 0.17) / 1.25)) * PI * 4 : 0), no = act === 'no', ss = (v: number) => soft(clamp(v)); h.spa = (i: number) => turn(q - i * 0.013);
      if (pose === 'rest') { e.tilt = -2 + g(t * 1.4) * 1.6; e.hy = g(t * 2.4) * 0.8; } if (pose === 'look') { e.tilt = u < 0.25 ? 9 : -10 + Math.min(5, u * 5); e.lean = u < 0.25 ? 4 : -3; e.look = u > 0.7 ? -0.6 : 0.9; }
      if (pose === 'hello') { const w = t * PI * 3.5, k = Math.min(1, u * 3); e.dBR = g(w) * 0.36 * k; e.dAR = g(w - 0.4) * 0.07 * k; e.wR = g(w - 1) * 0.36 * k; e.tilt = 6 + g(w - 0.6) * 2; }
      if (pose === 'talk') { const b = g(t * 4.6), c = g(t * 2.3); e.tilt = -3 + b * 3; e.dBR = b * 0.3 + c * 0.14; e.dAR = c * 0.12; e.wR = g(t * 4.6 - 0.9) * 0.3; e.brow = 0.6 + c * 0.4; }
      if (pose === 'swing') { const a = turn(q + 0.05); e.hx = -g(a) * 9; e.hy = Math.cos(a) * 7; e.tilt = g(a) * 13; e.lean = -g(a) * 6; e.sq = 0.9 + Math.cos(a) * 0.15; }
      if (pose === 'mie') { const k = Math.exp(-u * 3.2); e.tilt = -8 - Math.cos(u * 13) * 12 * k; e.hx = g(u * 13) * 7 * k; e.lid = u < 0.35 ? 0.5 : 0.1; e.cross = u < 0.35 ? 0 : 1; e.sq = 1.15 + 0.7 * Math.exp(-u * 9); e.wR = u > 0.35 ? g(u * 38) * 0.05 * Math.exp(-(u - 0.35) * 3) : 0; }
      if (pose === 'proud') { e.tilt = 5 + g(u * 4) * 2; e.hy = g(u * 7) * 1.3; } const hit = pose === 'mie' ? (u - 0.05) / 0.5 : 0; h.hit = hit > 0 && hit < 1 ? hit : 0;
      // not quite: the mane lands in front of his face; two puffs, then he tosses it back
      if (pose === 'oops') { const a = ss((u - 1.15) / 0.12) * (1 - ss((u - 1.5) / 0.2)), b = ss((u - 2) / 0.12) * (1 - ss((u - 2.55) / 0.2)), back = u > 2.85; e.tilt = u < 0.2 ? -12 : u < 0.55 ? 11 : back ? (u < 3 ? 12 : -4) : 2; e.lean = u < 0.2 ? -5 : u < 0.55 ? 7 : back ? (u < 3 ? 6 : -2) : 0; e.hy = u < 0.2 ? 0 : u < 0.55 ? 8 : 3 - 5 * (a + b); e.sq = 0.4 - 0.3 * (a + b) + (u > 0.2 && u < 0.5 ? 0.5 : 0); e.lid = b > 0.2 ? 0.1 : 0.3; e.look = b > 0.2 ? 0.5 : 0.3; }
      h.puff = no && q > 1.1 && q < 1.7 ? g(((q - 1.1) / 0.6) * PI) * 0.6 : no && q > 1.95 && q < 2.75 ? g(((q - 1.95) / 0.8) * PI) * 1.25 : 0; h.flop = (i: number) => (no ? ss((q - 0.2 - i * 0.013) / 0.36) * (1 - ss((q - 2.95 - i * 0.013) / 0.36)) : 0);
    } },
  haruka: { ...haruka, acts: { idle: [[0, 'rest'], [5.6, 'look'], [7.2, 'rest'], [9, '']], busy: [[0, 'rest'], [2.4, 'look'], [4, 'snap'], [5.1, 'proud'], [6.8, 'rest'], [8.4, '']], yes: [[0, 'crouch'], [0.22, 'up'], [0.8, 'crouch'], [1, 'snap'], [2.1, 'proud'], [4.1, '']], no: [[0, 'oops'], [3.2, '']] },
    live({ pose, act, t, u, q }, e, h) {
      if (pose === 'rest') { e.tilt = -2 + g(t * 1.5) * 1.8; e.ct = g(t * 1.5 - 0.6) * 2.5; e.pin = g(t * 1.9) * 3; } if (pose === 'look') { e.ly = -0.95 + u * 1.1; e.look = -0.2 - Math.min(0.6, u * 0.5); e.tilt = -7 - u * 2; }
      if (pose === 'hello') { wave({ t, u } as Now, e, 3.6, 0.37, -5, 2); e.ct = g(t * PI * 3.6 - 0.8) * 2.5; } if (pose === 'talk') { beat({ t } as Now, e, 4.9, 3, 2.6); e.ct = g(t * 2.45) * 3; }
      if (pose === 'up') e.pin = -26 + g(u * 22) * 10; if (pose === 'snap') { e.hy = u > 0.42 && u < 0.52 ? 3 : 0; e.lid = u > 0.1 && u < 0.5 ? 0.3 : 0.06; e.brow = u > 0.5 ? 1 : 0.4; e.mo = u > 0.5 ? 0.5 : 0; }
      // the print slides out, and she has a look at it
      if (pose === 'proud') { const see = u > 0.5 && u < 1.2; e.print = u < 0.25 || act === 'hop' ? 0 : 1; e.look = see ? 0.5 : 0.3; e.ly = see ? 0.6 : 0; e.lid = see ? 0.3 : 0.5; e.tilt = 6 + g(u * 3) * 2; e.hy = g(u * 6) * 1.3; e.ct = -6 + g(u * 3) * 4; }
      // a leaf lands on her nose, it tickles, and she sneezes
      if (pose === 'oops') {
        if (u < 0.85) Object.assign(e, { ly: -0.9 + Math.max(0, u - 0.3) * 1.2, look: 0, brow: 0.9, smile: -0.2, lid: 0.08 }); else if (u < 1.5) Object.assign(e, { cross: 1, brow: 0.25, smile: -0.6, tilt: g(u * 16) * 1.2 });
        else if (u < 2) { const k = (u - 1.5) / 0.5; Object.assign(e, { cross: 1 - k, lid: 0.3 + k * 0.65, mo: 0.25 + k * 0.6, lean: -5 * k - 2, hy: -7 * k, tilt: -7 * k, sq: -0.4 * k, brow: 1, hipy: 56 }); }
        else if (u < 2.3) Object.assign(e, { lid: 1, mo: 0.75, lean: 14, hy: 14, tilt: 10, sq: 1.3, brow: 0, pin: 40, fl: 0.8 }); else Object.assign(e, { lid: u < 2.5 ? 1 : 0.4, look: u < 2.7 ? -0.5 : 0.4, brow: 0.35, smile: -0.3, tilt: g(u * 9) * 4 * Math.exp(-(u - 2.3) * 2.4) });
      }
      h.lv = leaves(t, act === 'yes' ? q - 0.25 : 0);
      h.nose = act !== 'no' || q <= 0.05 || q > 2.5 ? null : q < 0.85 ? [g((0.85 - q) * 8) * 34 * (1 - q / 0.85), -190 * (1 - soft(q / 0.85) * 0.55 - (q / 0.85) * 0.45), g((0.85 - q) * 8) * 40] : q < 2.02 ? [q > 1.5 ? g(q * 40) : 0, 0, q > 1.5 ? g(q * 40) * 5 : 0] : [(q - 2.02) * 620, 40 * (q - 2.02) - 60 * g((q - 2.02) * 6), (q - 2.02) * 900];
      const k = pose === 'snap' ? (u - 0.41) / 0.32 : 0; h.flash = k > 0 && k < 1 ? k : 0;
    } },
};
/** Haruka's maple leaves, [x, y, size, turn, colour, how clear]: now and then one rocks down behind her, and b seconds after a right answer a dozen burst out. */
function leaves(t: number, b: number): number[][] {
  const out: number[][] = [], n = Math.floor(t / 6), u = (t % 6) / 4.3; if (u < 1) out.push([(n % 2 ? 64 : 256) + g(u * 9) * 26, -40 + u * 440, 15, g(u * 9 + 1) * 40 + u * 90, n % 3, Math.min(1, u * 8, (1 - u) * 7)]);
  if (b > 0 && b < 3.4) for (let i = 0; i < 12; i++) { const a = -PI / 2 + (i - 5.5) * 0.42 + 0.1 * g(i * 7), far = (150 + 40 * g(i * 5 + 1)) * (1 - Math.exp(-b * 3.2)), d = Math.max(0, b - 0.35), o = Math.min(1, b * 9, (3.4 - b - i * 0.06) * 2); if (o > 0) out.push([162 + Math.cos(a) * far * 1.12 + g(b * 3.2 + i) * 14 * Math.min(1, b), 190 + g(a) * far + d * d * 16 + d * 42, 13 + 5 * g(i * 3), (i % 2 ? 1 : -1) * b * 150 * Math.exp(-b * 0.5) + i * 40, i % 3, o]); }
  return out;
}
/** Aya's bamboo: when each stroke starts and how long it takes, and where the tip of the brush is. */
const STROKES: [number, number][] = [[0.4, 0.38], [0.88, 0.38], [1.36, 0.38], [1.94, 0.18], [2.28, 0.18], [2.6, 0.18], [2.9, 0.18]];
function bamboo(t: number): number[] {
  const mix = (a: number[], b: number[], u: number) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], B = aya.BAM as number[][];
  for (let i = 0; i < STROKES.length; i++) { const [s, l] = STROKES[i], a = B[i].slice(0, 2), b = B[i].slice(2); if (t < s) { const from = i ? STROKES[i - 1][0] + STROKES[i - 1][1] : 0, u = clamp((t - from) / (s - from)), p = mix(i ? B[i - 1].slice(2) : [290, 300], a, soft(u)); p[0] -= i ? 6 * g(PI * u) : 0; return p; } if (t < s + l) return mix(a, b, soft((t - s) / l)); }
  return B[6].slice(2);
}
const HELLO: Beat[] = [[0, 'hello'], [2.1, '']], THINK: Beat[] = [[0, 'think'], [3, '']], TALK: Beat[] = [[0, 'talk'], [1e9, '']];
/** A hop from stone to stone: the page moves them, so the jump itself stays on the spot. */
const HOP: Beat[] = [[0, 'crouch'], [0.16, 'up'], [0.56, 'crouch'], [0.72, 'proud'], [2, '']];
/** A big bite and a good chew (Mika). */
const EAT: Beat[] = [[0, 'look'], [0.2, 'bite'], [0.9, 'chew'], [2.4, '']];
/** How wide the mouth opens for each vowel. */
const OPEN: Record<string, number> = { a: 0.95, e: 0.55, i: 0.35, o: 0.72, u: 0.3 };
export const DRAWN = Object.keys(PEOPLE);
export type Pose = 'do' | 'stand' | 'bust';
/** What part of the drawing each use shows: [x, y, width, height]. The floor is at 408. */
const VIEW: Record<Pose, [number, number, number, number]> = { stand: [4, -42, 312, 472], do: [-60, -6, 440, 426], bust: [18, -14, 288, 294] };
/** The two small ones sit lower, so their badge looks lower too. Lin needs room for her flower. */
const SMALL: Record<string, [number, number, number, number]> = { yuta: [26, 44, 268, 273], fumi: [30, 58, 260, 265], lin: [8, -34, 312, 318] };
export const viewOf = (k: string, pose: Pose) => { const [x, y, w, h] = (pose === 'bust' && SMALL[k]) || VIEW[pose]; return [pose === 'do' && k === 'aya' ? x + 50 : x, y, w, h].join(' '); };

/** One person on the page, without the page: step() moves them on, draw() gives their picture. */
export class Person {
  private who: Who; private next: ReturnType<Who['player']>; private act: string; private list: Beat[]; private q = 0; private pose = 'rest'; private since = 0; private mem: Nums = {}; private last: Nums = {}; private blink: number; private owed = 0; private hush = 0;
  /** The vowel being said, or '' for a closed mouth; undefined when nothing is said. */ mouth: string | undefined;
  constructor(readonly k: string, private use: Pose, public t = 0) {
    this.who = PEOPLE[k]; this.next = this.who.player(); this.act = this.calm; this.list = this.who.acts[this.calm]; this.blink = t + 1 + Math.random() * 3; for (let i = 0; i < 30; i++) this.tick();
  }
  private get calm(): 'busy' | 'idle' { return this.use === 'do' ? 'busy' : 'idle'; }
  play(m: string) { const a = this.who.acts, l = ({ yes: (this.use === 'do' && a.stop) || a.yes, no: a.no, hello: a.hello ?? HELLO, think: THINK, hop: HOP, eat: this.who.P.bite ? EAT : THINK } as Record<string, Beat[]>)[m]; if (l) this.go(m, l); }
  private go(act: string, list: Beat[]) { this.act = act; this.list = list; this.q = 0; this.pose = ''; }
  /** Moves on by dt seconds, in steps of a 60th. Says if anything changed. */
  step(dt: number): boolean { this.owed = Math.min(this.owed + dt, 0.07); let any = false; while (this.owed >= 1 / 61) { this.owed -= 1 / 60; this.tick(); any = true; } return any; }
  private tick() {
    const d = 1 / 60; this.t += d; this.q += d;
    if (this.mouth !== undefined) { this.hush = 0.4; if (this.act === this.calm) this.go('talk', TALK); } else if ((this.hush -= d) < 0 && this.act === 'talk') this.go(this.calm, this.who.acts[this.calm]);
    if (this.q >= this.list[this.list.length - 1][0]) { this.go(this.calm, this.who.acts[this.calm]); }
    let pose = this.list[0][1], at = 0; for (const [s, p] of this.list) if (this.q >= s) { pose = p; at = s; } if (pose !== this.pose || at !== this.since) { this.pose = pose; this.since = at; }
    const e: Nums = {}, h: Nums = { walk: 0 }, m = { ...this.who.REST, ...this.who.P[pose] }, n: Now = { pose, act: this.act, t: this.t, u: this.q - at, q: this.q, mem: this.mem, near: this.use === 'stand' };
    e.sq = m.sq + g(this.t * 2.4) * 0.06; if (pose === 'think') Object.assign(e, { look: 0.7, ly: -1, tilt: -6 + g(this.t * 2), brow: 0.8, smile: 0.3 });
    this.who.live(n, e, h); if (this.act === 'hop' && pose === 'up') e.y = -14;
    if (this.mouth !== undefined) e.mo = OPEN[this.mouth] ?? 0; else if (pose === 'talk') e.mo = 0;
    if (this.t > this.blink) { e.lid = 1.25; if (this.t > this.blink + 0.1) this.blink = this.t + 1.6 + Math.random() * 3; }
    // a run starts from where the feet are
    if (h.run) { const k = clamp(n.u / 0.25); if (k < 1 && this.last.fLx !== undefined) for (const x of ['fLx', 'fRx', 'legL', 'legR', 'y', 'aL', 'bL', 'aR', 'bR']) h[x] = this.last[x] + (h[x] - this.last[x]) * k; }
    this.last = this.next(this.who.P[pose] ? pose : 'rest', this.t, e, h);
  }
  draw(name: string) { ids(name); return this.who.draw(this.last); }
  /** For tests: every number of this moment. */ get now(): Nums { return this.last; }
}
