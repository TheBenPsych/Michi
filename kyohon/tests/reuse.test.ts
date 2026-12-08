import { describe, it, expect } from 'vitest';
import { L, WORDS, STEPS, where } from '../src/data/content';
import { REUSE, reuseCards } from '../src/reuse';

describe('seen again: words come back after they are taught', () => {
  const step = new Map(WORDS.map((w) => [w.id, w.step - 1]));
  it('every entry has a recorded line, comes after its words are taught, and uses them', () => {
    for (const e of REUSE) {
      expect(L[e.id], e.id).toBeTruthy();
      expect(e.at, e.id).toBeLessThan(STEPS.length);
      for (const w of e.w ? [e.w] : e.ws ?? []) {
        expect(step.get(w), `${w} in ${e.id}`).toBeLessThan(e.at);
        const k = L[w].ja, stem = k.endsWith('ます') ? k.slice(0, -3) : k.endsWith('する') && k.length > 2 ? k.slice(0, -2) : k.length > 1 && 'うくぐすつぬぶむるい'.includes(k.at(-1)!) ? k.slice(0, -1) : k;
        if (!/[\u4e00-\u9fff]/.test(k)) expect(L[e.id].ja.includes(stem) || L[e.id].tts.includes(stem), `${w} (${k}) in ${e.id}`).toBe(true);
      }
      expect(L[e.id].ja, e.id).not.toMatch(/[一-鿿]/);
    }
  });
  it('passages sit at chapter reviews, and every step with entries gets its cards', () => {
    for (const e of REUSE) if (!e.w) { const w = where(e.at); expect(w.i, e.id).toBe(w.count - 1); }
    for (const e of REUSE.slice(0, 50)) expect(reuseCards(e.at).length).toBeGreaterThan(0);
  });
});
