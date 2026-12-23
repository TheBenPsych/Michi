import { describe, expect, it } from 'vitest';
import LINES from '../src/data/lines.json';
import CONVOS from '../src/data/convos.json';
import VOICES from '../src/data/castvoices.json';
import MANIFEST from '../scripts/voice-manifest.json';

type Voice = { name: string; who: string[]; engine: string; voice: string; credit: string };
const lines = Object.entries(LINES as Record<string, { voices: string[]; by?: string }>), voices = VOICES as Record<string, Voice>, man = MANIFEST as Record<string, string>;

describe('one voice per character', () => {
  it('gives every character a voice nobody else has, and a credit', () => {
    const used = Object.values(voices).map((v) => `${v.engine} ${v.voice}`);
    expect(new Set(used).size).toBe(used.length);
    expect(Object.values(voices).filter((v) => !v.credit)).toEqual([]);
  });
  it('marks the lines of every named character', () => {
    const key = new Map(Object.entries(voices).flatMap(([k, v]) => v.who.map((w) => [w, k] as const)));
    const wrong = Object.entries(CONVOS as unknown as Record<string, { who: string }>)
      .filter(([id, c]) => (LINES as Record<string, { by?: string }>)[`cv${id}_open`]?.by !== key.get(c.who)).map(([id, c]) => `${id} ${c.who}`);
    expect(wrong).toEqual([]);
  });
  // A line that is still missing plays a stand-in, so new lines do not fail here. A clip in someone else's voice does.
  it('never plays one character with the voice of another', () => {
    const wrong = lines.flatMap(([id, l]) => l.voices.map((v) => `${id}-${v}`).filter((n) => {
      const sig = man[n] ?? ''; if (!sig.startsWith('cast|')) return false;
      return !l.by || !sig.startsWith(`cast|${voices[l.by].engine}|${voices[l.by].voice}|`);
    }));
    expect(wrong).toEqual([]);
  });
});
