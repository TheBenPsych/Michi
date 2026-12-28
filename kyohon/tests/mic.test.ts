import { afterEach, describe, expect, it, vi } from 'vitest';

/** A phone whose recognizer can be told how to behave. `never` is a call the phone does not answer, as happened in
 * December 2026: every speaking screen then sat on "Listening" for good. */
const phone = vi.hoisted(() => ({ listen: (): Promise<unknown> => Promise.resolve({ matches: ['すし'] }), allowed: 'granted', calls: [] as string[], tell: (_: { state: string; db?: number }) => {} }));
const never = () => new Promise<never>(() => {});
vi.mock('@capacitor/core', () => ({
  Capacitor: { isNativePlatform: () => true, getPlatform: () => 'android' },
  registerPlugin: (name: string) => name !== 'Mic' ? new Proxy({}, { get: () => () => Promise.resolve({}) }) : {
    available: async () => ({ available: true }), checkPermissions: async () => ({ mic: phone.allowed }), requestPermissions: async () => ({ mic: phone.allowed }),
    listen: () => { phone.calls.push('listen'); return phone.listen(); }, stop: () => { phone.calls.push('stop'); return never(); }, cancel: () => { phone.calls.push('cancel'); return never(); },
    addListener: async (_: string, cb: typeof phone.tell) => { phone.tell = cb; return { remove: async () => {} }; },
  },
}));
vi.mock('@capacitor-community/text-to-speech', () => ({ TextToSpeech: { stop: () => never(), speak: () => never() } }));
import { listen, meter, stopListening, cancelListening, MicDenied } from '../src/speech';

const JAVA = Object.values(import.meta.glob('../android/app/src/main/java/com/thebenpsych/kyohon/*Plugin.java', { query: '?raw', import: 'default', eager: true })) as string[];

describe('the microphone', () => {
  afterEach(() => { vi.useRealTimers(); phone.listen = () => Promise.resolve({ matches: ['すし'] }); phone.allowed = 'granted'; phone.calls = []; });
  it('listens again and again, though the phone never answers stop or cancel', async () => {
    for (let i = 0; i < 3; i++) { expect(await listen()).toEqual({ heard: ['すし'], why: undefined, code: undefined }); stopListening(); cancelListening(); }
    expect(phone.calls.filter((c) => c === 'listen')).toHaveLength(3);
  });
  it('gives up on a phone that never answers, and the next try works', async () => {
    vi.useFakeTimers(); phone.listen = never;
    const r = listen(); await vi.advanceTimersByTimeAsync(20000);
    expect((await r).why).toBe('stuck');
    phone.listen = () => Promise.resolve({ matches: ['すし'] });
    expect((await listen()).heard).toEqual(['すし']);
  });
  it('a new listen ends the one before it', async () => {
    let first: (v: unknown) => void = () => {}; phone.listen = () => new Promise((r) => { first = r; });
    const a = listen(); await new Promise((r) => setTimeout(r, 5));
    phone.listen = () => Promise.resolve({ matches: ['ねこ'] });
    const b = listen(); first({ matches: ['いぬ'] });
    expect((await a).why).toBe('left'); expect((await b).heard).toEqual(['ねこ']);
  });
  it('says so when the learner has not allowed the microphone', async () => { phone.allowed = 'denied'; await expect(listen()).rejects.toBeInstanceOf(MicDenied); });
  it('passes on the voice as it comes in', async () => {
    const seen: string[] = []; let done: (v: unknown) => void = () => {}; phone.listen = () => new Promise((r) => { done = r; });
    const r = listen([], (s) => { if (s !== 'level') seen.push(s); }); await new Promise((x) => setTimeout(x, 5));
    phone.tell({ state: 'ready' }); for (const db of [-2, -1.6, -1.9]) phone.tell({ state: 'level', db }); expect(seen).toEqual(['ready']);
    for (const db of [4, 8, -1]) phone.tell({ state: 'level', db }); phone.tell({ state: 'end' }); done({ matches: ['すし'] }); await r;
    expect(seen).toEqual(['ready', 'voice', 'end']);
  });
  it('the meter stays low in a quiet room and rises with a voice, on any scale', () => {
    for (const base of [-2, 0, 20, -60]) { const m = meter(); for (const n of [0, .5, 1, .3]) expect(m(base + n).level).toBeLessThan(.2); const v = m(base + 9); expect(v.voice).toBe(true); expect(v.level).toBeGreaterThan(.8); }
  });
  it('every method of our own Android plugins answers its call', () => {
    const bad: string[] = [];
    for (const src of JAVA) for (const m of src.split('@PluginMethod').slice(1)) {
      const body = m.slice(0, m.indexOf('\n    }\n')), name = /public void (\w+)/.exec(body)?.[1];
      if (!/\.(resolve|reject)\(|\bcall = |finish\(/.test(body)) bad.push(`${/class (\w+)/.exec(src)?.[1]}.${name}`);
    }
    expect(bad).toEqual([]);
  });
});
