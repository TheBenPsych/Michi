/** The microphone button. It shows, while it listens, whether a voice is coming in: the bars in the button move with the voice
 * and lie flat when it is quiet, and the line under it says the same in words. Every spoken answer in the app uses this one. */
import { h, ic } from './ui';
import { desktop, DEVICE } from './desk';
import { listen, stopListening, cancelListening, MicDenied, Heard } from './speech';

export interface MicSpec {
  /** Answers wanted: a help to the Windows recognizer. */
  expect(): string[];
  /** Best guesses first, never empty. Return a line to show under the button. */
  onHeard(heard: string[]): string | void;
  /** The learner has not allowed the microphone. `text` says how to. */
  onDenied?(text: string): void;
  /** The end of "try again": what else can be done here. */
  orElse?: string;
  label?: string;
  hidden?: boolean;
}
const LOUDER = desktop ? 'a little louder, or closer to the microphone' : 'a little louder, or closer to the phone';
/** Why nothing came through, and what to do about it. */
export function whyNot(r: Heard, voice: boolean, orElse = ''): string {
  const again = `try again${orElse}.`;
  if (r.why === 'network') return `The ${DEVICE}’s speech service needs the internet to understand Japanese. Check the connection and ${again}`;
  if (r.why === 'language') return `The ${DEVICE}’s speech service does not know Japanese yet. In the ${DEVICE}’s Settings, search for “voice input” and add Japanese.`;
  if (r.why === 'blocked') return `The ${DEVICE}’s speech service is not allowed to use the microphone. In the ${DEVICE}’s Settings, open Apps > Google > Permissions and allow it.`;
  if (r.why === 'failed' || r.why === 'stuck') return `The ${DEVICE}’s speech service did not answer${r.code ? ` (code ${r.code})` : ''}. Wait a moment and ${again}`;
  return voice ? `I heard your voice, but could not make out the words. Say it a little slower and ${again}` : `No voice came through. Speak ${LOUDER}, and ${again}`;
}

export function micButton(o: MicSpec): { mic: HTMLButtonElement; status: HTMLElement } {
  const label = o.label ?? 'Tap and speak';
  const status = h('p', { class: 'hint c micsay', 'aria-live': 'polite' });
  const mic = h('button', { class: 'mic', 'aria-label': label, hidden: o.hidden }, ic('mic', ''), h('span', { class: 'lvs', 'aria-hidden': 'true' }, ...[0, 1, 2, 3, 4].map(() => h('i', null))));
  const look = (cls: string) => { mic.className = `mic ${cls}`.trim(); };
  let on = false;
  mic.addEventListener('click', async () => {
    if (on) { if (desktop) return; status.textContent = 'Checking…'; look('on think'); stopListening(); return; } // a second tap means "I am done" (Windows ends by itself)
    on = true; look('on'); mic.setAttribute('aria-label', 'Stop and check'); mic.style.setProperty('--lv', '0'); status.textContent = 'One moment…';
    let voice = false, ended = false, left = false;
    // Leaving the page (or the button being put away) while it listens lets go of the microphone.
    const gone = window.setInterval(() => { if (!mic.isConnected || mic.hidden) { left = true; clearInterval(gone); cancelListening(); } }, 300);
    let coach = 0;
    try {
      const r = await listen(o.expect(), (s, v) => {
        if (s === 'level') { mic.classList.add('lv'); mic.style.setProperty('--lv', (v ?? 0).toFixed(2)); return; }
        if (s === 'ready' && !voice) { look('on ready'); status.textContent = 'Speak now'; coach = window.setTimeout(() => { if (!voice && !ended) status.textContent = `I can’t hear you yet. Speak ${LOUDER}.`; }, 3500); }
        if (s === 'voice') { voice = true; mic.classList.add('ready', 'voice'); status.textContent = 'I can hear you'; }
        if (s === 'end') { ended = true; look('on think'); status.textContent = 'Checking…'; }
      });
      if (left || !mic.isConnected || r.why === 'left') { status.textContent = ''; return; }
      status.textContent = r.heard.length ? o.onHeard(r.heard) || '' : whyNot(r, voice, o.orElse);
    } catch (e) {
      const text = e instanceof MicDenied ? `Shirube is not allowed to use the microphone. ${desktop ? 'Allow it in Windows Settings > Privacy > Microphone.' : 'Allow it in your phone’s Settings > Apps > Shirube > Permissions.'}` : `The microphone did not start. Please try again${o.orElse ?? ''}.`;
      status.textContent = text;
      if (e instanceof MicDenied) o.onDenied?.(text);
    } finally { on = false; clearInterval(gone); clearTimeout(coach); look(''); mic.setAttribute('aria-label', label); }
  });
  return { mic, status };
}
