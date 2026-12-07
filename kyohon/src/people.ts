/** The Shirube cast, drawn in the "Bold and round" style: big round heads, flat colour with one shade, no dark outline.
 * person3() draws a named cast member; figure() draws an unnamed person from a top colour and a hair kind (used by older scenes). */
const shade = (hex: string, f = 0.82) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * f).toString(16).padStart(2, '0')).join('').toUpperCase();
type Hair = 'bob' | 'long' | 'bun' | 'pony' | 'spike' | 'part' | 'bald';
interface Look { skin: string; hair: string; top: string; bot: string; shoe: string; hs: Hair; acc: string }
export const CAST: Record<string, Look> = {
  mika: { skin: '#F6CDA8', hair: '#3A2A22', top: '#E2553C', bot: '#2F3E66', shoe: '#7A4A2E', hs: 'bob', acc: 'bag' },
  kenji: { skin: '#E9B98E', hair: '#26201C', top: '#3F6FD8', bot: '#8D96A6', shoe: '#D8D3CA', hs: 'spike', acc: 'cam' },
  aya: { skin: '#F7D3B4', hair: '#6A3E28', top: '#58B368', bot: '#E2C48E', shoe: '#5A3A2A', hs: 'pony', acc: '' },
  kato: { skin: '#ECC29B', hair: '#8C857A', top: '#9A6B45', bot: '#3C3F4C', shoe: '#2B2520', hs: 'part', acc: 'glasses' },
  sato: { skin: '#E4B48A', hair: '#D6D0C4', top: '#D2A64F', bot: '#7A5638', shoe: '#3A2A22', hs: 'bald', acc: 'mous' },
  yoko: { skin: '#F2C7A0', hair: '#4A3328', top: '#C77A9A', bot: '#6B5F52', shoe: '#5A3A2A', hs: 'bun', acc: '' },
  yuta: { skin: '#F6CDA8', hair: '#2B2520', top: '#F2B33D', bot: '#3F6FD8', shoe: '#E2553C', hs: 'spike', acc: '' },
  lin: { skin: '#F3D0AE', hair: '#1F1B18', top: '#7C6BC4', bot: '#3C3F4C', shoe: '#F4F1EA', hs: 'long', acc: '' },
  tanaka: { skin: '#EBC29C', hair: '#6A3E28', top: '#C95F3C', bot: '#4A4A55', shoe: '#2B2520', hs: 'bob', acc: 'apron' },
  mori: { skin: '#E6BB92', hair: '#3A3A3A', top: '#8FB6D9', bot: '#3C3F4C', shoe: '#2B2520', hs: 'part', acc: 'coat' },
  ishida: { skin: '#E4B88E', hair: '#2B2520', top: '#3A4258', bot: '#3A4258', shoe: '#1F1B18', hs: 'part', acc: 'suit' },
  haruka: { skin: '#F4CFAE', hair: '#7A4A2E', top: '#E8E2D6', bot: '#34405A', shoe: '#2B2520', hs: 'long', acc: 'lanyard' },
  fumi: { skin: '#E9BE98', hair: '#E4DED4', top: '#5E7FA8', bot: '#5E7FA8', shoe: '#8A3A2A', hs: 'bun', acc: 'kimono' },
  ryo: { skin: '#DFA97C', hair: '#C26A2E', top: '#E2553C', bot: '#2F3E66', shoe: '#F4F1EA', hs: 'spike', acc: '' },
  shimizu: { skin: '#F3D0AE', hair: '#26201C', top: '#2F6F7A', bot: '#2F6F7A', shoe: '#1F1B18', hs: 'bob', acc: 'suit2' },
  hayashi: { skin: '#E9BE98', hair: '#B9B2A6', top: '#6B7A5A', bot: '#4A4A55', shoe: '#3A2A22', hs: 'part', acc: 'glasses' },
  groom: { skin: '#E6BB92', hair: '#2B2520', top: '#1F1B18', bot: '#6E6A66', shoe: '#F4F1EA', hs: 'part', acc: 'kimono' },
  bride: { skin: '#F3D0AE', hair: '#1F1B18', top: '#FFFDF8', bot: '#FFFDF8', shoe: '#F4F1EA', hs: 'bun', acc: 'kimono' },
  worker: { skin: '#D9A77C', hair: '#1F1B18', top: '#2F8F5B', bot: '#2E3038', shoe: '#2B2520', hs: 'part', acc: 'apron' },
};
export type Expr = 'smile' | 'neutral' | 'puzzled' | 'talk';
/** One person in a 120 x 200 box, feet at about y 194. key names a cast member, or pass a Look. */
export type Pose = 'stand' | 'sit' | 'walk' | 'run' | 'bow';
export type Arms = { l?: [number, number]; r?: [number, number]; wave?: boolean; pose?: Pose; expr?: Expr; shadow?: boolean };
/** How far a seated body drops in the 120 x 200 box. The seat top is then at about y 166, so 28/200 of h above the ground. */
export const SIT = 10;
function draw(c: Look, key: string, expr: Expr, wave: boolean, arms: Arms = {}): string {
  const hair = c.hair, d = shade, pose = arms.pose || 'stand', drop = pose === 'sit' ? SIT : 0;
  if (drop) arms = { ...arms, l: arms.l && [arms.l[0], arms.l[1] - drop], r: arms.r && [arms.r[0], arms.r[1] - drop] };
  let g = '';
  if (c.hs === 'bob') g += `<path d="M28 52 Q24 10 60 10 Q96 10 92 52 L94 86 Q84 92 78 80 L42 80 Q36 92 26 86Z" fill="${hair}"/>`;
  if (c.hs === 'long') g += `<path d="M28 52 Q24 10 60 10 Q96 10 92 52 L96 124 Q80 130 76 112 L44 112 Q40 130 24 124Z" fill="${hair}"/>`;
  if (c.hs === 'bun') g += `<circle cx="60" cy="10" r="14" fill="${hair}"/>`;
  if (c.hs === 'pony') g += `<path d="M86 30 Q112 34 106 74 Q102 96 92 104 Q98 74 86 54Z" fill="${hair}"/>`;
  g += `<path d="M34 120 Q34 98 60 98 Q86 98 86 120 L88 156 Q60 164 32 156Z" fill="${c.top}"/>`;
  g += `<path d="M34 140 Q60 148 88 140 L88 156 Q60 164 32 156Z" fill="${d(c.top)}"/>`;
  if (key === 'mika') g += `<path d="M32 150 Q60 158 88 150 L92 168 Q60 176 28 168Z" fill="${c.bot}"/>`;
  if (c.acc === 'apron') g += '<path d="M44 108 H76 L78 158 Q60 162 42 158Z" fill="#F3EEE4"/><rect x="48" y="116" width="11" height="6" rx="2" fill="#FFF"/>';
  if (c.acc === 'cam') g += '<path d="M46 100 Q60 130 74 100" fill="none" stroke="#26201C" stroke-width="2.4"/><rect x="51" y="122" width="18" height="12" rx="3" fill="#2B2F3A"/><circle cx="60" cy="128" r="3.5" fill="#8CBCD6"/>';
  if (key === 'kato') g += '<path d="M54 100 L60 112 L66 100Z" fill="#FFF"/><path d="M58 108 L62 108 L63 130 L60 134 L57 130Z" fill="#2F3E66"/>';
  if (key === 'sato') g += `<path d="M52 100 L60 114 L68 100Z" fill="#BFD3EA"/><circle cx="60" cy="126" r="1.8" fill="${d(c.top, 0.6)}"/><circle cx="60" cy="138" r="1.8" fill="${d(c.top, 0.6)}"/>`;
  if (c.acc === 'coat') g += '<path d="M34 120 Q34 98 60 98 Q86 98 86 120 L88 160 Q76 162 66 160 L60 104 L54 160 Q44 162 32 160Z" fill="#F7F5F0"/><rect x="68" y="118" width="10" height="8" rx="2" fill="#8FB6D9"/>';
  if (c.acc === 'suit' || c.acc === 'suit2') g += '<path d="M52 100 L60 116 L68 100Z" fill="#FFF"/>' + (c.acc === 'suit' ? '<path d="M58 108 L62 108 L63 132 L60 136 L57 132Z" fill="#B5432B"/>' : '<circle cx="60" cy="108" r="3" fill="#E8C46A"/>');
  if (c.acc === 'lanyard') g += '<path d="M48 100 L60 124 L72 100" fill="none" stroke="#3F6FD8" stroke-width="2.4"/><rect x="54" y="122" width="12" height="15" rx="2" fill="#FFF"/>';
  if (c.acc === 'kimono') g += '<path d="M48 100 L68 140 M72 100 L58 122" stroke="#FFF" stroke-width="4" fill="none"/><rect x="34" y="126" width="54" height="10" fill="#C9A56B"/>';
  if (c.acc === 'bag') g += '<path d="M42 102 L84 146" stroke="#7A4A2E" stroke-width="3.2" fill="none"/><rect x="78" y="140" width="22" height="18" rx="5" fill="#E3B067"/>';
  // Arms have an upper arm and a forearm of fixed length, bending outwards at the elbow. A target moves the hand towards it (box
  // coordinates); a target out of reach leaves the arm straight, pointing at it, instead of stretching it.
  const arm = (sx: number, sy: number, tx: number, ty: number, out: number, cls = '', col = c.top) => {
    const SEG = 23, reach = 2 * SEG - 1;
    let dx = tx - sx, dy = ty - sy, len = Math.hypot(dx, dy) || 1;
    if (len > reach) { dx *= reach / len; dy *= reach / len; len = reach; }
    const hx = sx + dx, hy = sy + dy, bend = Math.sqrt(Math.max(0, SEG * SEG - (len * len) / 4));
    const ex = sx + dx / 2 + (-dy / len) * out * bend, ey = sy + dy / 2 + (dx / len) * out * bend;
    return `<g${cls ? ` class="${cls}"` : ''}><path d="M${sx} ${sy} L${ex.toFixed(1)} ${ey.toFixed(1)} L${hx.toFixed(1)} ${hy.toFixed(1)}" stroke="${col}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="7.5" fill="${c.skin}"/></g>`;
  };
  // Hands in front of the body are drawn after it; the other arm is drawn first.
  const front = (a?: [number, number]) => !!a && a[0] > 30 && a[0] < 90 && a[1] > 100;
  const sleeve = d(c.top, 0.78);
  const L = arms.l ? arm(34, 112, arms.l[0], arms.l[1], 1, '', front(arms.l) ? sleeve : c.top) : `<path d="M34 112 Q24 124 26 142" stroke="${c.top}" stroke-width="13" stroke-linecap="round" fill="none"/><circle cx="26" cy="146" r="7" fill="${c.skin}"/>`;
  const R = arms.r ? arm(86, 112, arms.r[0], arms.r[1], -1, arms.wave ? 'pwave' : '', front(arms.r) ? sleeve : c.top) : wave
    ? `<g class="pwave"><path d="M84 110 Q100 100 104 80" stroke="${c.top}" stroke-width="13" stroke-linecap="round" fill="none"/><circle cx="105" cy="76" r="7" fill="${c.skin}"/></g>`
    : `<path d="M86 112 Q96 124 94 142" stroke="${c.top}" stroke-width="13" stroke-linecap="round" fill="none"/><circle cx="94" cy="146" r="7" fill="${c.skin}"/>`;
  g += (front(arms.l) ? '' : L) + (front(arms.r) ? '' : R);
  const late = (front(arms.l) ? L : '') + (front(arms.r) ? R : '');
  g += `<rect x="54" y="86" width="12" height="14" rx="4" fill="${d(c.skin)}"/>`;
  g += `<ellipse cx="26" cy="56" rx="7" ry="9" fill="${c.skin}"/><ellipse cx="94" cy="56" rx="7" ry="9" fill="${c.skin}"/>`;
  g += `<path d="M26 52 Q26 14 60 14 Q94 14 94 52 Q94 92 60 92 Q26 92 26 52Z" fill="${c.skin}"/>`;
  g += '<g class="pblink"><ellipse cx="47" cy="54" rx="5.5" ry="7" fill="#2B2520"/><ellipse cx="73" cy="54" rx="5.5" ry="7" fill="#2B2520"/><circle cx="49" cy="51" r="2" fill="#FFF"/><circle cx="75" cy="51" r="2" fill="#FFF"/></g>';
  g += '<ellipse cx="38" cy="68" rx="6" ry="3.5" fill="#F09A86" opacity=".55"/><ellipse cx="82" cy="68" rx="6" ry="3.5" fill="#F09A86" opacity=".55"/>';
  g += { smile: '<path d="M52 70 Q60 79 68 70 Z" fill="#8A3A2A"/>', neutral: '<path d="M53 73 Q60 76 67 73" stroke="#8A3A2A" stroke-width="3" fill="none" stroke-linecap="round"/>',
    puzzled: '<path d="M53 75 Q59 71 67 74" stroke="#8A3A2A" stroke-width="3" fill="none" stroke-linecap="round"/>', talk: '<ellipse class="ptalk" cx="60" cy="73" rx="6" ry="5" fill="#8A3A2A"/>' }[expr];
  g += `<path d="M40 42 Q46 38 52 41" stroke="${hair}" stroke-width="3" fill="none" stroke-linecap="round"/>` + (expr === 'puzzled' ? `<path d="M68 39 Q74 39 80 44" stroke="${hair}" stroke-width="3" fill="none" stroke-linecap="round"/>` : `<path d="M68 41 Q74 38 80 42" stroke="${hair}" stroke-width="3" fill="none" stroke-linecap="round"/>`);
  if (c.acc === 'glasses') g += '<g fill="none" stroke="#3A2A22" stroke-width="2.4"><circle cx="47" cy="54" r="10"/><circle cx="73" cy="54" r="10"/><path d="M57 54 H63"/></g>';
  if (c.acc === 'mous') g += `<path d="M48 66 Q60 60 72 66 Q60 70 48 66Z" fill="${hair}"/>`;
  const fringe: Record<Hair, string> = {
    bob: `<path d="M27 54 Q24 12 60 12 Q96 12 93 54 Q88 30 70 26 Q52 36 30 50Z" fill="${hair}"/>`,
    spike: `<path d="M27 50 Q24 12 60 12 Q96 12 93 50 Q88 32 74 28 Q60 26 46 30 Q34 34 27 50Z" fill="${hair}"/><path d="M42 18 L48 9 L55 15 L62 7 L68 15 L76 10 L80 20Z" fill="${hair}"/>`,
    pony: `<path d="M27 52 Q24 12 60 12 Q96 12 93 52 Q86 26 60 26 Q38 28 27 52Z" fill="${hair}"/><circle cx="88" cy="30" r="5" fill="#E2553C"/>`,
    part: `<path d="M27 48 Q26 14 60 14 Q94 14 93 48 Q90 28 56 26 Q38 30 27 48Z" fill="${hair}"/>`,
    long: `<path d="M27 56 Q24 12 60 12 Q96 12 93 56 Q90 28 64 24 Q60 34 40 36 Q30 42 27 56Z" fill="${hair}"/>`,
    bun: `<path d="M27 48 Q26 14 60 14 Q94 14 93 48 Q88 26 60 24 Q32 26 27 48Z" fill="${hair}"/>`,
    bald: `<path d="M26 56 Q24 36 30 30 L33 54Z" fill="${hair}"/><path d="M94 56 Q96 36 90 30 L87 54Z" fill="${hair}"/>`,
  };
  // Legs: standing, seated (lap in front, short shins), or mid-stride. Feet always end near y 190 so the ground line stays put.
  const leg = (x: number, y: number, h: number, sx: number) => `<rect x="${x}" y="${y}" width="13" height="${h}" rx="6" fill="${c.bot}"/><ellipse cx="${sx}" cy="${y + h + 2}" rx="11" ry="6" fill="${c.shoe}"/>`;
  const legs = pose === 'sit' ? leg(45, 166, 22, 50) + leg(62, 166, 22, 70)
    : pose === 'walk' || pose === 'run' ? `<g transform="rotate(${pose === 'run' ? 30 : 16} 50 152)">${leg(44, 150, 36, 49)}</g><g transform="rotate(${pose === 'run' ? -30 : -16} 70 152)">${leg(63, 150, 36, 71)}</g>`
    : leg(44, 150, 36, 49) + leg(63, 150, 36, 71);
  const lap = pose === 'sit' ? `<rect x="34" y="150" width="52" height="20" rx="10" fill="${c.bot}"/><rect x="34" y="162" width="52" height="8" rx="4" fill="${d(c.bot)}"/>` : '';
  const shadow = arms.shadow === false ? '' : '<ellipse cx="60" cy="191" rx="38" ry="6" fill="#3A2614" opacity=".16"/>';
  const upper = drop ? `translate(0 ${drop})` : pose === 'bow' ? 'rotate(-22 60 150)' : '';
  return `<g class="pbob">${shadow}${legs}<g${upper ? ` transform="${upper}"` : ''}>${g}${fringe[c.hs]}${late}</g>${lap}</g>`;
}
/** A cast member with feet on the ground at (cx, ground), h tall. */
export const person3 = (key: keyof typeof CAST, cx: number, ground: number, h: number, expr: Expr = 'smile', wave = false) =>
  `<g transform="translate(${(cx - (60 * h) / 200).toFixed(1)} ${(ground - (194 * h) / 200).toFixed(1)}) scale(${(h / 200).toFixed(4)})">${draw(CAST[key], key, expr, wave)}</g>`;

const SKINS = ['#F6CDA8', '#E9B98E', '#F3D0AE', '#E4B48A', '#DFA97C', '#F2C7A0'];
const HAIRS = ['#2B2520', '#3A2A22', '#1F1B18', '#4A3328', '#6A3E28', '#26201C'];
const BOTS = ['#2F3E66', '#3C3F4C', '#4A4A55', '#6B5F52', '#34405A', '#7A5638'];
const hash = (s: string) => { let n = 7; for (const ch of s) n = (n * 31 + ch.charCodeAt(0)) >>> 0; return n; };
/** A person in an older scene. Pass a cast key (such as 'mika') as top to draw that cast member; otherwise an unnamed person: same top colour as before, hair kind from the old drawing, the rest varied but stable. */
export function figure(top: string, hairPath: string, x: number, y: number, s: number, arms: Arms = {}): string {
  // The old figure stood from y to y + 62s, centred on x. The new one is a little taller so its round head matches the old head.
  return place(top, hairPath, x, y + 62 * s, 74 * s, arms);
}
/** A person with feet on the ground at (cx, ground), h tall when standing. top is a cast key or a top colour; arm targets are in scene coordinates. */
export function place(top: string, hairPath: string, cx: number, ground: number, h: number, arms: Arms = {}): string {
  const named = top in CAST ? (top as keyof typeof CAST) : '';
  const n = hash(top + hairPath), long = /c-4 20|c-2 10/.test(hairPath), pony = hairPath.includes('M12 6c10'), back = hairPath.startsWith('M-13 18a13');
  const hs: Hair = pony ? 'pony' : long ? 'long' : back ? (n % 2 ? 'bob' : 'bun') : n % 3 === 0 ? 'spike' : 'part';
  const look: Look = { skin: SKINS[n % SKINS.length], hair: HAIRS[(n >>> 3) % HAIRS.length], top: /^#[0-9A-F]{6}$/i.test(top) ? top : '#5E6B7A', bot: BOTS[(n >>> 5) % BOTS.length], shoe: '#3A2A22', hs, acc: '' };
  const k = h / 200, tx = cx - 60 * k, ty = ground - 194 * k;
  const box = (p?: [number, number]): [number, number] | undefined => (p ? [(p[0] - tx) / k, (p[1] - ty) / k] : undefined);
  return `<g transform="translate(${tx.toFixed(1)} ${ty.toFixed(1)}) scale(${k.toFixed(4)})">${draw(named ? CAST[named] : look, named, arms.expr || 'smile', false, { ...arms, l: box(arms.l), r: box(arms.r) })}</g>`;
}
