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
  it('later stories are longer', () => {
    const len = (t: (typeof LIB.texts)[number]) => t.s.reduce((n, [j]) => n + j.length, 0);
    expect(len(LIB.texts.at(-1)!)).toBeGreaterThan(5 * len(LIB.texts[0]));
  });
});
