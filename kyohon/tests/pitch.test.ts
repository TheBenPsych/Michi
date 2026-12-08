import { describe, it, expect } from 'vitest';
import { PITCH, morae, highs, PAIRS } from '../src/pitch';
import { L, WORDS } from '../src/data/content';

describe('pitch accent', () => {
  it('morae and the high-low pattern follow the rules', () => {
    expect(morae('きょうしつ')).toEqual(['きょ', 'う', 'し', 'つ']);
    expect(highs(0, 3)).toEqual([false, true, true, true]);
    expect(highs(1, 3)).toEqual([true, false, false, false]);
    expect(highs(2, 3)).toEqual([false, true, false, false]);
    expect(highs(3, 3)).toEqual([false, true, true, false]);
  });
  it('most course words have a pitch, every one fits its word, and the pairs differ', () => {
    for (const [id, n] of Object.entries(PITCH)) { expect(L[id], id).toBeTruthy(); expect(n).toBeLessThanOrEqual(morae(L[id].ja).length); }
    expect(WORDS.filter((w) => w.id in PITCH).length / WORDS.length).toBeGreaterThan(0.85);
    for (const p of PAIRS) expect(p.a[2]).not.toBe(p.b[2]);
  });
});
