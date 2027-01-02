/** Shiru the tanuki: how he is drawn and how he moves. He shows up through src/shiru.ts, and his face is the logo (src/logo.ts).
 * How he is built: one bright colour and its darker tone; the ears belong to the outline; tall eyes rest on pale cheeks; an eyelid CUTS the eye
 * (a clip), it is never painted over it. He changes shape badly: whatever he turns into keeps his face, ears, leaf and tail. */
import { start, still, type Fig } from './cozy/rig';

const B = '#FF9F2E', D = '#B9571B', E = '#E57F14', L = '#FFC067', C = '#FFEBC4', K = '#3D1D10', F = '#8A3F14', BLUE = '#5DBDF2';
type Mouth = 'smile' | 'open' | 'flat' | 'sad' | 'o';
type Shape = 'pot' | 'rice' | 'fuji';
/** Every number here runs on its own spring. aL and aR: degrees a paw is lifted out to the side (negative = in over the belly). top, ta: upper eyelid and its slant; low: cheeks pushing up. */
const REST = { y: 0, x: 0, rot: 0, sq: 0, aL: 8, aR: 8, leaf: 0, tail: 0, leafS: 1, tailS: 1, top: 0, ta: 0, low: 0, px: 0, py: 0, pr: 1, wet: 0, fl: 0 };
type Num = typeof REST; type Key = keyof Num;
const SPRING: Record<Key, [number, number]> = { y: [300, 20], x: [120, 16], rot: [150, 11], sq: [330, 13], aL: [210, 13], aR: [210, 13], leaf: [130, 6], tail: [70, 6], leafS: [260, 12], tailS: [240, 13], top: [420, 34], ta: [250, 24], low: [380, 30], px: [260, 24], py: [260, 24], pr: [260, 20], wet: [90, 18], fl: [200, 14] };
/** What he wants to do at a moment. back, over: pictures behind and in front of him; held: in his right paw, drawn upright from (0, 0). */
type Want = Partial<Num> & { m?: Mouth; shut?: -1 | 0 | 1; shape?: Shape; back?: string; over?: string; held?: string };

const f = (n: number) => +n.toFixed(2);
const line = (d: string, c: string, w: number) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
const up = (y: number, s: string) => `<g transform="translate(0 ${-y})">${s}</g>`;
const LEAF = '<path d="M0 2C-4 -18 -20 -34 -46 -34C-44 -10 -24 4 0 2Z" fill="#8BDB3E"/><path d="M0 2C0 -16 14 -28 38 -26C36 -6 20 6 0 2Z" fill="#58B824"/>';
const BODY = 'M150 32C134 32 124 30 114 24C102 -2 56 0 52 38C50 54 53 72 51 90C48 110 51 160.5 51 186.5C51 246 96.5 266 150 266S249 246 249 186.5C249 160.5 252 110 249 90C247 72 250 54 248 38C244 0 198 -2 186 24C176 30 166 32 150 32Z';
const MASK = 'M150 132C138 104 104 98 82 122C64 142 54 168 62 186C74 204 130 190 150 168C170 190 226 204 238 186C246 168 236 142 218 122C196 98 162 104 150 132Z';
const CHEEKS = 'M150 156C130 156 110 171 88 168C68 165 56 182 70 197C92 218 128 214 150 208C172 214 208 218 230 197C244 182 232 165 212 168C190 171 170 156 150 156Z';
const SHAPES: Record<Shape, string> = {
  pot: '<path d="M84 104C92 40 208 40 216 104" fill="none" stroke="#C98A2B" stroke-width="13"/><path d="M70 236L18 150C8 142 -2 132 8 122L42 124C56 150 76 160 90 170Z" fill="#14A98F"/><path d="M150 104C80 104 36 144 36 194C36 244 84 266 150 266S264 244 264 194C264 144 220 104 150 104Z" fill="#1FD6B5"/><ellipse cx="150" cy="108" rx="62" ry="14" fill="#7BF0DC"/>',
  rice: '<path d="M150 64C124 64 112 84 98 110L44 214C30 244 46 266 78 266H222C254 266 270 244 256 214L202 110C188 84 176 64 150 64Z" fill="#F4FAFF"/><path d="M108 226H192V266H108Z" fill="#1F4A3C"/>',
  fuji: '<path d="M112 32Q150 16 188 32L274 232Q282 266 250 266H50Q18 266 26 232Z" fill="#4C8DF6"/><path d="M112 32Q150 16 188 32L222 111L196 98L174 118L150 98L126 118L104 98L78 111Z" fill="#F4FAFF"/>',
};
const PHONES = '<rect x="28" y="70" width="32" height="62" rx="16" fill="#7B57F0"/><rect x="240" y="70" width="32" height="62" rx="16" fill="#7B57F0"/>', BAND = line('M46 100C30 -30 270 -30 254 100', '#9B7BFF', 14);
const BOOK = '<path d="M72 214Q72 206 80 206Q124 204 150 218Q176 204 220 206Q228 206 228 214V266Q228 274 220 274Q176 272 150 284Q124 272 80 274Q72 274 72 266Z" fill="#FF6B5E"/><path d="M150 218Q176 204 220 206Q228 206 228 214V266Q228 274 220 274Q176 272 150 284Z" fill="#E64D43"/><path d="M104 226V248Q104 258 114 257Q123 255 126 247" fill="none" stroke="#FFEBC4" stroke-width="7" stroke-linecap="round"/>';
const SPARK = '<path d="M34 20l10 12-10 12-10-12z" fill="#FFD84D"/><path d="M276 0l12 14-12 14-12-14z" fill="#FF9FB2"/><path d="M290 56l7 9-7 9-7-9z" fill="#8FE3FF"/><path d="M18 70l7 9-7 9-7-9z" fill="#8FE3FF"/>';
const DRUM = `<g stroke="#FFD84D" stroke-width="7" stroke-linecap="round"><path d="M26 156L10 148M24 180H6M274 156L290 148M276 180H294"/></g>`;
/** The flower circle teachers draw on good work. */
const FLOWER = `<g transform="rotate(12)">${line('M0 6V-50', '#58B824', 8)}<g transform="translate(0 -70)">${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<circle cx="0" cy="-25" r="13.5" fill="#FF6B5E" transform="rotate(${i * 45})"/>`).join('')}<circle r="26" fill="#FFEBC4"/>${line('M0 2A4.5 4.5 0 1 1 4.5 -2A12 12 0 1 1 -11 -7', '#E64D43', 6)}</g></g>`;

function eye(s: 1 | -1, p: Num, shut: number, id: string) {
  const x = 150 + s * 31, y = 142;
  if (shut) { const a = y + (shut > 0 ? 8 : 0); return line(`M${x - 18} ${a}Q${x} ${y + (shut > 0 ? -16 : 18)} ${x + 18} ${a}`, C, 8); }
  const top = Math.max(0, Math.min(0.9, p.top)), low = Math.max(0, Math.min(0.6, p.low));
  const t = y - 33 + top * 62 - (top < 0.02 ? 30 : 0), b = y + 33 - low * 62, a = s * p.ta * 0.5;
  return `<clipPath id="${id}"><path d="M${x - 31} ${f(t - a)}L${x + 31} ${f(t + a)}V${f(b)}Q${x} ${f(b + 20 - Math.min(1, low * 12) * 30)} ${x - 31} ${f(b)}Z"/></clipPath><g clip-path="url(#${id})"><rect x="${x - 27}" y="111" width="54" height="62" rx="27" fill="#fff"/>` +
    `<g transform="translate(${f(x - s * 5 + p.px)} ${f(145 + p.py)}) scale(${f(p.pr)})"><rect x="-16" y="-20" width="32" height="40" rx="16" fill="${K}"/><circle cx="-6" cy="-9" r="8" fill="#fff"/><circle cx="7" cy="9" r="5" fill="#fff" opacity="${p.wet > 0.3 ? 1 : 0}"/></g>` +
    (p.wet > 0.05 ? `<path d="M${x - 29} 155Q${x - 14} 149 ${x} 155T${x + 29} 154C${x + 30} 186 ${x - 30} 186 ${x - 29} 155Z" fill="${BLUE}" opacity="${f(Math.min(1, p.wet))}"/>` : '') + '</g>';
}
const MOUTH: Record<Mouth, string> = {
  smile: line('M139 186Q150 196 161 186', K, 5), flat: line('M141 189H159', K, 5), sad: line('M140 193Q150 182 160 193', K, 5), o: '<ellipse cx="150" cy="194" rx="8" ry="10" fill="#7A1F2B"/>',
  open: '<path d="M134 183H166Q168 210 150 210T134 183Z" fill="#7A1F2B" stroke="#7A1F2B" stroke-width="3" stroke-linejoin="round"/><path d="M140 203Q150 193 160 203Q156 210 150 210T140 203Z" fill="#FF8FA3"/>',
};
const paw = (s: 1 | -1, a: number, held = '') => { const x = 150 + s * 77; return `<g transform="rotate(${f(-s * a)} ${x} 168.5)">${held ? `<g transform="translate(${x} 212) rotate(${f(s * a)})">${held}</g>` : ''}<path d="M${x - 15} 166.5a15 15 0 0 1 30 0V213a15 15 0 0 1-30 0Z" fill="${D}"/></g>`; };
const ears = `<circle cx="84" cy="84" r="15" fill="${D}"/><circle cx="216" cy="84" r="15" fill="${D}"/>`;
const face = (p: Num, w: Want, id: string) => eye(-1, p, w.shut ?? 0, `${id}l`) + eye(1, p, w.shut ?? 0, `${id}r`) + `<path d="M135 168Q150 159 165 168Q167 181 150 183Q133 181 135 168Z" fill="${K}"/>${MOUTH[w.m ?? 'smile']}`;
const fur = `<path d="${MASK}" fill="${D}"/><path d="${CHEEKS}" fill="${C}"/>`;

/** One picture of him, in a 300 wide space with the floor at 276. */
export function tanuki(w: Want = {}, id = 'tk', p: Num = { ...REST, ...w }): string {
  const s = w.shape, sq = p.sq, leaf = Math.max(0, p.leafS), tail = Math.max(0, p.tailS);
  const head = (x: string) => (s ? x : up(50, x));
  return `<rect x="76" y="276" width="148" height="13" rx="6.5" fill="#071016" opacity=".3"/>` +
    `<g transform="translate(${f(p.x)} ${f(p.y)}) rotate(${f(p.rot)} 150 264) translate(150 268) scale(${f(1 + sq)} ${f(1 - sq)}) translate(-150 -268)">${w.back ?? ''}` +
    `<g transform="translate(${s ? 200 : 185} 250) scale(${f(tail)}) translate(-200 -250) rotate(${f(p.tail)} 226 250)"><clipPath id="${id}t"><path d="M200 262C262 276 328 244 326 182C325 140 278 134 270 168C264 200 238 216 200 214Z"/></clipPath><g clip-path="url(#${id}t)"><path d="M190 120H340V280H190Z" fill="${E}"/><path d="M250 120H340V176L258 160ZM262 186L324 214L306 246L246 206Z" fill="${D}"/></g></g>` +
    [1, -1].map((k) => `<rect x="${130 - k * 32}" y="252" width="40" height="22" rx="11" fill="${F}" transform="rotate(${f(k * p.fl)} ${150 - k * 32} 262)"/>`).join('') +
    (s ? `<circle cx="84" cy="88" r="32" fill="${B}"/><circle cx="216" cy="88" r="32" fill="${B}"/>${ears}${SHAPES[s]}` : `<path d="${BODY}" fill="${B}"/><clipPath id="${id}b"><path d="${BODY}"/></clipPath><g clip-path="url(#${id}b)"><ellipse cx="150" cy="250" rx="53.5" ry="69.5" fill="${L}"/>${up(50, ears)}</g>`) +
    head(`${fur}${face(p, w, id)}<g transform="translate(150 ${s === 'fuji' ? 28 : 84}) rotate(${f(p.leaf)}) scale(${f(leaf)})">${LEAF}</g>`) +
    `${s ? '' : paw(-1, p.aL) + paw(1, p.aR, w.held)}${w.over ?? ''}</g>`;
}
/** His face for the logo: head and shoulders in a 300 wide space, running off the bottom edge. mono: shapes only, white with the face cut out in black. */
export function tanukiFace(mono = false): string {
  const s = `<path d="${BODY}" fill="${B}"/><path d="M51 180H249V330H51Z" fill="${B}"/>${up(50, `${ears}${fur}${face(REST, { m: 'open' }, 'logo')}<g transform="translate(150 84)">${LEAF}</g>`)}<ellipse cx="150" cy="270" rx="56" ry="81" fill="${L}"/>`;
  return mono ? s.replace(/#[0-9A-Fa-f]{6}|#fff/g, (c) => ([D, K, '#7A1F2B'].includes(c) ? '#000' : '#fff')) : s;
}

/* ---------- what he does ---------- */
const TAU = Math.PI * 2, sin = Math.sin, on = (t: number, a: number, b: number) => t >= a && t < b;
const idle = (t: number): Want => ({ sq: 0.014 * sin(t * 3.4), tail: 5 * sin(t * 2.6), shut: on(t % 3.7, 2.6, 2.7) ? -1 : 0 });
/** A cloud of smoke at second a, which hides him while he changes. */
function puff(t: number, a: number) {
  const q = (t - a) / 0.55; if (q < -0.18 || q > 1) return '';
  const o = q < 0 ? (q + 0.18) / 0.18 : 1, r = 62 * (q < 0 ? o : 1 - q * 0.95), d = q < 0 ? 64 * o : 64 + 120 * (1 - (1 - q) ** 3);
  return (q < 0.12 ? `<circle cx="150" cy="145" r="${f(122 * o)}" fill="#fff"/>` : '') + [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => `<circle cx="${f(150 + Math.cos((i * TAU) / 9) * d)}" cy="${f(140 + sin((i * TAU) / 9) * d * 1.2)}" r="${f(Math.max(0, r))}" fill="${i % 2 ? '#DCEAF5' : '#fff'}"/>`).join('');
}
const grow = (q: number, s: string) => `<g opacity="${f(Math.max(0, 1 - q * q))}" transform="translate(150 ${f(150 - 26 * q)}) scale(${f(0.8 + 0.35 * q)}) translate(-150 -150)">${s}</g>`;
/** Crouch, jump with both paws up, land. Starts at a, lasts 1.9 s. */
function jump(t: number, a: number): Want | null {
  const u = t - a;
  if (on(u, 0, 0.22)) return { sq: 0.13, py: 4, low: 0.1, aL: 16, aR: 16 };
  if (on(u, 0.22, 0.65)) return { y: -58, sq: -0.12, aL: 135, aR: 135, fl: 34, m: 'open', low: 0.26 };
  if (on(u, 0.65, 1.9)) return { m: 'open', low: 0.3, aL: 120 + 14 * sin(t * 18), aR: 120 - 14 * sin(t * 18), tail: 20 * sin(t * 11), sq: 0.04 * sin(t * 18) };
  return null;
}
/** Drumming on his own belly, as tanuki do in old songs. */
function drum(t: number): Want {
  const l = Math.floor(t / 0.2) % 2, q = (t % 0.2) / 0.2;
  return { m: 'open', shut: 1, aL: l ? -58 : -22, aR: l ? -22 : -58, rot: l ? 7 : -7, y: q < 0.5 ? -9 : 0, sq: l ? 0.05 : -0.03, fl: l ? 18 : -18, tail: l ? 20 : -20, over: `<g opacity="${f(1 - q)}">${DRUM}</g>` };
}
const wave = (t: number): Want => ({ m: 'open', aR: 132 + 16 * sin(t * 17), rot: -5, low: 0.12, tail: 24 + 6 * sin(t * 9) });
const TEAR = 'M0 -11C7 -1 9 3 9 7a9 9 0 0 1-18 0C-9 3-7 -1 0 -11Z';

/** One loop per pose: the seconds it lasts, a moment that shows it best (for people who turn movement off), and what he does. */
type Act = { len: number; best: number; do: (t: number) => Want };
export const ACTS = {
  hello: { len: 7.4, best: 0.8, do: (t) => ({ ...idle(t), ...(on(t, 0.35, 1.9) ? wave(t) : on(t, 4.6, 5.3) ? { px: -8, rot: -2 } : {}) }) },
  hold: { len: 7, best: 0.55, do: (t) => ({ ...idle(t), ...(on(t, 0.4, 2.2) ? drum(t) : { low: 0.16 }) }) },
  think: { len: 6, best: 1.5, do: (t) => ({ ...idle(t), ...(on(t, 0.5, 2.8) ? { px: -8, py: -9, rot: -5, aR: -74, top: 0.1, m: 'flat' } : on(t, 2.8, 4.8) ? { px: 9, py: -8, rot: 5, aR: -74, m: 'flat' } : { aR: -60 }) }) },
  seal: { len: 7.5, best: 3.2, do: (t) => ({ ...idle(t), low: 0.24, m: 'open', aR: 128 + 6 * sin(t * 3), ...jump(t, 0.25), held: FLOWER, over: on(t, 0.5, 1.9) ? grow((t - 0.5) / 1.4, SPARK) : '' }) },
  sleep: { len: 8, best: 1.6, do: (t) => {
    const u = t % 4, r = t < 6 ? 15 + 13 * sin((u / 4) * TAU - 1) : 0;
    return { rot: 5, sq: 0.07 + 0.035 * sin((u / 4) * TAU - 1), aL: 2, aR: 2, shut: -1, tail: -6, ...(on(t, 6, 7) ? { shut: 0, rot: 0, sq: -0.08, m: 'o', pr: 0.8, y: -10 } : on(t, 7, 7.5) ? { shut: 0, top: 0.55, m: 'flat' } : {}), over: r > 1 ? `<circle cx="${f(170 + r * 0.7)}" cy="136" r="${f(r)}" fill="#A9E1FF" opacity=".85"/><circle cx="${f(170 + r * 0.4)}" cy="${f(136 - r * 0.38)}" r="${f(r * 0.24)}" fill="#fff"/>` : '' };
  } },
  read: { len: 7, best: 0.5, do: (t) => ({ ...idle(t), top: 0.1, py: 8, px: 6 * sin(t * 2.2), aL: -34, aR: -34, ...(on(t, 4.6, 6.2) ? { top: 0, py: 0, px: 0, pr: 1.1, m: 'open', low: 0.14 } : {}), over: up(6, BOOK) }) },
  write: { len: 6, best: 3.4, do: (t) => {
    const q = Math.max(0, Math.min(1, (t - 0.6) / 1.9)), a = Math.min(1, q / 0.55), b = Math.max(0, (q - 0.55) / 0.45), x = 128 + 46 * b, y = 196 + 46 * a + 14 * sin(b * Math.PI) - 16 * b * b;
    const at = t > 2.7 ? { px: 0, py: 0, low: 0.2, m: 'open' as Mouth } : { py: 8, px: x / 12 - 12 };
    return { ...idle(t), ...at, aL: -24, aR: t > 2.7 ? 130 : -46 + 10 * b, held: t > 2.7 ? `<g transform="rotate(16) translate(0 -74)">${BRUSH(180)}</g>` : '',
      over: `<rect x="92" y="180" width="104" height="92" rx="9" fill="#FFF6E0"/><path d="M128 196V242C128 264 166 264 174 226" pathLength="1" stroke-dasharray="${f(q)} 2" fill="none" stroke="${q > 0 ? '#2B2440' : 'none'}" stroke-width="10" stroke-linecap="round"/>${t > 2.7 ? '' : `<g transform="translate(${f(x)} ${f(y)})">${BRUSH(30)}</g>`}` };
  } },
  listen: { len: 6, best: 1, do: (t) => ({ ...idle(t), shut: -1, rot: 7 * sin(t * 2.1), x: 6 * sin(t * 2.1), aL: 14 + 8 * sin(t * 4.2), aR: 14 - 8 * sin(t * 4.2), sq: 0.03 * sin(t * 8.4), back: BAND, over: PHONES + [0, 1].map((i) => { const q = (t / 3 + i / 2) % 1; return `<g opacity="${f(sin(q * Math.PI))}" transform="translate(${f((i ? 282 : 14) + 10 * sin(q * 7))} ${f(40 - 60 * q)})"><circle r="9" fill="#6CC6F5"/>${line('M7 0V-32L20 -24', '#6CC6F5', 6)}</g>`; }).join('') }) },
  /** The welcome page: he shows off, and nothing goes to plan. */
  fly: { len: 14, best: 1.4, do: (t) => {
    const w: Want = { ...idle(t) }, s = (x: Want) => Object.assign(w, x);
    if (on(t, 1, 2.1)) s(wave(t));
    if (on(t, 2.1, 2.5)) s({ sq: 0.13, aL: 20, aR: 20, top: 0.2, py: 5 });
    if (on(t, 2.5, 2.9)) s({ y: -58, sq: -0.12, aL: 130, aR: 130, fl: 30, m: 'open', low: 0.1 });
    if (on(t, 2.9, 5.3)) { s({ shape: 'pot', tailS: 0, sq: 0.02 * sin(t * 5) }); if (on(t, 3.05, 3.9)) s({ top: 0.32, px: -5, rot: 3 * sin(t * 4) }); if (t > 3.9) s({ tailS: 1, tail: 18 * sin(t * 13) }); if (on(t, 4.2, 4.75)) s({ px: 10, py: 6, m: 'flat', pr: 0.85 }); if (t > 4.75) s({ pr: 0.7, m: 'o', sq: -0.07, y: -8 }); }
    if (on(t, 5.3, 7.2)) { s({ shape: 'rice', tail: 3 * sin(t * 2) }); if (t < 6) s({ top: 0.3, px: -6 }); else if (t < 6.5) s({ px: 10, m: 'flat', top: 0.15 }); else s({ top: 0.44, m: 'flat', tail: 22 * sin(t * 12) }); }
    if (on(t, 7.2, 8.9)) s(drum(t));
    if (on(t, 8.9, 11)) { s({ leafS: 0, m: 'flat', py: -9 }); if (t > 9.45) s({ m: 'sad', wet: 1, pr: 1.14, py: 0, sq: 0.07 + 0.02 * sin(t * 16), aL: 2, aR: 2, tail: -8 }); }
    if (on(t, 11, 11.45)) s({ leafS: 1.1, m: 'o', pr: 0.85, sq: -0.06, py: -8 });
    s(jump(t, 11.45) ?? {});
    let o = w.over ?? '';
    if (on(t, 8.9, 10.9)) { const y = Math.min(1, (t - 8.9) / 1.25), sw = sin((t - 8.9) * 6) * (1 - y) * 46; o += `<g opacity="${f(t > 10.6 ? (10.9 - t) / 0.3 : 1)}" transform="translate(${f(150 - 132 * y + sw)} ${f(34 + 236 * y)}) rotate(${f(sw * 1.1)})">${LEAF}</g>`; }
    if (on(t, 9.8, 11)) for (const k of [-1, 1]) { const q = (t * 1.5 + (k > 0 ? 0.5 : 0)) % 1; o += `<path d="${TEAR}" fill="${BLUE}" opacity="${f(1 - q * q)}" transform="translate(${f(150 + k * (62 + 34 * q))} ${f(118 + 130 * q * q)})"/>`; }
    if (on(t, 11.75, 13.1)) o += grow((t - 11.75) / 1.35, SPARK);
    return { ...w, over: o + puff(t, 2.9) + puff(t, 5.3) + puff(t, 7.2) };
  } },
  /** A whole level finished: he turns into Mount Fuji, and for once he is proud of it. */
  long: { len: 9, best: 3, do: (t) => {
    const w: Want = { ...idle(t) };
    if (on(t, 0.3, 1.1)) Object.assign(w, jump(t, 0.3), t > 1 ? {} : null);
    if (on(t, 1, 6)) Object.assign(w, { shape: 'fuji', low: 0.2, m: 'open', top: 0, tail: 12 * sin(t * 6), y: 0 }, on(t, 3.4, 4.6) ? { top: 0.3, low: 0, m: 'smile', px: -5 } : {});
    if (t >= 6) Object.assign(w, jump(t, 6.1) ?? {});
    const q = (t % 1.6) / 1.6;
    return { ...w, over: (on(t, 1.6, 8) ? grow(q, SPARK) : '') + puff(t, 1) + puff(t, 6) };
  } },
} satisfies Record<string, Act>;
function BRUSH(turn: number) { return `<g transform="rotate(${turn})"><path d="M-7 -10Q-9 -22 -7 -26H7Q9 -22 7 -10Q3 -3 0 2Q-3 -3 -7 -10Z" fill="#2B2440"/><rect x="-7.5" y="-38" width="15" height="14" rx="3" fill="#E64D43"/><rect x="-5.5" y="-100" width="11" height="64" rx="5" fill="#F2B23E"/></g>`; }

let made = 0;
/** Him on the page, moving until he leaves it. */
export function tanukiFig(act: keyof typeof ACTS, name: string, moving = true): Fig {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg') as Fig, id = `tk${made++}`, a: Act = ACTS[act];
  s.setAttribute('viewBox', VIEW); s.setAttribute('role', 'img'); s.setAttribute('aria-label', name);
  if (!moving || still()) { s.innerHTML = tanuki(a.do(a.best), id); return s; }
  const p: Num = { ...REST }, v: Num = { ...REST }; let t = 0;
  for (const k in v) v[k as Key] = 0;
  s.innerHTML = tanuki(a.do(0), id, p);
  s.rig = { svg: s, step(dt) {
    t += dt; const w = a.do(t % a.len), n = Math.max(1, Math.ceil(dt * 120)), d = dt / n;
    for (let i = 0; i < n; i++) for (const k in REST) {
      const q = k as Key, [stiff, drag] = SPRING[q];
      const goal = q === 'leaf' ? -v.rot * 0.25 - v.x * 0.1 + v.y * 0.05 : (w[q] ?? REST[q]) + (q === 'tail' ? v.y * 0.05 : 0); // the leaf and the tail follow the body
      v[q] += (stiff * (goal - p[q]) - drag * v[q]) * d; p[q] += v[q] * d;
    }
    s.innerHTML = tanuki(w, id, p);
  } };
  start(s.rig); return s;
}
export const VIEW = '-6 -36 330 330';
