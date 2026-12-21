/** The Shirube cast, drawn in the "Bold and round" style: big round heads, flat colour with one shade, no dark outline.
 * person3() draws a named cast member; figure() draws an unnamed person from a top colour and a hair kind (used by older scenes). */
const shade = (hex: string, f = 0.82) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * f).toString(16).padStart(2, '0')).join('').toUpperCase();
/** Mixes two hex colours; t is how much of b. */
export const mix = (a: string, b: string, t: number) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('').toUpperCase();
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
  const back = d(hair, 0.8), glow = mix(hair, '#FFE2B8', 0.24), skinS = mix(c.skin, '#C8683F', 0.3), topS = c.top === '#FFFDF8' ? '#E9DFD0' : d(c.top, 0.84), topL = mix(c.top, '#FFFFFF', 0.16);
  // Hair behind the head, a little darker than the hair in front of it
  if (c.hs === 'bob') g += `<path d="M27 50 Q22 8 60 8 Q98 8 93 50 L96 82 Q95 91 84 90 Q77 88 76 78 L44 78 Q43 88 36 90 Q25 91 24 82Z" fill="${back}"/>`;
  if (c.hs === 'long') g += `<path d="M27 50 Q22 8 60 8 Q98 8 93 50 Q93 74 98 100 Q100 122 90 126 Q80 128 76 112 L44 112 Q40 128 30 126 Q20 122 22 100 Q27 74 27 50Z" fill="${back}"/>`;
  if (c.hs === 'bun') g += `<circle cx="60" cy="9" r="13.5" fill="${back}"/><path d="M50 5 Q58 -3 68 3" stroke="${glow}" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M50 17 Q60 22 70 17" stroke="#C9583F" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  if (c.hs === 'pony') g += `<path d="M86 28 Q114 30 109 72 Q106 96 93 106 Q99 78 85 54Z" fill="${back}"/><path d="M99 42 Q105 58 101 80" stroke="${glow}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  g += `<path d="M34 118 Q35 98 60 98 Q85 98 86 118 L88 155 Q60 163 32 155Z" fill="${c.top}"/>`;
  // One soft fold of shade down the side away from the light, a hem and a neckline
  g += `<path d="M74 100 Q86 103 86 118 L88 155 Q80 158 70 159 Q80 132 74 100Z" fill="${topS}"/><path d="M32.5 150 Q60 158 87.5 150 L88 155 Q60 163 32 155Z" fill="${d(c.top, 0.74)}"/>`;
  if (!c.acc || c.acc === 'bag' || c.acc === 'cam' || c.acc === 'apron' || c.acc === 'lanyard') g += `<path d="M48 99 Q60 109 72 99 L72 103 Q60 114 48 103Z" fill="${topL}"/>`;
  if (key === 'mika') g += `<path d="M32 150 Q60 158 88 150 L92 168 Q60 176 28 168Z" fill="${c.bot}"/><path d="M46 156 L44 171 M60 157 V173 M74 156 L76 171" stroke="${d(c.bot, 0.72)}" stroke-width="1.8" stroke-linecap="round"/>`;
  if (c.acc === 'apron') g += '<path d="M44 108 H76 L78 158 Q60 162 42 158Z" fill="#F3EEE4"/><rect x="48" y="116" width="11" height="6" rx="2" fill="#FFF"/>';
  if (c.acc === 'cam') g += '<path d="M46 100 Q60 130 74 100" fill="none" stroke="#26201C" stroke-width="2.4"/><rect x="51" y="122" width="18" height="12" rx="3" fill="#2B2F3A"/><circle cx="60" cy="128" r="3.5" fill="#8CBCD6"/>';
  if (key === 'kato') g += '<path d="M54 100 L60 112 L66 100Z" fill="#FFF"/><path d="M58 108 L62 108 L63 130 L60 134 L57 130Z" fill="#2F3E66"/>';
  if (key === 'sato') g += `<path d="M52 100 L60 114 L68 100Z" fill="#BFD3EA"/><circle cx="60" cy="126" r="1.8" fill="${d(c.top, 0.6)}"/><circle cx="60" cy="138" r="1.8" fill="${d(c.top, 0.6)}"/>`;
  if (c.acc === 'coat') g += '<path d="M34 120 Q34 98 60 98 Q86 98 86 120 L88 160 Q76 162 66 160 L60 104 L54 160 Q44 162 32 160Z" fill="#F7F5F0"/><rect x="68" y="118" width="10" height="8" rx="2" fill="#8FB6D9"/>';
  if (c.acc === 'suit' || c.acc === 'suit2') g += '<path d="M52 100 L60 116 L68 100Z" fill="#FFF"/>' + (c.acc === 'suit' ? '<path d="M58 108 L62 108 L63 132 L60 136 L57 132Z" fill="#B5432B"/>' : '<circle cx="60" cy="108" r="3" fill="#E8C46A"/>');
  if (c.acc === 'lanyard') g += '<path d="M48 100 L60 124 L72 100" fill="none" stroke="#3F6FD8" stroke-width="2.4"/><rect x="54" y="122" width="12" height="15" rx="2" fill="#FFF"/>';
  if (c.acc === 'kimono') g += '<path d="M48 100 L68 140 M72 100 L58 122" stroke="#FFF" stroke-width="4" fill="none"/><path d="M33.5 124 Q60 130 87.5 124 L88 138 Q60 144 32.5 138Z" fill="#C9A56B"/><path d="M33 131 Q60 137 88 131" stroke="#B5482F" stroke-width="2.4" fill="none"/>';
  if (c.acc === 'bag') g += '<path d="M42 102 L84 146" stroke="#7A4A2E" stroke-width="3.2" fill="none"/><rect x="78" y="140" width="22" height="18" rx="5" fill="#E3B067"/><path d="M78 145 Q78 140 83 140 H95 Q100 140 100 145 V148 Q89 153 78 148Z" fill="#C98F48"/><circle cx="89" cy="150" r="1.6" fill="#FFF3D6"/>';
  // Arms have an upper arm and a forearm of fixed length, bending outwards at the elbow. A target moves the hand towards it (box
  // coordinates); a target out of reach leaves the arm straight, pointing at it, instead of stretching it.
  // A hand is a palm with a thumb, coming out of a darker cuff; a is the direction of the forearm.
  const hnd = (x: number, y: number, a: number, col: string) => {
    const ux = Math.cos(a), uy = Math.sin(a), side = x < 60 ? -1 : 1, q = (n: number) => n.toFixed(1);
    return `<path d="M${q(x - ux * 7 - uy * 5.6)} ${q(y - uy * 7 + ux * 5.6)} L${q(x - ux * 7 + uy * 5.6)} ${q(y - uy * 7 - ux * 5.6)}" stroke="${d(col, 0.74)}" stroke-width="3.4" stroke-linecap="round"/><path d="M${q(x - uy * 3 * side)} ${q(y + ux * 3 * side)} L${q(x - uy * 7.4 * side + ux * 1.5)} ${q(y + ux * 7.4 * side + uy * 1.5)}" stroke="${c.skin}" stroke-width="4.6" stroke-linecap="round"/><circle cx="${q(x)}" cy="${q(y)}" r="7" fill="${c.skin}"/>`;
  };
  const arm = (sx: number, sy: number, tx: number, ty: number, out: number, cls = '', col = c.top) => {
    const SEG = 23, reach = 2 * SEG - 1;
    let dx = tx - sx, dy = ty - sy, len = Math.hypot(dx, dy) || 1;
    if (len > reach) { dx *= reach / len; dy *= reach / len; len = reach; }
    const hx = sx + dx, hy = sy + dy, bend = Math.sqrt(Math.max(0, SEG * SEG - (len * len) / 4));
    const ex = sx + dx / 2 + (-dy / len) * out * bend, ey = sy + dy / 2 + (dx / len) * out * bend;
    return `<g${cls ? ` class="${cls}"` : ''}><path d="M${sx} ${sy} L${ex.toFixed(1)} ${ey.toFixed(1)} L${hx.toFixed(1)} ${hy.toFixed(1)}" stroke="${col}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" fill="none"/>${hnd(hx, hy, Math.atan2(hy - ey, hx - ex), col)}</g>`;
  };
  // Hands in front of the body are drawn after it; the other arm is drawn first.
  const front = (a?: [number, number]) => !!a && a[0] > 30 && a[0] < 90 && a[1] > 100;
  const sleeve = d(c.top, 0.78);
  const L = arms.l ? arm(34, 112, arms.l[0], arms.l[1], 1, '', front(arms.l) ? sleeve : c.top) : `<path d="M34 112 Q24 124 26 142" stroke="${c.top}" stroke-width="13" stroke-linecap="round" fill="none"/>${hnd(26, 147, 1.45, c.top)}`;
  const R = arms.r ? arm(86, 112, arms.r[0], arms.r[1], -1, arms.wave ? 'pwave' : '', front(arms.r) ? sleeve : c.top) : wave
    ? `<g class="pwave"><path d="M84 110 Q100 100 104 80" stroke="${c.top}" stroke-width="13" stroke-linecap="round" fill="none"/>${hnd(105, 74, -1.4, c.top)}</g>`
    : `<path d="M86 112 Q96 124 94 142" stroke="${c.top}" stroke-width="13" stroke-linecap="round" fill="none"/>${hnd(94, 147, 1.7, c.top)}`;
  g += (front(arms.l) ? '' : L) + (front(arms.r) ? '' : R);
  const late = (front(arms.l) ? L : '') + (front(arms.r) ? R : '');
  const lady = c.hs === 'bob' || c.hs === 'long' || c.hs === 'pony' || c.hs === 'bun', brow = mix(hair, '#2B2520', 0.25);
  g += `<path d="M53.5 84 H66.5 V97 Q60 105 53.5 97Z" fill="${skinS}"/>`;
  g += `<ellipse cx="27" cy="57" rx="6.5" ry="8.5" fill="${c.skin}"/><ellipse cx="93" cy="57" rx="6.5" ry="8.5" fill="${c.skin}"/><path d="M24.5 54 Q28 57 25.5 61 M95.5 54 Q92 57 94.5 61" stroke="${skinS}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
  // Face: full cheeks and a softer chin, with the side away from the light a little warmer
  g += `<path d="M26.5 50 Q26 14 60 14 Q94 14 93.5 50 Q94 72 81 84 Q71 92.5 60 92.5 Q49 92.5 39 84 Q26 72 26.5 50Z" fill="${c.skin}"/><path d="M93.5 50 Q94 72 81 84 Q71 92.5 60 92.5 Q55 92.5 50 90.5 Q84 88 87 40 L93 40Z" fill="${skinS}" opacity=".42"/>`;
  const eye = (x: number, o: number) => `<ellipse cx="${x}" cy="56" rx="4.8" ry="6.2" fill="#2B2520"/><path d="M${x - 3.6} 58.5 Q${x} 63.5 ${x + 3.6} 58.5 Q${x} 60.5 ${x - 3.6} 58.5Z" fill="#8A5A3C"/><circle cx="${x + 1.7}" cy="53.2" r="1.9" fill="#FFF"/><circle cx="${x - 1.6}" cy="58" r=".9" fill="#FFF" opacity=".8"/>` +
    (lady ? `<path d="M${x - 5.4 * o} 51.5 Q${x} 47 ${x + 5.6 * o} 52.5 L${x + 8.2 * o} 50.5" stroke="#2B2520" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` : `<path d="M${x - 5.2} 51.5 Q${x} 47.8 ${x + 5.2} 51.5" stroke="#2B2520" stroke-width="1.7" fill="none" stroke-linecap="round"/>`);
  g += `<g class="pblink">${eye(46, -1)}${eye(74, 1)}</g>`;
  g += `<ellipse cx="37.5" cy="68.5" rx="6" ry="3.6" fill="#EF8E78" opacity=".5"/><ellipse cx="82.5" cy="68.5" rx="6" ry="3.6" fill="#EF8E78" opacity=".5"/><path d="M59 62.5 Q62.5 66 58.5 67" stroke="${mix(c.skin, '#A8502E', 0.5)}" stroke-width="1.9" fill="none" stroke-linecap="round"/>`;
  g += { smile: '<path d="M51.5 73 Q60 76 68.5 73 Q66.5 82.5 60 82.5 Q53.5 82.5 51.5 73Z" fill="#8A3328"/><path d="M53.5 74 Q60 76 66.5 74 L66 76.2 Q60 78 54 76.2Z" fill="#FFF7EC"/><path d="M55.5 80.5 Q60 77.8 64.5 80.5 Q60 83.5 55.5 80.5Z" fill="#E27F70"/>', neutral: '<path d="M54 76 Q60 78.5 66 76" stroke="#8A3A2A" stroke-width="2.6" fill="none" stroke-linecap="round"/>',
    puzzled: '<path d="M54 78.5 Q59 74.5 66 77.5" stroke="#8A3A2A" stroke-width="2.6" fill="none" stroke-linecap="round"/>', talk: '<g class="ptalk"><ellipse cx="60" cy="77" rx="5.6" ry="5.2" fill="#8A3328"/><path d="M56 79.5 Q60 76.8 64 79.5 Q60 83.5 56 79.5Z" fill="#E27F70"/></g>' }[expr];
  const bw = lady ? 2.2 : 3.2;
  g += `<path d="M39.5 44 Q45 40 51.5 42.5" stroke="${brow}" stroke-width="${bw}" fill="none" stroke-linecap="round"/>` + (expr === 'puzzled' ? `<path d="M68 39.5 Q74.5 39 80.5 44.5" stroke="${brow}" stroke-width="${bw}" fill="none" stroke-linecap="round"/>` : `<path d="M68.5 42.5 Q75 40 80.5 44" stroke="${brow}" stroke-width="${bw}" fill="none" stroke-linecap="round"/>`);
  if (c.acc === 'glasses') g += '<g fill="none" stroke="#3A2A22" stroke-width="2.4"><circle cx="46" cy="56" r="10.5" fill="#FFF" fill-opacity=".22"/><circle cx="74" cy="56" r="10.5" fill="#FFF" fill-opacity=".22"/><path d="M56.5 55 Q60 52.5 63.5 55 M35.5 54 L28 52 M84.5 54 L92 52"/></g>';
  if (c.acc === 'mous') g += `<path d="M45 72.5 Q52 66 60 69 Q68 66 75 72.5 Q67 74.5 60 72.5 Q53 74.5 45 72.5Z" fill="${hair}"/>`;
  const shine = `<path d="M35 27 Q41 18 51 15" stroke="${glow}" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M57 13.5 L60 13.2" stroke="${glow}" stroke-width="3.4" stroke-linecap="round"/>`;
  const fringe: Record<Hair, string> = {
    bob: `<path d="M25 60 Q20 8 60 8 Q100 8 95 60 Q93 66 90.5 60 Q91 40 76 27 Q62 42 36 45 Q31 50 29.5 60 Q27 66 25 60Z" fill="${hair}"/>${shine}`,
    spike: `<path d="M26 52 Q21 20 38 13 L39 5 L48 9.5 L54 2 L61 8.5 L70 2.5 L74 10.5 L84 8 L84 16 Q98 26 94 52 Q90 46 89 38 L82 41 L78 31 L69 38 L62 30 L54 38 L47 31 L40 41 L33 37 Q31 46 26 52Z" fill="${hair}"/>${shine}`,
    pony: `<path d="M26 53 Q22 9 60 9 Q98 9 94 53 Q90 42 80 34 Q68 28 52 25 Q50 36 34 41 Q28 46 26 53Z" fill="${hair}"/>${shine}<circle cx="90" cy="29" r="5.5" fill="#E2553C"/><circle cx="88.5" cy="27.5" r="1.6" fill="#F4A38F"/>`,
    part: `<path d="M26 51 Q21 10 60 9 Q99 10 94 51 Q91 44 89.5 36 Q74 36 47 25 Q42 36 31 39 Q30 46 26 51Z" fill="${hair}"/><path d="M47 25 Q52 15 63 11" stroke="${back}" stroke-width="1.8" fill="none" stroke-linecap="round"/>${shine}`,
    long: `<path d="M25 70 Q19 8 60 8 Q101 8 95 70 Q92 74 91 66 Q90 38 62 24 Q58 36 38 42 Q30 48 29 66 Q28 74 25 70Z" fill="${hair}"/>${shine}`,
    bun: `<path d="M26 51 Q22 11 60 11 Q98 11 94 51 Q88 32 60 24 Q32 32 26 51Z" fill="${hair}"/><path d="M60 24 V14" stroke="${back}" stroke-width="1.6" stroke-linecap="round"/>${shine}`,
    bald: `<path d="M26 56 Q24 36 30 30 L33 54Z" fill="${hair}"/><path d="M94 56 Q96 36 90 30 L87 54Z" fill="${hair}"/>`,
  };
  // Legs: standing, seated (lap in front, short shins), or mid-stride. Feet always end near y 190 so the ground line stays put.
  const leg = (x: number, y: number, h: number, sx: number) => `<rect x="${x}" y="${y}" width="13" height="${h}" rx="6" fill="${c.bot}"/><path d="M${x + 9.5} ${y + 6} V${y + h - 5}" stroke="${d(c.bot)}" stroke-width="3.6" stroke-linecap="round"/><path d="M${sx - 11} ${y + h + 5} Q${sx - 11} ${y + h - 5} ${sx} ${y + h - 5} Q${sx + 11} ${y + h - 5} ${sx + 11} ${y + h + 5} Q${sx} ${y + h + 8} ${sx - 11} ${y + h + 5}Z" fill="${c.shoe}"/><path d="M${sx - 11} ${y + h + 4.5} Q${sx} ${y + h + 8} ${sx + 11} ${y + h + 4.5}" stroke="${mix(c.shoe, '#FFFFFF', 0.5)}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  const robe = c.acc === 'kimono' && pose === 'stand' ? `<path d="M33 150 H87 L84 187 Q60 192 38 187Z" fill="${c.top}"/><path d="M66 154 Q72 172 70 189 L84 187 L87 150Z" fill="${topS}"/><path d="M66 154 Q72 172 70 189" stroke="${d(c.top, 0.72)}" stroke-width="1.8" fill="none"/>` : '';
  const legs = pose === 'sit' ? leg(45, 166, 22, 50) + leg(62, 166, 22, 70)
    : pose === 'walk' || pose === 'run' ? `<g transform="rotate(${pose === 'run' ? 30 : 16} 50 152)">${leg(44, 150, 36, 49)}</g><g transform="rotate(${pose === 'run' ? -30 : -16} 70 152)">${leg(63, 150, 36, 71)}</g>`
    : leg(44, 150, 36, 49) + leg(63, 150, 36, 71);
  const lap = pose === 'sit' ? `<rect x="34" y="150" width="52" height="20" rx="10" fill="${c.bot}"/><rect x="34" y="162" width="52" height="8" rx="4" fill="${d(c.bot)}"/>` : '';
  const shadow = arms.shadow === false ? '' : '<ellipse cx="60" cy="191" rx="38" ry="6" fill="#3A2614" opacity=".16"/>';
  const upper = drop ? `translate(0 ${drop})` : pose === 'bow' ? 'rotate(-22 60 150)' : '';
  return `<g class="pbob">${shadow}${legs}${robe}<g${upper ? ` transform="${upper}"` : ''}>${g}${fringe[c.hs]}${late}</g>${lap}</g>`;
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
