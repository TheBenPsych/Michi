// Listening to the learner: the phone's own recognizer (MicPlugin.java), Windows' (main.rs), or the browser's in a web preview.
// The button and its live meter are in mic.ts; screens use that, never this file's listen() directly.
import { Capacitor, registerPlugin, PluginListenerHandle } from '@capacitor/core';
import { desktop, invoke, onDesk } from './desk';
import { stopAudio } from './audio';

interface MicPlugin {
  available(): Promise<{ available: boolean }>;
  checkPermissions(): Promise<{ mic: string }>;
  requestPermissions(): Promise<{ mic: string }>;
  listen(o: { lang: string }): Promise<{ matches: string[]; why?: Why; code?: number }>;
  stop(): Promise<void>;
  cancel(): Promise<void>;
  addListener(e: 'mic', cb: (a: { state: 'ready' | 'level' | 'end'; db?: number }) => void): Promise<PluginListenerHandle>;
}
const native = Capacitor.isNativePlatform();
const Mic = registerPlugin<MicPlugin>('Mic');
type WebRec = { lang: string; maxAlternatives: number; onresult: (e: { results: { length: number; [i: number]: { transcript: string } }[] }) => void; onerror: (e?: { error?: string }) => void; onend: () => void;
  onaudiostart?: () => void; onspeechstart?: () => void; onspeechend?: () => void; start: () => void; stop: () => void; abort: () => void };
const W0 = typeof window === 'undefined' ? {} : window;
const WebSR = (W0 as unknown as { webkitSpeechRecognition?: new () => WebRec; SpeechRecognition?: new () => WebRec }).webkitSpeechRecognition
  ?? (W0 as unknown as { SpeechRecognition?: new () => WebRec }).SpeechRecognition;

let cached: boolean | null = null;
export async function canListen(): Promise<boolean> {
  if (cached != null) return cached;
  try { const ok = desktop ? await invoke<boolean>('can_listen') : native ? (await Mic.available()).available : !!WebSR; if (ok) cached = true; return ok; } catch { return false; }
}

/** Thrown only when the learner has said no to the microphone. Everything else comes back as a reason. */
export class MicDenied extends Error { constructor() { super('mic'); } }
/** Why nothing was heard. "stuck": the device never answered. "blocked": the device's speech service has no microphone access. "left": the page was left. */
export type Why = 'quiet' | 'network' | 'language' | 'blocked' | 'failed' | 'stuck' | 'left';
export interface Heard { heard: string[]; why?: Why; code?: number }
/** What happens while listening. "voice" is a voice being heard; `level` is how loud it is, 0 to 1, where the device can tell. */
export type OnMic = (state: 'ready' | 'voice' | 'end' | 'level', level?: number) => void;

/** Turns a recognizer's loudness (decibels, on a scale that differs per phone) into 0 to 1, against the quietest moment so far. */
export function meter() {
  let lo = Infinity, hi = -Infinity;
  return (db: number) => { lo = Math.min(lo, db); hi = Math.max(hi, db, lo + 8); return { level: (db - lo) / (hi - lo), voice: db - lo > 3 }; };
}

/** The longest a device may take. Past this the wait ends, so a screen can never sit on "Listening" for good. */
const LONGEST = 17000;
const within = <T>(p: Promise<T>, ms: number, late: T) => new Promise<T>((ok, no) => { const t = setTimeout(() => ok(late), ms); p.then((v) => { clearTimeout(t); ok(v); }, (e) => { clearTimeout(t); no(e); }); });

let webRec: WebRec | null = null, turn = 0;
/** Finish now and use what was heard so far. Never waited for: a device that does not answer must not hold anything up. */
export function stopListening() { if (native) Mic.stop().catch(() => {}); else try { webRec?.stop(); } catch { /* already ended */ } }
/** Stop and forget: the page was left. */
export function cancelListening() { turn++; if (native) Mic.cancel().catch(() => {}); else try { webRec?.abort(); } catch { /* already ended */ } }

/** Listen once in Japanese. Resolves with what was heard (best guesses first), or with why nothing was. Only a refused
 * microphone permission rejects (MicDenied). A new call ends the one before it.
 * `expect` lists the answers wanted; Windows uses it when its online dictation is switched off. */
export async function listen(expect: string[] = [], on: OnMic = () => {}): Promise<Heard> {
  const my = ++turn, tell: OnMic = (s, v) => { if (my === turn) on(s, v); };
  // The model voice or a partner line still playing would be heard as the answer, so silence it first.
  stopAudio();
  const late: Heard = { heard: [], why: 'stuck' };
  let r: Heard;
  if (desktop) r = await within(onDesktop(expect, tell), 40000, late);
  else if (native) r = await onPhone(tell, late);
  else r = await within(inBrowser(tell), LONGEST, late);
  return my === turn ? r : { heard: [], why: 'left' };
}

async function onPhone(on: OnMic, late: Heard): Promise<Heard> {
  const p = await Mic.checkPermissions().catch(() => ({ mic: 'prompt' }));
  if (p.mic !== 'granted' && (await Mic.requestPermissions().catch(() => ({ mic: 'denied' }))).mic !== 'granted') throw new MicDenied();
  const loud = meter();
  let voice = false;
  const ears = await Mic.addListener('mic', (e) => {
    if (e.state !== 'level') return on(e.state);
    const m = loud(e.db ?? 0); on('level', m.level);
    if (m.voice && !voice) { voice = true; on('voice'); }
  });
  try {
    const r = await within<Heard>(Mic.listen({ lang: 'ja-JP' }).then((x) => ({ heard: x.matches ?? [], why: x.why, code: x.code })), LONGEST, late);
    if (r.why === 'stuck') cancelNative();
    return r;
  } catch { return { heard: [], why: 'failed' }; } finally { ears.remove().catch(() => {}); }
}
const cancelNative = () => { Mic.cancel().catch(() => {}); };

async function onDesktop(expect: string[], on: OnMic): Promise<Heard> {
  const off = await onDesk<string>('mic', (s) => { if (s === 'ready' || s === 'voice' || s === 'end') on(s); });
  try { const heard = await invoke<string[]>('listen_ja', { expect }); return { heard, why: heard.length ? undefined : 'quiet' }; } catch { return { heard: [], why: 'quiet' }; } finally { off(); }
}

function inBrowser(on: OnMic): Promise<Heard> {
  return new Promise((resolve, reject) => {
    if (!WebSR) return resolve({ heard: [], why: 'failed' });
    const r = webRec = new WebSR(); let got: string[] = [], why: Why = 'quiet';
    r.lang = 'ja-JP'; r.maxAlternatives = 5;
    r.onaudiostart = () => on('ready'); r.onspeechstart = () => on('voice'); r.onspeechend = () => on('end');
    r.onresult = (e) => { const alt = e.results[0]; got = Array.from({ length: alt.length }, (_, i) => alt[i].transcript); };
    r.onerror = (e) => { if (e?.error === 'not-allowed') reject(new MicDenied()); else if (e?.error === 'network') why = 'network'; };
    r.onend = () => resolve({ heard: got, why: got.length ? undefined : why });
    try { r.start(); } catch { resolve({ heard: [], why: 'failed' }); }
  });
}

const toHira = (s: string) => s.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
const clean = (s: string) => toHira(s).replace(/[\s。、！？!?.,〜ー・「」]/g, '');
/** Did any of the heard phrases contain the word (kana or kanji spelling)? */
export const heardWord = (heard: string[], spellings: string[]) => {
  const want = spellings.filter(Boolean).map(clean);
  return heard.slice(0, 3).some((x) => { const c = clean(x); return want.some((w) => c === w || c.includes(w)); });
};
