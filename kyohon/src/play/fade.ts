/** Help that quietly goes away: three lines of the lesson in a row. First with everything, then without the letters we read in,
 * then by ear alone. A miss brings the help back. Nothing is graded. */
import { h } from '../ui';
import type { Card } from '../engine';
import { L } from '../data/content';
import { shuffle, voiceOf } from '../cards';
import { manly } from '../cozy/host';
import { fig } from '../cozy/figs';
import { sound } from '../look/kit';
import { again, choices, playPage, spoken } from './kit';

const HELP = ['Sound and words', 'Just the Japanese now', 'Only your ears'];
/** Three lines with three meanings out of a lesson's own, or null when it has too few. */
export function fadeLines(pool: string[]): string[] | null { const ids = shuffle([...new Set(pool)].filter((x) => L[x] && L[x].chunks.length > 1)).filter((x, i, a) => a.findIndex((y) => L[y].en === L[x].en) === i); return ids.length >= 4 ? ids.slice(0, 5) : null; }
export const fadeCard = (ids: string[]): Card => ({ practice: true, tag: 'listen', play: 'fade', build(run, body) {
  const head = playPage(body, 'fade', 'What does it mean?'), v = voiceOf(ids[0]), who = v === 'm' ? 'kenji' : 'aya', box = h('div', { class: 'fadebox' }); body.append(box); let i = 0; void manly; void head;
  const show = () => {
    const id = ids[i], voice = voiceOf(id), sp = spoken(id, voice), f = fig(voice === v ? who : voice === 'm' ? 'kenji' : 'aya', 'stand'), say = () => void sp.say(false, f, voice === 'm' ? 'kenji' : 'aya'), text = h('div', { class: `words h${i}` }, sp.el), back = () => { text.classList.remove('h1', 'h2'); };
    const others = shuffle(ids.filter((x) => x !== id)).slice(0, 2).map((x) => L[x].en);
    box.replaceChildren(h('div', { class: 'steps3' }, ...HELP.map((t, n) => h('span', { class: n === i ? 'on' : n < i ? 'was' : '' }, n === i ? t : ''))), h('div', { class: 'pl-call' }, f, h('div', { class: 'cz-bub' }, sound(say, 'm'), text)),
      choices([L[id].en, ...others] as [string, string, string], (ok) => { back(); f.play(ok ? 'yes' : 'no'); if (!ok) return again(run, 'Here’s some help', i ? 'The words are back. Try once more.' : 'Listen once more, then look at the words.', 'Try again', () => { run.footer('Next', run.next, false); say(); });
        i++; const last = i === 3; run.tell(true, last ? 'You understood that one with no help at all.' : L[id].en, last ? 'All by yourself' : 'That’s it', last ? ['Next', run.next] : [i === 1 ? 'Now with less help' : 'Now only by ear', show]); }));
    run.footer('Next', run.next, false); setTimeout(() => { if (text.isConnected) say(); }, 200);
  };
  show();
} });
