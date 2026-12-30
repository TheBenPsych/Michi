/** "Say it instead": a small microphone under the word tiles. The whole sentence said out loud fills in the tiles.
 * It is a way to answer, never a test of its own: a sentence that was not understood costs nothing, and the tiles stay. */
import { h } from './ui';
import { sfx } from './audio';
import { S } from './store';
import { L } from './data/content';
import { micButton } from './mic';
import { canListen } from './speech';
import { load } from './dict';
import { mark } from './answer';

/** Puts the microphone into the box of tiles. `fill` finishes the sentence. Returns a way to put it away. */
export function sayInstead(id: string, box: HTMLElement, fill: () => void): () => void {
  let done = false;
  const { mic, status } = micButton({ hidden: true, label: 'Say the sentence instead', expect: () => L[id].heard, orElse: ', or use the tiles',
    onHeard: (heard) => {
      load().catch(() => {}).then(() => {
        if (done || !el.isConnected) return;
        const m = mark(id, heard, true);
        if (m.ok) { sfx('tap'); fill(); return; }
        const n = m.hits.filter(Boolean).length;
        status.textContent = n ? `I heard ${n} of the ${m.hits.length} parts. Say it once more, or use the tiles.` : `I heard “${m.said}”. Say it once more, or use the tiles.`;
      });
      return 'Checking…';
    } });
  const el = h('div', { class: 'sayit', hidden: true }, mic, status);
  status.textContent = 'or say it';
  box.append(el);
  canListen().then((ok) => { if (!done && ok && S.settings.speech && !S.settings.quiet) mic.hidden = el.hidden = false; });
  return () => { done = true; mic.hidden = el.hidden = true; };
}
