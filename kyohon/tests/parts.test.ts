import { describe, it, expect } from 'vitest';
import { NEW_PART, PART_AGAIN, PARTS, partOf, partStep, strokesIn, wrongMeans, wrongParts, wrongSounds, meansOf, MODEL } from '../src/parts';
import { STEP_ITEMS, STEP_KANA, where } from '../src/data/content';
import { kanaOf } from '../src/data/kana';
import { strokesOf } from '../src/strokes';
import { kread } from '../src/cards';
import { PIC } from '../src/cozy/partart';
import { partCards } from '../src/cozy/parts';

describe('kanji by parts', () => {
  it('every part is taught somewhere, and has a picture and strokes', () => {
    for (const p of PARTS) {
      expect(partStep.has(p.id), p.id).toBe(true); expect(strokesIn(MODEL[p.id][0], p.id)?.length, p.id).toBeGreaterThan(0);
      if (p.name) { expect(PIC[p.id], p.id).toBeTruthy(); expect(p.note.length, p.id).toBeGreaterThan(20); }
      for (const k of p.fits) for (const n of strokesIn(k, p.id)!) expect(n, `${k} ${p.id}`).toBeLessThan(strokesOf(k).length);
    }
    expect(new Set(PARTS.map((p) => p.id)).size).toBe(PARTS.length);
  });
  it('it is shown in kanji already taught, just before a new one that has it', () => {
    for (const plans of [NEW_PART, PART_AGAIN]) for (const [n, p] of plans) {
      expect(STEP_ITEMS[n], p.k).toContain(`k:${p.k}`);
      expect(p.ex.length, p.id).toBeGreaterThan(0);
      for (const k of p.ex) expect(STEP_KANA[n - 1], `${k} for ${p.id}`).toContain(k);
      expect(partCards(n)!.k).toBe(p.k);
    }
  });
  it('a sound part is only taught with kanji that are really read that way', () => {
    for (const p of PARTS) if (p.kana) for (const k of p.fits) expect(kread(k), k).toBe(p.kana);
  });
  it('every question has two wrong answers, different from the right one', () => {
    for (const [n, p] of [...NEW_PART, ...PART_AGAIN]) {
      const part = partOf(p.id), right = part.name ? meansOf(p.k) : part.kana!, wrong = part.name ? wrongMeans(p) : wrongSounds(p);
      expect(new Set([right, ...wrong]).size, `${p.k} in step ${n}`).toBe(3);
      if (part.name) { const names = wrongParts(p).map((x) => x.name); expect(new Set([part.name, ...names]).size, p.k).toBe(3); }
      expect(kanaOf(p.k).mean).toBeTruthy();
    }
  });
  it('parts are spread over the whole course, never two new ones in a step', () => {
    const ch = [...NEW_PART.keys()].map((n) => where(n).ch);
    expect(Math.min(...ch)).toBeLessThan(45); expect(Math.max(...ch)).toBeGreaterThan(900);
    for (const n of NEW_PART.keys()) expect(PART_AGAIN.has(n)).toBe(false);
  });
});
