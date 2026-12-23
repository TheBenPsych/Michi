/** Speak up: longer, freer talking, without AI. In review chapters from chapter 62 on, and as one Practice tool.
 * - Say it, fix it, say it again: an open question answered a sentence at a time, what was heard fixed by typing, then the whole
 *   answer once more (output, then noticing the gap, then output again).
 * - Retell it: retell the last diary entry from its English outline, then hear Mika's version.
 * - Talk around it: describe something you have no word for, with words you know, then compare with a model.
 * - Rapid answers: questions from your finished conversations and About-you answers, with only a few seconds to start.
 * Nothing is graded: the app cannot judge free speech, so these are about getting words out, not marks. */
import { h, ic } from './ui';
import { show, runSession, Card } from './engine';
import { playClip, stopAudio } from './audio';
import { SERIALS } from './serial';
import { chDone, diaryDone, prompts } from './extras';
import { practiceHub } from './gym';
import { S } from './store';
import { load } from './dict';
import { liveKana } from './answer';
import { canListen, listenJa, MicDenied } from './speech';
import { findSlips } from './slips';
import SU from './data/speakup.json';

export interface Topic { id: string; ch: number; q: [string, string]; m: [string, string] }
export interface Around { id: string; ch: number; en: string; word: string; m: [string, string] }
export const TOPICS = SU.topics as Topic[];
export const AROUND = SU.around as Around[];
/** The first chapter (1-based) that opens Speak up. */
export const SPEAKUP_CH = Math.min(...TOPICS.map((t) => t.ch));

const ja = (t: string, cls = '') => h('span', { class: `jp ${cls}`, lang: 'ja' }, t);
const top = (title: string, back: () => void) => h('div', { class: 'top' }, h('button', { class: 'x', 'aria-label': 'Back', onclick: back }, ic('back', '')), h('h2', null, title), h('span', { class: 'sp' }));
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
/** Talking time for a chapter (1-based): longer as the course goes on. */
export const talkSecs = (ch: number) => (ch < 105 ? 60 : ch < 300 ? 90 : ch < 550 ? 120 : 150);

/** A countdown: Start, talk, and it ends by itself or with "I'm done". */
function countdown(secs: number, onEnd: () => void, label = 'Start talking') {
  let left = secs, t = 0;
  const big = h('div', { class: 'big c', style: { fontSize: '2.6rem', fontWeight: '600', fontVariantNumeric: 'tabular-nums' } }, fmt(secs));
  const go = h('button', { class: 'btn' }, label);
  const end = () => { if (t) clearInterval(t); t = 0; go.hidden = true; big.textContent = '✓'; onEnd(); };
  go.onclick = () => {
    if (t) return end();
    go.textContent = 'I’m done';
    t = window.setInterval(() => { if (!big.isConnected) { clearInterval(t); t = 0; return; } left--; big.textContent = fmt(Math.max(0, left)); if (left <= 0) end(); }, 1000);
  };
  return h('div', { class: 'mid' }, big, h('div', { class: 'row c' }, go));
}

/** Say it, fix it, say it again. You talk a sentence at a time and the app writes down what it heard; you fix that by typing, with
 * the known slips pointed out (slips.ts) and a model answer to borrow from; then you say it all once more, with the words covered. */
export function talkItOut(t: Topic): Card {
  return {
    tag: 'speak', practice: true, typed: 'fix',
    build(run, body) {
      const secs = Math.round(talkSecs(t.ch) * 0.66), step = h('p', { class: 'ey' }), lead = h('p', { class: 'p' }), notes = h('div', { class: 'slips', 'aria-live': 'polite' }), status = h('p', { class: 'hint c', 'aria-live': 'polite' }), foot = h('div', { class: 'fixfoot' });
      const ta = h('textarea', { class: 'in jp', lang: 'ja', rows: '2', autocomplete: 'off', autocapitalize: 'none', spellcheck: 'false', placeholder: 'What you say appears here. Or type it: ka becomes か', 'aria-label': 'Your answer in Japanese' }) as HTMLTextAreaElement;
      const mic = h('button', { class: 'mic', 'aria-label': 'Tap and say a sentence', hidden: true }, ic('mic', ''));
      const ask = () => playClip(`su_t_${t.id}_q`, 'm');
      let phase: 'say' | 'fix' | 'again' = 'say', timer = 0;
      const grow = () => { ta.style.height = 'auto'; ta.style.height = `${Math.min(ta.scrollHeight + 4, 260)}px`; };
      const ready = () => run.footer('Fix it', fix, phase !== 'say' || !!ta.value.trim());
      liveKana(ta);
      /** The slips in the text now, each with the piece it is about. */
      const check = () => {
        const found = findSlips(ta.value);
        notes.replaceChildren(...(found.length ? found.map(({ text, slip }) => h('div', { class: 'note slip' }, h('b', null, ja(text)), h('p', null, slip.tip), h('p', { class: 'hint' }, ja(slip.no), ' → ', ja(slip.yes))))
          : [h('p', { class: 'hint c' }, 'No common slips found. The app only knows some of them, so compare with the model too.')]));
      };
      ta.addEventListener('input', () => { grow(); if (phase === 'say') ready(); else { clearTimeout(timer); timer = window.setTimeout(() => { if (ta.isConnected) check(); }, 500); } });
      mic.onclick = async () => {
        if (mic.classList.contains('on')) return;
        mic.classList.add('on'); status.textContent = 'Listening… one sentence at a time.';
        try {
          const heard = await listenJa(); if (!ta.isConnected || phase !== 'say') return;
          if (heard.length) { ta.value = `${ta.value.trim()}${ta.value.trim() && !/[。！？]$/.test(ta.value.trim()) ? '。' : ''}${heard[0].replace(/[。.]$/, '')}。`; grow(); ready(); }
          status.textContent = heard.length ? 'Good. Tap again for the next sentence.' : 'Nothing clear came through. Try again, or type it.';
        } catch (e) { mic.hidden = true; status.textContent = e instanceof MicDenied ? 'Shirube is not allowed to use the microphone, so type your answer.' : 'The microphone did not start, so type your answer.'; }
        finally { mic.classList.remove('on'); }
      };
      function fix() {
        phase = 'fix'; stopAudio(); idea.remove(); hear.remove(); ta.classList.add('fit'); grow(); step.textContent = '2 of 3 · Fix it'; mic.hidden = true; status.textContent = '';
        lead.textContent = 'Read it slowly and fix it by typing: any slips, and words the phone misheard.';
        load().catch(() => {}).then(() => { if (ta.isConnected && phase === 'fix') check(); });
        const model = h('div'), show = h('button', { class: 'btn ghost', onclick: () => {
          show.remove(); model.append(h('p', { class: 'ey' }, 'A model answer at your level'), h('div', { class: 'chat' }, h('div', { class: 'bub r' }, ja(t.m[0]), h('small', null, t.m[1]))),
            h('div', { class: 'row c' }, h('button', { class: 'btn ghost', onclick: () => playClip(`su_t_${t.id}_m`, 'f') }, '▶ Hear it')), h('p', { class: 'hint' }, 'Borrow one thing it says that you couldn’t, and add it to yours.'));
          playClip(`su_t_${t.id}_m`, 'f');
        } }, 'Show a model answer');
        foot.replaceChildren(h('div', { class: 'row c' }, show), model);
        run.footer('Say it again', again); body.scrollTo?.({ top: 0 }); ta.focus();
      }
      function again() {
        phase = 'again'; stopAudio(); clearTimeout(timer); step.textContent = '3 of 3 · Say it again'; status.textContent = ''; notes.replaceChildren(); box.hidden = true;
        lead.textContent = 'Now say the whole thing out loud, without reading it. The second time is usually smoother: that is the point.';
        const mine = h('div', { class: 'bub r fixmine', hidden: true }, ja(ta.value.trim())), peek = h('button', { class: 'link c', 'aria-expanded': 'false', onclick: () => { mine.hidden = !mine.hidden; peek.textContent = mine.hidden ? 'Peek at my answer' : 'Cover it again'; peek.setAttribute('aria-expanded', String(!mine.hidden)); } }, 'Peek at my answer');
        foot.replaceChildren(countdown(secs, () => { mine.hidden = false; peek.remove(); run.footer('Next', run.next); }), peek, h('div', { class: 'chat' }, mine));
        run.footer('Skip', run.next);
      }
      const box = h('div', { class: 'fixbox' }, ta, mic), idea = h('p', { class: 'hint' }, 'Ideas: when? where? who with? why? how did it feel? what next?'), hear = h('button', { class: 'link', onclick: ask }, '▶ Hear the question');
      step.textContent = '1 of 3 · Say it';
      lead.textContent = 'Answer out loud, one sentence at a time, three or four sentences in all. Don’t stop to fix mistakes yet.';
      body.append(h('div', { class: 'chat' }, h('div', { class: 'bub l' }, ja(t.q[0]), h('small', null, t.q[1]))), hear,
        step, lead, idea, box, status, notes, foot);
      foot.append(h('button', { class: 'link c', onclick: run.next }, 'Skip this one'));
      canListen().then((ok) => { if (ok && S.settings.speech && !S.settings.quiet && phase === 'say') { mic.hidden = false; status.textContent = 'Tap the microphone and say a sentence.'; } else lead.textContent = 'Answer by typing, three or four sentences. Say each one out loud as you write it, if you can.'; });
      ask(); ready();
    },
  };
}

/** Retell it: the diary entry's English as an outline; retell it in Japanese, then hear Mika's version. */
export function retell(n: number): Card | null {
  const e = SERIALS[String(n)];
  if (!e) return null;
  return {
    tag: 'speak', practice: true,
    build(run, body) {
      const secs = Math.max(45, Math.round(talkSecs(n) * 0.75)), after = h('div');
      const play = async () => { for (let i = 0; i < e.l.length; i++) { if (!body.isConnected) return; await playClip(`sr${n}_${i}`, 'f'); } };
      body.append(h('div', { class: 'note' }, h('b', null, `Retell it · ${e.t}`), h('p', null, 'Tell Mika’s last diary entry in your own Japanese, from this outline. Your own words are fine: you are retelling, not reciting.')),
        h('ol', { class: 'p' }, ...e.l.map(([, en]) => h('li', null, en))),
        countdown(secs, () => {
          after.append(h('p', { class: 'ey' }, 'Mika’s version'), h('div', { class: 'chat' }, ...e.l.map(([j, en]) => h('div', { class: 'bub l' }, ja(j), h('small', null, en)))),
            h('div', { class: 'row c' }, h('button', { class: 'btn ghost', onclick: play }, '▶ Hear it')));
          play(); run.footer('Next', run.next);
        }), after);
      run.footer('Skip', run.next);
    },
  };
}

let aroundSeen = false;
/** Talk around it: describe a thing without its word, then compare. The first one explains the trick. */
export function aroundCard(x: Around): Card {
  return {
    tag: 'speak', practice: true,
    build(run, body) {
      const after = h('div');
      const tips: [string, string][] = [['〜ときに 使う ものです', 'It’s a thing you use when…'], ['〜みたいな 形です', 'It’s shaped like…'], ['〜で できて います', 'It’s made of…'], ['〜ための どうぐです', 'It’s a tool for…']];
      body.append(h('div', { class: 'note' }, h('b', null, 'Talk around it'), h('p', null, aroundSeen ? 'Describe it in Japanese without its name.' : 'You will often need a word you don’t know. Fluent speakers don’t freeze; they describe it, and the other person usually gives them the word. Describe this thing in Japanese, out loud, without its name.')),
        h('div', { class: 'mid' }, h('div', { class: 'big c', style: { fontSize: '1.6rem', fontWeight: '600' } }, x.en)),
        h('div', { class: 'chips' }, ...tips.map(([j, e]) => h('span', { class: 'chip', title: e }, ja(j)))),
        countdown(45, () => {
          after.append(h('p', { class: 'ey' }, 'One way to say it'), h('div', { class: 'chat' }, h('div', { class: 'bub r' }, ja(x.m[0]), h('small', null, x.m[1]))),
            h('div', { class: 'row c' }, h('button', { class: 'btn ghost', onclick: () => playClip(`su_a_${x.id}_m`, 'f') }, '▶ Hear it')),
            h('p', { class: 'hint' }, h('span', null, 'The word itself: '), ja(x.word), h('span', null, '. Nice to know, but you managed without it.')));
          playClip(`su_a_${x.id}_m`, 'f'); run.footer('Next', run.next);
        }, 'Start describing'), after);
      aroundSeen = true;
      run.footer('Skip', run.next);
    },
  };
}

/** Rapid answers: hear a question, start answering within a few seconds, then see one good answer. */
export function rapidCards(n: number, secs = 4): Card[] {
  const ps = prompts(n);
  if (!ps.length) return [];
  return ps.map((p, i): Card => ({
    tag: 'speak', practice: true,
    build(run, body) {
      const line = h('p', { class: 'p c' }, 'Listen…'), big = h('div', { class: 'big c', style: { fontSize: '2.4rem', fontWeight: '600' } }, ''), ans = h('div');
      body.append(...(i === 0 ? [h('div', { class: 'note' }, h('b', null, 'Rapid answers'), h('p', null, `${ps.length} questions. Start answering out loud before the count reaches zero. Quick and rough beats slow and perfect: this builds instant replies.`))] : []),
        h('p', { class: 'hint c' }, `${i + 1} / ${ps.length}`), big, line, ans);
      let gone = false;
      const reveal = () => {
        if (gone) return; gone = true; big.textContent = '';
        line.textContent = p.mine ? 'Your answer:' : p.a ? 'One good answer:' : 'Any answer of yours works here.';
        ans.append(h('div', { class: 'chat' }, h('div', { class: 'bub l' }, h('small', null, p.en)), ...(p.mine ? [h('div', { class: 'bub r' }, ja(p.mine))] : [])));
        if (p.a) playClip(...p.a);
        run.footer('Next', run.next);
      };
      (async () => {
        await playClip(...p.q);
        for (let s = secs; s > 0 && !gone; s--) { if (!body.isConnected) return; big.textContent = String(s); line.textContent = 'Answer out loud'; await new Promise((r) => setTimeout(r, 1000)); }
        if (body.isConnected) reveal();
      })();
      run.footer('Show answer', reveal);
    },
  }));
}

/** Extra talking for a review chapter (0-based), from chapter 62 on. */
export function speakupCards(ch: number): Card[] {
  if (ch + 1 < SPEAKUP_CH) return [];
  const out: Card[] = [], r = retell(ch);
  if (r) out.push(r);
  out.push(...TOPICS.filter((t) => t.ch === ch + 1).map(talkItOut), ...AROUND.filter((x) => x.ch === ch + 1).map(aroundCard));
  if (!AROUND.some((x) => x.ch === ch + 1)) out.push(...rapidCards(6));
  return out;
}

/* ---------- the Practice tool ---------- */
const go = (cards: Card[]) => cards.length && runSession({ cards, onExit: speakUp, onDone: speakUp });
export function speakUp() {
  stopAudio();
  const topics = TOPICS.filter((t) => chDone(t.ch)).reverse(), around = AROUND.filter((x) => chDone(x.ch)).reverse(), diary = diaryDone().slice(0, 12);
  const row = (name: string, sub: string, fn: () => void) => h('button', { class: 'li', onclick: fn }, h('span', { class: 'shw wide' }, h('span', null, name), h('span', { class: 'hint' }, sub)), ic('chev', 'ico'));
  const group = (title: string, kids: Node[]) => (kids.length ? [h('p', { class: 'ey' }, title), h('div', { class: 'list2 plist' }, ...kids)] : []);
  show(top('Speak up', practiceHub), h('div', { class: 'pg' },
    h('p', { class: 'p' }, 'Longer, freer talking. None of this is graded: the goal is to get words out, fix what you can, and say it better the second time.'),
    h('div', { class: 'list2 plist' }, row('Rapid answers', '15 questions, a few seconds each', () => go(rapidCards(15)))),
    ...group('Say it, fix it, say it again', topics.map((t) => row(t.q[1], `Chapter ${t.ch} · ${fmt(talkSecs(t.ch))}`, () => go([talkItOut(t)])))),
    ...group('Retell a diary entry', diary.map((n) => row(SERIALS[String(n)].t, `Chapter ${n}`, () => go([retell(n)!])))),
    ...group('Talk around it', around.map((x) => row(x.en, `Chapter ${x.ch}`, () => go([aroundCard(x)]))))));
}
