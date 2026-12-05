// Speech recognition for "say it" reviews: the Android recognizer on the phone, the browser's in a web preview.
import { Capacitor } from '@capacitor/core';
import { SpeechRecognition } from '@capacitor-community/speech-recognition';
import { desktop, invoke } from './desk';
import { stopAudio } from './audio';

const native = Capacitor.isNativePlatform();
type WebRec = { lang: string; maxAlternatives: number; onresult: (e: { results: { length: number; [i: number]: { transcript: string } }[] }) => void; onerror: (e?: { error?: string }) => void; onend: () => void; start: () => void };
const W0 = typeof window === 'undefined' ? {} : window;
const WebSR = (W0 as unknown as { webkitSpeechRecognition?: new () => WebRec; SpeechRecognition?: new () => WebRec }).webkitSpeechRecognition
  ?? (W0 as unknown as { SpeechRecognition?: new () => WebRec }).SpeechRecognition;

let cached: boolean | null = null;
export async function canListen(): Promise<boolean> {
  if (cached != null) return cached;
  try { const ok = desktop ? await invoke<boolean>('can_listen') : native ? (await SpeechRecognition.available()).available : !!WebSR; if (ok) cached = true; return ok; } catch { return false; }
}

/** Thrown only when the learner has said no to the microphone. Every other hiccup just means "nothing heard". */
export class MicDenied extends Error { constructor() { super('mic'); } }
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const LIMIT = 10000;
let busy: Promise<unknown> = Promise.resolve();

/** Listen once in Japanese. Resolves with what the recognizer heard (best guesses first), or [] when nothing clear
 * came through. Only a refused microphone permission rejects (with MicDenied).
 * `expect` lists the answers wanted; Windows uses it when its online dictation is switched off. */
export function listenJa(expect: string[] = []): Promise<string[]> {
  // One session at a time: a second tap waits for the first to finish instead of hitting a busy recognizer.
  const run = busy.catch(() => {}).then(() => listenOnce(expect));
  busy = run;
  return run;
}

async function listenOnce(expect: string[]): Promise<string[]> {
  // The model voice or a partner line still playing would fight the recognizer for the audio, so silence it first.
  stopAudio();
  if (desktop) {
    try { return await invoke<string[]>('listen_ja', { expect }); } catch { return []; }
  }
  if (native) {
    const p = await SpeechRecognition.checkPermissions().catch(() => ({ speechRecognition: 'prompt' }));
    if (p.speechRecognition !== 'granted') {
      const r = await SpeechRecognition.requestPermissions().catch(() => ({ speechRecognition: 'denied' }));
      if (r.speechRecognition !== 'granted') throw new MicDenied();
    }
    // Android rejects on ordinary results like "no match" or "no speech", and on "busy" when the last session has
    // not let go yet. None of those mean the microphone is missing: free the recognizer, try once more, else [].
    for (let attempt = 0; attempt < 2; attempt++) {
      await SpeechRecognition.stop().catch(() => {});
      if (attempt) await wait(400);
      try {
        const res = await Promise.race([
          SpeechRecognition.start({ language: 'ja-JP', maxResults: 5, partialResults: false, popup: false }),
          wait(LIMIT).then(() => null),
        ]);
        if (!res) { await SpeechRecognition.stop().catch(() => {}); return []; }
        return res.matches ?? [];
      } catch (e) {
        const msg = String((e as Error)?.message ?? e).toLowerCase();
        if (/permission|denied|insufficient/.test(msg)) throw new MicDenied();
        if (!/busy|client|server|network|audio/.test(msg)) return [];
      }
    }
    return [];
  }
  return new Promise((resolve, reject) => {
    if (!WebSR) return resolve([]);
    const r = new WebSR(); let got: string[] = [];
    r.lang = 'ja-JP'; r.maxAlternatives = 5;
    r.onresult = (e) => { const alt = e.results[0]; got = Array.from({ length: alt.length }, (_, i) => alt[i].transcript); };
    r.onerror = (e?: { error?: string }) => (e?.error === 'not-allowed' ? reject(new MicDenied()) : resolve(got)); r.onend = () => resolve(got);
    try { r.start(); } catch { resolve([]); }
    setTimeout(() => resolve(got), LIMIT);
  });
}

const toHira = (s: string) => s.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
const clean = (s: string) => toHira(s).replace(/[\s。、！？!?.,〜ー・「」]/g, '');
/** Did any of the heard phrases contain the word (kana or kanji spelling)? */
export const heardWord = (heard: string[], spellings: string[]) => {
  const want = spellings.filter(Boolean).map(clean);
  return heard.slice(0, 3).some((x) => { const c = clean(x); return want.some((w) => c === w || c.includes(w)); });
};
