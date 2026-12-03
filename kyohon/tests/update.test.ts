import { describe, it, expect } from 'vitest';
import { buildOf, whatsNew, parse, newer, GhRelease } from '../src/update';

const rel = (n: number, notes: string, apk = true): GhRelease => ({
  tag_name: `shirube-${n}`,
  body: `## What's new\n${notes}\n\n## How to install\nPhone: install Shirube.apk`,
  assets: apk ? [{ name: 'Shirube.apk', browser_download_url: `https://github.com/x/releases/download/shirube-${n}/Shirube.apk` }] : [],
});

describe('updates', () => {
  it('reads the build number from the version', () => {
    expect(buildOf('0.1.17')).toBe(17);
    expect(buildOf('dev')).toBe(0);
  });
  it('reads only the What\'s new lines', () => {
    expect(whatsNew(rel(3, '- Katakana chapters\n- Faster start').body)).toEqual(['Katakana chapters', 'Faster start']);
    expect(whatsNew('Phone: install Shirube.apk')).toEqual([]);
  });
  it('skips Michi and Kyōhon releases and sorts newest first', () => {
    const list: GhRelease[] = [rel(15, 'a'), { tag_name: 'build-30' }, { tag_name: 'kyohon-8' }, rel(18, 'b'), { ...rel(19, 'c'), draft: true }];
    expect(parse(list, 'android').map((r) => r.n)).toEqual([18, 15]);
  });
  it('offers the newest version with notes from every version since mine', () => {
    const rels = parse([rel(20, 'Batch 2'), rel(18, 'Updater'), rel(15, 'Old')], 'android');
    expect(newer(rels, 15)).toMatchObject({ n: 20, notes: ['Batch 2', 'Updater'] });
    expect(newer(rels, 20)).toBeNull();
  });
  it('skips a version whose installer is missing (still building)', () => {
    const rels = parse([rel(21, 'New', false), rel(20, 'Batch 2')], 'android');
    expect(newer(rels, 15)?.n).toBe(20);
  });
  it('gives a plain line when a release has no notes', () => {
    expect(newer(parse([{ ...rel(16, ''), body: 'Phone: x' }], 'android'), 15)?.notes).toEqual(['Small fixes and improvements.']);
  });
});
