import { describe, expect, it } from 'vitest';
import { MINUTE, STORIES, storyCards } from '../src/cozy/story';
import { CAST } from '../src/cozy/figs';
import { cozyFor } from '../src/look/on';
import { CHAPTERS, L, where } from '../src/data/content';

describe('stories on the path', () => {
  it('every chapter with a path has a story, told by someone who is drawn', () => {
    CHAPTERS.forEach((_, ch) => { if (cozyFor(ch)) expect(STORIES[ch], `chapter ${ch + 1}`).toBeTruthy(); });
    for (const [ch, s] of Object.entries(STORIES)) { expect(where(s.after).ch).toBe(+ch); expect(CAST).toContain(s.part.who); expect(MINUTE[s.part.who]).toBeTruthy(); }
  });
  it('a story uses only recorded lines, in voices they were recorded in', () => {
    for (const s of Object.values(STORIES)) for (const x of s.scenes) for (const [, v, id] of x.lines) { expect(L[id], id).toBeTruthy(); expect(L[id].voices, id).toContain(v); }
  });
  it('nothing in a story is graded', () => { for (const s of Object.values(STORIES)) for (const c of storyCards(s)) { expect(c.practice).toBe(true); expect(c.item).toBeUndefined(); } });
});
