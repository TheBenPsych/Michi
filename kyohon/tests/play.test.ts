import { describe, it, expect } from 'vitest';
import { grammar, L, STEP_ITEMS, STEP_KANA, STEPS, where } from '../src/data/content';
import { kanaOf } from '../src/data/kana';
import { stepCards } from '../src/lessons';
import { JOBS } from '../src/play/hand';
import { TALES } from '../src/play/tale';
import { PLAYS, playFor } from '../src/play';
import { moodOf, tileOf } from '../src/play/finish';

const SRC = import.meta.glob('../src/play/*.ts', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const act = SRC['../src/play/act.ts'], hand = SRC['../src/play/hand.ts'], index = SRC['../src/play/index.ts'];

/** Every line a playful card says, with its voice and the step (0-based) it is said in. */
const said: [string, 'f' | 'm', number][] = [];
for (const [, step, cards] of index.matchAll(/(\d+): \(\) => \[(.*?)\],/g)) for (const [, kind, key] of cards.matchAll(/(act|hand|send)Card\((?:'(\w+)')?\)/g)) {
  if (kind === 'hand') said.push([JOBS[key].line, JOBS[key].voice, +step]);
  else if (kind === 'send') for (const [, id, v] of hand.match(/const TRIPS.*/)![0].matchAll(/\['(\w+)', '\w+', '(f|m)'/g)) said.push([id, v as 'f' | 'm', +step]);
  else for (const [, id] of act.split(/\n  (?=\w+: |\/\*\*)/).filter((b) => b.startsWith(key.startsWith('cake') ? 'cakeThere' : `${key}:`)).join('').concat(key.startsWith('cake') ? act.slice(act.indexOf('function cakes') >= 0 ? act.indexOf('function cakes') : act.indexOf('const cakes')) : '').matchAll(/'((?:play|s)_\w+)'/g)) said.push([id, 'f', +step]);
}
const lastOf = (ch: number) => STEPS.findIndex((_, n) => where(n).ch === ch && where(n).i === where(n).count - 1);
for (const [ch, t] of Object.entries(TALES)) for (const b of t.beats) if (b[0] === 's') said.push([b[3], b[2], lastOf(+ch)]);

describe('playful lesson cards', () => {
  it('say only recorded lines, in a voice they have, with letters the step has taught', () => {
    expect(said.length).toBeGreaterThan(50);
    for (const [id, v, n] of said) {
      expect(L[id], id).toBeTruthy(); expect(L[id].voices, `${id} ${v}`).toContain(v);
      // a line the step teaches itself may hold letters that still show their romaji
      if (STEP_ITEMS[n].some((i) => i.startsWith('g:') && grammar(i.slice(2)).examples.includes(id))) continue;
      for (const k of L[id].ja) if (kanaOf(k)) expect(STEP_KANA[n], `${k} in ${id}, step ${n + 1}`).toContain(k);
    }
  });
  it('sit in chapters 4 to 20, after the step’s own practice, and are never graded', () => {
    for (const n of Object.keys(PLAYS).map(Number).concat(Object.keys(TALES).map((c) => lastOf(+c)))) {
      expect(playFor(where(n).ch), `step ${n + 1}`).toBe(true);
      const cards = stepCards(n), at = cards.findIndex((c) => c.play);
      expect(at, `step ${n + 1}`).toBeGreaterThan(0);
      for (const c of cards) if (c.play) { expect(c.practice).toBe(true); expect(c.item).toBeUndefined(); }
    }
    for (let ch = 0; ch < 24; ch++) if (!playFor(ch)) expect(stepCards(lastOf(ch)).some((c) => c.play), `chapter ${ch + 1}`).toBe(false);
  });
  it('every chapter from 4 to 20 has at least one', () => {
    const has = new Set<number>();
    STEPS.slice(0, lastOf(19) + 1).forEach((_, n) => { if (stepCards(n).some((c) => c.play)) has.add(where(n).ch); });
    expect([...Array(17)].map((_, i) => i + 3).filter((ch) => !has.has(ch)).map((ch) => ch + 1), 'chapters with none').toEqual([]);
  });
  it('the finish fits how it went', () => {
    expect(moodOf({ right: 5, asked: 5, back: false })).toBe('all'); expect(moodOf({ right: 4, asked: 5, back: false })).toBe('some');
    expect(moodOf({ right: 0, asked: 0, back: false })).toBe('none'); expect(moodOf({ right: 5, asked: 5, back: true })).toBe('back');
  });
  it('look back can explain letters, words and grammar, and leaves out what it does not know', () => {
    expect(tileOf('k:あ')?.en).toBe('a'); expect(tileOf('w:nothing')).toBeNull(); expect(tileOf('g:nothing')).toBeNull();
  });
});
