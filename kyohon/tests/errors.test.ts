/** Guards for the mistakes found in the December 2026 error sweep, so they cannot come back. */
import { REACH, stepOf } from '../src/closest';
import { describe, it, expect } from 'vitest';
import { S, grade, snapshot, ungrade } from '../src/store';
import { L } from '../src/data/content';
import { canQuiz } from '../src/cards';
import { SENTS, nearby } from '../src/reuse';
import CLINIC from '../src/data/clinic.json';
import VOCAB from '../src/data/vocab.json';

const JA = /[぀-ヿ一-鿿]/;
describe('content', () => {
  it('every sentence is cut into words that join back to the sentence', () => {
    const bad = Object.entries(L).filter(([, l]) => l.chunks.map((c) => c[0]).join('').replace(/\s/g, '') !== l.ja.replace(/\s/g, '')).map(([id]) => id);
    expect(bad).toEqual([]);
  });
  it('Japanese lines use Japanese punctuation', () => {
    expect(Object.entries(L).filter(([, l]) => /[぀-ヿ一-鿿」][!?]/.test(l.ja)).map(([id]) => id)).toEqual([]);
  });
  it('the word bank never teaches one word twice', () => {
    const seen = new Map<string, string>(), twice: string[] = [];
    for (const v of VOCAB as { id: string }[]) { const k = L[v.id].tts; if (seen.has(k)) twice.push(`${seen.get(k)} ${v.id}`); seen.set(k, v.id); }
    expect(twice).toEqual([]);
  });
  it('every clinic question has a blank to fill', () => {
    for (const p of CLINIC.pairs) if (p.opts.every((o) => JA.test(o))) for (const d of p.drill) expect(d[0], p.title).toContain('＿');
  });
  it('the wrong answers of a “seen again” question come from the same part of the course', () => {
    // About the same things as the right one, so they may come from a little further away than its neighbours do.
    for (const e of SENTS.filter((_, i) => i % 200 === 0)) for (const x of nearby(SENTS, e)) expect(Math.abs(stepOf(x) - e.at), `${e.id}: ${x}`).toBeLessThanOrEqual(REACH);
  });
  it('small kana are never asked on their own', () => { for (const k of 'ゃゅょっャュョッァィゥェォー') expect(canQuiz(`k:${k}`), k).toBe(false); });
});
describe('answering', () => {
  it('“I was right” puts everything back as it was before the mistake', () => {
    S.items = {}; S.log = {}; grade('w:x', true); const was = JSON.stringify([S.items, S.log, S.lastDay]);
    const before = snapshot('w:x'); grade('w:x', false); ungrade('w:x', before);
    expect(JSON.stringify([S.items, S.log, S.lastDay])).toBe(was);
  });
});
