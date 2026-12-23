import { describe, expect, it } from 'vitest';
import RUNS from '../src/data/swaps.json';
import { SWAP_AT, swapLines, fromMemory } from '../src/typing';
import { mark } from '../src/answer';
import { stepCards } from '../src/lessons';
import { S } from '../src/store';
import { WORDS, L, GRAMMAR, STEPS, STEP_ITEMS, STEP_KANA, where } from '../src/data/content';

const first: Record<string, number> = {};
STEP_ITEMS.forEach((a, n) => a.forEach((i) => { if (i.startsWith('g:') && !(i.slice(2) in first)) first[i.slice(2)] = n; }));

describe('quick swaps', () => {
  it('has six sentences in every run, each one changed a little from the last', () => {
    const bad: string[] = [];
    for (const r of RUNS) {
      const ls = swapLines(r.id).map((x) => L[x]); expect(ls.every(Boolean), r.id).toBe(true);
      ls.slice(1).forEach((l, i) => {
        const diff = l.chunks.filter((c, k) => c[0] !== ls[i].chunks[k][0]).length;
        expect(l.chunks.length).toBe(ls[i].chunks.length); if (!diff || (l.chunks.length > 2 && diff === l.chunks.length)) bad.push(`${r.id} ${i + 1}: ${diff} parts changed`);
        expect(l.en, `${r.id} ${i + 1}`).not.toBe(ls[i].en);
      });
    }
    expect(bad).toEqual([]);
  });
  it('takes the right sentence in kana, letters or kanji, and never the one before it', () => {
    S.kana = [...STEP_KANA[STEPS.length - 1]];
    const bad: string[] = [];
    for (const r of RUNS) swapLines(r.id).forEach((id, i, all) => {
      const l = L[id];
      for (const t of [l.ja, l.chunks.map((c) => c[1]).join(' '), l.chunks.map((c) => c[2] ?? c[0]).join('')]) if (!mark(id, [t], false).ok) bad.push(`${id}: ${t}`);
      if (i && mark(id, [L[all[i - 1]].ja], false).ok) bad.push(`${id} takes the sentence before it`);
    });
    expect(bad).toEqual([]);
  });
  it('comes once its grammar is taught, and comes back at least twice', () => {
    const at = new Map<string, number[]>(); for (const [n, s] of SWAP_AT) at.set(s.id, [...(at.get(s.id) ?? []), n]);
    for (const r of RUNS) { const g = r.id.replace(/\d$/, ''), ns = at.get(r.id)!; expect(ns.length, r.id).toBeGreaterThan(2); expect(ns[0], r.id).toBeGreaterThanOrEqual(r.step); expect(ns[0], r.id).toBeGreaterThan(first[r.id] ?? first[g]); }
  });
});

describe('answers from memory in the lessons', () => {
  it('tests the same item as the card it replaces, and asks for typing in every chapter from 8 on', () => {
    const word = WORDS[0].id, tap = { item: `w:${word}`, spells: { id: word, cue: 'audio' as const }, build() {} };
    expect(fromMemory([tap], 0, 1)).toEqual([tap]); expect(fromMemory([tap], 100, 2)[0]).toMatchObject({ item: `w:${word}`, typed: 'dictate' });
    const kinds: Record<string, number> = {}, none: number[] = [];
    for (let n = 0; n < STEPS.length; n += 7) {
      S.kana = [...STEP_KANA[n]]; S.step = n;
      const cards = stepCards(n, [...(STEP_KANA[n - 1] ?? '')]);
      for (const c of cards) if (c.typed) kinds[c.typed] = (kinds[c.typed] ?? 0) + 1;
      if (where(n).ch < 7) expect(cards.some((c) => c.typed), `step ${n + 1}`).toBe(false); else if (!cards.some((c) => c.typed)) none.push(n + 1);
    }
    expect(kinds.dictate).toBeGreaterThan(300); expect(kinds.word).toBeGreaterThan(200); expect(kinds.swap).toBeGreaterThan(50);
    expect(none.length, `steps with nothing to type: ${none.slice(0, 20)}`).toBeLessThan(90);
  }, 60000);
});

// scripts/swaps.py needs to know what the course teaches and when: SWAPS=1 npx vitest run tests/swaps.test.ts
const env = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env;
it.runIf(env?.SWAPS)('writes /tmp/swaps-course.json', async () => {
  const fs = await import(/* @vite-ignore */ ['node', 'fs'].join(':'));
  fs.writeFileSync('/tmp/swaps-course.json', JSON.stringify({ grammar: first, words: WORDS.map((w) => [w.step - 1, L[w.id].ja, L[w.id].tts]), lines: GRAMMAR.filter((g) => g.id in first).flatMap((g) => g.examples.map((x) => [first[g.id], L[x].tts])) }));
});
