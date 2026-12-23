import { describe, expect, it } from 'vitest';
import { SCENES } from '../src/art';
import { isCast } from '../src/cast';

describe('story cast', () => {
  const spots = Object.entries(SCENES).flatMap(([scene, svg]) => [...svg.matchAll(/data-cast="([^"]*)"/g)].map((m) => ({ scene, f: m[1].split(';') })));
  it('draws people in the story pictures', () => expect(spots.length).toBeGreaterThan(1200));
  it('knows everyone it is asked to draw', () => {
    // Either a character's key or a stranger's clothes colour. A typo would quietly draw a stranger.
    const bad = spots.filter(({ f }) => !isCast(f[0]) && !/^#[0-9A-F]{6}~(short|tied|long|bob)$/i.test(f[0])).map(({ scene, f }) => `${scene}: ${f[0]}`);
    expect(bad).toEqual([]);
  });
  it('gives everyone a real size and place', () => expect(spots.filter(({ f }) => !(+f[1] > 5) || f.length !== 8 || f.some((x) => x.includes('NaN')))).toEqual([]));
});
