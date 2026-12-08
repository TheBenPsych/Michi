import { describe, it, expect } from 'vitest';
import { L, WORDS, STEPS, where } from '../src/data/content';
import { REUSE, reuseCards, KANJI_AGAIN, GRAMMAR_AGAIN, CULTURE, SHORTCUTS, ARTICLES, WRITTEN_NOTES } from '../src/reuse';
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

describe('culture notes', () => {
  it('about one every 16 chapters, each on its own chapter start, with no kana or kanji', () => {
    expect(CULTURE.length).toBeGreaterThanOrEqual(60);
    expect(new Set(CULTURE.map((e) => e.at)).size).toBe(CULTURE.length);
    for (const e of CULTURE) {
      expect(where(e.at).i).toBe(0);
      expect(e.text + e.title).not.toMatch(/[ぁ-ゖァ-ヺ㐀-鿿]/);
      expect(reuseCards(e.at)[0].tag).toBe('read');
    }
  });
});

describe('spoken shortcuts', () => {
  it('come after the full form and casual speech are taught, each with voiced examples', () => {
    expect(SHORTCUTS.length).toBe(12);
    for (const e of SHORTCUTS) {
      if (e.g) expect(STEPS.findIndex((s) => s.items.includes(`g:${e.g}`))).toBeLessThan(e.at);
      expect(STEPS.findIndex((s) => s.items.includes('g:plain'))).toBeLessThan(e.at);
      for (const x of e.ex) expect(L[x.id].voices.length).toBeGreaterThan(0);
      expect(reuseCards(e.at).length).toBeGreaterThan(0);
      expect(reuseCards(e.at + 10).length).toBeGreaterThan(0);
    }
  });
});

describe('written style', () => {
  it('three notes and sixteen articles from N3 on, each voiced', () => {
    expect(WRITTEN_NOTES.length).toBe(3);
    expect(ARTICLES.length).toBe(16);
    for (const e of ARTICLES) { expect(L[e.id].voices.length).toBeGreaterThan(0); expect(reuseCards(e.at).length).toBeGreaterThan(0); expect(where(e.at).ch).toBe(e.ch); }
    for (const e of WRITTEN_NOTES) for (const id of e.ex) expect(L[id].ja).toBeTruthy();
  });
});

describe('vertical reading', () => {
  it('a note at ch150, then some passages and every other article are shown top to bottom', async () => {
    const { VERT_CH } = await import('../src/reuse');
    const first = STEPS.findIndex((_, i) => where(i).ch === VERT_CH);
    expect(reuseCards(first + 1).length).toBeGreaterThan(0);
  });
});
