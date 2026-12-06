/** Speak up: longer, freer talking, without AI. In review chapters from chapter 62 on, and as one Practice tool.
 * - Talk it out: an open question, a timed answer, then a model answer at your level and a second, shorter try (output, then
 *   noticing the gap, then output again).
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

/** Talk it out: the question, a timed answer, the model, then a shorter second try. */
export function talkItOut(t: Topic): Card {
  return {
    tag: 'speak', practice: true,
    build(run, body) {
      const secs = talkSecs(t.ch), after = h('div');
      const ask = () => playClip(`su_t_${t.id}_q`, 'm');
      const second = () => after.append(h('p', { class: 'ey' }, 'Round two'), h('p', { class: 'p' }, `Say it again in ${fmt(Math.round(secs * 0.66))}. Borrow anything you liked from the model. The second try is usually smoother: that is the point.`),
        countdown(Math.round(secs * 0.66), () => run.footer('Next', run.next), 'Start round two'));
      const model = () => {
        after.append(h('p', { class: 'ey' }, 'One model answer at your level'), h('div', { class: 'chat' }, h('div', { class: 'bub r' }, ja(t.m[0]), h('small', null, t.m[1]))),
          h('div', { class: 'row c' }, h('button', { class: 'btn ghost', onclick: () => playClip(`su_t_${t.id}_m`, 'f') }, '▶ Hear it')),
          h('p', { class: 'hint' }, 'Notice one or two things it says that you couldn’t. That gap is your next thing to learn.'));
        playClip(`su_t_${t.id}_m`, 'f');
        second();
      };
      body.append(h('div', { class: 'note' }, h('b', null, 'Talk it out'), h('p', null, `Answer out loud for up to ${fmt(secs)}. Don’t stop to fix mistakes; keep going, use えーと while you think. Nobody is marking this.`)),
        h('div', { class: 'chat' }, h('div', { class: 'bub l' }, ja(t.q[0]), h('small', null, t.q[1]))),
        h('button', { class: 'link', onclick: ask }, '▶ Hear the question'),
        h('p', { class: 'hint' }, 'Ideas: when? where? who with? why? how did it feel? what next?'),
        countdown(secs, model), after);
      ask();
      run.footer('Skip', run.next);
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
    h('p', { class: 'p' }, 'Longer, freer talking. The app can’t mark free speech, so none of this is graded: the goal is to get words out, then compare with a model and try again.'),
    h('div', { class: 'list2 plist' }, row('Rapid answers', '15 questions, a few seconds each', () => go(rapidCards(15)))),
    ...group('Talk it out', topics.map((t) => row(t.q[1], `Chapter ${t.ch} · ${fmt(talkSecs(t.ch))}`, () => go([talkItOut(t)])))),
    ...group('Retell a diary entry', diary.map((n) => row(SERIALS[String(n)].t, `Chapter ${n}`, () => go([retell(n)!])))),
    ...group('Talk around it', around.map((x) => row(x.en, `Chapter ${x.ch}`, () => go([aroundCard(x)]))))));
}
