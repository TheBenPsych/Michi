import { describe, it, expect } from 'vitest';
import { L, STEP_KANA, STEPS, CHAPTERS, where } from '../src/data/content';
import { CONVO, SLOT } from '../src/convo';
import { GOAL, goalsFor, surpriseFor, judge, alsoMet, keyWords } from '../src/goals';
import { kanaOf } from '../src/answer';

const lastStep = (ch: number) => where(STEPS.indexOf(CHAPTERS[ch].steps[0])).first + CHAPTERS[ch].steps.length - 1;
const all = Object.keys(GOAL).map((ch) => ({ ch, c: CONVO[ch], goals: goalsFor(+ch - 1, CONVO[ch]), s: surpriseFor(+ch - 1) }));
const say = (t: string) => t.replace(SLOT, 'さん');

describe('conversations with goals', () => {
  it('have one goal per turn, short and different from each other', () => {
    for (const { ch, c, goals } of all) {
      expect(GOAL[ch].g, `chapter ${ch} (run python3 scripts/convos.py)`).toHaveLength(c.turns.length);
      expect(new Set(goals.map((g) => g.label)).size, `chapter ${ch}`).toBe(goals.length);
      for (const g of goals) { expect(g.label.length, g.label).toBeLessThanOrEqual(80); expect(keyWords(g.o).length, `chapter ${ch}: ${g.label}`).toBeLessThanOrEqual(6); }
    }
  });
  it('accept every written answer as an answer to its own question', () => {
    const bad: string[] = [];
    for (const { ch, goals, s } of all) for (const g of [...goals, ...(s ? [s] : [])]) g.o.forEach((o, j) => {
      const v = judge(g, say(o[0])); if (v.kind !== 'met' || v.opt !== j) bad.push(`${ch} ${g.label}: ${o[0]} ${JSON.stringify(v)}`);
    });
    expect(bad.join('\n')).toBe('');
  });
  it('do not tick a later goal by accident when a written answer is given', () => {
    const bad: string[] = [];
    for (const { ch, goals } of all) goals.forEach((g, i) => g.o.forEach((o) => goals.slice(i + 1).forEach((x) => {
      if (alsoMet(x, say(o[0])) >= 0 && !x.o.some((y) => kanaOf(o[0]).includes(kanaOf(y[0]).replace(/^(はい|いいえ|うん|ううん)/, '')))) bad.push(`${ch} ${o[0]} also ticks ${x.label}`);
    })));
    expect(bad.join('\n')).toBe('');
  });
  it('understand the learner’s own words, a bare yes, a request to repeat, and say so when unsure', () => {
    const [coffee, , , today] = goalsFor(13, CONVO['14']);
    expect(judge(coffee, 'はい、まいにち のみます').kind).toBe('met');
    expect(judge(coffee, 'いいえ、のみません')).toEqual({ kind: 'met', opt: -1 }); // not the "yes, I drink coffee" reply
    expect(judge(goalsFor(13, CONVO['14'])[1], 'はい、おんがくを ききます')).toEqual({ kind: 'met', opt: 0 }); // not the "rock" reply
    expect(judge(coffee, 'はい').kind).toBe('short');
    expect(judge(coffee, 'すみません、もう いちど おねがいします').kind).toBe('rescue');
    expect(judge(coffee, 'へえ').kind).toBe('react');
    expect(judge(coffee, 'ねこ').kind).toBe('no');
    expect(judge(today, 'ともだちに あいます').kind).toBe('unsure');
  });
  it('use only taught kana and kanji in the surprises, and have their lines', () => {
    for (const { ch, s } of all) {
      if (!s) continue;
      const known = STEP_KANA[lastStep(+ch - 1)];
      expect(L[`cv${ch}_s_p`]?.ja).toBe(s.p[0]);
      for (const t of [s.p[0], ...s.o.flatMap((o) => [o[0], o[2]])]) for (const k of t.replace(SLOT, '')) if (/[ぁ-んァ-ヶ一-鿿]/.test(k)) expect(known, `chapter ${ch}: ${k} in ${t}`).toContain(k);
      s.o.forEach((o, j) => expect(L[`cv${ch}_s_${j}_re`]?.ja).toBe(o[2]));
    }
  });
});
