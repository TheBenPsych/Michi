/** Conversations with goals: a list of things to get across, in any words and any order, instead of answers to pick from.
 * The other person asks for whatever is still missing, sometimes says a line at real speed, and sometimes changes the plan.
 * No AI: an answer is matched against the answers written for that goal (data/convos.json) and its extra words
 * (scripts/goals.txt). Where the match says nothing, the learner decides whether the question was answered. */
import { look, skins } from './look/on';
import { h, enTap } from './ui';
import { Card } from './engine';
import { slip } from './store';
import { playClip } from './audio';
import { answerBar, AnswerBar, kanaOf } from './answer';
import { load } from './dict';
import { fit, lineId, curveTurn, SLOT, type Convo, type Opt } from './convo';
import { L, talkKnown, AIZUCHI } from './data/content';
import GOALS from './data/goals.json';

interface Surprise { at: number; p: [string, string]; goal: string; o: Opt[] }
export const GOAL = GOALS as unknown as Record<string, { g: string[][]; s?: Surprise }>;
export interface Goal { label: string; keys: string[]; p: [string, string]; o: Opt[]; /** Its turn in the line ids: 0, 1… or s for the surprise. */ part: string; auto?: string[] }
/** What the learner said for one goal: their own words, and the recorded answer closest to them. */
export interface Said { text: string | null; opt: Opt; id: string | null; own: boolean }

export function goalsFor(ch: number, c: Convo): Goal[] {
  const g = GOAL[String(ch + 1)]; if (!g) return [];
  return c.turns.map((t, i) => ({ label: g.g[i][0], keys: g.g[i].slice(1), p: t.p, o: t.o, part: String(i) }));
}
export function surpriseFor(ch: number): Goal | null {
  const s = GOAL[String(ch + 1)]?.s; return s ? { label: s.goal, keys: [], p: s.p, o: s.o, part: 's' } : null;
}

const YES = /^(はい|うん|ええ|そう)(です|そうです)?$/, NO = /^(いいえ|ううん|いや)$/, NOT = /ません|ない|なかった/, LEAD = /^(はい|うん|いいえ|ううん)/;
const WHOLE = /(です|ます|せん|した|しょう|ください|たい|ない|だ|る|う|た)(か|よ|ね|よね|けど|から)?$/;
/** Both say yes or both say no: いいえ、のみません is not いいえ、おちゃを のみます, and the reply has to fit. */
const agree = (a: string, b: string) => { const x = a.match(LEAD)?.[0], y = b.match(LEAD)?.[0], no = (t?: string) => t === 'いいえ' || t === 'ううん'; return NOT.test(a) === NOT.test(b) && (!x || !y || no(x) === no(y)); };
const pairs = (s: string) => Array.from({ length: Math.max(0, s.length - 1) }, (_, i) => s.slice(i, i + 2));
/** How much of a written answer is inside what was said, leaving out its yes or no. */
function inside(got: string, answer: string, least = 1) {
  const want = pairs(kanaOf(answer.replace(SLOT, '')).replace(LEAD, ''));
  return want.length < least ? 0 : want.filter((p) => got.includes(p)).length / want.length;
}
export type Verdict = { kind: 'met'; opt: number } | { kind: 'short'; opt: number } | { kind: 'rescue' } | { kind: 'react' } | { kind: 'unsure' } | { kind: 'no' };
/** Does this answer the question that was just asked? `opt` is the written answer it is closest to, or -1 for one of the learner's own. */
export function judge(goal: Goal, text: string): Verdict {
  const got = kanaOf(text), exact = goal.o.findIndex((o) => kanaOf(o[0]) === got);
  if (exact >= 0) return { kind: 'met', opt: exact };
  if (YES.test(got) || NO.test(got)) return { kind: 'short', opt: goal.o.findIndex((o) => (NO.test(got) ? /^(いいえ|ううん)/ : /^(はい|うん)/).test(o[0])) };
  // Several sentences: the one that fits best is the answer.
  const said = [text, ...text.split(/[。．.！？!?]+/).filter((x) => x.trim())], score = goal.o.map((o) => Math.max(...said.map((x) => fit(x, o[0])))), best = Math.max(...score);
  if (best < 0.6 && /もういちど|もういっかい|ゆっくり(おねがい|はなし|いって)|^(すみません)?(わかりません|わからない|なんですか|え|なに)$/.test(got)) return { kind: 'rescue' };
  if (AIZUCHI.some((id) => kanaOf(L[id].ja) === got)) return { kind: 'react' };
  // The reply was written for one answer, so it is only used when most of that answer was really said.
  const near = goal.o.map((o, i) => (agree(got, kanaOf(o[0])) && inside(got, o[0]) >= 0.6 ? score[i] + inside(got, o[0]) : 0)), top = Math.max(...near), opt = top > 0 ? near.indexOf(top) : -1;
  if (best >= 0.5 || (opt >= 0 && inside(got, goal.o[opt][0], 3) >= 0.8) || about(goal).some((k) => got.includes(k))) return { kind: 'met', opt };
  return got.length >= 5 && WHOLE.test(got) ? { kind: 'unsure' } : { kind: 'no' };
}
/** Goals nobody asked about yet that were met on the way: only when nearly all of a written answer was said. */
export const alsoMet = (goal: Goal, text: string) => { const got = kanaOf(text); return goal.o.findIndex((o) => inside(got, o[0], 4) >= 0.9 && agree(got, kanaOf(o[0]))); };

/** The words of a written answer, as a first hint. */
export function keyWords(o: Opt[]): string[] {
  const out = new Set<string>();
  for (const [t] of o.slice(0, 2)) for (const w of t.replace(SLOT, ' ').split(/[\s、。！？!?「」…]+/)) {
    const x = w.length > 2 && !/^(とても|いつも|なんでも|だれでも|いつでも|どこでも|すぐに|とくに|もっと)$/.test(w) ? w.replace(/(には|では|とは|を|は|が|に|へ|も)$/, '') : w;
    if (x.length > 1 && !/^(はい|いいえ|うん|ううん|じゃあ|でも|です|ます)$/.test(x)) out.add(x);
  }
  return [...out].slice(0, 6);
}

const PLAIN = /^(します|しました|しています|います|いました|あります|ありました|ありません|おもいます|おもう|なります|そうです|とても|ちょっと|わたし|ください|です|でした)/;
/** With no extra words written for a goal, the main words of its question and answers show that the talk is about the right thing. */
const about = (g: Goal) => (g.keys.length ? g.keys : g.auto ??= [...keyWords(g.o), g.p[0].split(/[\s、]+/).at(-1)!.replace(/(か|の|んですか)?[。？?！]*$/, '')].map(kanaOf).filter((k) => k.length >= 3 && !PLAIN.test(k)));
const ja = (t: string) => h('span', { class: 'jp', lang: 'ja' }, t);
/** The whole conversation as one card. What was said is left in `said`, in the order of the goals, for the recap. */
export function goalCard(ch: number, c: Convo, said: Said[]): Card {
  const n = ch + 1, me = c.voice === 'f' ? 'm' : 'f', surprise = surpriseFor(ch), name = c.who[0].toUpperCase() + c.who.slice(1);
  return {
    tag: 'speak', practice: true,
    build(run, body) {
      if (look.on) skins.scene?.(body, 'meet', { ch, who: c.who });
      const box = h('div', { class: 'gconv' });
      body.append(box);
      // Even chapters from 22 on are by ear; the odd ones have a line at real speed instead.
      let ear = n >= 22 && n % 2 === 0;
      let bar: AnswerBar | null = null;
      const start = () => {
        bar?.off();
        const goals = goalsFor(ch, c), fast = curveTurn(n, goals.length), met = new Map<Goal, Said>();
        let now = goals[0], help = 0, misses = 0, shorts = 0, helped = 0, over = false, words: (() => void) | null = null, rescued = 0;
        const list = h('ul', { class: 'goals' }), chat = h('div', { class: 'chat gchat', 'aria-live': 'polite' }), status = h('p', { class: 'hint c', 'aria-live': 'polite' }), aid = h('div', { class: 'gaid' });
        const draw = () => list.replaceChildren(...goals.map((g) => h('li', { class: met.has(g) ? 'ok' : g === now ? 'on' : '' }, h('span', { 'aria-hidden': 'true' }, met.has(g) ? '✓' : ''), h('span', { class: 'gl' }, g.label), h('span', { class: 'sr' }, met.has(g) ? ' (done)' : ''))));
        const down = () => { chat.scrollTop = chat.scrollHeight; };
        /** Something the other person says. By ear, or at real speed, the words stay hidden until asked for. */
        const them = (text: [string, string], play: () => void, hide = ear, note = '') => {
          const tx = h('span', { class: 'btx' }, ja(text[0]), enTap(text[1])), bub = h('div', { class: 'bub l' });
          const show = () => { hidden.remove(); bub.append(tx); down(); };
          const hidden = h('span', { class: 'bhid' }, h('span', { class: 'hint' }, note || `${name} spoke`), h('button', { class: 'link', onclick: show }, 'Show the words'));
          bub.append(h('button', { class: 'bplay', 'aria-label': `Hear what ${c.who} said again`, onclick: play }, '▶'), hide ? hidden : tx);
          chat.append(bub); down(); return hide ? show : null;
        };
        // Once the talking starts, the scene folds away and the goals shrink to one line, so the chat and the keyboard both fit on a phone.
        const mine = (text: string, small = '') => { box.classList.add('live'); chat.append(h('div', { class: 'bub r' }, ja(text.replace(SLOT, '…')), small ? h('small', null, small) : null)); down(); };
        const isFast = (g: Goal) => fast >= 0 && g.part === String(fast);
        const sayPrompt = (g: Goal, slow = false) => (isFast(g) && !slow ? playClip(`cb${n}`, `${c.voice}q`) : playClip(lineId(ch, `${g.part}_p`), c.voice, slow));
        const ask = (first: Promise<unknown> = Promise.resolve()) => {
          const g = now; help = misses = shorts = rescued = 0; aid.replaceChildren(helpBtn); draw();
          words = them(g.p, () => void sayPrompt(g, rescued > 0), ear || isFast(g), isFast(g) ? 'Real speed. Missed it? Ask them to say it again.' : '');
          first.then(() => { if (now === g && !over) sayPrompt(g); });
        };
        const helpBtn = h('button', { class: 'link c', onclick: () => more() }, 'Help me');
        function more() {
          help++; if (help === 1) helped++;
          const g = now, clue = h('div', { class: 'chips c' }, ...keyWords(g.o).map((w) => h('span', { class: 'chip jp', lang: 'ja' }, w)));
          if (help === 1 && clue.children.length) { helpBtn.textContent = 'Show me an answer'; aid.replaceChildren(h('p', { class: 'hint c' }, 'Words you can use:'), clue, helpBtn); return; }
          aid.replaceChildren(h('p', { class: 'hint c' }, 'Say one of these, or tap it:'), h('div', { class: 'opts one' }, ...g.o.map((o, j) => h('button', { class: 'opt gopt', onclick: () => { mine(o[0], o[1]); meet(j, null, true); } }, ja(o[0]), h('small', null, o[1])))));
        }
        /** The goal just asked about is done: tick it (and any others met on the way), hear the reply, and go on to what is missing. */
        const meet = (opt: number, text: string | null, tapped = false) => {
          const g = now, near = g.o[Math.max(0, opt)], keep = (x: Goal, j: number) => { const o = x.o[Math.max(0, j)]; met.set(x, { text, opt: o, id: o[0].includes(SLOT) ? null : lineId(ch, `${x.part}_${Math.max(0, j)}_me`), own: j < 0 }); };
          keep(g, opt); status.textContent = ''; helpBtn.textContent = 'Help me';
          if (text) for (const x of goals) if (!met.has(x)) { const j = alsoMet(x, text); if (j >= 0) keep(x, j); }
          let heard: Promise<unknown> = tapped && !near[0].includes(SLOT) ? playClip(lineId(ch, `${g.part}_${opt}_me`), me) : Promise.resolve();
          const known = talkKnown(ch), react = /です|ます|ません|ました|でした|ください|ましょう/.test(g.p[0]) ? 'soudesuka' : 'hee';
          const [id, line]: [string, [string, string]] | [null, null] = opt >= 0 ? [lineId(ch, `${g.part}_${opt}_re`), [near[2], near[3]]] : known.includes(react) ? [react, [L[react].ja, L[react].en]] : [null, null];
          if (id && line) { them(line, () => void playClip(id, c.voice)); heard = heard.then(() => playClip(id, c.voice)); }
          if (surprise && g.part === String(GOAL[String(n)].s!.at) && !goals.includes(surprise)) { goals.splice(goals.indexOf(g) + 1, 0, surprise); now = surprise; ask(heard); return; }
          const left = goals.find((x) => !met.has(x));
          if (left) { now = left; ask(heard); } else end(heard);
        };
        const end = (heard: Promise<unknown>) => {
          over = true; box.classList.remove('live'); box.classList.add('done'); bar!.off(); bar!.el.hidden = true; aid.replaceChildren(); draw();
          said.splice(0, said.length, ...goals.map((g) => met.get(g)!));
          them(c.close, () => void playClip(lineId(ch, 'close'), c.voice), false);
          heard.then(() => playClip(lineId(ch, 'close'), c.voice));
          const own = goals.length - helped;
          status.replaceChildren(h('b', null, `All ${goals.length} goals done. `), own === goals.length ? 'No help needed.' : own > 0 ? `${own} of them without help.` : 'Next time, try one without help.');
          aid.append(h('button', { class: 'link c', onclick: start }, 'Do it again, a different way'));
          run.footer('Next', run.next);
        };
        const again = () => {
          rescued++; const g = now;
          them([L.cb_sorry.ja, L.cb_sorry.en], () => void playClip('cb_sorry', c.voice), false);
          if (rescued > 1 || isFast(g)) words?.();
          playClip('cb_sorry', c.voice).then(() => { if (now === g && !over) sayPrompt(g, true); });
          status.textContent = 'Good. Asking again is what fluent speakers do. Listen: slower this time.';
        };
        bar = answerBar({ expect: goals.flatMap((g) => g.o.map((o) => o[0].replace(SLOT, ''))), again: true, onAnswer(heard, spoken) {
          if (over) return;
          // Speech recognition gives several guesses: take the first one that answers the question.
          const all = heard.map((t) => ({ t, v: judge(now, t) })), pick = all.find((x) => x.v.kind === 'met') ?? all[0], { t, v } = pick;
          status.textContent = ''; bar!.clear();
          if (v.kind === 'no') {
            misses++; if (misses === 2 && !help) more();
            status.textContent = `${spoken ? 'Heard' : 'You wrote'}: ${t}. ${name} doesn’t follow yet. ${misses > 1 ? 'Try one of the words below.' : 'Say it another way, or ask to hear it again.'}`;
            slip('speak:convo'); return;
          }
          if (v.kind === 'unsure') {
            const g = now;
            status.replaceChildren(`${spoken ? 'Heard' : 'You wrote'}: ${t}. The app can’t tell if that answers the question. `, h('button', { class: 'link', onclick: () => { if (now === g && !over) { mine(t); meet(-1, t); } } }, 'It does, carry on'));
            return;
          }
          mine(t);
          if (v.kind === 'rescue') return again();
          if (v.kind === 'react') { status.textContent = `Nice reaction. ${name} is still waiting for your answer.`; return; }
          if (v.kind === 'short') {
            shorts++;
            if (shorts === 1 || v.opt < 0) { if (isFast(now) && !rescued) slip('speak:rescue'); status.textContent = isFast(now) && !rescued ? 'If you caught that, answer in a whole sentence. If not, ask to hear it again: a yes you didn’t mean is how mix-ups start.' : 'That works in real life. Here, say the whole sentence.'; return; }
          }
          const caught = isFast(now) && !rescued;
          meet(v.opt, t);
          if (caught && !over) status.textContent = 'You caught that at real speed.';
        } });
        const seg = h('div', { class: 'seg gseg' }, ...([['Read along', false], ['By ear', true]] as [string, boolean][]).map(([t, on]) => h('button', { 'aria-pressed': String(ear === on), onclick: () => { if (ear !== on) { ear = on; start(); } } }, t)));
        box.className = 'gconv';
        box.replaceChildren(h('div', { class: 'note' }, h('b', null, `Conversation · ${c.title}`), h('p', null, c.scene)),
          h('p', { class: 'ey' }, 'Get these across, in your own words'), list, seg, chat, status, bar.el, aid);
        run.footer('Next', run.next, false);
        load().catch(() => {}); // answers with kanji are read through the dictionary
        if (c.open) { them(c.open, () => void playClip(lineId(ch, 'open'), c.voice)); ask(playClip(lineId(ch, 'open'), c.voice)); } else ask();
      };
      start();
    },
  };
}
