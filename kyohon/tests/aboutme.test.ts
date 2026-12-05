import { describe, it, expect } from 'vitest';
import { L, STEP_KANA, CHAPTERS, STEPS, where } from '../src/data/content';
import { ABOUTME } from '../src/aboutme';
import { SLOT } from '../src/convo';

const lastStep = (ch: number) => where(STEPS.indexOf(CHAPTERS[ch].steps[0])).first + CHAPTERS[ch].steps.length - 1;
describe('about you', () => {
  it('each question has a recorded line, an answer form, and uses only kana taught by its chapter', () => {
    for (const t of ABOUTME) {
      expect(L[`me_${t.key}_q`]?.ja, `${t.key} (run python3 scripts/aboutme.py)`).toBe(t.q[0]);
      expect(!!t.a !== !!t.o, t.key).toBe(true);
      if (t.a) expect(t.e, t.key).toContain(SLOT);
      if (t.a) expect(t.a).toContain(SLOT);
      t.o?.forEach(([j], i) => expect(L[`me_${t.key}_${i}`]?.ja).toBe(j));
      const known = STEP_KANA[lastStep(t.ch - 1)];
      for (const s of [t.q[0], t.a ?? '', ...(t.o ?? []).map((o) => o[0])]) for (const k of s.replace(SLOT, '')) if (/[ぁ-んァ-ヶ一-鿿]/.test(k)) expect(known, `${t.key}: ${k} in ${s}`).toContain(k);
    }
    expect(new Set(ABOUTME.map((t) => t.key)).size).toBe(ABOUTME.length);
  });
  it('review chapters get an interview, the self-introduction and the timer', async () => {
    const { meCards } = await import('../src/aboutme');
    const r = CHAPTERS.findIndex((c, i) => i > 20 && c.title.startsWith('Review'));
    expect(meCards(r).length).toBeGreaterThanOrEqual(5);
    expect(meCards(4).length).toBe(2); // chapter 5: name question + say it
  });
});
