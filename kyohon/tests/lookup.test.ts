import { describe, it, expect, beforeAll, vi } from 'vitest';
// @ts-ignore: Node's fs, only used by the tests
import { readFileSync } from 'fs';
import { load, romaji, wordAt, wordInChunk, word } from '../src/dict';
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
  it('keeps to the words of a course sentence', () => {
    const s = [['がっこう', 'gakkō', '学校'], ['の', 'no'], ['せんせい', 'sensei', '先生'], ['です。', 'desu']];
    const w = (i: number, at: number, kj = false) => { const t = wordInChunk(s, i, at, kj); return t?.hit && word(t.hit.e); };
    expect(w(0, 2)).toBe('学校'); expect(w(1, 0)).toBe('の'); expect(w(2, 0)).toBe('先生'); expect(w(2, 1, true)).toBe('先生');
    // The kanji spelling decides between words that sound the same.
    expect(word(wordInChunk([['はしを', 'hashi o', '橋を'], ['わたる', 'wataru', '渡る']], 0, 1)!.hit!.e)).toBe('橋');
    expect(word(wordInChunk([['ほう', 'hō'], ['が', 'ga'], ['いい', 'ii']], 2, 0)!.hit!.e)).toBe('方がいい');
    // Everyday words win over rare ones that sound the same, and names are names.
    const one = (k: string) => { const t = wordInChunk([[k, '']], 0, 0)!; return t.name ? 'name' : word(t.hit!.e); };
    expect(['あります', 'いる', 'した', 'かれは', 'なりました', 'きょうは'].map(one)).toEqual(['有る', '居る', '為る', '彼', '成る', '今日']);
    expect(one('リョウは')).toBe('name');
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
