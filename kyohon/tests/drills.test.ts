import { describe, it, expect } from 'vitest';
import { STEPS, STEP_KANA, L, where } from '../src/data/content';
import { S } from '../src/store';
import { drillTier, mistakeAt, rewriteOf, taughtBefore, sameLine, convoLines } from '../src/drills';

describe('seven extra exercise types', () => {
  it('grow through the same four tiers as the course', () => {
    expect([0, 19, 20, 59, 60, 104, 105, 175].map(drillTier)).toEqual([1, 1, 2, 2, 3, 3, 4, 4]);
  });
  it('never put a mistake where the swap could also be right', () => {
    expect(mistakeAt('s_sushi_tabe', 1)?.i).toBe(1);
    expect(new Set(Array.from({ length: 30 }, () => mistakeAt('s_omoshiroi_omoimasu', 3)?.p))).toEqual(new Set(['は'])); // the quote と is never swapped
    expect(L.s_sushi_tabe.chunks[1][0]).toBe('を');
  });
  it('rewrite only into forms taught before the step', () => {
    for (let n = 0; n < STEPS.length; n++) for (const id of Object.keys(L).filter((x) => x.startsWith('s_')).slice(0, 400)) {
      const r = rewriteOf(id, n, 4); if (!r) continue;
      const gid = { masu: 'masu', masen: 'masen', mashita: 'mashita', masendeshita: 'masendeshita', plain: 'plain', nai: 'nai', ta: 'ta', nakatta: 'nakatta' }[r.to];
      expect(taughtBefore(gid, n), `${id} → ${r.to} in step ${n + 1}`).toBe(true);
    }
  });
  it('accept kana, romaji and the written form when translating back', () => {
    expect(sameLine('s_sushi_tabe', 'すしをたべます')).toBe(true);
    expect(sameLine('s_sushi_tabe', 'sushi o tabemasu')).toBe(true);
    expect(sameLine('s_sushi_tabe', 'sushi wo tabemasu')).toBe(true);
    expect(sameLine('s_sushi_tabe', 'すしをのみます')).toBe(false);
  });
  it('conversation lines for ordering are recorded', () => {
    for (const x of convoLines(7)) expect(L[x.clip]?.ja, x.clip).toBe(x.ja);
  });
  it('each type starts at a sensible chapter, escalates, and graded ones are practised first in the step', async () => {
    const { stepCards } = await import('../src/lessons');
    const first: Record<string, number> = {}, tiers: Record<string, Set<number>> = {}, count: Record<string, number> = {};
    for (let n = 0; n < STEPS.length; n++) {
      S.kana = [...STEP_KANA[n]];
      const cards = stepCards(n, [...(STEP_KANA[n - 1] ?? '')]), ch = where(n).ch;
      const seen = new Set<string>();
      for (const c of cards) {
        if (!c.drill || c.retry) continue;
        first[c.drill] ??= ch + 1; (tiers[c.drill] ||= new Set()).add(drillTier(ch)); count[c.drill] = (count[c.drill] ?? 0) + 1;
        if (c.practice) seen.add(c.drill); else expect(seen.has(c.drill), `step ${n + 1}: ${c.drill} graded before practice`).toBe(true);
      }
    }
    console.log('first chapter', first, 'cards', count);
    for (const d of ['shadow', 'mistake', 'reorder', 'listenq', 'rewrite', 'translate', 'picture']) expect(first[d], d).toBeTruthy();
    for (const d of ['shadow', 'mistake', 'listenq', 'picture']) expect([...tiers[d]].sort(), d).toEqual([1, 2, 3, 4]);
  });
});
