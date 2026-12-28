import { describe, it, expect, vi } from 'vitest';
import { S, DAY, today, meet, grade, learnKana, dueItems, recall, reviewIds, reviewCap, realPace } from '../src/store';
import { STEPS, STEP_KANA, L } from '../src/data/content';
import { stepCards } from '../src/lessons';
import { closest, gist, sameGist } from '../src/closest';
import { SENTS, nearby } from '../src/reuse';
import { sentenceAt } from '../src/shelf';
import { sentenceOf } from '../src/lookup';
import { buildTest, JLEVELS } from '../src/jlpt';

describe('review size follows the real pace', () => {
  it('stays the same at one step a day or less, and grows up to three times', () => {
    const t = today(); S.settings.rhythm = 'daily';
    const at = (perDay: number) => { S.stepDays = Array.from({ length: 14 }, (_, d) => Array(perDay).fill(t - 13 + d)).flat(); return reviewCap(6, t); };
    expect(at(0)).toBe(20); expect(at(1)).toBe(20); expect(at(2)).toBe(40); expect(at(3)).toBe(60); expect(at(6)).toBe(60); expect(reviewCap(2, t)).toBe(8);
    // One big first day is not a pace yet.
    S.stepDays = [t, t]; expect(realPace(t)).toBe(1);
  });
  it('keeps half a year of two steps a day remembered', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const start = new Date('2027-01-01T10:00:00').getTime();
    Object.assign(S, { items: {}, kana: [], step: 0, stepDays: [] });
    let seed = 7; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
    const ans = (id: string) => { const i = S.items[id]; grade(id, rnd() < Math.min(0.97, i ? recall(i) : 0.85)); };
    for (let d = 0, n = 0; d < 180; d++) {
      vi.setSystemTime(start + d * DAY);
      dueItems(reviewCap(6)).forEach(ans);
      for (let k = 0; k < 2; k++, n++) {
        if (dueItems(Infinity).length > 3 * reviewCap(6)) dueItems(reviewCap(6)).forEach(ans);
        for (const c of stepCards(n, [...S.kana])) { if (c.learn) meet(c.learn); if (c.item && !c.practice) ans(c.item); }
        learnKana([...STEP_KANA[n]]); S.step = n + 1; S.stepDays.push(today());
      }
    }
    const ids = reviewIds(), mean = ids.reduce((a, id) => a + recall(S.items[id]), 0) / ids.length;
    vi.useRealTimers();
    expect(mean).toBeGreaterThan(0.88);
  }, 120000);
});
describe('wrong answers are close to the right one', () => {
  it('share a word with it, and never say nearly the same', () => {
    const some = SENTS.filter((_, i) => i % 40 === 0); let shared = 0;
    for (const e of some) {
      const mine = gist(L[e.id].en), w = nearby(SENTS, e);
      expect(new Set([L[e.id].en, ...w]).size, L[e.id].en).toBe(3);
      if (w.some((x) => [...gist(x)].some((y) => mine.has(y)))) shared++;
      for (const x of closest(L[e.id].en, 2, e.at)) expect(sameGist(mine, gist(x)), `${L[e.id].en} / ${x}`).toBe(false);
    }
    expect(shared / some.length).toBeGreaterThan(0.7);
  });
});
describe('a saved word keeps its sentence', () => {
  it('takes the sentence around the word, and a whole course line brings its English', () => {
    expect(sentenceAt('雨です。今日は 本を 読みます。明日も 読みます。', 8)).toBe('今日は 本を 読みます。');
    const id = SENTS[50].id, text = L[id].ja;
    expect(sentenceOf('x', text, 2, id)).toMatchObject({ en: L[id].en, line: id });
    expect(sentenceOf('雨', '雨です。今日は 晴れ。', 0, id).en).toBeUndefined();
  });
});
describe('practice tests can say what was missed', () => {
  it('every question has something to show, and three different wrong answers', () => {
    S.kana = [...STEP_KANA[STEPS.length - 1]];
    for (const lv of JLEVELS) for (const q of buildTest(lv).qs) { expect(q.show?.every(Boolean), q.sec).toBe(true); expect(q.wrong).not.toContain(q.right); if (q.sec === 'Kanji reading' || q.sec === 'Writing in kanji') expect(new Set(q.wrong).size).toBe(3); }
  });
});
