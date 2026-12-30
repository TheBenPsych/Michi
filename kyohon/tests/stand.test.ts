import { describe, expect, it } from 'vitest';
import { WHO, actStand, drawStand } from '../src/cozy/stand';
import { NAMES } from '../src/cozy/figs';
import { Rig, type Mood } from '../src/cozy/rig';

/** Just enough of a drawing for the rig: parts are found by data-r and remember what was set. */
class Part { at: Record<string, string> = {}; style: Record<string, string> = {}; dataset: Record<string, string> = {}; setAttribute(k: string, v: string) { this.at[k] = v; } }
const build = (k: string) => {
  const art = drawStand(k), parts = new Map([...art.matchAll(/data-r="([^"]+)"/g)].map((m) => { const p = new Part(); p.dataset = { r: m[1] }; return [m[1], p]; }));
  const svg = { querySelectorAll: (q: string) => (q === '[data-r]' ? [...parts.values()] : []) };
  return { art, parts, rig: new Rig(k, svg as unknown as SVGSVGElement, actStand(k), 0.5) };
};
const points = (d: string) => [...d.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map((m) => [+m[1], +m[2]]);

describe('people on their feet', () => {
  it('everyone with a name can stand', () => { expect(Object.keys(WHO).sort()).toEqual(Object.keys(NAMES).sort()); });
  it('has no broken numbers in the drawing', () => { for (const k of Object.keys(WHO)) expect(drawStand(k), k).not.toMatch(/NaN|undefined/); });
  it('moves arms smoothly in every mood, and stays on the ground', () => {
    const bad: string[] = [];
    for (const k of Object.keys(WHO)) for (const m of ['', 'hello', 'yes', 'no', 'think'] as Mood[]) {
      const { parts, rig } = build(k), bone = WHO[k]().sh[2]; for (let i = 0; i < 40; i++) rig.step(1 / 60);
      let was = ['armA', 'armB'].map((n) => points(parts.get(n)!.at.d)); if (m) rig.play(m);
      for (let i = 0; i < (m ? 120 : 60 * (WHO[k]().every + 1)); i++) {
        rig.step(1 / 60); const now = ['armA', 'armB'].map((n) => points(parts.get(n)!.at.d));
        now.forEach((a, j) => a.forEach((p, q) => { const far = Math.hypot(p[0] - was[j][q][0], p[1] - was[j][q][1]); if (!(far < bone * 0.75)) bad.push(`${k} ${m || 'idle'} frame ${i}: ${far.toFixed(1)}`); })); was = now;
        for (const [n, p] of parts) if (/NaN/.test(Object.values(p.at).join())) bad.push(`${k} ${m} ${n} NaN`);
      }
      for (let i = 0; i < 90; i++) rig.step(1 / 60);
      const foot = +/ (-?[\d.]+)\)/.exec(parts.get('fA')!.at.transform)![1]; if (Math.abs(foot - 229) > 0.6) bad.push(`${k} ${m}: foot at ${foot}`);
    }
    expect(bad.slice(0, 12)).toEqual([]);
  });
});
