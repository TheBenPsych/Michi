import { describe, it, expect, beforeAll, vi } from 'vitest';
// @ts-ignore: Node's fs, only used by the tests
import { readFileSync } from 'fs';
import { load, search, lookup, tokenize, ruby, toKana, word, deinflect } from '../src/dict';

beforeAll(async () => {
  vi.stubGlobal('fetch', async (url: string) => new Response(readFileSync(`public/${url}`)));
  await load();
}, 60000);

describe('dictionary', () => {
  it('turns romaji into kana', () => {
    expect(toKana('taberu')).toBe('たべる'); expect(toKana('kitte')).toBe('きって'); expect(toKana('konnichiha')).toBe('こんにちは'); expect(toKana('shinbun')).toBe('しんぶん'); expect(toKana('kyou')).toBe('きょう');
  });
  it('finds words by kana, romaji, kanji and English', () => {
    expect(word(search('たべる')[0].e)).toBe('食べる');
    expect(word(search('taberu')[0].e)).toBe('食べる');
    expect(word(search('猫')[0].e)).toBe('猫');
    expect(search('eat').slice(0, 5).map((h) => word(h.e))).toContain('食べる');
  });
  it('un-conjugates', () => {
    const h = lookup('食べなかった')[0]; expect(word(h.e)).toBe('食べる'); expect(h.why).toEqual(['negative', 'past']);
    expect(word(lookup('行って')[0].e)).toBe('行く');
    expect(word(lookup('高くない')[0].e)).toBe('高い');
    expect(word(lookup('勉強しました')[0].e)).toBe('勉強');
    expect(word(lookup('なくしてしまった')[0].e)).toBe('無くす');
    expect(deinflect('来ない').some((d) => d.base === '来る')).toBe(true);
  });
  it('splits text into words with readings', () => {
    const t = tokenize('きのう、駅の近くで財布をなくしてしまった。');
    expect(t.map((x) => x.t)).toEqual(expect.arrayContaining(['駅', '財布', 'なくしてしまった']));
    const tb = tokenize('食べた')[0]; expect(ruby(tb.t, tb.hit!)).toEqual([['食', 'た'], ['べた', '']]);
  });
});
describe('ranking', () => {
  it('puts the everyday word first', () => {
    expect(word(search('eat')[0].e)).toBe('食べる');
    expect(word(lookup('で')[0].e)).toBe('で');
    expect(word(search('cat')[0].e)).toBe('猫');
  });
});
