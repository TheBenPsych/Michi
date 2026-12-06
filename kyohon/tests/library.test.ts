import { describe, it, expect } from 'vitest';
import { L, STEPS } from '../src/data/content';
import LIB from '../src/data/library.json';

describe('library', () => {
  it('every story is recorded line by line, opens inside the course, and has answerable questions', () => {
    let last = 0;
    for (const t of LIB.texts) {
      expect(t.step, t.id).toBeGreaterThanOrEqual(last); last = t.step;
      expect(t.step, t.id).toBeLessThan(STEPS.length);
      t.s.forEach(([j], i) => { expect(L[`lb_${t.id}_${i}`]?.ja, `${t.id} ${i} (run python3 scripts/library.py)`).toBe(j); expect(/[A-Za-z]/.test(j), j).toBe(false); });
      for (const [, opts, ok] of t.q as [string, string[], number][]) expect(opts[ok], t.id).toBeTruthy();
    }
  });
  it('listening conversations and narrow sets are recorded, in voices that exist', () => {
    const LX = LIB as unknown as { listen: { id: string; step: number; l: string[][]; q?: [string, string[], number][] }[]; narrow: { id: string; step: number; v: { voice: string; l: string[][] }[]; q: [string, string[], number][] }[] };
    for (const t of LX.listen) t.l.forEach(([v, tb, nat], i) => { expect(L[`rs_${t.id}_${i}_t`]?.ja, t.id).toBe(tb); expect(L[`rs_${t.id}_${i}_n`]?.ja).toBe(nat); expect(['m', 'f']).toContain(v); });
    for (const n of LX.narrow) {
      expect(n.v.length, n.id).toBe(4); expect(n.step).toBeLessThan(STEPS.length);
      n.v.forEach((v, k) => v.l.forEach(([j], i) => { expect(L[`nl_${n.id}_${k}_${i}`]?.ja, `${n.id} (run python3 scripts/listening.py)`).toBe(j); expect(L[`nl_${n.id}_${k}_${i}`].voices).toEqual([v.voice]); }));
      for (const [, opts, ok] of n.q) expect(opts[ok]).toBeTruthy();
    }
    expect(Math.max(...LX.listen.map((t) => t.step))).toBeGreaterThan(STEPS.length * 0.9);
  });
  it('later stories are longer', () => {
    const len = (t: (typeof LIB.texts)[number]) => t.s.reduce((n, [j]) => n + j.length, 0);
    expect(len(LIB.texts.at(-1)!)).toBeGreaterThan(5 * len(LIB.texts[0]));
  });
});
