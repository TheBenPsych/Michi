import { describe, it, expect } from 'vitest';
import { L } from '../src/data/content';
import { hira } from '../src/data/kana';
import { SLIPS, findSlips } from '../src/slips';
import SU from '../src/data/speakup.json';

const plain = (s: string) => hira(s).replace(/[\s、「」『』…―・]/g, '');
describe('known slips', () => {
  it('each rule spots its own mistake and accepts the correction', () => {
    for (const s of SLIPS) { expect(findSlips(s.no).map((f) => f.slip), s.no).toContain(s); expect(findSlips(s.yes), s.yes).toEqual([]); }
  });
  it('no rule fires on any correct sentence in the course', () => {
    const bad: string[] = [];
    for (const [id, l] of Object.entries(L)) for (const x of l.ja.split(/[。！？!?]/)) { const t = plain(x); for (const s of SLIPS) if (s.re.test(t)) bad.push(`${id}: ${x} (${s.no})`); }
    for (const t of SU.topics) expect(findSlips(t.m[0]), t.id).toEqual([]);
    expect(bad.slice(0, 60).join('\n')).toBe('');
  });
});
