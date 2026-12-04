import { describe, it, expect } from 'vitest';
import { L, STEP_KANA, STEPS, CHAPTERS, where } from '../src/data/content';
import { CONVO, SLOT } from '../src/convo';

const lastStep = (ch: number) => where(STEPS.indexOf(CHAPTERS[ch].steps[0])).first + CHAPTERS[ch].steps.length - 1;
const texts = (c: (typeof CONVO)[string]) => [c.open?.[0] ?? '', c.close[0], ...c.turns.flatMap((t) => [t.p[0], ...t.o.flatMap((o) => [o[0], o[2]])])];

describe('chapter conversations', () => {
  it('start at chapter 7 and belong to a written chapter', () => {
    for (const ch of Object.keys(CONVO)) { expect(+ch).toBeGreaterThanOrEqual(7); expect(+ch).toBeLessThanOrEqual(CHAPTERS.length); }
  });
  it('use only kana and kanji taught by the end of their chapter', () => {
    for (const [ch, c] of Object.entries(CONVO)) {
      const known = STEP_KANA[lastStep(+ch - 1)];
      for (const t of texts(c)) for (const k of t.replace(SLOT, '')) if (/[ぁ-んァ-ヶ一-鿿]/.test(k)) expect(known, `chapter ${ch}: ${k} in ${t}`).toContain(k);
    }
  });
  it('have every line generated (run python3 scripts/convos.py)', () => {
    for (const [ch, c] of Object.entries(CONVO)) {
      expect(L[`cv${ch}_close`]?.ja, `cv${ch}_close`).toBe(c.close[0]);
      c.turns.forEach((t, i) => { expect(L[`cv${ch}_${i}_p`]?.ja).toBe(t.p[0]); t.o.forEach((o, j) => { expect(L[`cv${ch}_${i}_${j}_re`]?.ja).toBe(o[2]); if (!o[0].includes(SLOT)) expect(L[`cv${ch}_${i}_${j}_me`]?.ja).toBe(o[0]); }); });
    }
  });
  it('give each turn at least one answer, with answers that are told apart', () => {
    for (const [ch, c] of Object.entries(CONVO)) for (const t of c.turns) {
      expect(t.o.length, `chapter ${ch}`).toBeGreaterThan(0);
      expect(new Set(t.o.map((o) => o[0])).size, `chapter ${ch}: duplicate answers`).toBe(t.o.length);
    }
  });
});
