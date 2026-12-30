import { describe, expect, it, beforeEach } from 'vitest';
import { S, fresh, normalise, type State } from '../src/store';
import { AWARDS, MONTH, daysIn, monthGoal, monthKey, tally, yearOf, yearToSee } from '../src/cozy/awards';
import { NAMES } from '../src/cozy/figs';
import { merge } from '../src/merge';

const it_ = (s = 3, wrong = 0) => ({ s, last: 1, due: 2, seen: 1, wrong, box: 1 });
beforeEach(() => { Object.assign(S, fresh(), { started: true }); });
describe('awards', () => {
  it('have rising levels and someone from the story on each', () => {
    for (const a of AWARDS) { expect(NAMES[a.who]).toBeTruthy(); expect([...a.levels].sort((x, y) => x - y)).toEqual(a.levels); }
    expect(MONTH.every((m) => NAMES[m.who])).toBe(true); expect(MONTH.length).toBe(12);
  });
  it('fill in quietly the first time, then tell about each new level once, and never take one away', () => {
    S.kana = [...'あいうえおかきくけこ']; expect(tally().awards).toEqual([]); expect(S.won.letters.length).toBe(1);
    for (let i = 0; i < 12; i++) S.items[`w:x${i}`] = it_();
    expect(tally().awards.map((a) => [a.award.id, a.level])).toEqual([['words', 1]]); expect(tally().awards).toEqual([]);
    S.items = {}; tally(); expect(S.won.words.length).toBe(1);
  });
  it('count a mistake as put right only once it is remembered for a week', () => {
    const a = AWARDS.find((x) => x.id === 'fixed')!; S.items = { a: it_(3, 1), b: it_(8, 2), c: it_(9, 0) }; expect(a.count()).toBe(1);
  });
  it('give the month’s badge after enough days, in any order', () => {
    tally(); const d = Date.UTC(2027, 4, 1) / 86400000; for (let i = 0; i < monthGoal(); i++) S.log[d + i * 2] = 5;
    expect(monthKey(d)).toBe('2027-05'); expect(daysIn('2027-05')).toBe(monthGoal()); expect(tally(d + 30).month).toBe('2027-05'); expect(tally(d + 30).month).toBe(null);
  });
  it('look back only in December and January, on that year alone', () => {
    const d = (y: number, m: number) => Date.UTC(y, m, 15) / 86400000;
    expect([yearToSee(d(2026, 11)), yearToSee(d(2027, 0)), yearToSee(d(2027, 5))]).toEqual([2026, 2026, null]);
    S.log = { [d(2026, 11)]: 10, [d(2027, 1)]: 7 }; S.yr = { 2026: [0, 0, 0, 0], 2027: [30, 2, 46, 9] };
    for (let i = 0; i < 50; i++) S.items[`w:x${i}`] = it_();
    expect(yearOf(2026)).toMatchObject({ days: 1, answers: 10, words: 30, kanji: 2 }); expect(yearOf(2027)).toMatchObject({ days: 1, answers: 7, words: 20 });
  });
  it('survive joining two devices, with the earlier day', () => {
    const a = { ...fresh(), won: { words: [5, 9], _: [1] } } as State, b = { ...fresh(), won: { words: [3], 'm:2026-12': [8] } } as unknown as State;
    expect(merge(null, a, b).won).toEqual({ words: [3, 9], _: [1], 'm:2026-12': [8] });
    expect(merge(a, { ...a, won: {} }, a).won.words).toEqual([5, 9]);
  });
});
describe('dark is the normal look', () => {
  it('moves an old automatic setting once, and leaves a choice alone', () => {
    const old = (theme: string) => normalise({ ...fresh(), settings: { theme } } as unknown as State).settings.theme;
    expect([fresh().settings.theme, old('auto'), old('light'), normalise({ ...fresh(), settings: { theme: 'auto', dk: 1 } } as unknown as State).settings.theme]).toEqual(['dark', 'dark', 'light', 'auto']);
  });
});
