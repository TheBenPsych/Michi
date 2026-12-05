import { describe, it, expect } from 'vitest';
import { L, STEP_KANA, CHAPTERS, STEPS, where } from '../src/data/content';
import { SERIALS } from '../src/serial';

const lastStep = (ch: number) => where(STEPS.indexOf(CHAPTERS[ch].steps[0])).first + CHAPTERS[ch].steps.length - 1;
describe('Mika’s diary', () => {
  it('every episode uses only kana and kanji taught by the end of its chapter, and has its recordings', () => {
    for (const [ch, e] of Object.entries(SERIALS)) {
      const known = STEP_KANA[lastStep(+ch - 1)];
      const texts = [...e.l.map((l) => l[0]), ...e.q.flatMap((q) => [q[0], ...q[2]]), ...e.w.m.map((m) => m[0])];
      for (const t of texts) for (const k of t) if (/[ぁ-んァ-ヶ一-鿿]/.test(k)) expect(known, `chapter ${ch}: ${k} in ${t}`).toContain(k);
      e.l.forEach((l, i) => expect(L[`sr${ch}_${i}`]?.ja, `sr${ch}_${i} (run python3 scripts/serial.py)`).toBe(l[0]));
      e.q.forEach((q, i) => { expect(L[`sq${ch}_${i}`]?.ja).toBe(q[0]); expect(new Set(q[2]).size, `chapter ${ch} q${i}`).toBe(q[2].length); expect(q[2].length).toBeGreaterThanOrEqual(2); });
      expect(e.w.m.length).toBeGreaterThan(0);
    }
  });
  it('episodes sit in written chapters, one each', async () => {
    const { serialCards } = await import('../src/serial');
    for (const ch of Object.keys(SERIALS)) { expect(+ch).toBeLessThanOrEqual(CHAPTERS.length); expect(serialCards(+ch - 1).length).toBe(SERIALS[ch].q.length + 2); }
  });
});
