/** The screens around the lessons: welcome, today, chapter cover, step results, warm-up, kana trainer, words, level check and Me. */
import { flashDeck, dueCards } from './flash';
import { shiru, shiruRow } from './shiru';
import { h, jp, ic, pct, moreSheet } from './ui';
import { show, runSession, Stats, Card, nav, tagEl, Tag, help } from './engine';
import { S, save, reset, reviewCap, realPace, learnKana, knows, dueItems, today, weak, grade, away, fadeSample, applyFadeCheck, fadingFirst, reviewIds, strength, recall, needsRescue, markRescued, Size, Strength } from './store';
import { planReminders, allowReminders, REMIND_TIMES } from './remind';
import { STEPS, STEP_KANA, WORDS, L, PHRASES, storySoFar, STEP_ITEMS, phrase, CHAPTERS, where, grammar, LEVEL_END } from './data/content';
import CASTVOICES from './data/castvoices.json';
import { shiruSvg, wordmarkSvg } from './logo';
import { dev, devOn, devOff, devJump, DEV_CODE } from './store';
import { ROWS, ALL, kanaOf, ROW_NAMES, MARKED, KROWS, KALL, KMARKED, KANJI, kata, isKata, isKanji, SOUNDALIKE, soundAlike } from './data/kana';
import { stepCards, kanaLesson } from './lessons';
import { missedCards } from './basics';
import { rl, quizFor, canQuiz, recallCard, recallSound, recallLetter, writeKana, spell, typeSound, shuffle, pick, sayIt, compareSounds, pairHear } from './cards';
import { ill } from './art';
import { sayLine, sayKana, sfx } from './audio';
import { strokeAnim } from './strokes';
import { lastLook } from './cozy/stack';
import { roundPage } from './cozy/again';
import { profile, thenAwards } from './cozy/me';
import { STORIES, storyCards, MINUTE } from './cozy/story';
import { playFor } from './play';
import { finishPage } from './play/finish';
import { fromRow, partPage, partsKnown, partsPage } from './cozy/parts';
import { writePad } from './pad';
import { fb } from './engine';
import { micButton } from './mic';
import { canListen } from './speech';
import { DEVICE, desktop, wide, keys } from './desk';
import { saveProgress, openProgress } from './transfer';
import { updateRows } from './update';
import { syncRow } from './sync';
import { voicesCard, packaged } from './voices';
import { shelf } from './shelf';
import { LIGHT_PALS, DARK_PALS } from './themes';
import { toolTile, practiceHub, newTools, chapterPractice } from './gym';
import { progressRows, testOut, paceLine } from './progress';
import { levelCheck } from './placement';
import { corrections } from './extras';
import { look, lookFor, cozyFor } from './look/on';
import { PLANS, cutsOf, partAt, pathView, openPart, donePart, doneChapter, everyone, someone, guidePage, type Stone, type Chapter } from './cozy/path';
import { openChapter, stampPage, scrollPage, signPage, hasSign, coverArt } from './look/ends';

const top = (title: string, back: () => void = home) => h('div', { class: 'top' }, h('button', { class: 'x', 'aria-label': 'Back', onclick: back }, ic('back', '')), h('h2', null, title), h('span', { class: 'sp' }));
/** The bottom bar (side menu on wide screens) on the five main screens. My words lives in the Shelf. */
type TabName = 'today' | 'course' | 'kana' | 'shelf' | 'me';
export const tabs = (cur: TabName | 'words', side = false) => { if (cur === 'words') cur = 'shelf'; if (!side) lastTab = cur; return h('nav', { class: 'tabs', 'aria-label': 'Main' }, h('div', { class: 'brand', 'aria-hidden': 'true' }, logo(), 'Shirube', dev.on ? h('span', { class: 'devtag' }, 'DEV') : null), ...([
  ['today', 'Today', ic('today'), home], ['course', 'Course', ic('course'), course], ['kana', 'Practice', ic('practice'), practiceHub],
  ['shelf', 'Shelf', ic('shelf'), () => shelf()], ['me', 'Me', ic('me'), me],
] as [TabName, string, Node, () => void][]).map(([k, name, icon, go], i) => h('button', { 'aria-current': k === cur ? 'page' : null, onclick: go }, icon, h('span', null, name), k === 'kana' && newTools().length ? h('i', { class: 'tabdot', 'aria-label': 'New practice' }) : null, h('kbd', null, String(i + 1))))); };
let lastTab: TabName = 'today';
nav.side = () => { const t = tabs(lastTab, true); t.classList.add('sub'); return t; };
const SEAL = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
/** The logo: Shiru as the letter し. */
const logo = () => { const s = h('span', { class: 'logo' }); s.innerHTML = shiruSvg(); return s; };
/** The chapter the learner is in (or the last one, once everything is finished). */
const here = () => where(Math.min(S.step, STEPS.length - 1));
const allDone = () => S.step >= STEPS.length;
const segs = (n: number, on: number) => h('div', { class: 'segs', 'aria-hidden': 'true' }, ...Array.from({ length: n }, (_, i) => h('i', { class: i < on ? 'on' : '' })));
export function applySettings() {
  const dark = S.settings.theme === 'dark' || (S.settings.theme === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.documentElement.dataset.palette = dark ? S.settings.darkPal : S.settings.lightPal;
  document.documentElement.classList.toggle('simplepics', S.settings.simple);
  document.documentElement.style.setProperty('--fs', ['16px', '18px', '20px'][S.settings.text]);
}


/** Crossing the wide-screen width changes the kana chart's layout, so redraw it. */
export function onResize() { if (document.querySelector('#app .view .kc')) kanaChart(); }

/* ---------- welcome ---------- */
export function welcome() {
  const feat = (cls: string, icon: string, text: string) => h('div', { class: 'row', style: { gap: '12px' } }, h('span', { class: `ib ${cls}`, style: { width: '36px', height: '36px', borderRadius: '12px', display: 'grid', placeItems: 'center' } }, ic(icon)), h('span', null, text));
  const word = h('div', { class: 'wordmark' });
  word.innerHTML = wordmarkSvg();
  show(h('div', { class: 'pg' },
    h('div', { class: 'welhero' }, shiru('fly', 160)),
    word, h('p', { class: 'ey' }, 'Shirube'),
    h('h1', { class: 'lt', style: { fontSize: '1.85rem', lineHeight: '1.15', letterSpacing: '-.015em' } }, 'Learn Japanese properly, a few minutes at a time.'),
    feat('listen', 'ear', 'Hear real Japanese voices'), feat('speak', 'mic', 'Speak, and see what was understood'), feat('read', 'pen', 'Write every letter with your finger')),
  h('div', { class: 'ft' },
    h('button', { class: 'btn', onclick: () => { S.started = true; save(); startStep(); } }, 'Start with your first word'),
    h('button', { class: 'link c', onclick: () => levelCheck(S.started ? home : welcome, home) }, 'I already know some Japanese'),
    h('button', { class: 'link c', onclick: moveIn }, 'I already use Shirube on another device'),
    h('p', { class: 'hint c' }, `No account needed. Everything stays on this ${DEVICE} unless you turn on sync.`)));
  nav.home = true;
}

/** A new device for someone who has progress elsewhere: turn on sync, or open a progress file. */
function moveIn() {
  const go = () => (S.started ? home() : welcome());
  show(h('div', { class: 'pg mepg' }, h('div', { class: 'top' }, h('button', { class: 'x', 'aria-label': 'Back', onclick: go }, ic('back', '')), h('h2', null, 'Bring your progress'), h('span', { class: 'sp' })),
    h('div', { class: 'grp' }, h('div', { class: 'list2' }, syncRow(), transferRow()))),
  h('div', { class: 'ft' }, h('button', { class: 'btn', onclick: go }, 'Go to my course')));
}

/* ---------- today ---------- */
const part = () => { const hr = new Date().getHours(); return hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening'; };
/** When reviews have piled up, one extra review comes before the next new step. Only one: after it the plan always offers the step,
 * so a pile can slow the course down but never stop it. */
const holdNew = (size: Size) => !S.caught && dueItems(Infinity).length > 3 * reviewCap(size);
const knownPhrases = () => PHRASES.filter((p) => S.items[`p:${p.id}`]).map((p) => p.id);

/** The parts of today's session, run one after another. */
let parts: (() => void)[] = [];
function nextPart() { const f = parts.shift(); if (f) f(); else home(); }
const quit = () => { parts = []; home(); };
/** Android's Back button: close an open sheet first; otherwise go home, and drop what was left of today's session. */
export function goBack(): boolean {
  const sheet = document.querySelector<HTMLElement>('.msheet');
  if (sheet) sheet.click(); else if (nav.home) return false; else quit();
  return true;
}
type PlanRow = { icon: string; t: string; sub: string; mins: number; go: () => void; done?: boolean };
function planOf(size: Size): PlanRow[] {
  const done = allDone(), due = S.warmDay === today() ? [] : dueItems(reviewCap(size));
  const out: PlanRow[] = [], warmMins = (n: number) => Math.max(1, Math.round(n / 6));
  if (size === 2) { const ids = due.length ? due : S.warmDay === today() ? dueItems(8).concat(fadingFirst(8)).filter((id, i, a) => a.indexOf(id) === i).slice(0, 8) : fadingFirst(8); if (ids.length) out.push({ icon: 'redo', t: 'Two-minute review', sub: `${ids.length} items most likely to fade`, mins: 2, go: () => review(ids, 'Two-minute review') }); return out; }
  if (S.warmDay === today() && Object.keys(S.items).length) out.push({ icon: 'redo', t: 'Warm-up', sub: 'Done for today', mins: 0, go: () => undefined, done: true });
  else if (due.length) out.push({ icon: 'redo', t: 'Warm-up', sub: realPace() >= 1.5 && due.length > 28 ? `${due.length} items, more because you are moving fast` : `${due.length} items, the most faded first`, mins: warmMins(due.length), go: () => review(due, 'Warm-up') });
  const extra = !done && holdNew(size) ? dueItems(2 * reviewCap(size)).filter((id) => !due.includes(id)).slice(0, reviewCap(size)) : [];
  if (extra.length) out.push({ icon: 'redo', t: 'Extra review', sub: `${extra.length} more that are fading; your new step comes next`, mins: warmMins(extra.length), go: () => review(extra, 'Extra review') });
  else if (!done) out.push({ icon: 'book', t: `Chapter ${here().ch + 1} · step ${here().i + 1}`, sub: STEPS[S.step].title, mins: STEPS[S.step].mins, go: startStep });
  else out.push({ icon: 'pen', t: 'Kana practice', sub: 'Keep every letter fresh', mins: 4, go: practice });
  if (size === 15 && knownPhrases().length) out.push({ icon: 'mic', t: 'Speaking', sub: 'Say three phrases aloud', mins: 2, go: speakPractice });
  return out;
}
function startToday(size: Size) { parts = planOf(size).filter((p) => !p.done).map((p) => p.go); nextPart(); }

export function home() {
  if (!S.started) return welcome();
  planReminders();
  if (away() >= 3 && S.backDay !== today() && Object.values(S.items).filter((i) => i.seen).length >= 4) return welcomeBack();
  const done = allDone(), n = Math.min(S.step, STEPS.length - 1), st = STEPS[n], w = here(), size = S.settings.size, plan = planOf(size);
  const setSize = (v: Size) => { S.settings.size = v; save(); home(); };
  const sl = (v: Size, t: string) => h('button', { class: 'link', onclick: () => setSize(v) }, t);
  const sizeLinks: (Node | string)[] = size === 2 ? ['More time? ', sl(6, '6 min'), ' or ', sl(15, '15 min')] : size === 6 ? ['Short on time? ', sl(2, '2 min'), ' · Longer? ', sl(15, '15 min')] : ['Less time? ', sl(6, '6 min'), ' or ', sl(2, '2 min')];
  const firstOpen = Math.max(0, plan.findIndex((p) => !p.done)), prev = S.step > 0 ? STEPS[Math.min(S.step, STEPS.length) - 1] : null;
  const replayLast = () => { const ids = STEP_ITEMS[Math.min(S.step, STEPS.length) - 1].filter((id) => S.items[id] && quizFor(id)); review(ids.slice(0, 8), 'Last time', home); };
  const hero = done
    ? h('div', { class: 'hero' }, ill('sign'), h('div', { class: 'in2' }, h('p', { class: 'ey' }, `Chapter ${CHAPTERS.length} · complete`), h('h2', null, `Chapter ${CHAPTERS.length + 1} is being written`),
        h('p', { class: 'hint' }, 'Until then, your daily session and the kana trainer keep everything fresh, and you can learn more rows of letters ahead.')))
    : h('div', { class: 'hero' }, cozyFor(w.ch) ? h('div', { class: 'cz-hero', role: 'button', 'aria-label': 'Open chapter', onclick: () => chapterCover(w.ch) }, someone(cozyPart(n, S.pos).who)) : ill(st.scene), h('div', { class: 'in2' },
        h('div', { class: 'hh' }, h('p', { class: 'ey' }, `${plan.some((p) => p.go === startStep) ? 'Up next' : 'After review'} · Chapter ${w.ch + 1}`), h('span', { class: 'hint' }, `Step ${w.i + 1} of ${w.count}`)),
        h('h2', null, st.title),
        h('div', { class: 'chips' }, h('span', { class: 'chip' }, `${st.mins} min`), ...st.tags.map(tagEl)),
        segs(w.count, w.i)));
  const known = (id: string) => !!S.items[id];
  const wordsKnown = WORDS.filter((x) => known(`w:${x.id}`)), phrasesKnown = PHRASES.filter((p) => known(`p:${p.id}`));
  const grammarKnown = Object.keys(S.items).filter((id) => id.startsWith('g:')).length;
  const due = dueItems(9999), mem = { solid: 0, fading: 0, new: 0 } as Record<Strength, number>;
  for (const id of reviewIds()) mem[strength(id)]++;
  const memTotal = mem.solid + mem.fading + mem.new, story = S.step ? storySoFar(S.step) : [];
  const ch = CHAPTERS[w.ch], chFirst = where(STEPS.indexOf(ch.steps[0])).first;
  const t0 = today(), days = Array.from({ length: 14 }, (_, i) => t0 - 13 + i), busy = days.filter((d) => (S.log[d] ?? 0) > 0).length;
  const most = Math.max(1, ...days.map((d) => S.log[d] ?? 0));
  const tile = (n: number | string, name: string) => h('div', null, h('b', null, String(n)), h('span', null, name));
  show(h('div', { class: 'pg today' },
    h('div', { class: 'hello' }, h('div', null, h('p', { class: 'ey', style: { color: 'var(--muted)' } }, new Date().toLocaleDateString('en', { weekday: 'long' })), h('h1', null, part()))),
    h('div', { class: 'dcol c1' },
      hero,
      done ? null : h('div', { class: 'card dsk', style: { gap: '10px' } },
        h('span', { class: 'hh' }, h('b', null, `Chapter ${w.ch + 1} · ${ch.title}`), h('button', { class: 'link', onclick: () => chapterCover(w.ch) }, 'Open chapter')),
        h('ol', { class: 'steps' }, ...ch.steps.map((x, i) => {
          const state = chFirst + i < S.step ? 'done' : chFirst + i === S.step ? 'now' : 'next';
          return h('li', { class: state }, h('span', { class: 'n' }, state === 'done' ? ic('check', '') : String(i + 1)), h('span', { class: 't' }, h('b', null, x.title), h('small', null, x.sub)),
            h('span', { class: 'hint' }, state === 'done' ? 'Done' : `${x.mins} min`));
        })),
        h('p', { class: 'hint' }, h('b', null, 'By the end '), `you can ${ch.can}.`)),
      story.length ? h('div', { class: 'card dsk', style: { gap: '8px' } }, h('span', { class: 'ey' }, 'Story so far'), ...story.map((t) => h('p', { class: 'muted' }, t))) : null),
    h('div', { class: 'dcol side' },
      h('div', { class: 'dcol c2' },
        h('div', { class: 'card tplan', style: { gap: '10px' } },
          h('span', { class: 'hh' }, h('b', null, new Date().getHours() < 17 ? "Today's plan" : "Tonight's plan"), plan.some((p) => !p.done) ? h('span', { class: 'hint' }, `about ${plan.reduce((n, p) => n + p.mins, 0)} min`) : null),
          plan.length ? h('ol', { class: 'steps' }, ...plan.map((p, i) => {
            const state = p.done ? 'done' : i === firstOpen ? 'now' : 'next';
            return h('li', { class: state }, h('span', { class: 'n' }, p.done ? ic('check', '') : String(i + 1)), h('span', { class: 't' }, h('b', null, p.t), h('small', null, p.sub)), h('span', { class: 'hint' }, p.done ? 'Done' : `${p.mins} min`));
          })) : null,
          plan.some((p) => !p.done) ? h('button', { class: 'btn', onclick: () => startToday(size) }, firstOpen > 0 ? `Continue: ${plan[firstOpen].t.toLowerCase().replace(/^chapter \d+ · /, '')}` : 'Start')
            : shiruRow('sleep', h('p', { class: 'hint' }, 'Nothing is due. Learn a new row of letters in the kana trainer, or come back tomorrow.')),
          h('p', { class: 'hint c' }, ...sizeLinks),
          plan.some((p) => p.t === 'Extra review' && !p.done) ? h('p', { class: 'hint' }, 'Reviews have piled up, so one extra round comes first. Your new step opens right after it.') : null,
          S.warmDay === today() && due.length ? h('button', { class: 'link c', onclick: () => review(due.slice(0, reviewCap(size)), 'Review', home) }, `Keep reviewing · ${due.length.toLocaleString()} more due`) : null,
          prev ? h('div', { class: 'lastl' }, h('span', null, h('span', { class: 'muted' }, 'Last time'), ` · ${prev.title}`), h('button', { class: 'link', onclick: replayLast }, ic('play', 'ico sm'), 'Replay')) : null),
        memTotal ? h('div', { class: 'card dsk', style: { gap: '10px' } },
          h('span', { class: 'hh' }, h('b', null, 'Your memory'), h('span', { class: 'hint' }, due.length ? `${due.length} due for review` : 'Nothing due today')),
          h('div', { class: 'mbar', 'aria-hidden': 'true' }, h('i', { class: 'g', style: { width: `${(100 * mem.solid) / memTotal}%` } }), h('i', { class: 'a', style: { width: `${(100 * mem.fading) / memTotal}%` } })),
          h('div', { class: 'legend' }, h('span', null, h('i', { class: 'g' }), `Solid ${mem.solid}`), h('span', null, h('i', { class: 'a' }), `Fading ${mem.fading}`), h('span', null, h('i', null), `Just met ${mem.new}`)),
          due.length ? h('button', { class: 'btn ghost', onclick: () => review(due.slice(0, 12), 'Review', home) }, `Review ${Math.min(12, due.length)} now`) : null) : null,
        h('div', { class: 'card dsk', style: { gap: '10px' } },
          h('span', { class: 'hh' }, h('b', null, 'Your progress'), h('span', { class: 'hint' }, `${Math.min(S.step, STEPS.length)} of ${STEPS.length} steps`)),
          h('div', { class: 'prog' }, h('i', { style: { width: `${(100 * Math.min(S.step, STEPS.length)) / STEPS.length}%` } })),
          h('div', { class: 'stats' }, tile(S.kana.length, 'letters'), tile(wordsKnown.length, 'words'), tile(phrasesKnown.length, 'phrases'), tile(grammarKnown, 'grammar')))),
      h('div', { class: 'dcol c3' },
        voicesCard(), lettersCard(),
        wordsKnown.length || phrasesKnown.length ? h('div', { class: 'card dsk', style: { gap: '8px' } },
          h('span', { class: 'hh' }, h('b', null, 'Words you know'), h('button', { class: 'link', onclick: wordList }, 'See all')),
          h('div', { class: 'wl' }, ...[...wordsKnown].reverse().slice(0, 8).map((x) => h('button', { onclick: () => sayLine(x.id) },
            [...L[x.id].ja].every(knows) ? h('b', { class: 'jp', lang: 'ja' }, L[x.id].ja) : rl(x.id), h('span', null, L[x.id].en), ic('sound', 'ico sm'))))) : null,
        h('div', { class: 'card dsk', style: { gap: '10px' } },
          h('span', { class: 'hh' }, h('b', null, 'Last two weeks'), h('span', { class: 'hint' }, busy ? `Studied on ${busy} ${busy === 1 ? 'day' : 'days'}` : 'Your study days show here')),
          h('div', { class: 'days', 'aria-hidden': 'true' }, ...days.map((d) => { const n = S.log[d] ?? 0; return h('i', { class: d === t0 ? 'now' : '', title: `${n} answers`, style: { opacity: n ? String(0.35 + (0.65 * n) / most) : '' }, 'data-on': n ? '1' : null }); })),
          h('span', { class: 'hint' }, 'Missing a day costs nothing. Short and often works best.'))))),
  tabs('today'));
  nav.home = true;
}

/** The letters being learned now: hiragana, then katakana, then the newest kanji once both are complete. */
function lettersCard() {
  const set = !ALL.every((k) => knows(k.k)) ? ALL : !KALL.every((k) => knows(k.k)) ? KALL : null, kj = KANJI.filter((k) => knows(k.k));
  const open = () => kanaChart(set ? undefined : kj.at(-1)?.k);
  return h('button', { class: 'card', style: { gap: '12px', textAlign: 'left' }, onclick: () => (set === KALL ? kanaChart(KALL[0].k) : open()) },
    h('span', { class: 'hh' }, h('b', null, set === ALL ? 'Your hiragana' : set ? 'Your katakana' : 'Your newest kanji'), h('span', { class: 'hint' }, set ? `${set.filter((k) => knows(k.k)).length} of ${set.length}` : `${kj.length} met`)),
    h('span', { class: `mini${set ? '' : ' kj'}`, lang: 'ja', 'aria-hidden': 'true' }, ...(set ? set.map((k) => h('span', { class: knows(k.k) ? 'on' : '' }, k.k)) : kj.slice(-14).reverse().map((k) => h('span', { class: 'on' }, k.k)))));
}

/* ---------- welcome back and the quick fade check ---------- */
function welcomeBack() {
  const done = allDone(), story = storySoFar(Math.min(S.step, STEPS.length)), w = here();
  show(h('div', { class: 'pg' },
    shiruRow('hello', h('p', { class: 'ey', style: { color: 'var(--muted)' } }, 'Today'), h('h1', { class: 'lt', style: { fontSize: '1.75rem' } }, 'Good to see you')),
    h('div', { class: 'card', style: { gap: '6px' } }, h('span', { class: 'hint' }, 'Where you were'),
      h('b', null, done ? `Chapter ${CHAPTERS.length} · complete` : `Chapter ${w.ch + 1} · Step ${w.i + 1} of ${w.count}: ${STEPS[S.step].title}`),
      story.length ? h('div', { class: 'sofar' }, ...story.map((t) => h('p', null, t))) : null),
    h('p', { class: 'p muted' }, 'A quick check of eight things finds what is still there. Anything that faded comes back a few at a time, never as a pile.')),
  h('div', { class: 'ft' },
    h('button', { class: 'btn', onclick: fadeCheck }, 'Quick catch-up · 3 min'),
    h('button', { class: 'link c', onclick: () => { S.backDay = today(); save(); home(); } }, done ? 'Skip for now' : `Skip, carry on with step ${w.i + 1}`)));
  nav.home = true;
}
function fadeCheck() {
  const ids = fadeSample(10).filter((id) => quizFor(id)).slice(0, 8);
  const cards = ids.map(quizFor).filter((c): c is Card => !!c);
  if (!cards.length) { S.backDay = today(); save(); return home(); }
  runSession({ cards, onExit: () => { S.backDay = today(); save(); home(); }, onDone: (stats) => {
    const res = applyFadeCheck(Object.fromEntries(ids.map((id) => [id, !stats.missed.includes(id)])));
    sfx('done');
    show(h('div', { class: 'pg' }, h('p', { class: 'ey' }, 'Catch-up done'), h('h2', { class: 'lt' }, `${stats.right} of ${stats.asked} still there`),
      h('div', { class: 'card', style: { gap: '8px' } }, h('span', { class: 'hint' }, 'What you still know'),
        h('div', { class: 'mbar', 'aria-hidden': 'true' }, h('i', { class: 'g', style: { width: `${res.solid}%` } }), h('i', { class: 'a', style: { width: `${res.fading}%` } }), h('i', { class: 'r', style: { width: `${res.gone}%` } })),
        h('span', { class: 'hint' }, `Solid ${res.solid}% · Fading ${res.fading}% · Gone ${res.gone}%`)),
      res.back.length || stats.missed.length ? h('div', { class: 'res' }, h('span', { class: 'ey' }, 'Coming back over the next sessions'),
        h('span', { class: 'p' }, [...new Set([...stats.missed, ...res.back])].slice(0, 6).map(label).join(' · '))) : null,
      h('p', { class: 'hint' }, 'Everything else has been spread over the coming week, so no day gets a pile.')),
    h('div', { class: 'ft' }, h('button', { class: 'btn', onclick: home }, 'Continue')));
  } });
}

/* ---------- reviews (warm-up, 2-minute, extra, memory map practice) ---------- */
function rescueCards(): Card[] {
  const r = needsRescue();
  if (!r) return [];
  const [a, b] = r, hk = (k: string) => S.hooks[`k:${k}`] ?? kanaOf(k).hook;
  markRescued(a);
  const compare: Card = { tag: 'read', build(run, body) {
    body.append(h('p', { class: 'ey' }, 'These two look alike'),
      h('div', { class: 'pair' }, ...[a, b].map((k) => h('button', { class: 'card', onclick: () => sayKana(k) }, h('span', { class: 'kbig jp', lang: 'ja' }, k), h('b', null, kanaOf(k).r), h('span', { class: 'hint' }, hk(k))))),
      h('p', { class: 'hint c' }, `You have mixed up ${a} and ${b} a few times. Look at what is different, then write each once.`));
    run.footer('Write each once', run.next);
  } };
  return [compare, writeKana(a, 'trace'), writeKana(b, 'trace'), ...shuffle([recallLetter(a), recallLetter(b), recallSound(a), recallSound(b)])];
}
function review(ids: string[], title: string, back: () => void = quit) {
  // Warm-ups are mostly recall-then-show (say it to yourself, tap Show, mark yourself); every third item stays a real quiz to keep the marks honest.
  const warm = title === 'Warm-up' || title === 'Two-minute review';
  const cardOf = (id: string, i: number) => (warm && i % 3 !== 2 ? recallCard(id) ?? quizFor(id) : quizFor(id));
  const cards = [...rescueCards(), ...ids.map(cardOf).filter((c): c is Card => !!c)];
  if (!cards.length) { if (title === 'Warm-up') { S.warmDay = today(); save(); } return parts.length ? nextPart() : back(); }
  runSession({ cards, onExit: back, onDone: (stats) => {
    if (title === 'Warm-up' || title === 'Two-minute review') { S.warmDay = today(); save(); }
    if (title === 'Extra review') { S.caught = true; save(); }
    sfx('done');
    show(h('div', { class: 'pg' }, h('div', { class: 'mid', style: { alignItems: 'center', textAlign: 'center' } }, shiru('hold', 150), h('p', { class: 'ey' }, `${title} finished`),
      h('h2', { class: 'lt' }, `${stats.asked} items, ${stats.right} right first time`),
      stats.missed.length ? h('p', { class: 'p muted' }, `Coming back tomorrow: ${stats.missed.slice(0, 8).map(label).join(' · ')}${stats.missed.length > 8 ? ` and ${stats.missed.length - 8} more` : ''}`) : h('p', { class: 'p muted' }, 'Nothing you missed.'))),
    h('div', { class: 'ft' }, h('button', { class: 'btn', onclick: parts.length ? nextPart : back }, parts.length ? 'Continue' : 'Done')));
  } });
}
function speakPractice() {
  const ids = pick(knownPhrases(), 3);
  if (!ids.length) return nextPart();
  runSession({ cards: ids.map((id) => sayIt({ id, cue: phrase(id).cue, scene: phrase(id).scene, item: `p:${id}` })), onExit: quit, onDone: nextPart });
}

/* ---------- Course: the contents page, and a chapter's cover ---------- */
/** Which JLPT level a chapter belongs to (by its 0-based index), from LEVEL_END in content.ts. */
const LEVELS = ['N5', 'N4', 'N3', 'N2', 'N1'] as const;
type Level = (typeof LEVELS)[number];
const levelOf = (i: number): Level => LEVELS.find((l) => i <= LEVEL_END[l]) ?? 'N1';
let courseLvl: Level | null = null, courseQ = '';
const chState = (i: number) => {
  const x = CHAPTERS[i], f = where(STEPS.indexOf(x.steps[0])).first, end = f + x.steps.length;
  return { f, end, done: S.step >= end, now: S.step >= f && S.step < end };
};
/** The table of contents: a level switch, a search box and the chapters, with the current one opened up. */
function contents(open: number, onPick: (i: number) => void): Node {
  const lvl = courseLvl ?? levelOf(here().ch);
  const list = h('div', { class: 'list2' });
  const fill = () => {
    const qq = courseQ.trim().toLowerCase();
    const rows = CHAPTERS.map((x, i) => [x, i] as const).filter(([x, i]) => (qq ? `${i + 1} ${x.title} ${x.can}`.toLowerCase().includes(qq) : levelOf(i) === lvl));
    list.replaceChildren(...rows.map(([x, i]) => {
      const st = chState(i), cur = here().ch === i && !allDone();
      const hint = st.done ? 'Done' : st.now ? `Step ${S.step - st.f + 1} of ${x.steps.length}` : dev.on ? 'Open (dev)' : i === here().ch + 1 ? 'Up next' : `${x.steps.length} steps`;
      const row = h('button', { class: `li${st.done ? ' done' : ''}`, 'aria-current': i === open ? 'page' : null, onclick: () => onPick(i) },
        h('span', { class: 'n' }, st.done ? ic('check', '') : String(i + 1)), h('span', { class: 't' }, x.title), h('span', { class: 'hint' }, hint));
      if (!cur || qq) return row;
      const from = Math.max(0, S.step - st.f - 1), ahead = x.steps.map((y, k) => [y, k] as const).slice(from, from + 4);
      const more = x.steps.length - from - ahead.length;
      return h('div', { class: 'chopen' }, row, h('ol', { class: 'steps' }, ...ahead.map(([y, k]) => {
        const state = st.f + k < S.step ? 'done' : st.f + k === S.step ? 'now' : 'next';
        return h('li', { class: state }, h('span', { class: 'n' }, state === 'done' ? ic('check', '') : String(k + 1)), h('span', { class: 't' }, h('b', null, y.title), h('small', null, y.sub)), h('span', { class: 'hint' }, state === 'done' ? 'Done' : `${y.mins} min`));
      })), more > 0 ? h('button', { class: 'link', onclick: () => onPick(i) }, `${more} more ${more === 1 ? 'step' : 'steps'} · open chapter`) : null);
    }), ...(qq && !rows.length ? [h('div', { class: 'li' }, h('span', { class: 'hint' }, 'No chapter matches that.'))] : []),
      ...(!qq && !rows.length ? [h('div', { class: 'li' }, h('span', { class: 'hint' }, `${lvl} chapters are being written. They open here as soon as they are ready.`))] : []));
  };
  fill();
  const search = h('input', { class: 'csearch', type: 'search', placeholder: 'Find a chapter', 'aria-label': 'Find a chapter', value: courseQ, oninput: (e: Event) => { courseQ = (e.target as HTMLInputElement).value; fill(); } });
  return h('div', { class: 'grp chl' },
    h('div', { class: 'radio lv', role: 'group', 'aria-label': 'Level' }, ...LEVELS.map((l) => h('button', { 'aria-pressed': String(l === lvl), onclick: () => { courseLvl = l; courseQ = ''; onPick(-1); } }, l))),
    allDone() ? null : h('p', { class: 'hint' }, paceLine(lvl)), search, list);
}
/** The Course tab: the contents page on a phone, contents beside the open chapter on a wide screen. */
function course() { if (wide()) return chapterCover(here().ch); courseList(); }
function courseList() {
  show(h('div', { class: 'pg clist' }, h('div', { class: 'hello' }, h('div', null, h('p', { class: 'ey', style: { color: 'var(--muted)' } }, `${Math.min(S.step, STEPS.length)} of ${STEPS.length} steps`), h('h1', null, 'Course'))),
    contents(here().ch, (i) => (i < 0 ? courseList() : chapterCover(i)))), tabs('course'));
  const cur = document.querySelector('.clist .chopen'); cur?.scrollIntoView({ block: 'center' });
}
function chapterCover(ch = here().ch) {
  const c = CHAPTERS[ch], first = where(STEPS.indexOf(c.steps[0])).first, cur = S.step - first, inThis = cur >= 0 && cur < c.steps.length;
  const items = cur >= c.steps.length ? [...new Set(STEP_ITEMS.slice(first, first + c.steps.length).flat())].filter((id) => S.items[id] && canQuiz(id)).sort((a, b) => recall(S.items[a]) - recall(S.items[b])).slice(0, 20) : [];
  const cta = items.length ? h('div', { class: 'ft' }, h('button', { class: 'btn', onclick: () => review(items, `Chapter ${ch + 1} review`, () => chapterCover(ch)) }, 'Review this chapter'))
    : inThis ? h('div', { class: 'ft' }, h('button', { class: 'btn', onclick: startStep }, S.step === 0 && S.pos === 0 ? 'Start step 1' : `Continue step ${cur + 1}`),
    ch > 0 ? h('button', { class: 'link c', onclick: () => testOut(ch, () => chapterCover(ch), home) }, 'Already know this chapter? Test out') : null)
    : dev.on ? h('div', { class: 'ft' }, h('button', { class: 'btn', onclick: () => { devJump(first, STEP_KANA[first - 1] ?? ''); startStep(); } }, 'Dev: jump here')) : null;
  if (cozyFor(ch)) return cozyChapter(ch, first, items.length || (dev.on && !inThis) ? cta : null);
  show(h('div', { class: 'pg course' },
    h('div', { class: 'dcol c2 dsk' }, contents(ch, (i) => chapterCover(i < 0 ? ch : i))),
    h('div', { class: 'dcol c1' },
      h('div', { class: 'cover' }, lookFor(ch) ? coverArt(ch) : ill(c.cover), wide() ? null : h('button', { class: 'back', 'aria-label': 'Contents', onclick: courseList }, ic('back', ''))),
      h('p', { class: 'ey' }, `Chapter ${ch + 1} · ${levelOf(ch)}`), h('h1', { class: 'lt', style: { fontSize: '1.75rem' } }, c.title),
      h('p', { class: 'story' }, c.story),
      inThis && S.step ? h('div', { class: 'sofar' }, h('span', { class: 'ey' }, 'Story so far'), ...storySoFar(S.step).map((t) => h('p', null, t))) : null,
      h('p', { class: 'p' }, h('b', null, 'By the end '), `you can ${c.can}.`),
      wide() ? cta : null,
      h('ol', { class: 'steps' }, ...c.steps.map((st, i) => {
        const state = i < cur ? 'done' : i === cur ? 'now' : 'next';
        const row = [h('span', { class: 'n' }, state === 'done' ? ic('check', '') : String(i + 1)),
          h('span', { class: 't' }, h('b', null, st.title), h('small', null, st.sub)), h('span', { class: 'hint' }, state === 'done' ? 'Open again' : `${st.mins} min`)];
        return h('li', { class: state }, ...(state === 'done' ? [h('button', { class: 'again', 'aria-label': `Open step ${i + 1} again: ${st.title}`, onclick: () => replayStep(first + i) }, ...row)] : row));
      })),
      cur > 0 ? h('p', { class: 'hint' }, 'Tap a finished step to go through the lesson again. Your place in the course stays where it is.') : null)),
  wide() ? null : cta,
  tabs('course'));
  document.querySelector('.pg.course .c2 [aria-current]')?.scrollIntoView({ block: 'center' });
}

/** How many cards a step has now: the parts of a long step are cut by their number. */
const cardsIn = (n: number) => stepCards(n, n === S.step ? (S.pos ? S.base : S.kana) : [...(STEP_KANA[n - 1] ?? '')]).length;
const cozyPart = (n: number, pos: number) => PLANS[n].parts[pos ? partAt(n, pos, cardsIn(n)) : 0];
/** A cozy chapter: its steps as stones on a winding path. A long step is two or three stones; every card is in one of them. */
function cozyChapter(ch: number, first: number, low: Node | null) {
  const c = CHAPTERS[ch], after = CHAPTERS[ch + 1], stoneStep = c.steps.flatMap((_, i) => PLANS[first + i].parts.map(() => first + i)), stones: Stone[] = c.steps.flatMap((_, i) => {
    const n = first + i, plan = PLANS[n], cuts = plan.cuts.length ? cutsOf(n, cardsIn(n)) : [], here1 = n === S.step ? cuts.filter((x) => S.pos >= x).length : -1;
    return plan.parts.map((p, k): Stone => {
      const state = n < S.step || k < here1 ? 'done' : k === here1 ? 'now' : 'next', begun = state === 'now' && S.pos > (cuts[k - 1] ?? 0);
      return { ...p, state, begun, go: state === 'done' ? () => replayPart(n, k) : begun ? runStep : () => openPart(p, runStep, () => chapterCover(ch)) };
    });
  });
  const tale = STORIES[ch];
  if (tale) stones.splice(stoneStep.findIndex((n) => n > tale.after), 0, { ...tale.part, story: true, state: S.told[ch] ? 'done' : S.step > tale.after ? 'open' : 'next', go: () => playStory(ch, () => chapterCover(ch)) });
  const guide = () => guidePage(view, [low], () => everyone(guide), () => chapterCover(ch)), view: Chapter = { ch, title: c.title, story: c.story, can: c.can, stones, friend: (who) => minute(who, () => chapterCover(ch)), back: wide() ? null : courseList, next: after ? { title: after.title, go: () => chapterCover(ch + 1) } : undefined, guide };
  show(h('div', { class: 'pg course' }, h('div', { class: 'dcol c2 dsk' }, contents(ch, (i) => chapterCover(i < 0 ? ch : i))),
    h('div', { class: 'dcol c1' }, pathView(view))), tabs('course'));
  document.querySelector('.pg.course .c2 [aria-current]')?.scrollIntoView({ block: 'center' });
  if (stones.findIndex((s) => s.state === 'now') > 1) document.querySelector('.cz-stone.now')?.scrollIntoView({ block: 'center' });
}
/** A story from the path. Extra: the course position does not move. */
function playStory(ch: number, back: () => void) {
  const s = STORIES[ch], who = s.part.who;
  openPart(s.part, () => runSession({ cards: storyCards(s), look: true, host: () => who, onExit: back, onDone: () => { S.told[ch] ??= today(); save(); donePart({ part: s.part, head: 'The end!', stats: [], main: ['Back to the path', back] }); } }), back);
}
/** One minute with someone on the path: five things from the whole course that are the closest to being forgotten. They count, like any review. */
function minute(who: string, back: () => void) {
  const ids = fadeSample(8).filter((id) => canQuiz(id)).slice(0, 5); if (ids.length < 4) return null;
  const [say, thanks] = MINUTE[who] ?? MINUTE.kenji, part = { title: 'One minute', goal: 'remember these a little longer now', icon: 'talk', who, hi: say }, t0 = Date.now();
  return { say, go: () => runSession({ round: (m, go, skip) => roundPage(who, m, go, skip), cards: ids.map(quizFor).filter((c): c is Card => !!c), look: true, host: () => who, onExit: back,
    onDone: (st) => donePart({ part, head: thanks, stats: statsOf(st, 0, t0), main: ['Back to the path', back] }) }) };
}
const statsOf = (s: Stats, letters: number, t0: number): [string, string][] => [...(s.asked ? [[`${s.right} of ${s.asked}`, 'right first time']] : []), ...(letters ? [[String(letters), letters === 1 ? 'new letter' : 'new letters']] : []), [`${Math.max(1, Math.round((Date.now() - t0) / 60000))} min`, 'today']] as [string, string][];
/** One finished stone again. The course position does not move. */
function replayPart(n: number, k: number) {
  const w = where(n), plan = PLANS[n], part = plan.parts[k], back = () => chapterCover(w.ch), all = stepCards(n, [...(STEP_KANA[n - 1] ?? '')]), cuts = [0, ...cutsOf(n, all.length), all.length], t0 = Date.now();
  openPart(part, () => runSession({ round: (m, go, skip) => roundPage(part.who, m, go, skip), cards: all.slice(cuts[k], cuts[k + 1]), look: true, host: () => part.who, notes: () => notesFor(STEP_ITEMS[n], `Step ${w.i + 1} · ${STEPS[n].title}`), onExit: back,
    onDone: (stats) => (k === plan.parts.length - 1 ? lastLook : skipLook)(n, part.who, () => donePart({ part, head: 'Still got it!', stats: statsOf(stats, 0, t0), main: w.i === w.count - 1 && k === plan.parts.length - 1 ? ['Next', () => chapterResult({ asked: 0, right: 0, missed: [] }, w.ch, back)] : ['Back to the path', back] })) }), back);
}

/* ---------- chapter steps ---------- */
/** A chapter with its own look opens with its painted doors. */
function doors(ch: number, go: () => void, back: () => void) { const c = CHAPTERS[ch]; openChapter({ ch, title: c.title, story: c.story, can: c.can, count: c.steps.length, go, back }); }
function startStep() {
  const w = where(S.step);
  if (S.step < STEPS.length && S.pos === 0 && cozyFor(w.ch)) openPart(cozyPart(S.step, 0), runStep, parts.length ? quit : () => chapterCover(w.ch));
  else if (S.step < STEPS.length && S.pos === 0 && w.i === 0 && lookFor(w.ch)) doors(w.ch, runStep, quit); else runStep();
}
/** Who brings back the mistakes in chapters that have nobody with you yet. */
const FRIENDS = ['aya', 'yuta', 'fumi', 'sato', 'lin', 'kenji', 'mika', 'ryo', 'tanaka', 'haruka', 'kato', 'ishida'];
function runStep() {
  const n = S.step;
  if (n >= STEPS.length) return home();
  const fresh0 = S.pos === 0;
  if (fresh0) { S.base = [...S.kana]; save(); }
  const back = S.backDay === today() && !S.stepDays.includes(today()); // the first lesson after some days away
  const t0 = Date.now(), recap = fresh0 ? [...lastTime(n), ...missedCards(n)] : [];
  const own = stepCards(n, S.base), ch = where(n).ch, cozy = cozyFor(ch), at = (i: number) => partAt(n, Math.max(0, i - recap.length), own.length);
  // A long step rests between its parts: the place is saved, so the next stone can wait for another day.
  const pause = (i: number, s: Stats, go: () => void) => { const k = cutsOf(n, own.length).indexOf(i - recap.length); if (k < 0) return false; const p = PLANS[n].parts;
    donePart({ part: p[k], head: 'Lesson done!', stats: statsOf(s, 0, t0), next: `Next: ${p[k + 1].title}.`, main: ['Keep going', () => openPart(p[k + 1], go, parts.length ? quit : () => chapterCover(ch))], link: ['Stop here for today', parts.length ? quit : () => chapterCover(ch)] }); return true; };
  runSession({ round: (k, go, skip) => roundPage(cozy ? PLANS[n].parts.at(-1)!.who : FRIENDS[n % FRIENDS.length], k, go, skip), cards: [...recap, ...own], start: S.pos, look: lookFor(ch), host: cozy ? (i) => PLANS[n].parts[at(i)].who : undefined, pause: cozy ? pause : undefined, notes: () => notesFor(STEP_ITEMS[n], `Step ${where(n).i + 1} · ${STEPS[n].title}`), onPos: (i) => { S.pos = Math.max(0, i - recap.length); save(); }, onExit: cozy && !parts.length ? () => chapterCover(ch) : quit, onDone: (stats) => {
    const fresh = [...STEP_KANA[n]].filter((k) => !S.base.includes(k)).length;
    learnKana([...STEP_KANA[n]]);
    S.step = n + 1; S.pos = 0; S.caught = false; S.stepDays = [...S.stepDays, today()].slice(-200); save(); sfx('done');
    const w = where(n);
    const mins = Math.max(1, Math.round((Date.now() - t0) / 60000));
    // One last look at today's words as picture cards, then the finish page.
    lastLook(n, cozy ? PLANS[n].parts.at(-1)!.who : 'aya', () => {
    if (cozy) { const last = w.i === w.count - 1, path = () => chapterCover(w.ch); return donePart({ part: PLANS[n].parts.at(-1)!, head: 'Lesson done!', stats: statsOf(stats, fresh, t0), next: last ? undefined : STEPS[n].next, main: last ? ['Next', () => chapterResult(stats, w.ch)] : ['Continue', () => thenAwards(parts.length ? nextPart : path)], link: last || !parts.length ? undefined : ['Stop here for today', () => thenAwards(quit)] }); }
    if (playFor(w.ch)) return finish(n, stats, t0, w.i === w.count - 1 ? ['Next', () => chapterResult(stats, w.ch)] : ['Continue', () => thenAwards(parts.length ? nextPart : startStep)], w.i === w.count - 1 ? undefined : ['Stop here for today', () => thenAwards(parts.length ? quit : home)], back);
    if (lookFor(w.ch)) stamp(n, stats, fresh, mins, w.i === w.count - 1 ? ['Next', () => chapterResult(stats, w.ch)] : parts.length ? ['Continue', () => thenAwards(nextPart)] : [`Go to step ${w.i + 2}`, () => thenAwards(startStep)], w.i === w.count - 1 ? undefined : ['Stop here for today', () => thenAwards(parts.length ? quit : home)]);
    else if (w.i === w.count - 1) chapterResult(stats, w.ch); else stepDone(n, stats, fresh, mins);
    });
  } });
}
/** The finish page of the playful chapters (src/play): who comes in, and how, depends on how the lesson went. */
function finish(n: number, stats: Stats, t0: number, main: [string, () => void], link: [string, () => void] | undefined, back: boolean) {
  const w = where(n), st = STEPS[n];
  finishPage({ n, place: `Chapter ${w.ch + 1}, step ${w.i + 1} of ${w.count}`, can: st.can, right: stats.right, asked: stats.asked, missed: stats.missed, seen: [...new Set([...STEP_ITEMS[n], ...(stats.seen ?? [])])], mins: Math.max(1, Math.round((Date.now() - t0) / 60000)), back, main, link });
}
/** The stamp for a finished step, in the chapters that have their own look. */
function stamp(n: number, stats: Stats, letters: number, mins: number, main: [string, () => void], link?: [string, () => void]) {
  const st = STEPS[n], w = where(n);
  stampPage({ i: w.i, first: w.first, count: w.count, ch: w.ch, earned: Math.min(w.count, S.step - w.first), title: st.title, chapter: w.chapter.title, can: st.can, next: S.step === n + 1 ? st.next : '',
    stats: [...(stats.asked ? [[`${stats.right} of ${stats.asked}`, 'right first time']] : []), ...(letters ? [[String(letters), letters === 1 ? 'new letter' : 'new letters']] : []), [`${mins} min`, 'today']] as [string, string][], main, link });
}
const skipLook: typeof lastLook = (_n, _who, done) => done();
/** Go through a finished step again, taught from the start as it was the first time. The course position does not move. */
function replayStep(n: number) {
  const w = where(n), back = () => chapterCover(w.ch), own = lookFor(w.ch), t0 = Date.now();
  const run = () => runSession({ round: (k, go, skip) => roundPage(FRIENDS[n % FRIENDS.length], k, go, skip), look: own, cards: stepCards(n, [...(STEP_KANA[n - 1] ?? '')]), notes: () => notesFor(STEP_ITEMS[n], `Step ${w.i + 1} · ${STEPS[n].title}`), onExit: back, onDone: (stats) => {
    const next = w.i + 1 < w.count && n + 1 < S.step; sfx('done');
    lastLook(n, 'aya', () => {
    if (playFor(w.ch)) return finish(n, stats, t0, w.i === w.count - 1 ? ['Next', () => chapterResult({ asked: 0, right: 0, missed: [] }, w.ch, back)] : next ? [`Step ${w.i + 2} again`, () => replayStep(n + 1)] : [`Back to chapter ${w.ch + 1}`, back], next ? [`Back to chapter ${w.ch + 1}`, back] : undefined, false);
    if (own) return stamp(n, stats, 0, Math.max(1, Math.round((Date.now() - t0) / 60000)), w.i === w.count - 1 ? ['Next', () => chapterResult({ asked: 0, right: 0, missed: [] }, w.ch, back)] : next ? [`Step ${w.i + 2} again`, () => replayStep(n + 1)] : [`Back to chapter ${w.ch + 1}`, back], next ? [`Back to chapter ${w.ch + 1}`, back] : undefined);
    show(h('div', { class: 'pg' }, h('div', { class: 'mid', style: { alignItems: 'center', textAlign: 'center' } },
      h('div', { class: 'seal', 'aria-hidden': 'true' }, SEAL[w.i]),
      h('p', { class: 'ey' }, `Step ${w.i + 1} of ${w.count} · done again`), h('h2', { class: 'lt' }, STEPS[n].title),
      stats.asked ? h('p', { class: 'p muted' }, `${stats.right} of ${stats.asked} right first time.`) : null)),
    h('div', { class: 'ft' }, h('button', { class: 'btn', onclick: back }, `Back to chapter ${w.ch + 1}`), next ? h('button', { class: 'link c', onclick: () => replayStep(n + 1) }, `Step ${w.i + 2} again`) : null));
    });
  } });
  if (own && w.i === 0) doors(w.ch, run, back); else run();
}
/** Two or three quick questions from the step before, so new work builds on what is still there. */
function lastTime(n: number): Card[] {
  if (n === 0) return [];
  const ids = pick(STEP_ITEMS[n - 1].filter((id) => S.items[id] && quizFor(id)), 3);
  return ids.map(quizFor).filter((c): c is Card => !!c).map((c, i) => ({ ...c, build(run, body) { const ey = h('p', { class: 'ey', style: { color: 'var(--good)' } }, `Last time · ${i + 1} of ${ids.length}`); body.append(ey); c.build(run, body); if (look.on && !ey.isConnected) body.prepend(h('p', { class: 'lk-last' }, ey.textContent)); } }));
}
/** The notes panel beside a lesson on a wide screen: what this lesson has taught so far, like the textbook page. */
function notesFor(ids: string[], title: string): Node[] {
  const met = ids.filter((id) => S.items[id] || (id.startsWith('k:') && knows(id.slice(2))));
  const ks = met.filter((id) => id.startsWith('k:')).map((id) => id.slice(2)), ws = met.filter((id) => !id.startsWith('k:'));
  if (!met.length) return [h('h4', null, title), h('p', { class: 'hint' }, 'What you learn in this lesson collects here, like a page of notes.')];
  return [h('h4', null, title),
    ks.length ? h('div', { class: 'nl' }, ...ks.map((k) => h('button', { class: 'nr', onclick: () => sayKana(k) }, h('b', { class: 'jp', lang: 'ja' }, k), h('span', null, kanaOf(k).r), h('small', null, S.hooks[`k:${k}`] ?? kanaOf(k).hook)))) : null,
    ws.length ? h('div', { class: 'nl' }, ...ws.map((id) => { const [t, key] = id.split(':'); if (t === 'g') return h('div', { class: 'nr' }, h('b', null, grammar(key).pattern), h('small', null, grammar(key).note)); return h('button', { class: 'nr', onclick: () => sayLine(key) },
      // Phrases are shown in romaji: they use letters the course has not taught yet.
      t === 'w' ? h('b', { class: 'jp', lang: 'ja' }, L[key].ja) : h('b', null, label(id)), h('small', null, L[key].en)); })) : null,
  ].filter(Boolean) as Node[];
}
function stepDone(n: number, stats: Stats, letters: number, mins: number) {
  const st = STEPS[n], w = where(n);
  show(h('div', { class: 'pg' }, h('div', { class: 'mid', style: { alignItems: 'center', textAlign: 'center' } },
    h('div', { class: 'seal', 'aria-hidden': 'true' }, SEAL[w.i]),
    h('p', { class: 'ey' }, `Step ${w.i + 1} of ${w.count} · done`), h('h2', { class: 'lt' }, st.title),
    h('p', { class: 'p muted' }, `${st.can}.`),
    h('div', { class: 'card stats', style: { width: '100%' } },
      h('div', null, h('b', null, `${stats.right}/${stats.asked}`), h('span', null, 'right first time')),
      h('div', null, h('b', null, String(letters)), h('span', null, letters === 1 ? 'new letter' : 'new letters')),
      h('div', null, h('b', null, `${mins} min`), h('span', null, 'spent'))),
    h('p', { class: 'hint' }, st.next))),
  parts.length ? h('div', { class: 'ft' }, h('button', { class: 'btn', onclick: () => thenAwards(nextPart) }, 'Continue'), h('button', { class: 'link c', onclick: () => thenAwards(quit) }, 'Stop here for today'))
    : h('div', { class: 'ft' }, h('button', { class: 'btn', onclick: () => thenAwards(startStep) }, `Continue to step ${w.i + 2}`), h('button', { class: 'link c', onclick: () => thenAwards(home) }, 'Stop here for today')));
}
const label = (item: string) => { const [k, id] = item.split(':'); return k === 'k' ? id : k === 'g' ? grammar(id).title : k === 'w' ? `${L[id].ja} (${L[id].en})` : k === 'd' ? S.saved[item.slice(2)]?.w ?? '' : k === 'x' ? S.fixes.find((f) => `x:${f.id}` === item)?.fix ?? '' : L[id].chunks.map((c) => c[1]).join(' ').replace(/^./, (c) => c.toUpperCase()); };
/** Again = the chapter was finished before, and these pages are only being looked at once more. */
function chapterResult(stats: Stats, ch: number, again?: () => void) {
  const c = CHAPTERS[ch], newKana = [...(c.steps[c.steps.length - 1].kana)].filter((k) => !(ch ? CHAPTERS[ch - 1].steps.at(-1)!.kana : '').includes(k));
  const missed = Object.keys(S.items).filter(weak).slice(0, 4);
  const on = () => { const go = () => (c.sign ? signMoment(c.sign, again) : (again ?? nextPart)()); if (again) go(); else thenAwards(go); };
  const date = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
  const go = () => (!again && LEVEL_END[levelOf(ch)] === ch ? levelMoment(ch, on) : on());
  const extra = again ? [] : [
    stats.asked ? h('p', { class: 'hint c' }, `Chapter check: ${stats.right} of ${stats.asked} right on the first try.`) : null,
    missed.length ? h('div', { class: 'res' }, h('span', { class: 'ey' }, 'Worth another look'), h('span', { class: 'p' }, missed.map(label).join(' · ')), h('span', { class: 'hint' }, 'These open tomorrow’s warm-up.')) : null,
    nowInPractice(ch)];
  if (cozyFor(ch)) return doneChapter({ ch, title: c.title, can: c.can, letters: newKana, extra, go });
  if (lookFor(ch)) return scrollPage({ ch, title: c.title, can: c.can, letters: newKana, date, extra, go });
  show(h('div', { class: 'pg' },
    shiru('seal', 150),
    h('div', { class: 'cert' },
      h('p', { class: 'ey', style: { color: 'var(--muted)' } }, `Chapter ${ch + 1} · complete`), h('h2', { class: 'lt' }, c.title),
      h('p', { class: 'p muted' }, `You can now ${c.can}.`),
      newKana.length ? h('div', { class: 'kg5', lang: 'ja', style: { width: '100%' } }, ...newKana.map((k) => h('span', null, k))) : null,
      h('div', { class: 'foot' }, h('span', { class: 'hint', style: { textAlign: 'left' } }, 'Finished', h('br'), h('b', { style: { color: 'var(--fg)' } }, date)), h('div', { class: 'seal sm', 'aria-hidden': 'true' }, SEAL[ch] ?? '終'))),
    ...extra),
  h('div', { class: 'ft' }, h('button', { class: 'btn', onclick: go }, 'Next')));
}
/** The end of a whole JLPT level: the one place the long dragon appears. */
function levelMoment(ch: number, on: () => void) {
  const lv = levelOf(ch), next = LEVELS[LEVELS.indexOf(lv) + 1], n = CHAPTERS.filter((_, i) => levelOf(i) === lv).length;
  sfx('done');
  show(h('div', { class: 'pg' }, h('div', { class: 'mid lvlend' }, shiru('long', 380),
    h('p', { class: 'ey' }, `${lv} · complete`), h('h2', { class: 'lt' }, next ? `You have finished ${lv}` : 'You have finished the whole course'),
    h('p', { class: 'p muted' }, `All ${n} ${lv} chapters are behind you. The ${lv} practice test is open in Practice whenever you want to try it.`),
    next ? h('p', { class: 'hint' }, `Next is ${next}.`) : null)),
  h('div', { class: 'ft' }, h('button', { class: 'btn', onclick: on }, 'Continue')));
}
/** What this chapter opened in the Practice tab: new tools, and practice built on what it just taught. */
function nowInPractice(ch: number) {
  const fresh = newTools(), items = chapterPractice(ch);
  if (!fresh.length && !items.length) return null;
  const row = (k: string, name: string, sub: string, go: () => void) => h('button', { class: 'rowcard', onclick: go }, toolTile(k), h('span', { class: 'tx' }, h('b', null, name), h('span', { class: 'hint' }, sub)), ic('chev', 'ico'));
  return h('div', { class: 'res', style: { gap: '8px' } }, h('span', { class: 'ey' }, 'Now in Practice'),
    ...fresh.map((t) => row(t.k, t.name, `New tool · ${t.sub}`, () => { if (!S.tools.includes(t.id)) { S.tools.push(t.id); save(); } t.go(); })),
    ...items.slice(0, 4).map((x) => row(x.k, x.name, x.sub, x.go)),
    h('span', { class: 'hint' }, 'Optional. It is all waiting in the Practice tab whenever you want it.'));
}
function signMoment(sg: NonNullable<(typeof CHAPTERS)[number]['sign']>, again?: () => void) {
  if (hasSign(sg.scene)) return signPage({ ...sg, main: [again ? 'Back to the chapter' : parts.length ? 'Continue' : 'Done for today', again ?? nextPart] });
  show(h('div', { class: 'pg' }, ill(sg.scene),
    h('span', { class: 'tag', style: { background: 'var(--goodbg)', color: 'var(--good)' } }, 'Real Japan'), h('h2', { class: 'lt', style: { fontSize: '1.3rem' } }, sg.title),
    h('p', { class: 'p' }, sg.text)),
  h('div', { class: 'ft' }, h('button', { class: 'btn', onclick: again ?? nextPart }, parts.length ? 'Continue' : 'Done for today')));
}

/* ---------- kana trainer ---------- */
const BASE_CHART = ['あいうえお', 'かきくけこ', 'さしすせそ', 'たちつてと', 'なにぬねの', 'はひふへほ', 'まみむめも', 'や ゆ よ', 'らりるれろ', 'わ を ん'];
/** The rows with the two marks join the chart once the course has taught the first of them. */
let CHART = BASE_CHART, KT = false, KJ = false;
/** Which script the chart shows. Katakana appears once the first katakana letter is taught. */
const chartRows = () => {
  if (KJ) { const ks = KANJI.map((k) => k.k).join(''); return (CHART = Array.from({ length: Math.ceil(ks.length / 5) }, (_, i) => ks.slice(i * 5, i * 5 + 5).padEnd(5, ' '))); }
  const base = KT ? BASE_CHART.map(kata) : BASE_CHART, marked = KT ? KMARKED : MARKED;
  return (CHART = marked.some((r) => r.some((k) => knows(k.k))) ? [...base, ...marked.map((r) => r.map((k) => k.k).join(''))] : base);
};
const rowsOf = () => (KT ? KROWS : ROWS);
function nextRow() { return KJ ? -1 : rowsOf().findIndex((r) => r.some((k) => !knows(k.k))); }
const sure = (k: string) => { const it = S.items[`k:${k}`]; return it ? Math.min(3, 1 + it.box) : 0; };
/** The kana chart. On a wide screen the letter page stays open beside it (arrow keys move through the chart). */
export function kanaChart(sel?: string) {
  if (sel) { KT = isKata(sel); KJ = isKanji(sel); }
  chartRows();
  const nr = nextRow(), side = wide();
  const cur = side ? sel ?? [...S.kana].reverse().find((k) => CHART.join('').includes(k)) ?? CHART[0][0] : undefined;
  const open = (k: string) => (side ? (kanaChart(k), sayKana(k)) : kanaPage(k));
  const chart = h('div', { class: 'kc', lang: 'ja' }, ...CHART.flatMap((r) => [...r].map((k) => (k === ' ' ? h('span', null)
      : h('button', { class: `${knows(k) ? (weak(`k:${k}`) ? 'wk' : '') : 'un'}${k === cur ? ' sel' : ''}`, 'aria-label': `${k}, ${kanaOf(k).r}`, 'aria-pressed': side ? String(k === cur) : null, onclick: () => open(k) }, h('span', null, k),
          knows(k) ? h('span', { class: 'dots3', 'aria-hidden': 'true' }, ...[0, 1, 2].map((d) => h('i', { class: d < sure(k) ? 'on' : '' }))) : null)))));
  const left = [
    h('div', { class: 'hello' }, h('button', { class: 'x', 'aria-label': 'Back to Practice', onclick: practiceHub }, ic('back', '')), h('h1', null, 'Letters'), h('span', { class: 'hint' }, `${(KJ ? KANJI : KT ? KALL : ALL).filter((k) => knows(k.k)).length} of ${(KJ ? KANJI : KT ? KALL : ALL).length} met`)),
    KALL.some((k) => knows(k.k)) || KT ? h('div', { class: 'radio', role: 'group', 'aria-label': 'Script' },
      h('button', { 'aria-pressed': String(!KT && !KJ), onclick: () => { KT = KJ = false; kanaChart(); } }, 'Hiragana'),
      h('button', { 'aria-pressed': String(KT && !KJ), onclick: () => { KT = true; KJ = false; kanaChart(); } }, 'Katakana'),
      KANJI.some((k) => knows(k.k)) ? h('button', { 'aria-pressed': String(KJ), onclick: () => { KJ = true; KT = false; kanaChart(); } }, 'Kanji') : null) : null,
    h('p', { class: 'hint c' }, side ? 'The dots show how sure you are. Outlined letters need work. Arrow keys move, Space plays the sound.' : 'The dots show how sure you are. Outlined letters need work. Tap any letter.'),
    h('div', { class: 'row kbtns' },
      S.kana.length >= 3 ? h('button', { class: 'btn ghost', onclick: practice }, 'Practise') : null,
      knownPairs().length ? h('button', { class: 'btn ghost', onclick: soundsAlike }, 'Sounds alike') : null,
      KJ && partsKnown().length ? h('button', { class: 'btn ghost', onclick: () => partsPage(() => kanaChart()) }, 'Kanji parts') : null,
      nr >= 0 ? h('button', { class: 'btn', style: { padding: '12px 10px', fontSize: '.92rem' }, onclick: () => learnRow(nr) }, `Learn ahead: ${ROW_NAMES[nr]}`) : null),
    chart];
  show(side ? h('div', { class: 'pg split' }, h('div', { class: 'col' }, ...left), h('aside', { class: 'sheet' }, ...kanaSheet(cur!))) : h('div', { class: 'pg' }, ...left), tabs('kana'));
  if (side) {
    const grid = CHART.map((r) => [...r]);
    keys.arrow = (dx, dy) => {
      let y = grid.findIndex((r) => r.includes(cur!)), x = grid[y].indexOf(cur!);
      do { x += dx; y += dy; if (x < 0 || x > 4) { y += Math.sign(x) || -1; x = (x + 5) % 5; } } while (y >= 0 && y < grid.length && grid[y][x] === ' ');
      if (y >= 0 && y < grid.length) open(grid[y][x]);
    };
  }
}

/** The page for one letter: sound, memory hook, strokes, writing and the words that use it. */
function kanaSheet(k: string): Node[] {
  const d = kanaOf(k), words = WORDS.filter((w) => L[w.id].ja.includes(k) && S.items[`w:${w.id}`]);
  const slot = h('div', { style: { display: 'flex', flexDirection: 'column', gap: '12px' } });
  const strokes = () => slot.replaceChildren(strokeAnim(k), h('p', { class: 'hint c' }, 'Tap the letter to watch again.'));
  const write = () => {
    const res = h('div', null), pad = writePad(k, true);
    slot.replaceChildren(pad.el, res, h('div', { class: 'row' },
      h('button', { class: 'btn ghost', onclick: () => { pad.clear(); res.replaceChildren(); } }, 'Clear'),
      h('button', { class: 'btn ghost', onclick: () => { const v = pad.check(); sfx(v.ok ? 'good' : 'bad'); res.replaceChildren(fb(v.ok, v.msg)); } }, 'Check')));
  };
  return [
    h('div', { class: 'kbig jp', lang: 'ja' }, k), h('p', { class: 'p c' }, h('b', null, d.mean ? `${d.mean} · ${d.r}` : d.r), d.sound ? ` · ${d.sound}` : ''),
    h('div', { class: 'row c' }, h('button', { class: 'play', 'aria-label': 'Play', onclick: () => sayKana(k) }, '▶'), h('button', { class: 'play', 'aria-label': 'Play slowly', onclick: () => sayKana(k, true) }, '½')),
    d.mean ? fromRow(k, (id) => partPage(id, () => kanaPage(k))) : null,
    hookBox(`k:${k}`, d.hook),
    h('div', { class: 'row' }, h('button', { class: 'btn ghost', onclick: strokes }, 'Watch the strokes'), h('button', { class: 'btn ghost', onclick: write }, 'Write it')),
    slot,
    words.length ? h('p', { class: 'ey' }, 'Words you know with it') : null,
    ...words.map((w) => h('button', { class: 'wr', onclick: () => sayLine(w.id) }, ill(w.scene), h('b', { lang: 'ja' }, L[w.id].ja), h('span', null, L[w.id].en))),
    ...soundAlike(k).map((x) => h('div', { class: 'note' }, h('p', null, h('b', null, 'Sounds close to '), jp(x.other), ` (${kanaOf(x.other).r}). `, x.tip),
      h('div', { class: 'row c' }, ...[k, x.other].map((y) => h('button', { class: 'btn ghost', lang: 'ja', onclick: () => sayKana(y) }, `▶ ${y}`))))),
    d.like ? h('p', { class: 'hint' }, 'Often mixed up with ', jp(d.like), '. ', h('button', { class: 'link', onclick: () => (wide() ? kanaChart(d.like!) : kanaPage(d.like!)) }, `See ${d.like}`)) : null,
  ].filter(Boolean) as Node[];
}
function kanaPage(k: string) {
  show(top('Kana', () => kanaChart()), h('div', { class: 'pg' }, ...kanaSheet(k)));
  sayKana(k);
}
/** The memory hook, with a way to write your own. Your own hook always wins. */
function hookBox(id: string, def: string) {
  const box = h('div', { class: 'note' });
  const view = () => box.replaceChildren(h('p', null, h('b', null, S.hooks[id] ? 'My hook. ' : 'Memory hook. '), S.hooks[id] ?? def),
    h('button', { class: 'link', onclick: edit }, S.hooks[id] ? 'Change my hook' : 'Write my own'));
  const edit = () => {
    const ta = h('textarea', { class: 'in', rows: 2, 'aria-label': 'My memory hook', placeholder: 'Whatever helps you remember it' }) as HTMLTextAreaElement;
    ta.value = S.hooks[id] ?? '';
    box.replaceChildren(ta, h('div', { class: 'row' },
      h('button', { class: 'btn ghost', onclick: () => { const v = ta.value.trim(); if (v) S.hooks[id] = v; else delete S.hooks[id]; save(); view(); } }, 'Save'),
      S.hooks[id] ? h('button', { class: 'btn ghost', onclick: () => { delete S.hooks[id]; save(); view(); } }, 'Use the original') : null));
    ta.focus();
  };
  view();
  return box;
}
// The built-in hook is already part of a missed letter's feedback; the learner's own hook is added under it.
help.hint = (item) => (S.hooks[item] ? h('p', { class: 'hint' }, h('b', null, 'My hook: '), S.hooks[item]) : null);
function practice() {
  const known = S.kana.filter((k) => canQuiz(`k:${k}`)), weakFirst = [...known].sort((a, b) => Number(weak(`k:${b}`)) - Number(weak(`k:${a}`)));
  const ks = [...weakFirst.slice(0, 6), ...pick(known, 10)].slice(0, 14);
  const cards: Card[] = shuffle(ks.map((k, i) => (i % 4 === 0 ? recallSound(k) : i % 4 === 1 ? recallLetter(k) : i % 4 === 2 ? typeSound(k, { item: `k:${k}` }) : writeKana(k, 'free'))));
  const ws = WORDS.filter((w) => S.items[`w:${w.id}`] && [...L[w.id].ja].every(knows));
  cards.push(...pick(ws, 3).map((w, i) => spell(w.id, i % 2 ? 'audio' : 'pic')));
  runSession({ cards: shuffle(cards), onExit: parts.length ? quit : () => kanaChart(), onDone: (stats) => {
    sfx('done');
    show(h('div', { class: 'pg' }, h('div', { class: 'mid' }, shiru('hold', 150), h('p', { class: 'ey' }, 'Practice finished'), h('h2', { class: 'lt' }, `${stats.right} of ${stats.asked} right first time`),
      h('p', { class: 'p muted' }, stats.missed.length ? `Worth another look: ${stats.missed.map(label).join(' · ')}` : 'Every letter was right first time.'))),
    h('div', { class: 'ft' }, parts.length ? h('button', { class: 'btn', onclick: nextPart }, 'Continue') : h('button', { class: 'btn', onclick: () => kanaChart() }, 'Back to the chart')));
  } });
}
/** Sound-alike pairs where the learner knows both letters (hiragana and katakana). */
const knownPairs = () => SOUNDALIKE.flatMap(([a, b, tip]) => [[a, b, tip], [kata(a), kata(b), tip.replace(/[ぁ-ゖ]/g, (c) => kata(c))]]).filter(([a, b]) => knows(a) && knows(b));
/** Ear training for sounds that are easy to mix up (え/へ, し/ち...): compare each pair first, then pick by ear. */
function soundsAlike() {
  const pairs = shuffle(knownPairs()).slice(0, 5);
  const cards: Card[] = pairs.map(([a, b, tip]) => compareSounds(a, b, tip));
  cards.push(...shuffle(pairs.flatMap(([a, b, tip]) => [pairHear(a, b, tip), pairHear(b, a, tip)])));
  runSession({ cards, onExit: () => kanaChart(), onDone: (stats) => {
    sfx('done');
    show(h('div', { class: 'pg' }, h('div', { class: 'mid' }, shiru('listen', 150), h('p', { class: 'ey' }, 'Sounds alike'), h('h2', { class: 'lt' }, `${stats.right} of ${stats.asked} right first time`),
      h('p', { class: 'p muted' }, stats.missed.length ? `Worth another listen: ${stats.missed.map(label).join(' · ')}` : 'Your ear caught every difference.'))),
    h('div', { class: 'ft' }, h('button', { class: 'btn', onclick: () => kanaChart() }, 'Back to the chart')));
  } });
}
function learnRow(i: number) {
  const row = rowsOf()[i].map((k) => k.k), before = [...S.kana];
  runSession({ cards: kanaLesson(row, before, before), notes: () => notesFor(row.map((k) => `k:${k}`), `The ${ROW_NAMES[i]}`), onExit: () => kanaChart(), onDone: () => {
    learnKana(row); sfx('done');
    show(h('div', { class: 'pg' }, h('div', { class: 'mid' }, shiru('write', 150), h('p', { class: 'ey' }, 'Row finished'), h('h2', { class: 'lt' }, `You can read and write the ${ROW_NAMES[i]}`),
      h('div', { class: 'kg5', lang: 'ja' }, ...row.map((k) => h('span', null, k))), h('p', { class: 'p muted' }, 'These letters now count in your chapters and your warm-up.'))),
    h('div', { class: 'ft' }, h('button', { class: 'btn', onclick: () => kanaChart() }, 'Back to the chart')));
  } });
}


/* ---------- words ---------- */
let wordQ = '', wordF: 'all' | 'fading' | 'phrases' = 'all';
/** Every word and phrase met, newest first, with a search box and filters. Cards are added a screenful at a time, since the course reaches thousands of words. */
export function wordList() {
  const ws = WORDS.filter((w) => S.items[`w:${w.id}`]).reverse(), ps = PHRASES.filter((p) => S.items[`p:${p.id}`]).reverse();
  const fade = (id: string) => strength(id) === 'fading', nFade = ws.filter((w) => fade(`w:${w.id}`)).length, saved = Object.keys(S.saved).length, due = dueCards().length;
  const box = h('div', { class: 'wbox' });
  /** The word in kanji once every kanji in it is taught. */
  const kanjiOf = (id: string) => { const t = (L[id].tts ?? '').replace(/[。、]/g, ''); return [...t].some(isKanji) && [...t].every((c) => !isKanji(c) || knows(c)) ? t : null; };
  const wordCard = (w: (typeof WORDS)[number]) => h('button', { class: 'wc', onclick: () => sayLine(w.id) },
    w.scene ? ill(w.scene) : h('span', { class: 'wcq jp', lang: 'ja', style: `--n:${[...(kanjiOf(w.id) ?? L[w.id].ja)].length}` }, kanjiOf(w.id) ?? L[w.id].ja),
    ![...L[w.id].ja].every(knows) ? rl(w.id) : w.scene || kanjiOf(w.id) ? h('b', { lang: 'ja' }, L[w.id].ja) : null, h('small', null, L[w.id].en), h('span', { class: 'pb' }, ic('sound', '')));
  const phraseRow = (p: (typeof PHRASES)[number]) => h('button', { class: 'rowcard', onclick: () => sayLine(p.id) },
    h('span', { class: 'ib listen' }, ic('sound')), h('span', { class: 'tx' }, h('b', null, label(`p:${p.id}`)), h('span', { class: 'hint' }, L[p.id].en)));
  const fill = () => {
    const q = wordQ.trim().toLowerCase();
    const hit = (id: string) => !q || L[id].ja.includes(q) || (L[id].tts ?? '').includes(q) || L[id].en.toLowerCase().includes(q) || L[id].chunks.map((c) => c[1]).join('').toLowerCase().includes(q);
    const phrases = wordF === 'phrases', list = phrases ? ps.filter((p) => hit(p.id)) : ws.filter((w) => hit(w.id) && (wordF === 'all' || fade(`w:${w.id}`)));
    const grid = h('div', { class: phrases ? 'list2' : 'wg' }), more = h('button', { class: 'btn ghost' }, 'Show more');
    let n = 0;
    const add = () => { const part = list.slice(n, n + 48); n += part.length; grid.append(...part.map((x) => (phrases ? phraseRow(x as (typeof PHRASES)[number]) : wordCard(x as (typeof WORDS)[number])))); more.hidden = n >= list.length; };
    more.onclick = add; add();
    box.replaceChildren(...(list.length ? [grid, more] : [h('p', { class: 'hint c', style: { padding: '24px 0' } }, q ? 'Nothing matches that. The Shelf searches the whole dictionary.' : 'Nothing is fading right now.')]));
    if (typeof IntersectionObserver !== 'undefined') new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting) && !more.hidden) add(); }, { rootMargin: '600px' }).observe(more);
  };
  const quizable = ws.filter((w) => wordF !== 'fading' || fade(`w:${w.id}`));
  const quiz = () => runSession({ cards: shuffle(quizable).slice(0, 20).map((w, i) => (!S.items[`w:${w.id}`]?.kj && [...L[w.id].ja].every(knows) && w.scene ? spell(w.id, i % 2 ? 'audio' : 'pic') : quizFor(`w:${w.id}`))).filter((c): c is Card => !!c), onExit: wordList, onDone: wordList });
  const chip = (f: typeof wordF, name: string) => h('button', { 'aria-pressed': String(wordF === f), onclick: () => { wordF = f; wordList(); } }, name);
  const tool = (tone: string, icon: string, name: string, sub: string, go: () => void) => h('button', { class: 'rowcard', onclick: go }, h('span', { class: `ib ${tone}` }, ic(icon)), h('span', { class: 'tx' }, h('b', null, name), h('span', { class: 'hint' }, sub)));
  const any = ws.length + ps.length > 0;
  show(h('div', { class: 'pg wpg' },
    h('div', { class: 'hello' }, h('button', { class: 'x', 'aria-label': 'Back to the Shelf', onclick: () => shelf() }, ic('back', '')), h('h1', null, 'My words'), h('span', { class: 'hint' }, `${ws.length.toLocaleString()} words`)),
    any ? null : shiruRow('think', h('p', { class: 'p muted' }, 'Words and phrases appear here as you meet them in the chapters.')),
    h('div', { class: 'wtools' },
      quizable.length >= 2 ? tool('good', 'test', 'Quiz me', wordF === 'fading' ? '20 fading words' : '20 words at random', quiz) : null,
      tool('read', 'cards', 'Flashcards', saved ? `${saved} saved${due ? ` · ${due} to study` : ''}` : 'Words you save', () => flashDeck(wordList)),
      tool('speak', 'mistakes', 'Corrections', S.fixes.length ? `${S.fixes.length} kept` : 'From a partner or tutor', () => corrections(wordList))),
    any ? h('div', { class: 'radio', role: 'group', 'aria-label': 'Show' }, chip('all', 'Newest'), chip('fading', `Fading · ${nFade}`), chip('phrases', `Phrases · ${ps.length}`)) : null,
    any ? h('input', { class: 'csearch', type: 'search', placeholder: 'Find a word: kana, romaji or English', 'aria-label': 'Find a word', value: wordQ, oninput: (e: Event) => { wordQ = (e.target as HTMLInputElement).value; fill(); } }) : null,
    any ? box : null),
  tabs('words'));
  if (any) fill();
}


/* ---------- settings controls ---------- */
function seg<T extends string | number | boolean>(cur: T, choices: [T, string][], set: (v: T) => void) {
  return h('div', { class: 'seg', role: 'group' }, ...choices.map(([v, name]) => h('button', { 'aria-pressed': String(v === cur), onclick: () => { set(v); save(); applySettings(); meAgain(); } }, name)));
}

/** An on/off switch. */
const toggle = (name: string, on: boolean, set: (v: boolean) => void) => h('button', { class: 'li swrow', role: 'switch', 'aria-checked': String(on), onclick: () => { set(!on); save(); applySettings(); meAgain(); } }, h('span', null, name), h('span', { class: 'sw2', 'aria-hidden': 'true' }));

/** Redraws whichever Me page is showing (Me itself, or Settings on a phone), so a toggle keeps you where you are. */
let meAgain: () => void = () => me();
/** A row of round swatches for picking a paper theme. */
function pals(cur: string, list: [string, string, string, string][], set: (v: string) => void) {
  return h('div', { class: 'pals', role: 'group' }, ...list.map(([id, name, bg, ac]) => h('button', { 'aria-pressed': String(id === cur), 'aria-label': name, onclick: () => { set(id); save(); applySettings(); meAgain(); } },
    h('span', { class: 'sw', style: { background: bg } }, h('i', { style: { background: ac } })), name)));
}

/* ---------- memory map ---------- */
function memoryMap() {
  const ids = [...S.kana.map((k) => `k:${k}`), ...WORDS.map((w) => `w:${w.id}`), ...PHRASES.map((p) => `p:${p.id}`)].filter((id) => S.items[id] && canQuiz(id));
  if (!ids.length) return null;
  const by: Record<Strength, string[]> = { solid: [], fading: [], new: [] };
  for (const id of ids) by[strength(id)].push(id);
  const short = (id: string) => (id.startsWith('k:') ? id.slice(2) : id.startsWith('w:') ? L[id.slice(2)].ja : label(id));
  const leg = (k: Strength, name: string, cls: string) => h('span', null, h('i', { class: cls }), h('b', null, by[k].length.toLocaleString()), ` ${name}`);
  const items = (list: string[]) => h('div', { class: 'mchips', lang: 'ja' }, ...list.map((id) => h('span', { class: 'jp' }, short(id))));
  /** The rest stay folded away: with thousands of items the full list is only useful when asked for. */
  const fold = (k: Strength, name: string) => {
    if (!by[k].length) return null;
    const box = h('div', null), d = h('details', { class: 'mfold' }, h('summary', null, name), box);
    d.addEventListener('toggle', () => { if (d.open && !box.firstChild) box.append(items(by[k].slice(-300).reverse()), by[k].length > 300 ? h('p', { class: 'hint' }, `The newest 300 of ${by[k].length.toLocaleString()}. My words, on the Shelf, has them all.`) : ''); });
    return d;
  };
  const weakest = [...by.fading].sort((a, b) => S.items[a].s - S.items[b].s).slice(0, 12);
  return h('div', { class: 'card memmap', style: { gap: '12px' } }, h('span', { class: 'hh' }, h('b', null, 'Your memory'), h('span', { class: 'hint' }, `${ids.length.toLocaleString()} items`)),
    h('div', { class: 'mbar', 'aria-hidden': 'true' }, h('i', { class: 'g', style: { width: `${pct(by.solid.length, ids.length)}%` } }), h('i', { class: 'a', style: { width: `${pct(by.fading.length, ids.length)}%` } })),
    h('div', { class: 'legend' }, leg('solid', 'solid', 'g'), leg('fading', 'fading', 'a'), leg('new', 'just met', '')),
    weakest.length ? h('div', { class: 'mrow' }, h('span', { class: 'hint' }, 'Fading most'), items(weakest)) : null,
    by.fading.length ? h('button', { class: 'btn ghost', onclick: () => review(weakest, 'Practice', me) }, `Practise ${weakest.length === 1 ? 'it' : `these ${weakest.length}`}`) : null,
    fold('solid', 'See what is solid'), fold('new', 'See what you just met'));
}

/* ---------- moving progress between devices ---------- */
function transferRow() {
  const msg = h('span', { class: 'hint', role: 'status' }, `Save your progress to a file, then open it on your ${desktop ? 'phone' : 'computer'}. Opening a file replaces the progress on this ${DEVICE}.`);
  let armed = false;
  const openBtn = h('button', { class: 'btn ghost', onclick: async () => {
    if (!armed) { armed = true; openBtn.textContent = 'Choose the file · replaces this progress'; return; }
    const ok = await openProgress();
    armed = false; openBtn.textContent = 'Open a progress file';
    if (ok === null) return;
    if (!ok) { msg.textContent = 'That file is not Shirube progress. Choose a file saved from Shirube or Kyōhon.'; return; }
    applySettings(); sfx('done'); home();
  } }, 'Open a progress file');
  return h('div', { class: 'li', style: { flexDirection: 'column', alignItems: 'stretch', gap: '10px' } },
    h('div', { class: 'row' },
      h('button', { class: 'btn ghost', onclick: async () => {
        const r = await saveProgress();
        msg.textContent = r === 'saved' ? `Saved. Open it on your ${desktop ? 'phone' : 'computer'} with “Open a progress file”.` : r === 'failed' ? 'The file could not be saved. Try again.' : msg.textContent;
      } }, 'Save progress to a file'),
      openBtn),
    msg);
}

/** Say anything and see what the device heard: tells a microphone problem from a pronunciation problem. */
function micTest() {
  const out = h('p', { class: 'big jp c', lang: 'ja' });
  const { mic, status } = micButton({ expect: () => ['おはようございます', 'こんにちは', 'ありがとうございます'], onHeard: (heard) => { out.textContent = heard[0]; return `The microphone works. This is what the ${DEVICE} heard.`; } });
  moreSheet('Test the microphone', [h('p', { class: 'hint' }, 'Tap the button and say something in Japanese, for example “ohayō gozaimasu”. The bars move when your voice comes in.'), h('div', { class: 'row c mictest' }, mic), status, out]);
  canListen().then((ok) => { if (!ok) { mic.hidden = true; status.textContent = desktop ? 'Windows has no Japanese speech recognition yet. Add it in Settings > Time and language > Speech.' : 'This phone has no speech recognition. Install “Speech Recognition & Synthesis” by Google from the Play Store.'; } });
}

/* ---------- me (progress and settings) ---------- */
function me() {
  meAgain = me;
  const s = S.settings;
  let armed = false;
  const wipe = h('button', { class: 'link c', onclick: () => { if (!armed) { armed = true; wipe.textContent = 'Tap again to erase all progress'; return; } reset(); applySettings(); welcome(); } }, 'Start over from the beginning');
  const li = (name: string, ctl: Node) => h('div', { class: 'li' }, name, ctl);
  const grp = (name: string, ...rows: Node[]) => h('div', { class: 'grp' }, h('span', null, name), h('div', { class: 'list2' }, ...rows));
  const doneCh = CHAPTERS.map((c, i) => [c, i] as const).filter(([, i]) => chState(i).done);
  const lvl = levelOf(here().ch), inLvl = CHAPTERS.map((_, i) => i).filter((i) => levelOf(i) === lvl), lvlDone = inLvl.filter((i) => chState(i).done).length;
  const cando = h('div', { class: 'card cando', style: { gap: '10px' } },
    h('span', { class: 'hh' }, h('b', null, 'You can now'), h('span', { class: 'hint' }, `${doneCh.length} ${doneCh.length === 1 ? 'chapter' : 'chapters'} done`)),
    doneCh.length ? h('ul', { class: 'ticks' }, ...doneCh.slice(-4).reverse().map(([c]) => h('li', null, ic('check', ''), c.can.replace(/^./, (x) => x.toUpperCase()))))
      : h('p', { class: 'hint' }, 'Finish your first chapter and what you can do in Japanese starts to collect here.'),
    h('div', { class: 'lvbar' }, h('span', { class: 'hh' }, h('b', null, lvl), h('span', { class: 'hint' }, `${lvlDone} of ${inLvl.length} chapters`)),
      h('div', { class: 'prog' }, h('i', { style: { width: `${(100 * lvlDone) / Math.max(1, inLvl.length)}%` } }))));
  const col = (...kids: Node[]) => h('div', { class: 'li', style: { flexDirection: 'column', alignItems: 'stretch', gap: '8px' } }, ...kids);
  const settingsCol = (): Node => h('div', { class: 'dcol c2' },
    grp('Lessons',
      toggle('Sound effects', s.sfx, (v) => { s.buzz ??= s.sfx; s.sfx = v; }),
      ...(desktop ? [] : [toggle('Vibration', s.buzz ?? s.sfx, (v) => { s.buzz = v; })]),
      toggle('Movement', s.motion, (v) => { s.motion = v; }),
      toggle('Snow, petals and leaves on the path', s.season !== false, (v) => { s.season = v; }),
      toggle('Pitch accent on words', s.pitch !== false, (v) => { s.pitch = v; }),
      col(h('span', null, 'Small letters over kanji'), h('div', { class: 'cz-furi', role: 'group', 'aria-label': 'Small letters over kanji' }, ...([['new', 'New kanji only'], ['all', 'Always'], ['none', 'Never']] as const).map(([v, name]) => h('button', { 'aria-pressed': String(s.furi === v), onclick: () => { s.furi = v; save(); meAgain(); } },
        h('span', { class: 'jp', lang: 'ja', 'aria-hidden': 'true' }, ...(['日', 'に', '本', 'ほん'].reduce<Node[]>((a, x, i, l) => { if (i % 2 === 0) a.push(v === 'none' || (v === 'new' && i < 2) ? document.createTextNode(x) : h('ruby', null, x, h('rt', null, l[i + 1]))); return a; }, []))), h('span', null, name)))),
        h('span', { class: 'hint' }, 'For the reader and the library.'))),
    grp('Study',
      h('div', { class: 'li', style: { flexDirection: 'column', alignItems: 'stretch', gap: '8px' } }, h('span', null, 'How often do you study?'),
        seg(s.rhythm, [['daily', 'Most days'], ['often', 'Weekly'], ['sometimes', 'When I can']], (v) => { s.rhythm = v; }),
        h('span', { class: 'hint' }, 'Less often means a little more review and fewer new things in each session, so it never piles up.')),
      h('div', { class: 'li', style: { flexDirection: 'column', alignItems: 'stretch', gap: '8px' } }, h('span', null, 'Daily reminder'),
        seg(s.remind, REMIND_TIMES, (v) => { s.remind = v; if (v >= 0) allowReminders().then(() => planReminders()); else planReminders(); }),
        h('span', { class: 'hint' }, 'One plain note. Never on a day you have already studied.')),
      toggle('Check my speaking', s.speech, (v) => { s.speech = v; }),
      ...(s.speech ? [toggle('Quiet mode: answer by keyboard only', !!s.quiet, (v) => { s.quiet = v; }), h('button', { class: 'li', onclick: micTest }, 'Test the microphone', ic('chev'))] : []),
      h('div', { class: 'li', style: { flexDirection: 'column', alignItems: 'stretch', gap: '8px' } }, h('span', null, 'Where do you write?'),
        seg(s.paper, [[false, 'On screen'], [true, 'On paper']], (v) => { s.paper = v; }),
        h('span', { class: 'hint' }, 'On paper: write in your notebook, then compare with the model and mark it yourself.')),
      ...(s.paper ? [] : [li('Writing check', seg(s.strict, [[false, 'Normal'], [true, 'Strict']], (v) => { s.strict = v; }))])),
    grp('Look',
      li('Theme', seg(s.theme, [['dark', 'Dark'], ['light', 'Light'], ['auto', 'Auto']], (v) => { s.theme = v; })),
      ...(s.theme === 'light' ? [] : [col(h('span', null, 'Dark paper'), pals(s.darkPal, DARK_PALS, (v) => { s.darkPal = v; }))]),
      ...(s.theme === 'dark' ? [] : [col(h('span', null, 'Light paper'), pals(s.lightPal, LIGHT_PALS, (v) => { s.lightPal = v; }))]),
      li('Text size', seg(s.text, [[0, 'A'], [1, 'A+'], [2, 'A++']], (v) => { s.text = v; })),
      h('div', { class: 'li', style: { flexDirection: 'column', alignItems: 'stretch', gap: '8px' } }, h('span', null, 'Pictures'), seg(s.simple, [[false, 'Paper-cut'], [true, 'Simple']], (v) => { s.simple = v; }),
        h('span', { class: 'hint' }, 'Simple drops the paper shadows and grain: flatter, and a little lighter on older phones.'))),
    grp('Phone and computer', syncRow(), transferRow()),
    h('div', { class: 'grp' }, h('span', null, 'Updates'), updateRows()),
    packaged ? h('div', { class: 'grp' }, h('span', null, 'Voices'), h('div', { class: 'list2' }, voicesCard(true))) : null,
    wide() ? grp('Keyboard',
      ...([['1 – 5', 'Today, Course, Practice, Shelf, Me'], ['1 – 9', 'Pick an answer'], ['Space', 'Play the sound'], ['Enter', 'Check, then next'], ['Esc', 'Leave the lesson'],
        ['N', 'Show or hide the notes beside a lesson'], ['Ctrl Z', 'Take back the last stroke'], ['Delete', 'Clear the writing square'], ['Arrows', 'Move around the kana chart']] as [string, string][])
        .map(([k, what]) => h('div', { class: 'li' }, h('span', null, what), h('kbd', null, k))))
      : null,
    h('button', { class: 'link c', onclick: () => levelCheck(S.started ? home : welcome, home) }, 'Take the level check'),
    wipe,
    h('p', { class: 'hint' }, `Your progress is kept on this ${DEVICE}, and in your own GitHub account if sync is on. Stroke order data: KanjiVG, by Ulrich Apel (CC BY-SA 3.0).`),
    dev.on ? devTools() : null,
    h('div', { class: 'grp' }, h('span', null, 'Sources'), h('div', { class: 'list2' }, h('p', { class: 'hint', style: { padding: '12px 16px' } },
      'The dictionary uses JMdict and KANJIDIC2, the property of the Electronic Dictionary Research and Development Group, used under their licence (Creative Commons Attribution-ShareAlike 4.0): edrdg.org. Stroke order from KanjiVG by Ulrich Apel (CC BY-SA 3.0). Words, Mika, Kenji and people without a name are recorded with the Microsoft Edge neural voices Nanami and Keita.'),
      voiceCredits())),
    versionLine());
  const cog = h('button', { class: 'x cog', 'aria-label': 'Settings', onclick: () => meSettings() }, ic('gear', ''));
  const meSettings = () => { meAgain = meSettings; const sc = [...document.querySelectorAll<HTMLElement>('#app .view, #app .view .pg')].map((e) => e.scrollTop), wy = window.scrollY; show(h('div', { class: 'pg mepg' }, h('div', { class: 'top' }, h('button', { class: 'x', 'aria-label': 'Back', onclick: me }, ic('back', '')), h('h2', null, 'Settings'), h('span', { class: 'sp' })), settingsCol()), tabs('me')); document.querySelectorAll<HTMLElement>('#app .view, #app .view .pg').forEach((e, i) => { e.scrollTop = sc[i] ?? 0; }); window.scrollTo(0, wy); };
  show(h('div', { class: 'pg mepg' },
    h('div', { class: 'dcol c1' }, ...profile(me, wide() ? null : cog), cando, h('span', { class: 'hint' }, 'Missing a day costs nothing. After a break, a short catch-up picks up where you left off.'), memoryMap(), progressRows(me)),
    wide() ? settingsCol() : null),
  tabs('me'));
}

/** Who lent each character their voice. The voice makers ask for this credit, so it must stay in the app. */
function voiceCredits() {
  return h('details', { class: 'credits' }, h('summary', null, 'The characters’ voices'),
    h('p', { class: 'hint' }, 'Made with AivisSpeech, VOICEVOX and Microsoft Edge neural voices.'),
    h('dl', null, ...Object.values(CASTVOICES).filter((c) => c.who.length).flatMap((c) => [h('dt', null, c.name), h('dd', { lang: 'ja' }, c.credit)])));
}

/* ---------- dev tools (unlocked with a secret code) ---------- */
/** Tapping the version five times shows a box for the dev-tools code. */
function versionLine() {
  let taps = 0;
  const box = h('div', { class: 'row', hidden: true });
  const input = h('input', { class: 'in', type: 'text', autocapitalize: 'none', autocomplete: 'off', spellcheck: 'false', placeholder: 'Code', 'aria-label': 'Code' }) as HTMLInputElement;
  const msg = h('p', { class: 'hint' });
  const go = () => { if (input.value.trim().toLowerCase() === DEV_CODE) { devOn(); sfx('done'); me(); } else { msg.textContent = 'That code is not right.'; sfx('bad'); } };
  input.addEventListener('keydown', (e) => { if ((e as KeyboardEvent).key === 'Enter') go(); });
  box.append(input, h('button', { class: 'btn ghost', onclick: go }, 'Unlock'));
  const v = h('p', { class: 'hint', onclick: () => { if (dev.on) return; if (++taps >= 5) { box.hidden = false; input.focus(); } } }, `Version ${__APP_VERSION__}`);
  return h('div', null, v, box, msg);
}
function devTools() {
  const btn = (t: string, fn: () => void) => h('button', { class: 'li', onclick: fn }, h('span', null, t));
  const jump = (n: number) => { devJump(n, STEP_KANA[n - 1] ?? ''); startStep(); };
  return h('div', { class: 'grp' }, h('span', null, 'Dev tools (sandbox)'), h('div', { class: 'list2' },
    h('div', { class: 'li' }, h('span', { class: 'hint' }, 'You are in a sandbox copy of your progress. Nothing here changes your real progress. Turning dev tools off puts you back exactly where you were.')),
    ...CHAPTERS.flatMap((c, ci) => c.steps.map((st, i) => { const n = STEPS.indexOf(st); return btn(`Open ${ci + 1}.${i + 1} · ${st.title}${n === S.step ? ' (current)' : ''}`, () => jump(n)); })),
    btn('Mark every chapter finished', () => { devJump(STEPS.length, STEP_KANA[STEPS.length - 1]); home(); }),
    btn('Teach every hiragana', () => { learnKana(ALL.map((k) => k.k)); me(); }),
    btn('Teach every katakana', () => { learnKana([...KALL, ...KMARKED.flat()].map((k) => k.k).concat([...'ャュョッー'])); me(); }),
    btn('Make everything due today', () => { const t = today(); for (const it of Object.values(S.items)) it.due = t; S.warmDay = 0; save(); home(); }),
    btn('Pretend I was away for 5 days', () => { const t = today(); for (const it of Object.values(S.items)) { it.last -= 5; it.due -= 5; } S.lastDay = t - 5; S.backDay = 0; save(); home(); }),
    h('button', { class: 'li', onclick: () => { devOff(); applySettings(); sfx('done'); home(); } }, h('b', null, 'Turn off dev tools and return to my progress'))));
}
