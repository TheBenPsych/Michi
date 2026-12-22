import { describe, it, expect } from 'vitest';
import { BASICS, CHAPTERS, GRAMMAR, L, STEPS, STEP_ITEMS, STEP_KANA, where } from '../src/data/content';
import { S } from '../src/store';
import { stepCards } from '../src/lessons';
import { mistakeAt, hearTalk, hearCh, drillTier } from '../src/drills';
import { basicsCards, missedCards, BASIC_LINES, AGAIN_LINES, COMBO_STEP, COMBO_TEST } from '../src/basics';
import V from '../src/data/vocab.json';

const BANK = V as { id: string; at: number }[];
const dict = STEP_ITEMS.findIndex((x) => x.includes('g:plain'));

describe('the order things are taught in', () => {
  it('every grammar note has its own id, so a step never shows an older note of the same name', () => {
    expect(GRAMMAR.map((g) => g.id).filter((id, i, a) => a.indexOf(id) !== i)).toEqual([]);
  });
  it('word-bank words are listed in the order they are taught, once each', () => {
    BANK.forEach((v, i) => { if (i) expect(v.at, v.id).toBeGreaterThanOrEqual(BANK[i - 1].at); });
    expect(new Set(BANK.map((v) => v.id)).size).toBe(BANK.length);
    expect(new Set(BANK.map((v) => L[v.id].tts)).size).toBeGreaterThan(BANK.length - 3);
  });
  it('no verb in the dictionary form comes before the dictionary form is taught', () => {
    const early = BANK.filter((v) => v.at < dict && /^to /.test(L[v.id].en));
    expect(early.map((v) => L[v.id].ja)).toEqual([]);
  });
  it('words that sound exactly the same are never taught close together', () => {
    const last = new Map<string, number>();
    for (const v of BANK) { const c = where(v.at).ch, p = last.get(L[v.id].ja); if (p != null) expect(c - p, `${L[v.id].ja} ${v.id}`).toBeGreaterThan(3); last.set(L[v.id].ja, c); }
  });
  it('the words of a set stay together: counting, dates, the points of the compass', () => {
    const at = (id: string) => BANK.find((v) => v.id === `v_${id}`)!.at;
    for (const set of [['hitotsu', 'futatsu', 'mittsu', 'yottsu', 'itsutsu'], ['muttsu', 'nanatsu', 'yattsu', 'kokonotsu', 'to10'], ['tsuitachi', 'futsuka', 'mikka', 'yokka', 'itsuka'], ['muika', 'nanoka', 'yoka', 'kokonoka', 'toka'], ['kita', 'minami', 'higashi', 'nishi']])
      expect(new Set(set.map(at)).size, set.join(' ')).toBe(1);
  });
  it('the N5 practice test asks only about what the first 58 chapters taught', () => {
    const taught = new Set(STEP_ITEMS.slice(0, 264).flat());
    for (let k = 0; k < 20; k++) for (const n of [264, 265, 268]) for (const c of stepCards(n)) {
      if (!c.item || !/^[gk]:/.test(c.item)) continue;
      expect(taught.has(c.item) || (c.item[0] === 'k' && STEP_KANA[263].includes(c.item.slice(2))), `${c.item} in step ${n}`).toBe(true);
    }
  });
});

describe('everyday basics', () => {
  it('each has a note, recorded lines in letters already taught, and practice before its test', () => {
    for (const [n, id] of Object.entries(BASICS)) {
      expect(STEP_ITEMS[+n]).toContain(`g:${id}`);
      for (const x of BASIC_LINES[id]) for (const k of L[x].ja) expect(STEP_KANA[+n], `${x} in step ${n}`).toContain(k);
      const cards = basicsCards(+n), test = cards.findIndex((c) => c.item === `g:${id}` && !c.practice), prac = cards.findIndex((c) => c.practice);
      expect(cards[0].learn).toBe(`g:${id}`); expect(prac).toBeGreaterThan(0); expect(test).toBeGreaterThan(prac + 2);
    }
    for (const x of AGAIN_LINES) expect(L[x], x).toBeTruthy();
  });
  it('every small ya, yu, yo sound is shown right after the letters it is made of', () => {
    for (const s of ['hira', 'kata'] as const) {
      for (const k of COMBO_TEST[s]) for (const c of k) expect(STEP_KANA[COMBO_STEP[s] - 1], k).toContain(c);
      expect(basicsCards(COMBO_STEP[s]).filter((c) => !c.practice && c.item).length).toBe(4);
    }
  });
  it('a learner already past a moved word or a new basic meets it at the start of a later step, a few at a time', () => {
    const keep = S.items; S.items = {} as typeof S.items;
    expect(missedCards(20)).toEqual([]);
    const a = missedCards(75); expect(a.length).toBeGreaterThan(8);
    for (let k = 0; k < 40 && missedCards(75).length; k++) for (const c of missedCards(75)) for (const it of [c.learn, c.item]) if (it) S.items[it] ??= {} as never;
    expect(missedCards(75)).toEqual([]);
    S.items = keep;
  });
});

describe('listening', () => {
  it('from chapter 14 on, what you listen to is a whole recorded conversation, not loose sentences', () => {
    for (let n = 67; n < STEPS.length; n++) for (const c of stepCards(n)) { expect(c.hear, `step ${n + 1}`).toBeUndefined(); if (c.dlg) expect(c.dlg.every(([, , id]) => id.startsWith('r_')), `step ${n + 1}`).toBe(true); }
  });
  it('every chapter has one to hear', () => {
    for (let ch = 13; ch < CHAPTERS.length; ch++) for (const own of [true, false]) expect(hearTalk(hearCh(ch, own), drillTier(ch), own).length, `chapter ${ch + 1}`).toBeGreaterThan(1);
  });
  it('the number two is never taken for the particle に', () => { for (let k = 0; k < 10; k++) expect(mistakeAt('s_gogo2ji', 1)).toBeNull(); });
});
