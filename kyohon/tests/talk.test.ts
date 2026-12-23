import { describe, it, expect } from 'vitest';
import { L, PHRASES, STEP_KANA, STEP_ITEMS, CHAPTERS, STEPS, where, TALK_TEACH, RESCUE, AIZUCHI } from '../src/data/content';
import { CONVO, curveTurn } from '../src/convo';
import { GOAL } from '../src/goals';

const lastStep = (ch: number) => where(STEPS.indexOf(CHAPTERS[ch].steps[0])).first + CHAPTERS[ch].steps.length - 1;

describe('talk phrases: rescue phrases and aizuchi', () => {
  it('are phrases with lines, taught in the last step of their chapter, using only taught kana', () => {
    for (const [ch, ids] of Object.entries(TALK_TEACH)) for (const id of ids) {
      expect(PHRASES.some((p) => p.id === id), id).toBe(true);
      expect(STEP_ITEMS[lastStep(+ch)], id).toContain(`p:${id}`);
      for (const k of L[id].ja) if (/[ぁ-んァ-ヶ一-鿿ー]/.test(k)) expect(STEP_KANA[lastStep(+ch)], `${id}: ${k}`).toContain(k);
    }
    expect(Object.values(TALK_TEACH).flat().sort()).toEqual([...RESCUE, ...AIZUCHI].sort());
  });
  it('every curveball conversation has its real-speed line, and the rescue phrases come first', () => {
    const firstRescue = Math.min(...Object.keys(TALK_TEACH).map(Number)) + 1;
    for (const [ch, c] of Object.entries(CONVO)) {
      const t = curveTurn(+ch, c.turns.length);
      if (t < 0) { expect(L[`cb${ch}`], `cb${ch}`).toBeUndefined(); continue; }
      expect(+ch).toBeGreaterThan(firstRescue);
      expect(L[`cb${ch}`]?.ja, `cb${ch} (run python3 scripts/convos.py)`).toBe(c.turns[t].p[0]);
      expect(L[`cb${ch}`].voices[0]).toBe(`${c.voice}q`);
    }
    expect(L.cb_sorry.voices).toEqual(['f', 'm']);
  });
  it('the last step of a talk chapter studies, practises and only then tests each phrase; conversations get swap and curveball cards', async () => {
    const { stepCards } = await import('../src/lessons');
    const n = lastStep(7), cards = stepCards(n, [...STEP_KANA[n - 1]]);
    for (const id of TALK_TEACH[7]) {
      const study = cards.findIndex((c) => c.learn === `p:${id}` && !c.practice), prac = cards.findIndex((c) => c.learn === `p:${id}` && c.practice), test = cards.findIndex((c) => c.item === `p:${id}`);
      expect(study).toBeGreaterThanOrEqual(0); expect(prac).toBeGreaterThan(study); expect(test).toBeGreaterThan(prac);
    }
    const n9 = lastStep(8), withCv = stepCards(n9, [...STEP_KANA[n9 - 1]]);
    expect(withCv.filter((c) => c.tag === 'listen' && c.practice).length).toBeGreaterThan(0);
    const { convoCards } = await import('../src/convo');
    expect(convoCards(8)).toHaveLength(CONVO['9'].turns.length + 3); // the conversation, recap, swap intro, swap turns
    const old = Object.keys(CONVO).map(Number).filter((c) => !GOAL[String(c)] && c < 105), odd = old.find((c) => c % 2), even = old.find((c) => c % 2 === 0);
    if (odd) expect(convoCards(odd - 1)).toHaveLength(CONVO[String(odd)].turns.length * 2 + 3); // turns, recap, curveball, swap intro, swap turns
    if (even) expect(convoCards(even - 1)).toHaveLength(CONVO[String(even)].turns.length * 2 + 2); // even chapter: no curveball
  });
});
