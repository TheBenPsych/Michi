import { describe, it, expect } from 'vitest';
import R from '../src/data/realia.json';
import { STEPS } from '../src/data/content';

describe('real documents', () => {
  it('each document has a unique id, a reachable step, something to read and three questions', () => {
    const ids = new Set<string>();
    for (const d of R.docs as unknown as { id: string; step: number; rows?: unknown[]; lines?: unknown[]; q: [string, string[], number][] }[]) {
      expect(ids.has(d.id), d.id).toBe(false); ids.add(d.id);
      expect(d.step).toBeLessThan(STEPS.length);
      expect((d.rows?.length ?? 0) + (d.lines?.length ?? 0), d.id).toBeGreaterThan(2);
      expect(d.q.length, d.id).toBe(3);
      for (const [, opts, ok] of d.q) { expect(opts.length).toBeGreaterThanOrEqual(3); expect(opts[ok]).toBeTruthy(); expect(new Set(opts).size).toBe(opts.length); }
    }
    expect(ids.size).toBeGreaterThanOrEqual(50);
  });
});
