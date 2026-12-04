import { describe, it, expect } from 'vitest';
import { VERBS, conj } from '../src/conj';

const f = (k: string, form: Parameters<typeof conj>[1]) => conj(VERBS.find((v) => v.k === k)!, form);

describe('passive, causative and ば forms', () => {
  it('builds them by rule', () => {
    expect(f('食べる', 'pass').r).toBe('たべられる');
    expect(f('買う', 'pass').r).toBe('かわれる');
    expect(f('する', 'pass').r).toBe('される');
    expect(f('来る', 'pass')).toEqual({ r: 'こられる', k: '来られる' });
    expect(f('飲む', 'caus').r).toBe('のませる');
    expect(f('食べる', 'caus').r).toBe('たべさせる');
    expect(f('来る', 'caus').r).toBe('こさせる');
    expect(f('勉強する', 'caus').r).toBe('べんきょうさせる');
    expect(f('行く', 'ba').k).toBe('行けば');
    expect(f('見る', 'ba').r).toBe('みれば');
    expect(f('来る', 'ba')).toEqual({ r: 'くれば', k: '来れば' });
    expect(f('する', 'ba').r).toBe('すれば');
    expect(f('飲む', 'cpass').r).toBe('のませられる');
    expect(f('食べる', 'cpass').r).toBe('たべさせられる');
    expect(f('来る', 'cpass').k).toBe('来させられる');
  });
});
