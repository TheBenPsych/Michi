/** People without a part in the story: passers-by, shop staff, the wedding pair in their kimono. Drawn from the cast's own shapes in other colours. */
import { C, P, R, S, dk, mir, mix, type Person } from './engine';
import { CREAM, FIRST, V, YEL } from './people';
import { PEOPLE } from './later';

const luma = (h: string) => [0.3, 0.59, 0.11].reduce((n, w, i) => n + w * parseInt(h.slice(1 + i * 2, 3 + i * 2), 16), 0);
/** The same hair in another colour: the base tone is swapped, darker and lighter tones keep their distance from it. */
const dye = (s: string | undefined, from: string, to: string) => s && s.replace(/#[0-9A-F]{6}/gi, (c) => (c.toUpperCase() === from.toUpperCase() ? to : luma(c) < luma(from) ? dk(to, 0.28) : luma(c) - luma(from) < 90 ? mix(to, '#FFE2C8', 0.22) : c));
const SKINS = ['#F9CFA9', '#EBB98C', '#F3C9A0', '#E0A877', '#C98A5C', '#F6D3B4'], HAIRS = ['#2A2226', '#3B2430', '#4A2D26', '#6B4A32', '#22202A', '#7A3F28'];
const BOTS = ['#2F3E66', '#3C3F4C', '#4A4A58', '#6B5F52', '#34405A', '#6E5240'], SHOES = ['#33262A', '#6B3B2A', '#F4F1EA'];

type Hair = 'short' | 'tied' | 'long' | 'bob';
const MODELS: Record<Hair, string[]> = { short: ['hiroto', 'iwata'], tied: ['aya'], long: ['haruka'], bob: ['sakai', 'hiroko'] };
/** Someone in plain clothes: a top, a collar and trousers. */
function plain(model: string, c: { skin: string; hair: string; top: string; bot: string; shoe: string }, more: Partial<Person> = {}): Person {
  const m = PEOPLE[model], g = m.hair as string;
  return { ...m, name: 'Someone', jp: '', kind: 'person', ...c, skS: undefined, sock: undefined, sleeve: undefined, armC: undefined, handC: undefined, browC: undefined, nose: undefined, faceOver: '', headOver: '', wear: '', propL: '', propR: '', handL: undefined, handR: undefined,
    hairFront: dye(m.hairFront, g, c.hair), hairBack: model === 'hiroto' ? mir(`<ellipse cx="-44" cy="2" rx="8" ry="10" fill="${c.skin}"/>`) : dye(m.hairBack, g, c.hair), hairLow: dye(m.hairLow, g, c.hair),
    on: S(`M-13 ${-m.bh + 4}Q0 ${-m.bh + 20} 13 ${-m.bh + 4}`, dk(c.top, 0.2), 4), rest: { ms: 0.8 }, moves: {}, ...more };
}
const hash = (s: string) => { let n = 7; for (const ch of s) n = (n * 31 + ch.charCodeAt(0)) >>> 0; return n; };
const CROWD = ['#7A5C48', '#4F7A6A', '#8A5A6A', '#5B6B9A', '#A07A3C', '#5E6B7A'];
/** A stranger, always the same one for the same key: "#RRGGBB~hair", where the colour is what they wear. A number on the end ("~3") is the third one in the same clothes in one picture; from there on a crowd also wears other colours. */
export function stranger(key: string): Person {
  const [colour, hair = 'short', nth] = key.split('~'), i = Number(nth) || 0, n = hash(key);
  const all = Object.values(MODELS).flat(), models = MODELS[hair as Hair] || MODELS.short, top = i > 2 ? CROWD[(i + n) % 6] : colour;
  return plain(i ? all[(all.indexOf(models[0]) + i) % all.length] : models[(n >>> 7) % models.length], { skin: SKINS[(n + i) % 6], hair: HAIRS[((n >>> 3) + i) % 6], top: /^#[0-9A-F]{6}$/i.test(top) ? top : '#5E6B7A', bot: BOTS[((n >>> 5) + i) % 6], shoe: SHOES[(n >>> 9) % 3] });
}

const collar = (bh: number, c: string) => P(`M-10 ${-bh - 4}L10 ${-bh + 32}L4 ${-bh + 38}L-20 ${-bh - 4}Z`, c) + P(`M10 ${-bh - 4}L-12 ${-bh + 34}L-6 ${-bh + 38}L20 ${-bh - 4}Z`, c);
const M = FIRST.mori2, O = FIRST.ono;
export const EXTRAS: Record<string, Person> = {
  student: plain('hiroto', { skin: '#F3C9A0', hair: '#4A2D26', top: '#5FA38C', bot: '#3A4566', shoe: '#F4F1EA' }, { name: 'A new student', on: S('M-13 -68Q0 -52 13 -68', '#3F7F6A', 4) + S('M-22 -70L-17 -4M22 -70L17 -4', '#B5623C', 6) }),
  worker: plain('hiroto', { skin: '#E3AC7D', hair: '#2A2226', top: '#2F8F5B', bot: '#2E3038', shoe: '#33262A' }, { name: 'Shop staff', on: P('M-20 -50H20L27 -2Q0 6 -27 -2Z', CREAM) + S('M-20 -50L-14 -70M20 -50L14 -70', CREAM, 5) + S('M-11 -28H11V-17Q0 -10 -11 -17Z', '#D9C7A6', 2.8) }),
  // Mr Mori and Ms Ono on their wedding day
  groom: { ...M, name: 'Mr Mori', top: '#26222B', bot: '#8A868C', shoe: CREAM, leg: 26, lw: 24, fx: 13, bh: 112, tw: 26, bw: 31, kim: 1, propL: '', rest: { ...M.rest, ms: 0.5, lid: 0.2, Lx: -0.2, Rx: -0.2, Ly: 0.62, Ry: 0.62 },
    wear: collar(112, '#FFFFFF') + R(-44, -52, 88, 60, 0, '#A5A1A6') + S('M-16 -50V8M0 -50V8M16 -50V8', '#7D7980', 3) + R(-44, -56, 88, 8, 0, '#5F5B63'), on: C(-17, -84, 3.6, '#FFFFFF') + C(17, -84, 3.6, '#FFFFFF') + C(0, -60, 6, '#FFFFFF') },
  bride: { ...O, name: 'Ms Ono', top: '#FFFDF8', bot: '#FFFDF8', shoe: '#F2EADB', sock: undefined, leg: 8, lw: 12, bh: 94, tw: 24, bw: 40, kim: 1, armC: undefined, sleeve: '#F2EADB', rest: { ms: 1, Lx: -0.28, Rx: -0.28, Ly: 0.6, Ry: 0.6 },
    hairBack: P('M-52 26C-66 -40 -34 -68 0 -68S66 -40 52 26Q0 44 -52 26Z', '#F2EADB'), hairFront: P('M-40 2C-46 -30 -24 -40 0 -40S46 -30 40 2C36 -10 22 -20 0 -20S-36 -10 -40 2Z', '#D9582F') + P('M-46 18C-60 -38 -32 -62 0 -62S60 -38 46 18C48 -22 30 -36 0 -36S-48 -22 -46 18Z', '#FFFDF8') + C(-35, -12, 5, V) + C(-35, -12, 2, YEL),
    wear: collar(94, '#F6D7D2') + R(-44, -52, 88, 20, 0, '#F3E3C2') + R(-44, -44, 88, 4, 0, V) + mir(C(-22, -14, 5, '#F3E3C2') + C(-10, -22, 3.4, '#F3E3C2')), on: '' },
  // Aya's family, in the photo (chapter 6)
  mother: plain('haruka', { skin: '#F9CFA9', hair: '#4A2D26', top: '#B25A78', bot: '#4A4A58', shoe: '#6B3B2A' }, { name: 'A mother', on: S('M-13 -80Q0 -62 13 -80', '#8E4560', 4) + C(0, -58, 4, '#FBF3E2') }),
  father: plain('iwata', { skin: '#EBB98C', hair: '#2A2226', top: '#4F6F9E', bot: '#3C3F4C', shoe: '#33262A' }, { name: 'A father', faceOver: `<g fill="#FFF" fill-opacity=".18" stroke="#33262A" stroke-width="3"><circle cx="-18" cy="0" r="12"/><circle cx="18" cy="0" r="12"/><path d="M-6 0H6"/></g>` }),
  brother: plain('hiroto', { skin: '#F3C9A0', hair: '#4A2D26', top: '#4C8A6A', bot: '#34405A', shoe: '#F4F1EA' }, { name: 'An older brother', wear: S('M-8 -66V-46M8 -66V-46', '#F4F1EA', 3) }),
  sister: plain('aya', { skin: '#F9CFA9', hair: '#3B2430', top: '#E0A33C', bot: '#6E5240', shoe: '#6B3B2A' }, { name: 'An older sister' }),
};
