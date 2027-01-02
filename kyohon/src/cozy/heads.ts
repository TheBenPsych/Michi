/** The heads of the cozy cast. Every head is turned to the right; flip the whole picture to look left. Parts that move carry data-r and are moved by rig.ts. */
import { C, E, P, R, S, dk, mix } from '../cast/engine';

export const INK = '#2A2027', W = '#FFFFFF';
let n = 0;
type Face = { skin: string; lid: string; low: number; brow: string; bw: number; tilt: number; eyes: [number, number, number, number]; mouth: [number, number, number]; lip: string; smile: number };
export const F: Record<string, Face> = {
  sato: { skin: '#C98A4E', lid: '#4A2F28', low: 0.18, brow: '#F0D2A0', bw: 5.5, tilt: -8, eyes: [9, 31, -5, 9.5], mouth: [27, 24, 10], lip: '#5B2320', smile: 1 },
  kato: { skin: '#EDF1F9', lid: '#C9D1E0', low: 0.42, brow: '#4B5272', bw: 4, tilt: -4, eyes: [-6, 14, -3, 9], mouth: [0, 0, 0], lip: '', smile: 0 },
  tanaka: { skin: '#F08A3C', lid: '#C9672A', low: 0.42, brow: '#6B2F1C', bw: 4.5, tilt: -8, eyes: [4, 27, -8, 9.5], mouth: [36, 25, 9], lip: '#6B2A22', smile: 1 },
  student: { skin: '#F3C49A', lid: '#DBA277', low: 0.1, brow: '#7A3B22', bw: 5, tilt: -9, eyes: [6, 26, 0, 10], mouth: [17, 28, 8], lip: '#7E2B35', smile: 0.7 },
  ishida: { skin: '#A3B86C', lid: '#82974C', low: 0.46, brow: '#F4F1E4', bw: 6, tilt: 2, eyes: [6, 29, -5, 9.5], mouth: [25, 23, 13], lip: '#54602E', smile: 0.4 },
};
/* ---------- the learner, put together from a few choices ---------- */
export const SKIN = ['#FFE0C6', '#FFD0A8', '#EDB283', '#C98A58', '#9A6240', '#6E432E'], HAIR = ['#5A3826', '#3A3450', '#A8552B', '#E0A53E', '#E0688A', '#6C86E0', '#A7A3B0', '#F1E8DA'], TOPS = ['#17A3A0', '#F0523D', '#3D6BE0', '#F5A623', '#8A63E0', '#2EA86B', '#E8569A', '#5B6478'];
/** skin, hair style, hair colour, beard, glasses, hat, top */
export type You = [number, number, number, number, number, number, number];
export const YOU: { v: You } = { v: [1, 0, 0, 0, 0, 0, 0] };
export const STYLES = ['Short', 'Side part', 'Curly', 'Bob', 'Long', 'Bun', 'Shaved'], BEARDS = ['None', 'Moustache', 'Short beard', 'Full beard'], GLASSES = ['None', 'Round', 'Square'], HATS = ['None', 'Cap', 'Beanie', 'Headband'];
export function youFace(): void { const [s, , c] = YOU.v; const skin = SKIN[s]; F.you = { skin, lid: dk(skin, 0.12), low: 0.16, brow: dk(HAIR[c], c === 7 || c === 3 ? 0.35 : 0.15), bw: 5.5, tilt: -6, eyes: [6, 26, -1, 10], mouth: [17, 27, 9.5], lip: '#7E2B35', smile: 1 }; }
youFace();
/** What is drawn behind the head, the face, and what goes on top of it. */
function youHead(): [string, string, string] {
  youFace(); const [, st, hc, bd, , hat] = YOU.v, skin = F.you.skin, h = HAIR[hc], d = dk(h, 0.16), l = mix(h, '#FFFFFF', 0.16); let back = '', top = '';
  if (st === 0) top = P('M-27 4Q-37 2 -36 -12C-40 -42 -20 -58 6 -57C30 -57 42 -42 37 -20C28 -22 18 -28 12 -36C4 -28 -4 -26 -11 -24Q-12 -8 -18 -5Q-25 -4 -27 4Z', h) + P('M-6 -56C10 -60 34 -52 38 -30C30 -40 18 -44 8 -42Z', l);
  if (st === 1) top = P('M-27 4Q-38 0 -37 -14C-42 -44 -20 -62 2 -56C20 -68 46 -54 41 -22C24 -22 6 -30 -4 -42C-6 -28 -10 -12 -18 -5Q-25 -4 -27 4Z', h) + P('M2 -56C20 -68 46 -54 41 -22C38 -40 22 -52 2 -56Z', l);
  if (st === 2) { back = C(-31, -8, 12, d) + C(-36, -26, 13, d); top = C(-26, -24, 12, h) + C(-26, -42, 15, h) + C(-8, -53, 16, h) + C(13, -53, 15, h) + C(30, -42, 13, h) + R(-26, -48, 58, 20, 10, h) + C(-10, -31, 9, h) + C(7, -30, 9, h) + C(22, -30, 8, h) + S('M-32 -44Q-24 -52 -18 -44M-10 -58Q0 -64 5 -56M14 -58Q24 -60 26 -51', l, 3.2); }
  if (st === 3) { back = P('M20 -40C44 -36 44 -10 41 18Q40 25 34 25L20 25Z', dk(h, 0.28)); top = P('M37 -24L-5 -24L-5 20Q-5 30 -13 30L-38 30Q-46 30 -46 22L-45 -12C-45 -44 -24 -60 4 -60C30 -60 42 -44 41 -28Q41 -24 37 -24Z', h) + P('M-45 -12L-46 22Q-46 30 -38 30H-31C-35 4 -34 -28 -12 -57C-32 -51 -45 -36 -45 -12Z', d); }
  if (st === 4) { back = P('M-10 -50C-52 -48 -54 0 -52 40C-52 62 -48 72 -36 74C-20 74 -14 60 -16 40Z', d); top = P('M-22 20C-40 24 -44 -4 -40 -20C-38 -46 -20 -60 4 -59C30 -58 42 -42 38 -18C20 -20 4 -28 -4 -40C-6 -24 -12 -8 -22 0Z', h) + P('M-4 -59C24 -62 42 -44 38 -18C32 -38 16 -50 -4 -59Z', l); }
  if (st === 5) { back = C(-22, -60, 16, d) + C(-24, -63, 11, h); top = P('M-27 4Q-37 2 -36 -12C-40 -42 -20 -57 6 -56C30 -56 41 -42 37 -24C16 -24 0 -32 -8 -42C-10 -26 -12 -12 -18 -5Q-25 -4 -27 4Z', h) + S('M-34 -26Q-28 -44 -10 -50', l, 3.4); }
  if (st === 6) top = `<g opacity=".55">${P('M-30 -6C-36 -36 -18 -46 4 -45C26 -45 37 -34 34 -20C22 -30 -4 -34 -14 -24Q-18 -10 -30 -6Z', h)}</g>`;
  if (hat && hat < 3) { const c = hat === 1 ? '#F0523D' : '#3D6BE0', dc = dk(c, 0.18); // hair above the brim is under the hat
    top = `<clipPath id="yh${n}"><rect x="-80" y="-31" width="160" height="140"/></clipPath><g clip-path="url(#yh${n})">${top}</g>`; if (st === 5) back = '';
    top += hat === 1 ? P('M-39 -26C-40 -57 -16 -68 4 -68C27 -68 39 -51 38 -27Z', c) + P('M-39 -26C-40 -57 -16 -68 -2 -68C-18 -54 -22 -42 -20 -27Z', dc) + P('M10 -35Q50 -39 62 -28Q64 -21 56 -22Q26 -30 -8 -25Q-12 -33 10 -35Z', dc) + C(3, -69, 4, dc)
      : P('M-38 -28C-42 -58 -20 -74 2 -74C28 -74 42 -56 38 -28Z', c) + R(-42, -38, 84, 16, 8, dc) + S('M-14 -66Q-20 -54 -20 -44M4 -68V-44M20 -64Q24 -54 24 -44', dc, 3) + C(1, -76, 9, '#FFF1DC'); }
  if (hat === 3) top += P('M-41 -19C-28 -42 2 -48 40 -36L39 -26C6 -38 -22 -32 -38 -10Z', '#F0523D');
  const beard = bd === 1 ? P('M4 21Q12 14 19 19Q28 14 34 20Q28 25 19 23Q10 26 4 21Z', dk(h, 0.1)) : bd >= 2 ? P(bd === 2 ? 'M-24 2C-20 14 -8 18 4 17Q12 12 19 17Q28 12 34 14C35 32 21 42 5 42C-14 42 -28 28 -24 2Z' : 'M-27 -4C-20 12 -8 17 4 17Q12 12 19 17Q28 12 35 12C40 40 24 60 6 60C-16 60 -34 34 -27 -4Z', dk(h, 0.1)) : '';
  return [back, skinHead(skin) + nose(dk(skin, 0.13)) + ear(skin) + beard, top];
}
/** Two eyes seen from the side: the far one is narrower. The lids give the temper, and they also blink. */
function eyes(k: string): string {
  const f = F[k], [a, b, y, r] = f.eyes, id = `ce${n}`;
  const one = (x: number, rx: number, i: number) => `<clipPath id="${id}${i}"><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${r}"/></clipPath><g clip-path="url(#${id}${i})">${E(x, y, rx, r, W)}<g data-r="pu${i}">${E(x + rx * 0.2, y + 1.5, r * 0.5, r * 0.58, INK)}${C(x + rx * 0.2 + 1.6, y - 1.2, 1.7, W)}</g><g data-r="lid${i}"><rect x="${x - rx - 1}" y="${y - r - 2 - r * 2.2}" width="${rx * 2 + 2}" height="${r * 2.2 + 1}" fill="${f.lid}"/>${S(`M${x - rx - 1} ${y - r - 1}H${x + rx + 1}`, dk(f.lid, 0.45), 2.2)}</g></g>`;
  const happy = (x: number, rx: number) => S(`M${x - rx} ${y + 3}Q${x} ${y - r * 1.1} ${x + rx} ${y + 3}`, k === 'sato' ? '#FFE9C4' : INK, 4.4);
  const br = (x: number, rx: number) => S(`M${x - rx} ${y - r - 5 - f.tilt * 0.28}Q${x} ${y - r - 9} ${x + rx} ${y - r - 5 + f.tilt * 0.28}`, f.brow, f.bw);
  return `<g data-r="open">${one(a, r * 0.92, 0)}${one(b, r * 0.7, 1)}</g><g data-r="joy" style="display:none">${happy(a, r * 0.86)}${happy(b, r * 0.66)}</g><g data-r="brow">${br(a, r * 0.74)}${br(b, r * 0.46)}</g>`;
}
const MO: Record<string, (w: number, s: number) => [string, boolean]> = {
  n: (w, s) => [`M${-w} ${-s * 2}Q0 ${s * 9} ${w * 0.8} ${-s * 3}`, false], hm: (w) => [`M${-w * 0.6} 1Q0 5 ${w * 0.7} -1`, false], a: (w) => [`M${-w} -3Q0 -1 ${w * 0.85} -4Q${w * 0.8} 12 -1 12Q${-w * 0.9} 11 ${-w} -3Z`, true], i: (w) => [`M${-w} -3Q0 0 ${w * 0.85} -4Q${w * 0.6} 6 -1 6Q${-w * 0.8} 6 ${-w} -3Z`, true], e: (w) => [`M${-w * 0.9} -3Q0 -1 ${w * 0.8} -4Q${w * 0.7} 8 -1 8Q${-w * 0.8} 8 ${-w * 0.9} -3Z`, true], u: () => ['M-4 1A4 4.500 0 1 1 4 1A4 4.500 0 1 1 -4 1Z', true], o: () => ['M-5.500 2A5.500 7 0 1 1 5.500 2A5.500 7 0 1 1 -5.500 2Z', true], ha: (w) => [`M${-w * 1.15} -5Q0 -2 ${w} -6Q${w} 15 -1 15Q${-w * 1.1} 14 ${-w * 1.15} -5Z`, true],
};
function mouth(k: string): string { const [x, y, w] = F[k].mouth; if (!w) return ''; return `<g transform="translate(${x} ${y})">${Object.entries(MO).map(([m, f]) => { const [d, open] = f(w, F[k].smile); return `<g data-mo="${m}"${open ? ' transform="translate(0 -2.5) scale(.84)"' : ''}${m === 'n' ? '' : ' style="display:none"'}>${open ? `<clipPath id="cm${n}${m}"><path d="${d}"/></clipPath><path d="${d}" fill="${F[k].lip}"/><g clip-path="url(#cm${n}${m})">${'aieha'.includes(m) || m === 'ha' ? R(-w * 1.2, -8, w * 2.4, m === 'ha' ? 9 : 7, 2, W) : ''}${m === 'a' || m === 'ha' ? E(0, 13, w * 0.6, 5, '#EE6F6A') : ''}</g>` : S(d, F[k].lip, 3.6)}</g>`; }).join('')}</g>`; }
const skinHead = (c: string) => P('M-31 -18C-31 -36 -14 -43 4 -43C24 -43 34 -32 34 -14V12C34 31 21 40 5 40C-16 40 -31 29 -31 9Z', c);
const nose = (c: string) => P('M17 5C24 7 29 15 23 18C17 19 13 16 17 5Z', c);
const ear = (c: string, x = -17, y = 5) => E(x, y, 7.5, 9.5, c) + E(x + 1, y + 1, 3.5, 5, dk(c, 0.14));
/** A head at its own size, its neck at 0,38. own = something else instead of the usual mouth. */
export function head(k: string, own = ''): string {
  n++; const f = F[k]; let back = '', base = '', top = '';
  if (k === 'sato') { back = C(-28, -36, 14, '#8D5B34') + C(-28, -35, 7.5, '#F2B79A') + C(27, -41, 13, '#8D5B34') + C(28, -40, 7, '#F2B79A'); base = P('M-46 12L-56 20L-43 22L-48 33L-32 31C-20 40 -4 42 10 41C30 40 40 34 45 24L57 27L51 14C50 8 50 4 50 0C50 -28 34 -47 6 -47C-26 -47 -44 -26 -46 12Z', f.skin) + P('M12 -47C24 -46 30 -34 24 -16H8C0 -30 2 -44 12 -47Z', '#EFCB96') + P('M-8 -2C-10 -18 6 -22 18 -14C24 -20 44 -20 49 -4C50 8 40 12 30 8C18 18 -6 16 -8 -2Z', '#4A2F28') + E(28, 19, 21, 14.5, '#F8E2BA'); top = P('M30 6Q39 2 45 7Q46 15 37 16Q30 15 30 6Z', INK) + E(36, 7.5, 2.6, 1.4, W, 'opacity=".7"') + `<g data-r="leaf">${P('M4 -46C-14 -52 -22 -70 -12 -84C6 -82 16 -64 4 -46Z', '#5DB55A')}${S('M4 -46Q-4 -60 -10 -74', '#3E8F45', 3)}</g>`; }
  if (k === 'kato') { base = E(0, 0, 26, 25, f.skin) + P('M-26 2C-26 18 -12 26 2 25C10 24 14 20 16 14C4 20 -14 18 -26 2Z', '#4B5272') + P('M-24 -10C-20 -28 8 -30 20 -17C8 -14 -10 -12 -24 -10Z', '#E5402F'); top = `<g data-r="bk">${P('M22 10L66 18Q70 21 65 22L18 20Z', '#D99A2B')}</g>` + P('M20 4Q26 3 32 6L68 16Q72 19 67 19L18 15Z', '#F6BC45'); }
  if (k === 'tanaka') { const c = f.skin, a = '#3F479E'; back = P('M-36 -14L-38 -64Q-37 -70 -31 -67L-2 -42Z', c) + P('M-32 -34L-33 -57L-14 -43Z', '#5B2A22') + P('M10 -42L28 -68Q33 -72 35 -66L40 -24Z', c) + P('M18 -44L29 -58L33 -38Z', '#5B2A22'); base = P('M-44 4C-46 -28 -24 -47 4 -47C30 -47 42 -31 44 -13C50 -6 62 2 68 8Q70 14 64 17C54 22 46 32 30 38C12 44 -10 43 -24 37L-40 41L-36 30L-54 25L-42 17Z', c) + P('M68 8Q70 14 64 17C54 22 46 32 30 38C12 44 -10 43 -24 37C-24 22 -8 14 12 14C30 14 44 8 50 -4C56 2 63 4 68 8Z', '#FFF1DE'); top = E(65, 9, 6, 5, INK) + E(64, 7.5, 2, 1.1, W, 'opacity=".7"') + P('M-40 -16C-30 -48 26 -60 43 -20C24 -40 -14 -44 -40 -16Z', a) + C(-41, -15, 6, dk(a, 0.15)) + P('M-42 -15L-58 -20L-55 -9ZM-42 -14L-52 0L-44 2Z', a); }
  if (k === 'student') { const h = '#9A4A2A', l = mix(h, '#FFD9A8', 0.18); back = C(-29, -6, 11, dk(h, 0.18)) + C(-34, -24, 13, dk(h, 0.18)); base = skinHead(f.skin) + nose('#DE9C6C') + ear(f.skin) + C(1, 14, 1.7, '#D08A5C') + C(-5, 17, 1.7, '#D08A5C') + C(5, 19, 1.7, '#D08A5C'); top = C(-26, -22, 12, h) + C(-26, -42, 15, h) + C(-8, -53, 16, h) + C(13, -54, 15, h) + C(30, -44, 13, h) + R(-26, -48, 58, 22, 10, h) + C(-10, -30, 9, h) + C(6, -28, 9, h) + C(21, -29, 8, h) + S('M-32 -44Q-24 -52 -18 -44M-10 -58Q0 -64 5 -56M14 -58Q24 -60 26 -51', l, 3.2); }
  if (k === 'ishida') { base = P('M-32 6C-34 -28 -14 -45 10 -44C38 -43 52 -24 53 -2C54 12 50 22 42 27C32 35 18 39 0 39C-20 39 -31 26 -32 6Z', f.skin) + P('M38 2C46 -2 54 0 53 8C53 14 50 20 45 22C38 18 35 8 38 2Z', mix(f.skin, '#FFF6CF', 0.35)) + S('M46 7V9', '#54602E', 3) + S('M-20 12Q-14 17 -8 14M-20 20Q-14 25 -7 22', dk(f.skin, 0.22), 2.6) + E(-16, -26, 6, 4, dk(f.skin, 0.12), 'transform="rotate(-30 -16 -26)"') + E(-22, -12, 3.5, 3, dk(f.skin, 0.12)) + E(-3, -35, 3.5, 2.4, dk(f.skin, 0.12)); }
  if (k === 'you') [back, base, top] = youHead();
  const e = eyes(k), G = (c: string, d: string) => `<g fill="none" stroke="${c}" stroke-width="3.200" stroke-linecap="round">${d}</g>`;
  const gc = k === 'you' && YOU.v[0] > 3 ? '#F2C14E' : '#3B3552', glass = k === 'you' ? (YOU.v[4] ? G(gc, (YOU.v[4] === 1 ? C(6, -1, 12.5, 'none') + E(27, -1, 9, 12.5, 'none') : R(-7, -12, 25, 22, 6, 'none') + R(20, -12, 17, 22, 6, 'none')) + S('M-7 -2L-17 0', gc, 3.2)) : '') : k === 'aya' ? G('#1F6B4F', C(5, -1, 12, 'none') + E(26, -1, 8.6, 12, 'none') + S('M-7 -2L-17 0', '#1F6B4F', 3.2)) : k === 'kato' ? G('#C8453A', C(-6, -3, 11.5, 'none') + E(14, -3, 8.4, 11.5, 'none')) : k === 'ishida' ? G('#B98A2E', S('M-6 -2A12 12 0 0 0 18 -2M20.500 -2A8.500 12 0 0 0 38 -2', '#B98A2E', 3.2)) : '';
  return `<g data-r="hd">${back}${base}${k === 'kato' ? e + top : top + e}${glass}${own || mouth(k)}</g>`;
}
