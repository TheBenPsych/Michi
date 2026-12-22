import { describe, it, expect } from 'vitest';
import { JLEVELS, buildTest, levelRange, SECTIONS } from '../src/jlpt';
import { STEPS } from '../src/data/content';

describe('JLPT practice tests', () => {
  it('levels cover the whole course in order', () => {
    let at = 0;
    for (const lv of JLEVELS) { const [a, b] = levelRange(lv); expect(a).toBe(at); expect(b).toBeGreaterThan(a); at = b; }
    expect(at).toBe(STEPS.length);
  });
  it('every level builds a full test with every section', () => {
    for (const lv of JLEVELS) for (let i = 0; i < 3; i++) {
      const { qs } = buildTest(lv);
      for (const s of SECTIONS.filter((x) => x !== 'Words')) expect(qs.filter((q) => q.sec === s).length, `${lv} ${s}`).toBeGreaterThan(s === 'Reading' ? 0 : 2);
      expect(qs.length, lv).toBeGreaterThanOrEqual(22);
    }
  });
});
