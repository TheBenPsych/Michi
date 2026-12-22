import { describe, it, expect } from 'vitest';
import { MARKS, PASS, block, nextMark, placeAt, stretch } from '../src/placement';
import { S, dueItems, today } from '../src/store';
import { CHAPTERS, STEPS } from '../src/data/content';

describe('level check', () => {
  it('finds every level within eight blocks', () => {
    for (let truth = -1; truth < MARKS.length; truth++) {
      let lo = -1, hi = MARKS.length, n = 0;
      for (let i = nextMark(lo, hi); i != null; i = nextMark(lo, hi)) { n++; if (i <= truth) lo = i; else hi = i; }
      expect(lo).toBe(truth); expect(n).toBeLessThanOrEqual(8);
    }
  });
  it('builds six questions for every stretch of the course', () => {
    expect(MARKS.at(-1)).toBe(CHAPTERS.length);
    for (let i = 0; i < MARKS.length; i++) for (let k = 0; k < 3; k++) expect(block(i).cards.length, `chapter ${MARKS[i]}`).toBe(6);
    expect(PASS).toBeLessThan(6);
  });
  it('places someone at N3 without a review pile', () => {
    const [, step] = stretch(MARKS.indexOf(104));
    placeAt(step);
    expect(S.step).toBe(step); expect(S.kana.length).toBeGreaterThan(300);
    expect(dueItems(Infinity).length).toBe(0);
    const perDay: Record<number, number> = {};
    for (const it of Object.values(S.items)) perDay[it.due - today()] = (perDay[it.due - today()] ?? 0) + 1;
    expect(Math.max(...Object.values(perDay))).toBeLessThan(30);
    placeAt(10); expect(S.step).toBe(step);
    expect(STEPS.length).toBeGreaterThan(step);
  });
});
