import { describe, it, expect, beforeAll, vi } from 'vitest';
// @ts-ignore: Node's fs, only used by the tests
import { readFileSync } from 'fs';
import { load, romaji, wordAt, word } from '../src/dict';
import { rated, nextIn } from '../src/store';

beforeAll(async () => {
  vi.stubGlobal('fetch', async (url: string) => new Response(readFileSync(`public/${url}`)));
  await load();
}, 60000);

describe('tap to translate', () => {
  it('writes readings in romaji', () => {
    expect(romaji('たべる')).toBe('taberu'); expect(romaji('きって')).toBe('kitte'); expect(romaji('とうきょう')).toBe('toukyou');
    expect(romaji('コーヒー')).toBe('kōhī'); expect(romaji('まっちゃ')).toBe('matcha'); expect(romaji('は')).toBe('wa');
  });
  it('finds the word under the finger', () => {
    const s = 'きのう、駅の近くで財布をなくしてしまった。';
    expect(word(wordAt(s, s.indexOf('財') + 1)!.hit!.e)).toBe('財布');
    expect(word(wordAt(s, s.indexOf('なく') + 3)!.hit!.e)).toBe('無くす');
    expect(wordAt(s, s.indexOf('、'))).toBeNull();
    expect(word(wordAt('私は学生です。', 0)!.hit!.e)).toBe('私');
  });
});
describe('flashcard ratings', () => {
  it('spaces Easy > Good > Hard > Again', () => {
    const it0 = { s: 4, last: 100, due: 104, seen: 3, wrong: 0, box: 2 };
    const [a, hd, g, e] = ([1, 2, 3, 4] as const).map((r) => nextIn(it0, r, 104));
    expect(a).toBe(1); expect(hd).toBeLessThanOrEqual(g); expect(g).toBeLessThan(e);
    expect(rated(undefined, 3, 10)).toBeGreaterThanOrEqual(2);
  });
});
