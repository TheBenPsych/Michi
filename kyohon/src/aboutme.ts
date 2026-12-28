/** About you: real conversations start with the same questions (name, job, where you live, what you like), so the course
 * has the learner build their own answers as the grammar arrives, say them until they come out without thinking, and then,
 * in every review chapter, use them: an interview with spoken questions, their self-introduction (which grows chapter by
 * chapter) and a talk timer (the 4/3/2 fluency technique: the same talk three times, shorter each time). Nothing is graded. */
import { h, ic } from './ui';
import { Card } from './engine';
import { S, save, slip } from './store';
import { CHAPTERS } from './data/content';
import { playClip } from './audio';
import { canListen, listenJa } from './speech';
import { fit, SLOT } from './convo';
import ABOUT from './data/aboutme.json';
import { speakupCards } from './speakup';
import { look, skins } from './look/on';

export interface About { key: string; ch: number; q: [string, string]; a?: string; hint?: string; e?: string; o?: [string, string][] }
export const ABOUTME = ABOUT as unknown as About[];
const ja = (t: string, cls = '') => h('span', { class: `jp ${cls}`, lang: 'ja' }, t);
/** The learner's answer as a sentence, or null if they have not given one. */
export const answerOf = (t: About) => (S.me[t.key] ? (t.a ? t.a.replace(SLOT, S.me[t.key]) : S.me[t.key]) : null);
const enOf = (t: About) => t.o?.find((o) => o[0] === S.me[t.key])?.[1] ?? (t.e ? t.e.replace(SLOT, S.me[t.key] ?? '…') : '');
const clipOf = (t: About) => { const i = t.o?.findIndex((o) => o[0] === S.me[t.key]) ?? -1; return i >= 0 ? `me_${t.key}_${i}` : null; };
const askedBy = (t: About) => playClip(`me_${t.key}_q`, 'm');
const isReview = (ch: number) => CHAPTERS[ch].title.startsWith('Review');

/** Say something aloud and compare it with the learner's own answer. Never blocks. */
function micCheck(body: HTMLElement, target: () => string, onOk: (heard: string) => void) {
  const status = h('p', { class: 'hint c', 'aria-live': 'polite' }), mic = h('button', { class: 'mic', 'aria-label': 'Say it' }, ic('mic', ''));
  mic.onclick = async () => {
    mic.classList.add('on'); status.textContent = 'Listening…';
    try {
      const heard = await listenJa([target()]); mic.classList.remove('on');
      const score = heard.length ? Math.max(...heard.map((x) => fit(x, target()))) : 0;
      if (score >= 0.5) { status.textContent = `Heard: ${heard[0]}. That works.`; mic.hidden = true; onOk(heard[0]); return; }
      slip('speak:me');
      status.textContent = heard.length ? `Heard: ${heard[0]}. Try once more, or carry on.` : 'Nothing heard. Try again, or carry on.';
    } catch { mic.classList.remove('on'); status.textContent = 'The microphone is not available. Say it aloud anyway.'; }
  };
  canListen().then((ok) => { if (ok && S.settings.speech) body.append(h('div', { class: 'row c' }, mic), status); });
}

/** Choose or type your own answer. */
const pickCard = (t: About): Card => ({
  tag: 'speak', practice: true,
  build(run, body) {
    if (look.on && skins.ask) skins.ask(body, t.q, () => askedBy(t));
    else body.append(h('div', { class: 'note' }, h('b', null, 'About you'), h('p', null, 'People will ask you this in real conversations. Give your own answer now, and you’ll practise it from here on.')),
      h('div', { class: 'chat' }, h('div', { class: 'bub l' }, ja(t.q[0]), h('small', null, t.q[1]))),
      h('button', { class: 'link', onclick: () => askedBy(t) }, '▶ Hear the question'));
    askedBy(t);
    if (t.o) {
      const box = h('div', { class: 'opts one' });
      t.o.forEach(([j, e], i) => box.append(h('button', { class: `opt gopt${S.me[t.key] === j ? ' ok' : ''}`, onclick: () => {
        S.me[t.key] = j; save(); [...box.children].forEach((b, k) => b.classList.toggle('ok', k === i)); playClip(`me_${t.key}_${i}`, 'f'); run.footer('Next', run.next);
      } }, ja(j), h('small', null, e))));
      body.append(h('p', { class: 'p' }, 'Which answer is closest to the truth?'), box);
      run.footer('Next', run.next, !!S.me[t.key]);
    } else {
      const [pre, post] = t.a!.split(SLOT);
      const inp = h('input', { class: 'in jp', type: 'text', lang: 'ja', value: S.me[t.key] ?? '', placeholder: t.hint, 'aria-label': t.hint, autocomplete: 'off' }) as HTMLInputElement;
      inp.oninput = () => run.enable(!!inp.value.trim());
      body.append(h('p', { class: 'p' }, 'Fill in your own answer. Kana or romaji both work.'), h('div', { class: 'row c ncard', style: { alignItems: 'center', gap: '6px', flexWrap: 'wrap' } }, ja(pre), inp, ja(post)));
      run.footer('Save', () => { if (!inp.value.trim()) return; S.me[t.key] = inp.value.trim(); save(); run.next(); }, !!inp.value.trim());
    }
  },
});

/** Say your answer aloud, with the question first. */
const sayMine = (t: About, cue = 'Answer out loud.'): Card => ({
  tag: 'speak', practice: true,
  build(run, body) {
    const mine = answerOf(t) ?? '', clip = clipOf(t);
    const ansEl = h('div', { class: 'bub r' }, ja(mine), h('small', null, enOf(t)));
    if (look.on && skins.ask) {
      skins.ask(body, t.q, () => askedBy(t));
      body.append(h('div', { class: 'mine' }, h('small', null, 'Your answer'), ja(mine), h('small', null, enOf(t))), h('div', { class: 'row c' }, h('p', { class: 'p c' }, cue), clip ? h('button', { class: 'link', onclick: () => playClip(clip, 'f') }, 'Hear a model') : null));
    } else body.append(h('div', { class: 'chat' }, h('div', { class: 'bub l' }, ja(t.q[0]), h('small', null, t.q[1])), ansEl),
      h('div', { class: 'row c' }, h('button', { class: 'btn ghost', onclick: () => askedBy(t) }, 'Hear the question'), clip ? h('button', { class: 'btn ghost', onclick: () => playClip(clip, 'f') }, 'Hear a model') : null),
      h('p', { class: 'p' }, cue));
    askedBy(t);
    micCheck(body, () => mine, () => run.footer('Next', run.next));
    run.footer('I said it', run.next);
  },
});

/** Interview: the question only; recall your answer, then check. */
const interviewCard = (t: About, i: number, n: number): Card => ({
  tag: 'speak', practice: true,
  build(run, body) {
    const mine = answerOf(t) ?? '', ans = h('div');
    const reveal = h('button', { class: 'btn ghost', onclick: () => { reveal.remove(); ans.replaceChildren(h('div', { class: 'bub r' }, ja(mine), h('small', null, enOf(t)))); } }, 'Show my answer');
    body.append(...(i === 0 ? [h('div', { class: 'note' }, h('b', null, 'Interview'), h('p', null, `Keita asks you ${n} questions about yourself. Answer from memory, out loud, as if he were across the table.`))] : []),
      h('div', { class: 'chat' }, h('div', { class: 'bub l' }, ja(t.q[0]), h('small', null, t.q[1]))), ans,
      h('div', { class: 'row c' }, h('button', { class: 'btn ghost', onclick: () => askedBy(t) }, 'Hear it again'), reveal));
    askedBy(t);
    micCheck(body, () => mine, (heard) => { reveal.remove(); ans.replaceChildren(h('div', { class: 'bub r' }, ja(heard), h('small', null, 'You said it'))); run.footer('Next', run.next); });
    run.footer('Next', run.next);
  },
});

/** Your self-introduction, built from every answer so far. Lines added since the last review are marked. */
function introCards(ch: number): Card[] {
  const prev = CHAPTERS.slice(0, ch).map((c, i) => (c.title.startsWith('Review') ? i : -1)).filter((i) => i >= 0).at(-1) ?? -1;
  const rows = () => ABOUTME.filter((t) => t.ch <= ch + 1 && answerOf(t)).map((t) => ({ t, ja: answerOf(t)!, en: enOf(t), fresh: t.ch > prev + 1 }));
  const read: Card = {
    tag: 'speak', practice: true,
    build(run, body) {
      body.append(h('div', { class: 'note' }, h('b', null, 'Your self-introduction'), h('p', null, 'Everything you’ve said about yourself so far, as one short talk. It grows as you learn more. Read it aloud once.')),
        h('div', { class: 'chat' }, h('div', { class: 'bub r' }, ja('はじめまして。')), ...rows().map((r) => h('div', { class: 'bub r' }, ja(r.ja), h('small', null, r.fresh ? `New · ${r.en}` : r.en))), h('div', { class: 'bub r' }, ja('よろしく おねがいします。'))));
      run.footer('I read it', run.next);
    },
  };
  const blind: Card = {
    tag: 'speak', practice: true,
    build(run, body) {
      body.append(h('p', { class: 'p' }, 'Now say it without the Japanese. The English is your prompt. Tap a line to check it.'),
        h('div', { class: 'chat' }, ...rows().map((r) => { const b = h('button', { class: 'bub r', style: { border: 0, textAlign: 'left', cursor: 'pointer' }, onclick: () => b.replaceChildren(ja(r.ja), h('small', null, r.en)) }, h('small', null, r.en)); return b; })));
      run.footer('Done', run.next);
    },
  };
  return [read, blind];
}

/** Talk timer (4/3/2): the same talk three times, shorter each time, so it gets faster and smoother. */
function timerCard(ch: number): Card {
  const rounds = ch < 59 ? [60, 45, 30] : ch < 104 ? [120, 90, 60] : [180, 120, 90];
  return {
    tag: 'speak', practice: true,
    build(run, body) {
      let r = 0, left = 0, timer = 0;
      const big = h('div', { class: 'big c', style: { fontSize: '3rem', fontWeight: '600', fontVariantNumeric: 'tabular-nums' } }, ''), label = h('p', { class: 'p c' }, ''), go = h('button', { class: 'btn' }, '');
      const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
      const keys = ABOUTME.filter((t) => t.ch <= ch + 1 && answerOf(t)).map((t) => h('span', { class: 'chip' }, answerOf(t)!.replace(/。$/, '')));
      const idle = () => { label.textContent = r < rounds.length ? `Round ${r + 1} of 3: talk about yourself for ${fmt(rounds[r])} without stopping.` : 'Done. The third time is usually the smoothest: that’s the point.'; big.textContent = r < rounds.length ? fmt(rounds[r]) : '✓'; go.textContent = r < rounds.length ? `Start round ${r + 1}` : 'Again from the start'; };
      go.onclick = () => {
        if (timer) return;
        if (r >= rounds.length) r = 0;
        left = rounds[r]; big.textContent = fmt(left); label.textContent = 'Talk. Keep going even if it’s messy: えーと is allowed.'; go.textContent = 'Talking…';
        timer = window.setInterval(() => {
          if (!big.isConnected) { clearInterval(timer); timer = 0; return; }
          left--; big.textContent = fmt(left);
          if (left <= 0) { clearInterval(timer); timer = 0; r++; idle(); run.footer('Next', run.next); }
        }, 1000);
      };
      body.append(h('div', { class: 'note' }, h('b', null, 'Talk timer'), h('p', null, 'Say the same talk three times, each time with less time. Researchers found speakers get faster and pause less by the third round. Use your answers as prompts.')),
        h('div', { class: 'chips' }, ...keys), big, label, h('div', { class: 'row c' }, go));
      idle();
      run.footer('Skip', run.next);
    },
  };
}

/** Cards for the end of a chapter: new questions about you, and in review chapters the interview, intro and timer. */
export function meCards(ch: number): Card[] {
  const cards: Card[] = [];
  for (const t of ABOUTME.filter((x) => x.ch === ch + 1)) cards.push(pickCard(t), sayMine(t));
  if (isReview(ch) && ch >= 6) {
    const known = ABOUTME.filter((t) => t.ch <= ch + 1), asked = known.filter((t) => t.ch !== ch + 1).slice(-5);
    cards.push(...asked.map((t, i) => ({ ...interviewCard(t, i, asked.length), build(run: Parameters<Card['build']>[0], body: HTMLElement) {
      if (!answerOf(t)) return pickCard(t).build(run, body); // skipped earlier (tested out): ask for the answer first
      interviewCard(t, i, asked.length).build(run, body);
    } })));
    if (known.length >= 2) cards.push(...introCards(ch));
    if (ch >= 12 && known.length >= 3) cards.push(timerCard(ch));
    cards.push(...speakupCards(ch));
  }
  return cards;
}
