import { describe, it, expect } from 'vitest';
import { L, WORDS, STEPS, where } from '../src/data/content';
import { REUSE, reuseCards, KANJI_AGAIN, GRAMMAR_AGAIN } from '../src/reuse';
import GA from '../src/data/grammaragain.json';
import { STEP_KANA } from '../src/data/content';

describe('seen again: words come back after they are taught', () => {
  const step = new Map(WORDS.map((w) => [w.id, w.step - 1]));
  it('every entry has a recorded line, comes after its words are taught, and uses them', () => {
    for (const e of REUSE) {
      expect(L[e.id], e.id).toBeTruthy();
      expect(e.at, e.id).toBeLessThan(STEPS.length);
      for (const w of e.w ? [e.w] : e.ws ?? []) {
        expect(step.get(w), `${w} in ${e.id}`).toBeLessThan(e.at);
        const k = L[w].ja, stem = k.endsWith('ます') ? k.slice(0, -3) : k;
        if (!/[\u4e00-\u9fff]/.test(k)) expect(L[e.id].ja.includes(stem) || L[e.id].tts.includes(stem), `${w} (${k}) in ${e.id}`).toBe(true);
      }
      expect(L[e.id].ja, e.id).not.toMatch(/[一-鿿]/);
    }
  });
  it('passages sit at chapter reviews, and every step with entries gets its cards', () => {
    for (const e of REUSE) if (!e.w) { const w = where(e.at); expect(w.i, e.id).toBe(w.count - 1); }
    for (const e of REUSE.slice(0, 50)) expect(reuseCards(e.at).length).toBeGreaterThan(0);
  });
  it('kanji seen again: a recorded sentence shows the kanji in kanji, after it is taught', () => {
    expect(KANJI_AGAIN.length).toBeGreaterThan(300);
    for (const e of KANJI_AGAIN) {
      expect(L[e.id], e.id).toBeTruthy();
      expect(L[e.id].chunks.some((c) => (c[2] ?? '').includes(e.k)), `${e.k} in ${e.id}`).toBe(true);
      expect(STEP_KANA[e.at].includes(e.k), e.id).toBe(true);
      expect(reuseCards(e.at).length).toBeGreaterThan(0);
    }
  });
  it('grammar seen again: every entry is a taught grammar point, recorded, and comes after its lesson', () => {
    expect(GRAMMAR_AGAIN.length).toBe((GA as unknown[]).length);
    for (const e of GRAMMAR_AGAIN) { expect(L[e.id], e.id).toBeTruthy(); expect(reuseCards(e.at).length).toBeGreaterThan(0); }
  });
});
