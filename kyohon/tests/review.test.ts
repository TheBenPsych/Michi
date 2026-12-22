import { describe, it, expect, vi } from 'vitest';
import { S, DAY, meet, grade, learnKana, dueItems, recall, reviewIds } from '../src/store';
import { STEPS, STEP_KANA, STEP_ITEMS, GRAMMAR } from '../src/data/content';
import { LIGHT } from '../src/store';
import { stepCards } from '../src/lessons';
import { quizFor, canQuiz } from '../src/cards';
import '../src/extras';

describe('daily review', () => {
  it('can ask about almost every grammar point, and canQuiz always tells the truth', () => {
    learnKana([...STEP_KANA.at(-1)!]);
    for (const id of STEP_ITEMS.flat()) S.items[id] ??= { s: 1, last: 0, due: 0, seen: 1, wrong: 0, box: 0 };
    const review = GRAMMAR.filter((g) => !LIGHT.has(`g:${g.id}`)), asked = review.filter((g) => canQuiz(`g:${g.id}`));
    expect(asked.length / review.length).toBeGreaterThan(0.99);
    // Words need the whole word list each time, so a spread of them is enough; everything else is checked in full.
    Object.keys(S.items).forEach((id, i) => { if (!id.startsWith('w:') || i % 150 === 0) expect(!!quizFor(id), id).toBe(canQuiz(id)); });
  });
  it('a small ゃ or anything else without a question never sits in the review list', () => {
    S.items = { 'k:ゃ': { s: 1, last: 0, due: 0, seen: 0, wrong: 0, box: 0 }, 'k:あ': { s: 1, last: 0, due: 0, seen: 1, wrong: 0, box: 0 } };
    expect(dueItems(9)).toEqual(['k:あ']);
  });
  it('20 reviews a day, plus one extra round when they pile up, keep a year of daily steps remembered', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const start = new Date('2027-01-01T10:00:00').getTime();
    Object.assign(S, { items: {}, kana: [], step: 0 });
    let seed = 7; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
    const ans = (id: string) => { const it = S.items[id]; grade(id, rnd() < Math.min(0.97, it ? recall(it) : 0.85)); };
    for (let d = 0; d < 365; d++) {
      vi.setSystemTime(start + d * DAY);
      dueItems(20).forEach(ans);
      if (dueItems(Infinity).length > 60) dueItems(20).forEach(ans);
      for (const c of stepCards(d, [...S.kana])) { if (c.learn) meet(c.learn); if (c.item && !c.practice) ans(c.item); }
      learnKana([...STEP_KANA[d]]); S.step = d + 1;
    }
    vi.useRealTimers();
    vi.setSystemTime(start + 364 * DAY);
    const ids = reviewIds();
    expect(S.step).toBeLessThan(STEPS.length);
    expect(ids.filter((id) => recall(S.items[id]) < 0.5).length).toBeLessThan(ids.length / 50);
    expect(ids.reduce((a, id) => a + recall(S.items[id]), 0) / ids.length).toBeGreaterThan(0.9);
    vi.useRealTimers();
  });
});
