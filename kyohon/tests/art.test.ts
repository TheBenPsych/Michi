import { describe, it, expect } from 'vitest';

describe('pictures', () => {
  it('the paper shadow never cuts off moved or scaled shapes (people, animals)', async () => {
    const { SCENES } = await import('../src/art');
    const svg = SCENES.morning;
    const m = svg.match(/<filter id="pcut" filterUnits="userSpaceOnUse" x="(-?\d+)" y="(-?\d+)" width="(\d+)" height="(\d+)"/)!;
    const [x, y, w, h] = m.slice(1).map(Number);
    // the region is in each shape's own coordinates: a group moved up to the far corner and scaled down to a third must still fit
    expect(x).toBeLessThanOrEqual(-1000); expect(y).toBeLessThanOrEqual(-1000);
    expect(x + w).toBeGreaterThanOrEqual(2000); expect(y + h).toBeGreaterThanOrEqual(2000);
  });
  it('no tag sets the same attribute twice', async () => {
    const { SCENES } = await import('../src/art');
    for (const [k, svg] of Object.entries(SCENES)) for (const tag of svg.match(/<[a-zA-Z][^>]*>/g) || []) {
      const names = [...tag.matchAll(/\s([a-zA-Z:-]+)="/g)].map((x) => x[1]);
      expect(new Set(names).size, `${k}: ${tag.slice(0, 80)}`).toBe(names.length);
    }
  });
  it('Shiru keeps his face, leaf and tail through every pose, and nothing in his drawing breaks', async () => {
    const { ACTS, tanuki } = await import('../src/tanuki');
    for (const [k, a] of Object.entries(ACTS)) {
      expect(a.best, k).toBeLessThan(a.len);
      for (let t = 0; t < a.len; t += 0.05) expect(tanuki(a.do(t)), `${k} at ${t.toFixed(2)}`).not.toMatch(/NaN|undefined|Infinity|r="-/);
      const svg = tanuki(a.do(a.best), 'x');
      for (const part of ['id="xt"', 'M150 132C138 104', '#8BDB3E']) expect(svg, k).toContain(part);
    }
  });
});
