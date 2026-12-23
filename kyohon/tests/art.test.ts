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
  it('every Shiru pose has its drawing, at the width the app expects', async () => {
    const { POSES } = await import('../src/shiru');
    const files = import.meta.glob('../public/shiru/*.svg', { query: '?raw', eager: true } as object) as Record<string, { default: string }>;
    for (const [k, [, ratio]] of Object.entries(POSES)) {
      const [w, h] = files[`../public/shiru/${k}.svg`].default.match(/viewBox="\S+ \S+ (\S+) (\S+)"/)!.slice(1).map(Number);
      expect(w / h, k).toBeCloseTo(ratio, 1);
    }
  });
});
