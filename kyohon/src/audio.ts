import { Capacitor } from '@capacitor/core';
import { TextToSpeech } from '@capacitor-community/text-to-speech';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { S } from './store';
import { L } from './data/content';
import { hira, kata, isKanji, kanaOf } from './data/kana';

const native = Capacitor.isNativePlatform();
let clip: HTMLAudioElement | null = null;

/** Stop any clip or speech that is playing. */
export const stopAudio = () => stopAll();
function stopAll() {
  clip?.pause(); clip = null;
  try { if (native) TextToSpeech.stop().catch(() => {}); else if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch { /* nothing playing */ }
}
/** Play one recorded clip from the start. Resolves when it ends (or fails), so screens can chain audio. */
function play(src: string): Promise<boolean> {
  stopAll();
  return new Promise((resolve) => {
    const a = new Audio(src);
    clip = a;
    a.onended = () => resolve(true); a.onerror = () => resolve(false);
    a.play().catch(() => resolve(false));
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
  if (await play(`kana/${[...hira(k)].map((c) => c.codePointAt(0)!.toString(16)).join('-')}${slow ? '-s' : ''}.mp3`)) return;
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

let ctx: AudioContext | null = null;
function tone(freq: number, start: number, dur: number, type: OscillatorType = 'sine', vol = 0.06) {
  ctx ||= new AudioContext();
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
