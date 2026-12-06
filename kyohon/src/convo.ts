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
import { L, talkKnown, AIZUCHI } from './data/content';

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
/** Curveballs: from chapter 9, every other conversation has one turn said at real speed with no text, and the right move
 * is a rescue phrase. Returns the turn (0-based) or -1. Same rule as scripts/convos.py, which records the cb{n} line. */
export const curveTurn = (n: number, turns: number) => (n >= 9 && n % 2 === 1 && turns > 0 ? n % turns : -1);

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
        const react = talkKnown(ch).filter((id) => AIZUCHI.includes(id));
        if (react.length) {
          const row = h('div', { class: 'chips react' }, h('span', { class: 'hint' }, 'React (optional):'));
          react.forEach((id) => row.append(h('button', { class: 'chip', onclick: () => { row.remove(); chat.append(bubble(L[id].ja, L[id].en, true)); playClip(id, me); } }, ja(L[id].ja))));
          opts.after(row);
        }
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
  const out = [...turns, ...(ch + 1 >= SAY_MORE_CH ? [sayMore(ch, c, said)] : []), recap], ct = curveTurn(ch + 1, c.turns.length);
  if (ct >= 0) out.splice(ct, 0, curveball(ch, c, me));
  return [...out, ...swapCards(ch, c, me)];
}

/** From this chapter (1-based) on, every conversation asks for more after your last answer. */
export const SAY_MORE_CH = 105;
/** Say more: the other person asks you to go on; build your last answer into three or four sentences, out loud. */
function sayMore(ch: number, c: Convo, said: [string, string, string | null][]): Card {
  return {
    tag: 'speak', practice: true,
    build(run, body) {
      const last = said.at(-1), secs = ch + 1 < 300 ? 30 : ch + 1 < 550 ? 45 : 60;
      let left = secs, t = 0;
      const big = h('div', { class: 'big c', style: { fontSize: '2.4rem', fontWeight: '600', fontVariantNumeric: 'tabular-nums' } }, `0:${String(secs).padStart(2, '0')}`);
      const go = h('button', { class: 'btn' }, 'Start');
      go.onclick = () => {
        if (t) { clearInterval(t); t = 0; go.textContent = 'Done'; run.footer('Next', run.next); return; }
        go.textContent = 'I’m done';
        t = window.setInterval(() => { if (!big.isConnected) { clearInterval(t); return; } left--; big.textContent = `0:${String(Math.max(0, left)).padStart(2, '0')}`; if (left <= 0) { clearInterval(t); t = 0; go.textContent = 'Done'; run.footer('Next', run.next); } }, 1000);
      };
      const chips = ['いつ？', 'どこで？', 'だれと？', 'どうして？', 'どうだった？', 'これから？'];
      body.append(h('div', { class: 'chat' }, ...(last ? [h('div', { class: 'bub r' }, ja(last[0].replace(SLOT, '…')), h('small', null, last[1]))] : []),
        h('div', { class: 'bub l' }, ja(L.su_more.ja), h('small', null, L.su_more.en))),
        h('p', { class: 'p' }, `Keep going for ${secs} seconds: add three or four sentences to your answer. Real conversations need more than one line.`),
        h('div', { class: 'chips' }, ...chips.map((x) => h('span', { class: 'chip' }, ja(x)))), big, h('div', { class: 'row c' }, go));
      playClip('su_more', c.voice);
      run.footer('Skip', run.next);
    },
  };
}

/** The other person says their next line at real speed, with no text. Saying yes and hoping is the trap; ask again. */
function curveball(ch: number, c: Convo, me: string): Card {
  const id = `cb${ch + 1}`, fast = `${c.voice}q`;
  return {
    tag: 'listen', practice: true,
    build(run, body) {
      const known = talkKnown(ch), status = h('p', { class: 'hint c', 'aria-live': 'polite' });
      const opts: [string, boolean, string][] = [
        ['mouichido', true, 'Good. Asking again is exactly what a fluent speaker does.'],
        ...(known.includes('yukkuri') ? [['yukkuri', true, 'Good. Now they will say it more slowly.'] as [string, boolean, string]] : []),
        ['wakarimasen', true, 'Fine. Saying you didn’t understand is always better than guessing.'],
        ['__yes', false, 'Saying yes when you didn’t catch it is how mix-ups start. Ask them to say it again.'],
      ];
      const box = h('div', { class: 'opts one' });
      const done = (k: number, heard?: string) => {
        const [pid, ok, msg] = opts[k];
        if (!ok) { slip('speak:rescue'); status.textContent = msg; return; }
        box.classList.add('done'); [...box.children][k]?.classList.add('ok');
        chat.append(h('div', { class: 'bub r' }, ja(heard ?? L[pid].ja), h('small', null, L[pid].en)));
        status.textContent = msg;
        playClip(pid, me).then(() => playClip('cb_sorry', c.voice));
        chat.append(h('div', { class: 'bub l' }, ja(L.cb_sorry.ja), h('small', null, L.cb_sorry.en)));
        mic.hidden = true; run.footer('Next', run.next);
      };
      opts.forEach(([pid], k) => box.append(h('button', { class: 'opt gopt', onclick: () => { if (!box.classList.contains('done')) done(k); } }, ja(pid === '__yes' ? 'はい' : L[pid].ja), h('small', null, pid === '__yes' ? 'Yes (and hope for the best)' : L[pid].en))));
      const chat = h('div', { class: 'chat' }, h('div', { class: 'note' }, h('b', null, 'Real speed'), h('p', null, `${c.who[0].toUpperCase()}${c.who.slice(1)} says the next thing fast, the way people really talk. No text this time. If you didn’t catch it, say so.`)),
        h('div', { class: 'bub l' }, h('span', { class: 'hint' }, '(fast speech)')));
      const mic = h('button', { class: 'mic', 'aria-label': 'Answer out loud' }, ic('mic', ''));
      mic.onclick = async () => {
        mic.classList.add('on'); status.textContent = 'Listening…';
        try {
          const heard = await listenJa(opts.filter((o) => o[0] !== '__yes').map((o) => L[o[0]].ja));
          mic.classList.remove('on');
          if (!heard.length) { status.textContent = 'Nothing heard. Try again, or tap one.'; return; }
          const sc = opts.map(([pid]) => (pid === '__yes' ? Math.max(...heard.map((x) => fit(x, 'はい'))) : Math.max(...heard.map((x) => fit(x, L[pid].ja)))));
          const best = sc.indexOf(Math.max(...sc));
          if (sc[best] < 0.45) { status.textContent = `Heard: ${heard[0]}. Try a rescue phrase, or tap one.`; return; }
          done(best, heard[0]);
        } catch { mic.classList.remove('on'); status.textContent = 'The microphone is not available. Tap one instead.'; }
      };
      body.append(chat, h('button', { class: 'link', onclick: () => playClip(id, fast) }, '▶ Hear it again (still fast)'), h('p', { class: 'p' }, 'What do you say?'), box);
      canListen().then((ok) => { if (ok) body.append(h('div', { class: 'row c' }, mic), status); else body.append(status); });
      playClip(id, fast);
      run.footer('Next', run.next, false);
    },
  };
}

/** Swap roles: say the other person's lines yourself, from the English, and hear your old side answer. */
function swapCards(ch: number, c: Convo, me: string): Card[] {
  const intro: Card = {
    tag: 'speak', practice: true,
    build(run, body) {
      body.append(h('div', { class: 'note' }, h('b', null, `Swap roles: now you are ${c.who}`), h('p', null, `Say ${c.who}’s lines from the English. Tap Show me if you get stuck. Being on the other side is how you learn to ask questions, not just answer them.`)));
      run.footer('Start', run.next);
    },
  };
  return [intro, ...c.turns.map((t, i): Card => ({
    tag: 'speak', practice: true,
    build(run, body) {
      const j = Math.max(0, t.o.findIndex((o) => !o[0].includes(SLOT))), [mj, men] = t.o[j];
      const chat = h('div', { class: 'chat' }), status = h('p', { class: 'hint c', 'aria-live': 'polite' }), ans = h('div');
      let over = false;
      const finish = (said: string | null) => {
        if (over) return; over = true;
        ans.replaceChildren(); mic.hidden = true; show.hidden = true;
        chat.append(h('div', { class: 'bub r' }, ja(t.p[0]), h('small', null, said ? `You said: ${said}` : t.p[1])), h('div', { class: 'bub l' }, ja(mj.replace(SLOT, '…')), h('small', null, men)));
        (said ? Promise.resolve() : playClip(lineId(ch, `${i}_p`), c.voice)).then(() => { if (!mj.includes(SLOT)) playClip(lineId(ch, `${i}_${j}_me`), me); });
        run.footer('Next', run.next);
      };
      const show = h('button', { class: 'btn ghost', onclick: () => finish(null) }, 'Show me');
      const mic = h('button', { class: 'mic', 'aria-label': 'Say it' }, ic('mic', ''));
      mic.onclick = async () => {
        mic.classList.add('on'); status.textContent = 'Listening…';
        try {
          const heard = await listenJa([t.p[0]]);
          mic.classList.remove('on');
          const score = heard.length ? Math.max(...heard.map((x) => fit(x, t.p[0]))) : 0;
          if (score >= 0.5) { status.textContent = 'Understood.'; finish(heard[0]); return; }
          slip('speak:swap');
          status.textContent = heard.length ? `Heard: ${heard[0]}. Close, try again or tap Show me.` : 'Nothing heard. Try again, or tap Show me.';
        } catch { mic.classList.remove('on'); status.textContent = 'The microphone is not available. Say it aloud, then tap Show me to check.'; }
      };
      body.append(h('p', { class: 'ey' }, `As ${c.who}, say:`), h('p', { class: 'p' }, h('b', null, t.p[1])), chat, ans, h('div', { class: 'row c' }, show), status);
      canListen().then((ok) => { if (ok) body.insertBefore(h('div', { class: 'row c' }, mic), status); });
      run.footer('Next', run.next, false);
    },
  }))];
}
