/** Chapter conversations: a short spoken back-and-forth at the end of each chapter (from chapter 7 on), built only from what the
 * course has taught. The other person speaks, you answer out loud (or tap), the app matches what it heard against the answers
 * that fit, and the conversation follows the answer you gave. Ungraded: a slip never fails you. */
import { h, ic } from './ui';
import { Card } from './engine';
import { slip } from './store';
import { hira } from './data/kana';
import { load, tokenize, ruby } from './dict';
import { playClip } from './audio';
import { canListen, listenJa } from './speech';
import CONVOS from './data/convos.json';

/** One option for the learner: [what you say, English, their reply, English]. ＿＿ in what you say is an open slot (your name, age, a time…). */
export type Opt = [string, string, string, string];
export interface Turn { p: [string, string]; o: Opt[] }
export interface Convo { title: string; scene: string; who: string; voice: 'm' | 'f'; open?: [string, string]; turns: Turn[]; close: [string, string] }
export const CONVO = CONVOS as unknown as Record<string, Convo>;
export const SLOT = '＿＿';
export const convoFor = (ch: number): Convo | undefined => CONVO[String(ch + 1)];

const ja = (t: string, cls = '') => h('span', { class: `jp ${cls}`, lang: 'ja' }, t);
/** Spoken Japanese as plain hiragana (kanji read through the dictionary), without spaces or punctuation. */
export const kanaOf = (s: string) => hira(tokenize(s).map((t) => (t.hit ? ruby(t.t, t.hit).map(([a, r]) => r || a).join('') : t.t)).join('')).replace(/[\s。、！？!?.,「」…]/g, '');
const bigrams = (s: string) => { const out = new Set<string>(); for (let i = 0; i < s.length - 1; i++) out.add(s.slice(i, i + 2)); return out; };
const sim = (a: string, b: string) => { const A = bigrams(a), B = bigrams(b); let n = 0; A.forEach((x) => { if (B.has(x)) n++; }); return (2 * n) / (A.size + B.size || 1); };
/** How well something heard fits an answer. With an open slot, only the fixed words count, and the slot may hold anything. */
export function fit(heard: string, answer: string) {
  const got = kanaOf(heard);
  if (!answer.includes(SLOT)) return sim(got, kanaOf(answer));
  const parts = answer.split(SLOT).map(kanaOf).filter(Boolean);
  const inOrder = parts.every((p, i) => { const at = got.indexOf(p.slice(0, Math.max(2, Math.ceil(p.length * 0.6)))); return at >= 0 && (i === 0 || at > 0); });
  const score = Math.max(...parts.map((p) => { const sub = got.slice(Math.max(0, got.length - p.length - 2)); return Math.max(sim(sub, p), sim(got.slice(0, p.length + 2), p)); }));
  return inOrder ? Math.max(score, 0.6) : score * 0.9;
}
export const lineId = (ch: number, part: string) => `cv${ch + 1}_${part}`;

/** The conversation as lesson cards: one card per turn, then a recap of both sides to listen to and say along. */
export function convoCards(ch: number): Card[] {
  const c = convoFor(ch); if (!c) return [];
  const me = c.voice === 'f' ? 'm' : 'f', said: [string, string, string | null][] = [];
  const bubble = (j: string, en: string, mine: boolean) => h('div', { class: `bub ${mine ? 'r' : 'l'}` }, ja(j.replace(SLOT, '…')), h('small', null, en));
  const turns: Card[] = c.turns.map((t, i) => ({
    tag: 'speak', practice: true,
    build(run, body) {
      const chat = h('div', { class: 'chat' }), status = h('p', { class: 'hint c', 'aria-live': 'polite' });
      if (i === 0) chat.append(h('div', { class: 'note' }, h('b', null, `Conversation · ${c.title}`), h('p', null, c.scene)), ...(c.open ? [bubble(...c.open, false)] : []));
      chat.append(bubble(...t.p, false));
      const opts = h('div', { class: 'opts one' });
      const choose = (j: number, heard?: string) => {
        if (opts.classList.contains('done')) return;
        opts.classList.add('done'); [...opts.children][j]?.classList.add('ok');
        const [mj, me2, rj, re] = t.o[j];
        said.push([mj, me2, mj.includes(SLOT) ? null : lineId(ch, `${i}_${j}_me`)]);
        chat.append(bubble(heard && mj.includes(SLOT) ? heard : mj, heard ? `You said: ${heard}` : me2, true), bubble(rj, re, false));
        playClip(lineId(ch, `${i}_${j}_re`), c.voice);
        mic.hidden = true;
        run.footer('Next', run.next);
      };
      t.o.forEach(([mj, me2], j) => opts.append(h('button', { class: 'opt gopt', onclick: () => choose(j) }, ja(mj.replace(SLOT, '＿＿')), h('small', null, me2))));
      const mic = h('button', { class: 'mic', 'aria-label': 'Answer out loud' }, ic('mic', ''));
      mic.onclick = async () => {
        mic.classList.add('on'); status.textContent = 'Listening…';
        try {
          const [heard] = await Promise.all([listenJa(t.o.map((o) => o[0].replace(SLOT, ''))), load()]);
          mic.classList.remove('on');
          if (!heard.length) { status.textContent = 'Nothing heard. Try again, or tap an answer.'; return; }
          const scores = t.o.map((o) => Math.max(...heard.map((x) => fit(x, o[0]))));
          const best = scores.indexOf(Math.max(...scores));
          if (scores[best] < 0.45) { status.textContent = `Heard: ${heard[0]}. That doesn’t fit an answer here yet. Listen again, try once more, or tap one.`; slip('speak:convo'); return; }
          status.textContent = ''; choose(best, heard[0]);
        } catch { mic.classList.remove('on'); status.textContent = 'The microphone is not available. Tap an answer instead.'; }
      };
      const again = h('button', { class: 'link', onclick: async () => { if (i === 0 && c.open) await playClip(lineId(ch, 'open'), c.voice); playClip(lineId(ch, `${i}_p`), c.voice); } }, '▶ Hear it again');
      body.append(chat, again, h('p', { class: 'p' }, t.o.some((o) => o[0].includes(SLOT)) ? 'Answer out loud. Fill ＿＿ with your own answer. Or tap one.' : 'Answer out loud, or tap one.'), opts);
      canListen().then((ok) => { if (ok) body.append(h('div', { class: 'row c' }, mic), status); });
      (async () => { if (i === 0 && c.open) await playClip(lineId(ch, 'open'), c.voice); await playClip(lineId(ch, `${i}_p`), c.voice); })();
      run.footer('Next', run.next, false);
    },
  }));
  const recap: Card = {
    tag: 'speak', practice: true,
    build(run, body) {
      playClip(lineId(ch, 'close'), c.voice);
      body.append(h('div', { class: 'chat' }, bubble(...c.close, false)),
        h('p', { class: 'ey' }, 'Your side, said by a native speaker'),
        ...said.map(([j, e, id]) => id ? h('button', { class: 'rowcard', onclick: () => playClip(id, me) }, h('span', { class: 'ib speak' }, ic('sound')), h('span', { class: 'tx' }, ja(j), h('span', { class: 'hint' }, e)))
          : h('div', { class: 'rowcard' }, h('span', { class: 'ib speak' }, ic('mic')), h('span', { class: 'tx' }, ja(j.replace(SLOT, '＿＿')), h('span', { class: 'hint' }, `${e} · with your own answer`)))),
        h('p', { class: 'hint' }, 'Play each line and say it along with the speaker. Next time, try a different answer.'));
      run.footer('Next', run.next);
    },
  };
  return [...turns, recap];
}
