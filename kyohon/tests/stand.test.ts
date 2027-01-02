import { describe, expect, it } from 'vitest';
import { WHO, actStand, drawStand } from '../src/cozy/stand';
import { NAMES } from '../src/cozy/figs';
import { DRAWN, Person, type Pose } from '../src/cozy/people';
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
  it('everyone with a name can stand', () => { expect([...Object.keys(WHO), ...DRAWN].sort()).toEqual(Object.keys(NAMES).sort()); });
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

describe('people in the newer style', () => {
  const uses: Pose[] = ['stand', 'do', 'bust'], moods = ['', 'hello', 'yes', 'no', 'think', 'hop'];
  it('everyone knows the shared poses', () => { for (const k of DRAWN) { const p = new Person(k, 'stand'); for (const m of moods) { p.play(m); p.step(1 / 60); expect(p.draw('t').length, `${k} ${m}`).toBeGreaterThan(1000); } } });
  it('draws without broken numbers, and clips belong to one figure only', () => {
    for (const k of DRAWN) for (const use of uses) for (const m of moods) {
      const p = new Person(k, use); p.play(m);
      for (let i = 0; i < 240; i++) { p.step(1 / 60); if (i % 6) continue; const art = p.draw('one'); if (/NaN|undefined|Infinity/.test(art)) throw new Error(`${k} ${use} ${m || 'waiting'} frame ${i}`); if (!i) { const ids = [...art.matchAll(/ id="([^"]+)"/g)].map((x) => x[1]); expect(new Set(ids).size).toBe(ids.length); expect(ids.every((x) => x.startsWith('one'))).toBe(true); } }
    }
  });
  it('arms turn smoothly, feet come back to the floor, and everyone goes back to waiting', () => {
    const bad: string[] = [], turn = (a: number, b: number) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))) * 57.3;
    for (const k of DRAWN) for (const use of ['stand', 'do'] as Pose[]) for (const m of moods) {
      const p = new Person(k, use); p.step(1 / 60); let was = { ...p.now }; p.play(m);
      for (let i = 0; i < 480; i++) { p.step(1 / 60); const now = p.now; for (const a of ['aL', 'bL', 'aR', 'bR']) { const d = turn(now[a], was[a]); if (!(d < 27)) bad.push(`${k} ${use} ${m} ${a} frame ${i}: ${d.toFixed(0)}`); } was = { ...now }; }
      if (use === 'stand' && (Math.abs(was.y) > 1.5 || was.legL > 1.5 || was.legR > 1.5)) bad.push(`${k} ${m}: not on the floor`);
    }
    expect(bad.slice(0, 12)).toEqual([]);
  });
  it('the mouth follows the voice and closes after it', () => { for (const k of DRAWN) { const p = new Person(k, 'stand'); p.mouth = 'a'; for (let i = 0; i < 20; i++) p.step(1 / 60); expect(p.now.mo, k).toBeGreaterThan(0.6); p.mouth = undefined; for (let i = 0; i < 60; i++) p.step(1 / 60); expect(p.now.mo, k).toBeLessThan(0.1); } });
});
