import { describe, it, expect } from 'vitest';
import { STEPS, STEP_KANA, L } from '../src/data/content';
import { S } from '../src/store';
import { gapTier, gapOk, gapAt } from '../src/cards';

describe('fill the gap ladder', () => {
  it('grows from one choice blank to typed blanks to passages', () => {
    expect([0, 19, 20, 59, 60, 104, 105, 170].map(gapTier)).toEqual([1, 1, 2, 2, 3, 3, 4, 4]);
  });
  it('blanks the particle first', () => {
    expect(gapAt('s_wsensei', 1)).toEqual([1]);
    expect(gapAt('s_gakkou_de', 2).every((i) => ['で', 'を'].includes(L.s_gakkou_de.chunks[i][0]))).toBe(true);
  });
  it('accepts kana, romaji and common spellings when typing', () => {
    expect(gapOk(['を', 'o'], 'を')).toBe(true); expect(gapOk(['を', 'o'], 'o')).toBe(true); expect(gapOk(['を', 'o'], 'wo')).toBe(true);
    expect(gapOk(['は', 'wa'], 'wa')).toBe(true); expect(gapOk(['がっこう', 'gakkō'], 'gakkou')).toBe(true); expect(gapOk(['がっこう', 'gakkō'], 'gakko')).toBe(true);
    expect(gapOk(['で', 'de'], 'ni')).toBe(false); expect(gapOk(['で', 'de'], '')).toBe(false);
  });
  it('every step that builds a sentence first practises a gap, then has a graded gap', async () => {
    const { stepCards } = await import('../src/lessons');
    const tiers = new Set<number>();
    for (let n = 0; n < STEPS.length; n++) {
      S.kana = [...STEP_KANA[n]];
      const cards = stepCards(n, [...(STEP_KANA[n - 1] ?? '')]);
      const b = cards.findIndex((c) => c.gap && L[c.gap.id].chunks.length >= 2);
      if (b < 0) continue;
      const p = cards.findIndex((c) => c.fill && c.practice), // On some steps the graded gap is the whole sentence by ear instead (typing.ts).
        g = cards.findIndex((c) => (c.fill || (c.typed === 'dictate' && L[c.line!].chunks.length > 1)) && !c.practice);
      expect(p, `step ${n + 1}: practice gap before the first build`).toBeGreaterThanOrEqual(0);
      expect(p).toBeLessThan(b);
      if (cards.some((c) => c.gap && L[c.gap.id].chunks.length >= 2 && !c.practice && c.item)) expect(g, `step ${n + 1}: graded gap after the practice one`).toBeGreaterThan(p);
      tiers.add(cards[p].fill!);
    }
    expect([...tiers].sort()).toEqual([1, 2, 3, 4]);
  });
});
