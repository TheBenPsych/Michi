import { beforeAll, describe, expect, it } from 'vitest';
import { Toon } from '../src/cast/engine';
import { PEOPLE } from '../src/cast/later';

/** Just enough of a page for the engine to draw on: parts are found by data-k and remember their attributes. */
class Part {
  at: Record<string, string> = {}; style = {}; dataset: Record<string, string> = {}; innerHTML = ''; private kids?: Part[];
  setAttribute(k: string, v: string) { this.at[k] = v; }
  querySelectorAll(q: string) { return q === '[data-k]' ? (this.kids ??= [...this.innerHTML.matchAll(/data-k="([^"]+)"/g)].map((m) => { const e = new Part(); e.dataset = { k: m[1], x: '0', y: '0' }; return e; })) : []; }
  part(k: string) { return (this.querySelectorAll('[data-k]') as Part[]).find((e) => e.dataset.k === k)!; }
}
beforeAll(() => { (globalThis as unknown as { document: unknown }).document = { createElementNS: () => new Part() }; });
const path = (t: Toon, k: string) => (t.el as unknown as Part).part(k).at.d;

const MOVES = ['hello', 'yes', 'no', 'think', 'talk', 'sig'];
/** The elbow: the control point of the curve in the arm's path. */
const elbow = (t: Toon, s: number) => { const m = path(t, `as${s}`).match(/Q(-?[\d.]+) (-?[\d.]+)/)!; return [+m[1], +m[2]]; };

describe('cast movement', () => {
  it('never snaps an elbow from one side to the other', () => {
    const bad: string[] = [];
    for (const [who, d] of Object.entries(PEOPLE)) if (!d.noArm) for (const move of MOVES) {
      const t = new Toon(d); for (let i = 0; i < 20; i++) t.update(1 / 30); t.play(move);
      let last = [elbow(t, -1), elbow(t, 1)], worst = 0;
      for (let i = 0; i < 100; i++) { t.update(1 / 30); const now = [elbow(t, -1), elbow(t, 1)]; now.forEach((p, j) => { worst = Math.max(worst, Math.hypot(p[0] - last[j][0], p[1] - last[j][1]) / (d.arm || 60)); }); last = now; }
      if (!(worst < 0.7)) bad.push(`${who} ${move}: ${worst.toFixed(2)} of an arm in one frame`);
    }
    expect(bad).toEqual([]);
  });
  it('keeps an open mouth on the face', () => {
    const bad = Object.entries(PEOPLE).filter(([, d]) => !d.beak).filter(([, d]) => {
      const t = new Toon(d); t.say([[0, 'a'], [2, 'n']]); let low = 0;
      for (let i = 0; i < 30; i++) { t.update(1 / 30); const n = path(t, 'm').match(/-?[\d.]+/g)!.map(Number); low = Math.max(low, n[1] * 0.25 + n[9] * 0.75); }
      return (d.mouth?.y || 20) + low > d.hh + 1;
    }).map(([who]) => who);
    expect(bad).toEqual([]);
  });
});
