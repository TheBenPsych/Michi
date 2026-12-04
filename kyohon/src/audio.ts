import { Capacitor } from '@capacitor/core';
import { TextToSpeech } from '@capacitor-community/text-to-speech';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { S } from './store';
import { L } from './data/content';
import { hira, kata, isKanji, kanaOf } from './data/kana';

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
function load(src: string): Promise<AudioBuffer | null> {
  let p = bufs.get(src);
  if (!p) {
    p = fetch(src).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject())).then((b) => ac().decodeAudioData(b)).catch(() => null);
    bufs.set(src, p);
    if (bufs.size > 60) bufs.delete(bufs.keys().next().value!); // keep memory small: forget the oldest clip
    p.then((b) => { if (!b) bufs.delete(src); });
  }
  return p;
}
// Leaving the app: stop talking and let the audio output sleep.
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (document.hidden) { stopAll(); ctx?.suspend().catch(() => {}); } });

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
  s.buffer = buf; s.connect(g).connect(c.destination);
  return new Promise((resolve) => {
    cur = { src: s, gain: g };
    s.onended = () => { if (cur?.src === s) { cur = null; resolve(true); } }; // a stopped clip clears cur first
    s.start();
  });
}
/** Play a recorded line (Nanami "f" or Keita "m"). Slow plays a real slow recording by the same voice (never sped-down audio,
 * which changes how the voice sounds). Every line has both; scripts/voice.py records them and a test checks they exist. */
export async function sayLine(id: string, kind: 'f' | 'm' = 'f', slow = false): Promise<void> {
  const voice = L[id].voices.includes(kind) ? kind : L[id].voices[0];
  await play(`voice/${id}-${voice}${slow ? '-s' : ''}.mp3`);
}
/** Play any recorded clip by line id and voice file suffix (f, m, fq, mq). */
export const playClip = (id: string, voice: string, slow = false) => play(`voice/${id}-${voice}${slow ? '-s' : ''}.mp3`);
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
/** Quiet feedback sounds. Off when "Sound effects" is off. */
export function sfx(kind: 'good' | 'bad' | 'tap' | 'done') {
  if (!S.settings.sfx) return;
  if (native) {
    if (kind === 'bad') Haptics.notification({ type: NotificationType.Warning }).catch(() => {});
    else if (kind !== 'tap') Haptics.impact({ style: ImpactStyle.Light }).catch(() => {});
  }
  try {
    if (kind === 'good') { tone(660, 0, 0.14); tone(880, 0.09, 0.22); }
    else if (kind === 'bad') tone(233, 0, 0.22, 'triangle', 0.07);
    else if (kind === 'tap') tone(520, 0, 0.05, 'sine', 0.03);
    else [523, 659, 784].forEach((f, i) => tone(f, i * 0.12, 0.35));
  } catch { /* audio blocked */ }
}
