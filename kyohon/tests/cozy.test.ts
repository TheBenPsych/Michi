import { describe, expect, it } from 'vitest';
import { PLANS, cutsOf, partAt } from '../src/cozy/path';
import { CAST } from '../src/cozy/figs';
import { cozyFor } from '../src/look/on';
import { stepCards } from '../src/lessons';
import { CHAPTERS, STEP_KANA, where } from '../src/data/content';

describe('cozy chapters', () => {
  const steps = STEP_KANA.map((_, n) => n).slice(0, 40).filter((n) => cozyFor(where(n).ch));
  it('every step has its stones, each with someone who is drawn', () => {
    expect(steps.length).toBe(CHAPTERS.filter((_, ch) => cozyFor(ch)).reduce((a, c) => a + c.steps.length, 0));
    for (const n of steps) { expect(PLANS[n]?.parts.length, `step ${n}`).toBe(PLANS[n].cuts.length + 1); for (const p of PLANS[n].parts) expect(CAST).toContain(p.who); }
  });
  it('the parts are cut for the cards the step really has', () => {
    for (const n of steps) {
      const total = stepCards(n, [...(STEP_KANA[n - 1] ?? '')]).length;
      expect(PLANS[n].len, `step ${n}`).toBe(total); expect(cutsOf(n, total)).toEqual(PLANS[n].cuts);
      expect(partAt(n, 0, total)).toBe(0); expect(partAt(n, total - 1, total)).toBe(PLANS[n].parts.length - 1);
    }
  });
});
