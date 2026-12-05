import { describe, it, expect } from 'vitest';
import { S, today } from '../src/store';
import { CHAPTERS, STEPS } from '../src/data/content';

describe('extras', () => {
  it('a correction becomes a review card', async () => {
    const { fixQuiz } = await import('../src/extras');
    S.fixes = [{ id: 1, said: 'わたしは がくせいだです', fix: 'わたしは がくせいです', note: '', day: today() }];
    expect(fixQuiz('x:1')?.item).toBe('x:1'); expect(fixQuiz('x:2')).toBeNull();
  });
  it('the radio plays finished chapters, newest first', async () => {
    const { playlist } = await import('../src/extras');
    S.step = 0; expect(playlist()).toHaveLength(0);
    S.step = STEPS.indexOf(CHAPTERS[11].steps.at(-1)!) + 1; // chapters 1-12 done
    const p = playlist(); expect(p.length).toBeGreaterThan(4);
    expect(p[0].title).toContain('Mika’s diary'); expect(p.slice(0, 2).map((x) => x.title).join()).toMatch(/Whose cookies|Conversation/);
    for (const s of p) expect(s.clips.length).toBeGreaterThan(0);
  });
});

describe('real talk', () => {
  it('partner cards and call phrases use only kana taught by the chapter they open at', async () => {
    const { GAPCARDS, CALL, tutorSheet } = await import('../src/beyond');
    const { STEP_KANA, where: w } = await import('../src/data/content');
    const last = (ch: number) => w(STEPS.indexOf(CHAPTERS[ch - 1].steps[0])).first + CHAPTERS[ch - 1].steps.length - 1;
    for (const g of GAPCARDS) for (const t of [g.key, ...g.a, ...g.b]) for (const k of t.replace('＿＿', '')) if (/[ぁ-んァ-ヶ一-鿿]/.test(k)) expect(STEP_KANA[last(g.ch)], `${g.title}: ${k}`).toContain(k);
    for (const [j] of CALL) for (const k of j.replace('＿＿', '')) if (/[ぁ-んァ-ヶ一-鿿]/.test(k)) expect(STEP_KANA[last(30)], k).toContain(k);
    S.step = STEPS.indexOf(CHAPTERS[29].steps.at(-1)!) + 1;
    expect(tutorSheet()).toContain('chapter');
  });
});
