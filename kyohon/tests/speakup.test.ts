import { describe, it, expect } from 'vitest';
import { L, STEP_KANA, CHAPTERS, STEPS, where } from '../src/data/content';
import { TOPICS, AROUND, SPEAKUP_CH, speakupCards } from '../src/speakup';

const lastStep = (ch: number) => where(STEPS.indexOf(CHAPTERS[ch].steps[0])).first + CHAPTERS[ch].steps.length - 1;
const ja = /[ぁ-んァ-ヶ一-鿿]/;
const taught = (s: string, ch1: number, what: string) => { const known = STEP_KANA[lastStep(ch1 - 1)]; for (const k of s) if (ja.test(k)) expect(known, `${what}: ${k} in ${s}`).toContain(k); };

describe('speak up', () => {
  it('topics and describe-it items sit in review chapters, are recorded, and use only taught kana and kanji', () => {
    for (const t of TOPICS) {
      expect(CHAPTERS[t.ch - 1].title.startsWith('Review'), t.id).toBe(true);
      expect(L[`su_t_${t.id}_q`]?.ja, `${t.id} (run python3 scripts/speakup.py)`).toBe(t.q[0]);
      expect(L[`su_t_${t.id}_m`]?.ja).toBe(t.m[0]);
      taught(t.q[0] + t.m[0], t.ch, t.id);
      expect(/[A-Za-z]/.test(t.q[0] + t.m[0]), t.id).toBe(false);
    }
    for (const x of AROUND) {
      expect(CHAPTERS[x.ch - 1].title.startsWith('Review'), x.id).toBe(true);
      expect(L[`su_a_${x.id}_m`]?.ja).toBe(x.m[0]);
      taught(x.m[0] + x.word, x.ch, x.id);
    }
    expect(new Set(TOPICS.map((t) => t.id)).size).toBe(TOPICS.length);
    expect(new Set(AROUND.map((t) => t.id)).size).toBe(AROUND.length);
    expect(L.su_more.voices).toEqual(['m', 'f']);
  });
  it('model answers get longer as the course goes on', () => {
    const avg = (a: number, b: number) => { const xs = TOPICS.filter((t) => t.ch >= a && t.ch < b); return xs.reduce((s, t) => s + t.m[0].length, 0) / xs.length; };
    expect(avg(300, 2000)).toBeGreaterThan(avg(0, 105));
  });
  it('review chapters from the start chapter on get extra talking', () => {
    const r = CHAPTERS.findIndex((c, i) => i + 1 >= SPEAKUP_CH && c.title.startsWith('Review'));
    expect(speakupCards(r).length).toBeGreaterThanOrEqual(1);
    expect(speakupCards(SPEAKUP_CH - 3)).toEqual([]);
  });
});
