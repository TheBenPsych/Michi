import { Capacitor, registerPlugin, PluginListenerHandle } from '@capacitor/core';
import { TextToSpeech } from '@capacitor-community/text-to-speech';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { S } from './store';
import { L } from './data/content';
import { hira, kata, isKanji, kanaOf } from './data/kana';
import { localPack, packaged } from './voices';

const native = Capacitor.isNativePlatform();
/* Recorded clips play through one shared Web Audio context, not a new <audio> element each time.
 * Why: on Android a fresh <audio> element sometimes stalls before it starts. Its sound then came out late,
 * as a cut-off burst when the next page began. A decoded buffer starts at once, and a stopped one can never
 * play later. Each play gets a number; a play that is replaced by a newer one is dropped, even mid-load. */
let ctx: AudioContext | null = null;
let cur: { src: AudioBufferSourceNode; gain: GainNode } | null = null;
let gen = 0;
const bufs = new Map<string, Promise<AudioBuffer | null>>();
const ac = () => (ctx ||= new AudioContext());
/** Wake the audio output (it sleeps when the app is in the background). Waits at most 400 ms. */
async function wake() {
  const c = ac();
  if (c.state === 'running') return true;
  await Promise.race([c.resume().catch(() => {}), new Promise((r) => setTimeout(r, 400))]);
  return (c.state as string) === 'running';
}
/* In the installed apps each line's clips are one pack on the device, downloaded once (voices.ts). A pack is a 4-byte header
 * length, a JSON header {"f": [offset, length], ...}, then the clips. Line clips are Ogg Opus (half the size of the old mp3s);
 * kana clips are mp3 and part of the app. A line that is not here yet comes from the internet; the dev server has single files. */
const packs = new Map<string, Promise<{ head: Record<string, [number, number]>; data: ArrayBuffer } | null>>();
function pack(id: string) {
  let p = packs.get(id);
  if (!p) {
    p = localPack(id).then((b) => {
      if (!b || b.byteLength < 4) return null;
      const n = new DataView(b).getUint32(0, true);
      return { head: JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), data: b.slice(4 + n) };
    }).catch(() => null);
    packs.set(id, p);
    if (packs.size > 20) packs.delete(packs.keys().next().value!);
    p.then((x) => { if (!x) packs.delete(id); }); // not downloaded yet: look again next time
  }
  return p;
}
const ONLINE = 'https://raw.githubusercontent.com/TheBenPsych/Michi/main/kyohon/public/';
/** Fetch one clip file's bytes: from its line's pack, or from the internet while the voices are still downloading. */
export async function clipBytes(src: string): Promise<ArrayBuffer> {
  const m = /^voice\/(.+)-((?:f|m)q?(?:-s)?)\.ogg$/.exec(src), away = !!m && packaged;
  if (away) {
    const pk = await pack(m[1]);
    const at = pk?.head[m[2]];
    if (at) return pk!.data.slice(at[0], at[0] + at[1]);
  }
  const r = await fetch(away ? ONLINE + src : src, away ? { signal: AbortSignal.timeout(8000) } : undefined);
  if (!r.ok) throw new Error('missing clip');
  return r.arrayBuffer();
}
function load(src: string): Promise<AudioBuffer | null> {
  let p = bufs.get(src);
  if (!p) {
    p = clipBytes(src).then((b) => ac().decodeAudioData(b)).catch(() => null);
    bufs.set(src, p);
    if (bufs.size > 60) bufs.delete(bufs.keys().next().value!); // keep memory small: forget the oldest clip
    p.then((b) => { if (!b) bufs.delete(src); });
  }
  return p;
}
// Leaving the app: stop talking and let the audio output sleep, unless something is meant to play on (the radio).
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (document.hidden && !onAction) { stopAll(); ctx?.suspend().catch(() => {}); } });

/* ---------- playing with the screen off ---------- */
export type PlayAction = 'play' | 'pause' | 'next' | 'stop';
interface PlayingPlugin {
  set(o: { title: string; sub: string; playing: boolean }): Promise<void>;
  end(): Promise<void>;
  addListener(e: 'action', cb: (a: { action: PlayAction }) => void): Promise<PluginListenerHandle>;
}
const Playing = registerPlugin<PlayingPlugin>('Playing');
let onAction: ((a: PlayAction) => void) | null = null, listening = false;
/** Keep the sound going when the screen turns off or another app opens. On Android a small service (PlayService.java) keeps the
 * phone awake and shows the title with play, pause and skip on the lock screen; `act` hears those buttons. Call it again to change
 * the title. It ends with endPlaying(), and by itself on any page change. */
export function keepPlaying(title: string, sub: string, playing: boolean, act: (a: PlayAction) => void) {
  onAction = act;
  if (Capacitor.getPlatform() !== 'android') return;
  if (!listening) { listening = true; Playing.addListener('action', (e) => onAction?.(e.action)).catch(() => {}); }
  Playing.set({ title, sub, playing }).catch(() => {}); // refused: it still plays while the app is open
}
export function endPlaying() {
  if (!onAction) return;
  onAction = null;
  if (Capacitor.getPlatform() === 'android') Playing.end().catch(() => {});
}
/** A pause between lines. It is a silent sound, because plain timers run late once the screen is off. */
export async function rest(ms: number) {
  const c = ac();
  if (c.state !== 'running') return new Promise<void>((r) => setTimeout(r, ms));
  return new Promise<void>((r) => { const s = c.createBufferSource(); s.buffer = c.createBuffer(1, Math.max(1, Math.round((c.sampleRate * ms) / 1000)), c.sampleRate); s.connect(c.destination); s.onended = () => r(); s.start(); });
}

/** Stop any clip or speech that is playing, and drop any clip still loading. */
export const stopAudio = () => stopAll();
function stopAll() {
  gen++;
  if (cur) {
    const { src, gain } = cur; cur = null;
    // A 40 ms fade instead of a hard cut, so stopping never clicks.
    try { const t = ctx!.currentTime; gain.gain.setValueAtTime(gain.gain.value, t); gain.gain.linearRampToValueAtTime(0, t + 0.04); src.stop(t + 0.05); } catch { /* already stopped */ }
  }
  try { if (native) TextToSpeech.stop().catch(() => {}); else if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch { /* nothing playing */ }
}
/** Play one recorded clip from the start. Resolves true when it ends, false if the file is missing, so screens can
 * chain audio. A clip that is stopped or replaced never resolves, so a chain of lines stops with it. */
let phone = false;
/** The person on the page who speaks along (src/cozy/host.ts): told when a clip starts, and which voice they have. */
export const speaker: { male?: boolean; start?: (src: string, seconds: number) => void } = {};
/** Phone line: voices through a narrow telephone band (300 to 3,200 Hz), for the listening tools' phone-call mode. */
export const setPhone = (on: boolean) => { phone = on; };
async function play(src: string): Promise<boolean> {
  stopAll();
  const my = gen;
  const [buf, awake] = await Promise.all([load(src), wake()]);
  const never = new Promise<boolean>(() => {});
  if (my !== gen) return never; // a newer sound (or a page change) took over while this one loaded
  if (!buf) return false;
  // Audio that could not start now must not start later, on another page: give up quietly instead.
  if (!awake) return never;
  const c = ac(), s = c.createBufferSource(), g = c.createGain();
  s.buffer = buf; s.connect(g);
  if (phone) { const lo = c.createBiquadFilter(), hi = c.createBiquadFilter(); hi.type = 'highpass'; hi.frequency.value = 320; lo.type = 'lowpass'; lo.frequency.value = 3200; g.gain.value = 1.3; g.connect(hi).connect(lo).connect(c.destination); }
  else g.connect(c.destination);
  return new Promise((resolve) => {
    cur = { src: s, gain: g };
    s.onended = () => { if (cur?.src === s) { cur = null; resolve(true); } }; // a stopped clip clears cur first
    s.start(); speaker.start?.(src, buf.duration);
  });
}
/** Play a recorded line (Nanami "f" or Keita "m"). Slow plays a real slow recording by the same voice (never sped-down audio,
 * which changes how the voice sounds). Every line has both; scripts/voice.py records them and a test checks they exist. */
export async function sayLine(id: string, kind: 'f' | 'm' = 'f', slow = false): Promise<void> {
  if (speaker.male && L[id].voices.includes('m')) kind = 'm';
  const voice = L[id].voices.includes(kind) ? kind : L[id].voices[0];
  await clip(id, voice, slow);
}
/** A recorded line. With no recording to be had (no internet, voices not downloaded), the device's own Japanese voice reads it. */
async function clip(id: string, voice: string, slow: boolean) {
  const my = gen + 1; // the number play() is about to take
  if (await play(`voice/${id}-${voice}${slow ? '-s' : ''}.ogg`)) return true;
  if (packaged && my === gen && L[id]) await sayText(L[id].tts, slow);
  return false;
}
/** Play any recorded clip by line id and voice file suffix (f, m, fq, mq). */
export const playClip = (id: string, voice: string, slow = false) => clip(id, voice, slow);
/** Say one kana, from a recording by Nanami (normal or real slow). Recorded from katakana, so は is "ha" and へ is "he",
 * not the particles "wa" and "e". Katakana sound exactly like hiragana, so they share the recordings. */
export async function sayKana(k: string, slow = false) {
  // A small っ has no sound of its own: play a word that shows it instead.
  if (k === 'っ') { await sayLine('kitte', 'f', slow); return; }
  if (isKanji(k)) { await sayLine(kanaOf(k).line!, 'f', slow); return; }
  if (k === 'ッ' || k === 'ー') { await sayLine(k === 'ー' ? 'keeki' : 'beddo', 'f', slow); return; }
  const my = gen + 1; // the number play() is about to take
  if (await play(`kana/${[...hira(k)].map((c) => c.codePointAt(0)!.toString(16)).join('-')}${slow ? '-s' : ''}.mp3`)) return;
  if (my !== gen) return; // stopped or replaced: stay quiet
  // Only if a recording is missing: the device's own voice, sent in katakana for the same reason.
  const text = `${kata(hira(k))}。`, rate = slow ? 0.6 : 0.85;
  try {
    if (native) { await TextToSpeech.speak({ text, lang: 'ja-JP', rate, pitch: 1, volume: 1 }); return; }
    if ('speechSynthesis' in window) { const u = new SpeechSynthesisUtterance(text); u.lang = 'ja-JP'; u.rate = rate; speechSynthesis.speak(u); }
  } catch { /* no Japanese voice installed: stay silent */ }
}

/** Any Japanese word or sentence, read by the device's own Japanese voice (dictionary words have no recordings). */
export async function sayText(text: string, slow = false) {
  stopAll();
  const rate = slow ? 0.6 : 0.9;
  try {
    if (native) { await TextToSpeech.speak({ text, lang: 'ja-JP', rate, pitch: 1, volume: 1 }); return; }
    if ('speechSynthesis' in window) { const u = new SpeechSynthesisUtterance(text); u.lang = 'ja-JP'; u.rate = rate; speechSynthesis.speak(u); }
  } catch { /* no Japanese voice installed */ }
}

function tone(freq: number, start: number, dur: number, type: OscillatorType = 'sine', vol = 0.06) {
  const ctx = ac();
  if (ctx.state !== 'running') { ctx.resume().catch(() => {}); return; } // a late beep would be confusing: skip it
  const t = ctx.currentTime + start, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur + 0.02);
}
/** Quiet feedback sounds and a small vibration on the phone, each with its own switch in Settings. */
export function sfx(kind: 'good' | 'bad' | 'tap' | 'done') {
  if (native && (S.settings.buzz ?? S.settings.sfx)) {
    if (kind === 'bad') Haptics.notification({ type: NotificationType.Warning }).catch(() => {});
    else if (kind !== 'tap') Haptics.impact({ style: ImpactStyle.Light }).catch(() => {});
  }
  if (!S.settings.sfx) return;
  try {
    if (kind === 'good') { tone(660, 0, 0.14); tone(880, 0.09, 0.22); }
    else if (kind === 'bad') tone(233, 0, 0.22, 'triangle', 0.07);
    else if (kind === 'tap') tone(520, 0, 0.05, 'sine', 0.03);
    else [523, 659, 784].forEach((f, i) => tone(f, i * 0.12, 0.35));
  } catch { /* audio blocked */ }
}
