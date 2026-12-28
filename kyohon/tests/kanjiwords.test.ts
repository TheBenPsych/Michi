import { describe, it, expect } from 'vitest';
import { L, WORDS, STEPS, STEP_KANA } from '../src/data/content';
import { hira, isKanji } from '../src/data/kana';
import { S } from '../src/store';
import ALT from '../src/data/altread.json';
import { NOW_IN_KANJI, PER_STEP, kanjiOf, kanjiWordCards, readingOk, shownAt, wrongReadings, wrongSpellings } from '../src/kanjiwords';

const canRead = (id: string, n: number) => [...kanjiOf(id)!].every((c) => !isKanji(c) || STEP_KANA[n].includes(c));
describe('words in kanji', () => {
  it('a word is only shown in kanji once every kanji in it is taught, and each word is shown once', () => {
    const seen = new Set<string>();
    for (const [n, ids] of NOW_IN_KANJI) {
      expect(ids.length).toBeLessThanOrEqual(PER_STEP);
      for (const id of ids) { expect(canRead(id, n), `${kanjiOf(id)} in step ${n + 1}`).toBe(true); expect(seen.has(id), id).toBe(false); seen.add(id); }
    }
    for (const w of WORDS) if (kanjiOf(w.id) && canRead(w.id, STEPS.length - 1)) expect(shownAt.has(w.id), `${kanjiOf(w.id)} is never shown in kanji`).toBe(true);
  });
  it('words that come back in kanji are practised before they are tested', () => {
    for (const [n] of NOW_IN_KANJI) {
      const done = new Set<string>();
      for (const c of kanjiWordCards(n)) { if (c.practice) done.add(c.learn!); if (c.item) expect(done.has(c.item), c.item).toBe(true); }
    }
  });
  it('wrong answers are never right, keep the kana that show in the word, and use only known kanji', () => {
    for (let n = 94; n < STEPS.length; n += 97) {
      S.kana = [...STEP_KANA[n]];
      const ids = [...shownAt].filter(([, at]) => at <= n).map(([id]) => id);
      for (const id of ids.filter((_, i) => i % Math.ceil(ids.length / 12) === 0)) {
        const k = kanjiOf(id)!, end = k.match(/[ぁ-ゖ]*$/)![0], r = wrongReadings(id), w = wrongSpellings(id);
        expect(r, k).toHaveLength(2); expect(w, k).toHaveLength(2);
        for (const x of r) { expect(x.endsWith(end), `${x} for ${k}`).toBe(true); expect([hira(L[id].ja), ...((ALT as Record<string, string[]>)[k] ?? [])]).not.toContain(hira(x)); }
        for (const x of w) { expect(x).not.toBe(k); for (const c of x) if (isKanji(c)) expect(S.kana).toContain(c); }
      }
    }
  });
  it('a typed reading may be in kana or English letters, and another real reading is accepted too', () => {
    const at = (kj: string, ja: string) => WORDS.find((w) => kanjiOf(w.id) === kj && L[w.id].ja === ja)!.id;
    const today = at('今日', 'きょう');
    expect(readingOk(today, 'きょう')).toBe('yes'); expect(readingOk(today, 'kyou')).toBe('yes'); expect(readingOk(today, 'こんにち')).toBe('other'); expect(readingOk(today, 'きのう')).toBe('no');
    for (const [id] of shownAt) expect(readingOk(id, L[id].ja), L[id].ja).toBe('yes');
  }, 60000);
});
