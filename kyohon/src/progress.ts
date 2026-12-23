/** Progress tools on the Me page: JLPT readiness and planner, the can-do log, mistake patterns, testing out of a chapter,
 * and exporting what you have learned as an Anki word list. All worked out on the device from your own answers. */
import { h, ic } from './ui';
import { show, runSession, Card } from './engine';
import { S, save, today, recall, learnKana, grade } from './store';
import { STEP_ITEMS, STEPS, STEP_KANA, CHAPTERS, WORDS, PHRASES, L, where, grammar, LEVEL_END, JLevel } from './data/content';
import { JLEVELS, levelRange } from './jlpt';
import { KANJI, isKanji } from './data/kana';
import { quizFor, shuffle } from './cards';
import { slipTarget } from './gym';
import { soundLab } from './listen';
import { situations, typing } from './speak';
import { saveText } from './transfer';
import { beyond, beyondSub } from './beyond';
import { shiruRow } from './shiru';

const top = (title: string, back: () => void) => h('div', { class: 'top' }, h('button', { class: 'x', 'aria-label': 'Back', onclick: back }, ic('back', '')), h('h2', null, title), h('span', { class: 'sp' }));
const chStart = (ch: number) => where(STEPS.indexOf(CHAPTERS[ch].steps[0])).first;
const chEnd = (ch: number) => chStart(ch) + CHAPTERS[ch].steps.length;
/** The level the learner is working on now. */
const levelNow = (): JLevel => JLEVELS.find((l) => S.step < levelRange(l)[1]) ?? 'N1';
const uniq = (a: string[]) => [...new Set(a)];
const levelItems = (lv: JLevel) => uniq(STEP_ITEMS.slice(...levelRange(lv)).flat());
/** How much of a group you would recall today: met items count by their recall chance, unmet ones as zero. */
const ready = (ids: string[]) => (ids.length ? ids.reduce((a, id) => a + (S.items[id] ? recall(S.items[id]) : 0), 0) / ids.length : 0);
const pct = (x: number) => `${Math.round(100 * x)}%`;
const bar = (name: string, x: number, sub: string) => h('div', { class: 'rbar' }, h('div', { class: 'row', style: { justifyContent: 'space-between' } }, h('span', null, name), h('b', null, pct(x))),
  h('div', { class: 'prog' }, h('i', { style: { width: pct(x) } })), h('span', { class: 'hint' }, sub));

/** JLPT dates from a day on: the first Sunday of July and of December. */
export function jlptDates(n = 3, from = new Date()) {
  const out: string[] = [];
  for (let y = from.getFullYear(); out.length < n; y++) for (const m of [6, 11]) {
    const d = new Date(y, m, 1); d.setDate(1 + ((7 - d.getDay()) % 7));
    if (d > from && out.length < n) out.push(`${y}-${String(m + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`);
  }
  return out;
}
const nice = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

/* ---------- pace ---------- */
/** Each step also brings about 30 reviews on the days around it, at roughly ten seconds each. */
const REVIEW_MIN = 5;
/** Steps left before the end of a level, and the study minutes in them (lessons and the reviews they bring). */
export function leftTo(lv: JLevel, from = S.step) {
  const steps = STEPS.slice(from, levelRange(lv)[1]);
  return { steps: steps.length, mins: steps.reduce((n, s) => n + s.mins + REVIEW_MIN, 0) };
}
/** A length of time in plain words: "about 8 months", "about 11 years". */
export function span(days: number) {
  if (days < 14) return `about ${Math.max(1, Math.round(days))} day${Math.round(days) > 1 ? 's' : ''}`;
  if (days < 60) return `about ${Math.round(days / 7)} weeks`;
  if (days < 700) return `about ${Math.round(days / 30.4)} months`;
  const y = Math.round(days / 182.6) / 2;
  return `about ${Math.floor(y)}${y % 1 ? '½' : ''} years`;
}
/** Steps a day over the last four weeks, or null before there is a week to go on. */
export function realPace(now = today()) {
  const days = S.stepDays.filter((d) => now - d < 28); if (!days.length) return null;
  const since = Math.min(28, now - Math.min(...S.stepDays) + 1);
  return since < 7 ? null : days.length / since;
}
const PACES = [0.5, 1, 2, 3, 5];
const paceName = (p: number) => (p === 0.5 ? 'one step every other day' : `${p === 1 ? 'one' : p === 2 ? 'two' : p === 3 ? 'three' : p === 5 ? 'five' : p} step${p === 1 ? '' : 's'} a day`);
/** One line for the Course page: how long the level being shown takes. */
export function paceLine(lv: JLevel) {
  const [a, b] = levelRange(lv), n = leftTo(lv, Math.max(a, S.step)).steps;
  return n <= 0 ? `${lv} is finished` : `${lv}: ${n.toLocaleString()} ${S.step > a ? 'steps left' : 'steps'}, ${span(n / S.pace)} at ${paceName(S.pace)}`;
}
function paceCard(redraw: () => void) {
  const real = realPace(), month = (days: number) => new Date(Date.now() + days * 86400000).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
  const now = JLEVELS.indexOf(levelNow()), day = leftTo('N1'), mins = day.steps ? Math.round((day.mins / day.steps) * S.pace / 5) * 5 : 0;
  if (!day.steps) return null;
  return h('div', { class: 'card', style: { gap: '10px' } }, h('b', null, 'How long it takes'),
    h('span', { class: 'hint' }, 'Steps a day'),
    h('div', { class: 'seg', role: 'group', 'aria-label': 'Steps a day' }, ...PACES.map((p) => h('button', { 'aria-pressed': String(p === S.pace), onclick: () => { S.pace = p; save(); redraw(); } }, p === 0.5 ? '½' : String(p)))),
    h('p', { class: 'p' }, `At ${paceName(S.pace)}, about ${mins} minutes a day with review, you finish:`),
    h('div', { class: 'list2 plist' }, ...JLEVELS.slice(now).map((lv) => { const d = leftTo(lv).steps / S.pace; return h('div', { class: 'li' }, h('b', null, lv), h('span', null, month(d)), h('span', { class: 'hint' }, span(d))); })),
    h('span', { class: 'hint' }, real == null ? 'Shirube compares this with your real pace once you have studied for a week.' : `Your real pace over the last four weeks: ${real >= 0.95 ? real.toFixed(1).replace('.0', '') + ' steps a day' : `${(real * 7).toFixed(0)} step${Math.round(real * 7) === 1 ? '' : 's'} a week`}.`),
    h('span', { class: 'hint' }, 'The whole course is long because N1 is long: roughly 10,000 words and 2,000 kanji. Everyday conversation comes much earlier, around the end of N4.'));
}

/* ---------- JLPT readiness and planner ---------- */
let shown: JLevel | null = null;
export function jlpt(back: () => void) {
  const lv = shown ?? levelNow(), redraw = () => { const y = document.querySelector('.view .pg')?.scrollTop ?? 0; jlpt(back); const pg = document.querySelector('.view .pg'); if (pg) pg.scrollTop = y; };
  const ids = levelItems(lv), [a, b] = levelRange(lv);
  const words = ids.filter((i) => i.startsWith('w:') || i.startsWith('p:')), kanji = ids.filter((i) => i.startsWith('k:') && isKanji(i.slice(2))), gram = ids.filter((i) => i.startsWith('g:'));
  const met = (x: string[]) => `${x.filter((i) => S.items[i]).length.toLocaleString()} of ${x.length.toLocaleString()} met`, n = Math.max(0, Math.min(b, S.step) - a);
  show(top('JLPT readiness', () => { shown = null; back(); }), h('div', { class: 'pg' },
    h('p', { class: 'p' }, 'The Japanese-Language Proficiency Test runs twice a year, from N5 (the first level) to N1. Here is how close you are, and what pace gets you there.'),
    h('div', { class: 'seg', role: 'group', 'aria-label': 'Level' }, ...JLEVELS.map((l) => h('button', { 'aria-pressed': String(l === lv), onclick: () => { shown = l; redraw(); } }, l))),
    h('div', { class: 'card', style: { gap: '10px' } }, h('b', null, `JLPT ${lv}`),
      bar('Course covered', n / (b - a), `${n.toLocaleString()} of ${(b - a).toLocaleString()} steps · chapters ${where(a).ch + 1} to ${LEVEL_END[lv] + 1}`),
      bar('Words and phrases', ready(words), met(words)), bar('Kanji', ready(kanji), met(kanji)), bar('Grammar', ready(gram), met(gram)),
      h('span', { class: 'hint' }, 'Words, kanji and grammar show how much you would remember today, from your own answers. Review keeps them up.')),
    paceCard(redraw), planner(redraw)));
}
function planner(redraw: () => void) {
  const p = S.plan, set = (v: typeof S.plan) => { S.plan = v; save(); redraw(); };
  const lv = p?.level ?? levelNow(), next = jlptDates();
  // The first test after the level is finished at the chosen pace, with four weeks left for review.
  const fits = (l: JLevel) => jlptDates(1, new Date(Date.now() + (leftTo(l).steps / S.pace + 28) * 86400000))[0];
  const dates = [...new Set([...next, fits(lv), ...(p ? [p.date] : [])])].sort();
  const pick = h('div', { class: 'card', style: { gap: '10px' } }, h('b', null, 'Plan for a test date'),
    h('div', { class: 'seg', role: 'group', 'aria-label': 'Test level' }, ...JLEVELS.map((l) => h('button', { 'aria-pressed': String(l === lv), onclick: () => set({ level: l, date: fits(l) }) }, l))),
    h('div', { class: 'list2 plist' }, ...dates.map((d) => h('button', { class: 'li', 'aria-pressed': String(p?.date === d), onclick: () => set({ level: lv, date: d }) }, h('span', null, nice(d)),
      h('span', { class: 'hint' }, d === fits(lv) ? 'Fits your pace' : p?.date === d ? '' : 'Pick'), p?.date === d ? ic('check', 'ico') : null))),
    p ? h('button', { class: 'link c', onclick: () => set(null) }, 'Clear the plan') : null,
    h('span', { class: 'hint' }, 'Registration usually closes about three months before. Check the official site for your country.'));
  if (!p) return pick;
  const left = leftTo(p.level), days = Math.round((new Date(`${p.date}T12:00:00`).getTime() - Date.now()) / 86400000);
  const studyDays = Math.max(1, days - 28), perDay = left.steps / studyDays, mins = Math.max(5, Math.round(left.mins / studyDays / 5) * 5);
  const rate = perDay >= 1 ? `${(Math.ceil(perDay * 2) / 2).toLocaleString()} steps a day` : `${Math.ceil(perDay * 7)} step${Math.ceil(perDay * 7) === 1 ? '' : 's'} a week`;
  const msg = left.steps === 0 ? `You have finished the ${p.level} chapters. Use the last weeks for review, the practice test and real-speed listening.`
    : days < 28 ? 'The test is close. Focus on review and the practice test rather than new chapters.'
    : `${left.steps.toLocaleString()} steps to go and ${span(days).replace('about ', '')} left. Keeping the last four weeks for review, that is ${rate}: roughly ${mins > 90 ? `${Math.round(mins / 60)} hours` : `${mins} minutes`} a day.${mins > 90 ? ` That is more than most people keep up. At your pace, ${nice(fits(p.level))} is the first date that fits.` : ''}`;
  return h('div', null, pick, h('div', { class: 'card main', style: { gap: '6px', marginTop: '12px' } }, h('span', { class: 'ey' }, `${p.level} · ${nice(p.date)}`), h('p', { class: 'p' }, msg)));
}

/* ---------- can-do log ---------- */
export function canDo(back: () => void) {
  const rows = CHAPTERS.map((c, i) => ({ c, i, done: S.step >= chEnd(i) })).filter((r) => r.done || r.i === where(Math.min(S.step, STEPS.length - 1)).ch);
  const real = Object.keys(S.cando).length;
  show(top('What I can do', back), h('div', { class: 'pg' },
    h('p', { class: 'p' }, 'Each chapter ends with something you can now do in Japanese. When you do it for real, with a person, a shop or a sign, mark it. That is the progress that counts.'),
    h('div', { class: 'card' }, h('b', null, `${rows.filter((r) => r.done).length} things learned · ${real} done for real`)),
    h('div', { class: 'list2 plist' }, ...rows.reverse().map(({ c, i, done }) => {
      const day = S.cando[i];
      return h('div', { class: 'li cando' }, h('span', { class: 'tx' }, h('b', null, `I can ${c.can}.`), h('span', { class: 'hint' }, done ? `Chapter ${i + 1} · ${c.title}${day ? ` · done for real ${new Date(day * 86400000).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}` : ''}` : `Chapter ${i + 1}, in progress`)),
        done ? h('button', { class: `chip${day ? ' ok' : ''}`, 'aria-pressed': String(!!day), onclick: () => { if (day) delete S.cando[i]; else S.cando[i] = today(); save(); canDo(back); } }, day ? '✓ For real' : 'Did it for real') : null);
    }))));
}

/* ---------- mistake patterns ---------- */
const KIND_NAME: Record<string, string> = { hear: 'Hearing', type: 'Typing in kanji', speak: 'Speaking' };
function slipName(kind: string) {
  const t = slipTarget(kind); if (t) return t[0];
  const [k, v] = kind.split(':');
  if (k === 'type') return v === 'convert' ? 'Picking the kanji when typing' : 'Remembering which kanji a word uses';
  if (k === 'speak') return 'Answering out loud in situations';
  return `${KIND_NAME[k] ?? k}: ${v}`;
}
function slipGo(kind: string): (() => void) | null {
  const t = slipTarget(kind); if (t) return t[1];
  const k = kind.split(':')[0];
  return k === 'hear' ? soundLab : k === 'type' ? typing : k === 'speak' ? situations : null;
}
export function mistakes(back: () => void) {
  const now = today(), recent = (days: number[]) => days.filter((d) => now - d <= 30).length;
  const kinds = Object.entries(S.slips).map(([k, d]) => ({ k, n: recent(d), last: Math.max(...d) })).filter((x) => x.n > 0).sort((a, b) => b.n - a.n).slice(0, 8);
  const weakItems = Object.entries(S.items).filter(([, it]) => it.wrong >= 2).sort((a, b) => b[1].wrong - a[1].wrong).slice(0, 10);
  const name = (id: string) => { const [k, x] = id.split(':'); return k === 'k' ? x : k === 'g' ? grammar(x).title : L[x] ? `${L[x].ja} · ${L[x].en}` : id; };
  show(top('Mistake patterns', back), h('div', { class: 'pg' },
    h('p', { class: 'p' }, 'The kinds of mistake you have made most in the last 30 days, from the Practice tools, and the items that keep tripping you up in the course. Mistakes are how memory is built: this just shows where to aim.'),
    kinds.length ? h('div', { class: 'list2 plist' }, ...kinds.map(({ k, n }) => { const go = slipGo(k);
      return h('button', { class: 'li', disabled: !go, onclick: () => go?.() }, h('span', { class: 'tx' }, h('b', null, slipName(k)), h('span', { class: 'hint' }, `${n} time${n === 1 ? '' : 's'} this month`)), go ? h('span', { class: 'hint' }, 'Practise') : null); }))
      : h('div', { class: 'card' }, shiruRow('hold', h('span', { class: 'hint' }, 'Nothing yet. Mistakes in the Practice tools (form gym, clinic, sound lab, typing, situations) show up here.'))),
    weakItems.length ? h('p', { class: 'ey' }, 'Tricky items in the course') : null,
    weakItems.length ? h('div', { class: 'card' }, h('p', { class: 'jp', lang: 'ja', style: { lineHeight: '2' } }, weakItems.map(([id]) => name(id)).join('　/　')),
      h('span', { class: 'hint' }, 'These come back more often in your warm-up until they stick.')) : null));
}

/* ---------- test out of a chapter ---------- */
/** For learners who already know a chapter: a short test of everything it teaches. Pass with 85% and the chapter is marked done. */
export function testOut(ch: number, back: () => void, home: () => void) {
  const a = chStart(ch), b = chEnd(ch), ids = uniq(STEP_ITEMS.slice(a, b).flat());
  const cards = shuffle(ids.map((id) => quizFor(id)).filter((c): c is Card => !!c)).slice(0, 16);
  if (cards.length < 4) {
    show(top('Test out', back), h('div', { class: 'pg' }, h('p', { class: 'p' }, 'This chapter is mostly speaking and reading practice, so there is no quick test for it. Work through it at your own pace: the steps go fast if you know them.')));
    return;
  }
  show(top(`Test out of chapter ${ch + 1}`, back), h('div', { class: 'pg' },
    h('p', { class: 'p' }, `Already know “${CHAPTERS[ch].title}”? Answer ${cards.length} questions on what it teaches. With 85% or more the chapter is marked done and you move on. Anything you miss stays in your review.`),
    h('div', { class: 'ft' }, h('button', { class: 'btn', onclick: () => runSession({ cards, onExit: back, onDone: (st) => {
      const score = st.asked ? st.right / st.asked : 0, pass = score >= 0.85;
      if (pass) {
        for (const id of ids) if (!S.items[id]) grade(id, true);
        for (let s = a; s < b; s++) learnKana([...STEP_KANA[s]]);
        if (S.step < b) { S.step = b; S.pos = 0; }
        save();
      }
      show(h('div', { class: 'pg' }, h('div', { class: 'mid' }, h('p', { class: 'ey' }, 'Test out'), h('h2', { class: 'lt' }, `${pct(score)} correct`),
        h('p', { class: 'p muted' }, pass ? `Chapter ${ch + 1} is done. What you knew is in your review so it stays fresh.` : 'Not quite enough to skip. The chapter will go quickly where you know it, and slow down where you need it.'))),
      h('div', { class: 'ft' }, h('button', { class: 'btn', onclick: home }, pass ? 'On to the next chapter' : 'Back to the chapter')));
    } }) }, 'Start the test'))));
}

/* ---------- Anki / spreadsheet export ---------- */
const tsv = (rows: string[][]) => rows.map((r) => r.map((c) => c.replace(/[\t\n]/g, ' ')).join('\t')).join('\n') + '\n';
export function exportRows() {
  const rows: string[][] = [];
  for (const w of WORDS) if (S.items[`w:${w.id}`]) rows.push([L[w.id].ja, L[w.id].en, L[w.id].chunks.map((c) => c[1]).join(' '), 'shirube word']);
  for (const p of PHRASES) if (S.items[`p:${p.id}`]) rows.push([L[p.id].ja, L[p.id].en, L[p.id].chunks.map((c) => c[1]).join(' '), 'shirube phrase']);
  for (const k of KANJI) if (S.items[`k:${k.k}`]) rows.push([k.k, k.mean ?? '', k.r, 'shirube kanji']);
  for (const v of Object.values(S.saved)) rows.push([v.w, v.en, v.r, 'shirube saved']);
  return rows;
}
export function exporter(back: () => void) {
  const rows = exportRows(), msg = h('p', { class: 'hint', role: 'status' });
  const go = async (kind: 'anki' | 'csv') => {
    const day = new Date().toISOString().slice(0, 10);
    const text = kind === 'anki' ? '#separator:tab\n#html:false\n#columns:Japanese\tMeaning\tReading\tTags\n#tags column:4\n' + tsv(rows)
      : '﻿Japanese,Meaning,Reading,Tags\n' + rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(',')).join('\n') + '\n';
    const r = await saveText(text, `shirube-words-${day}.${kind === 'anki' ? 'txt' : 'csv'}`, kind === 'anki' ? 'txt' : 'csv');
    msg.textContent = r === 'saved' ? 'Saved.' : r === 'failed' ? 'The file could not be saved. Try again.' : '';
  };
  show(top('Export my words', back), h('div', { class: 'pg' },
    h('p', { class: 'p' }, `Everything you have met: ${rows.length} words, phrases, kanji and saved dictionary words, with meaning and reading.`),
    h('div', { class: 'card', style: { gap: '10px' } }, h('b', null, 'For Anki'),
      h('span', { class: 'hint' }, 'In Anki: File › Import, choose the file. It sets the columns and tags by itself; pick a Basic note type and a deck.'),
      h('button', { class: 'btn', disabled: !rows.length, onclick: () => go('anki') }, 'Save the Anki file')),
    h('div', { class: 'card', style: { gap: '10px' } }, h('b', null, 'For a spreadsheet'),
      h('span', { class: 'hint' }, 'A CSV file opens in Excel, Google Sheets or Numbers.'),
      h('button', { class: 'btn ghost', disabled: !rows.length, onclick: () => go('csv') }, 'Save a CSV file')),
    msg));
}

/** The rows on the Me page that open these tools. */
export function progressRows(back: () => void) {
  const row = (k: string, name: string, sub: string, go: () => void) => h('button', { class: 'rowcard', onclick: go }, h('span', { class: 'ib read jp', style: { fontSize: '1.2rem' } }, k), h('span', { class: 'tx' }, h('b', null, name), h('span', { class: 'hint' }, sub)), ic('chev', 'ico'));
  const now = levelNow();
  return h('div', { class: 'grp' }, h('span', null, 'Progress'), h('div', { class: 'list2 plist' },
    row('試', 'JLPT readiness', S.plan ? `${S.plan.level} on ${nice(S.plan.date)}` : `${now} ${pct(ready(levelItems(now)))} ready · how long it takes, and test dates`, () => jlpt(back)),
    row('能', 'What I can do', 'Chapter goals, and the ones you have done for real', () => canDo(back)),
    row('誤', 'Mistake patterns', 'Where your mistakes cluster, and what to practise', () => mistakes(back)),
    row('外', 'Beyond the app', beyondSub(), () => beyond(back)),
    row('送', 'Export my words', 'Anki or spreadsheet file of everything you have met', () => exporter(back))));
}
