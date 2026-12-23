import { fill, isCast, spot, type Arms } from './cast';

/** People in the story pictures. The characters themselves live in ./cast; here they are placed into a scene. */
export type { Arms, Expr, Stance as Pose } from './cast';
export { fill };
/** Mixes two hex colours; t is how much of b. */
export const mix = (a: string, b: string, t: number) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('').toUpperCase();
/** A person in an older scene, given by the top and size of the old drawing. Pass a cast key (such as 'mika') as top to draw that character; otherwise a stranger in that colour, with the hair kind of the old drawing. */
export function figure(top: string, hairPath: string, x: number, y: number, s: number, arms: Arms = {}): string {
  return place(top, hairPath, x, y + 62 * s, 74 * s, arms);
}
/** A person with feet on the ground at (cx, ground), h tall when standing. top is a cast key or a top colour; arm targets are in scene coordinates. */
export function place(top: string, hairPath: string, cx: number, ground: number, h: number, arms: Arms = {}): string {
  const hair = hairPath.includes('M12 6c10') ? 'tied' : /c-4 20|c-2 10/.test(hairPath) ? 'long' : hairPath.startsWith('M-13 18a13') ? 'bob' : 'short';
  return spot(isCast(top) ? top : `${top}~${hair}`, cx, ground, h, arms);
}
