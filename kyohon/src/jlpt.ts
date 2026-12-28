/** JLPT practice tests, N5 to N1 (Practice tab). Each level's test opens once the course reaches the end of that level
 * (LEVEL_END in content.ts) and is built fresh every time from what the course taught in that level, in the JLPT's own
 * sections: kanji reading, writing in kanji, grammar, reading and listening (quick response). Like the real test it
 * shows a score per section and a pass mark: 60% overall and at least a third in every section. Nothing is graded into
 * memory and a missed question does not come back. */
import { h, ic, bigWord } from './ui';
import { show, runSession, Card } from './engine';
import { S, save, dev, today } from './store';
import { L, WORDS, GRAMMAR, STEPS, STEP_KANA, CHAPTERS, where, LEVEL_END, JLevel } from './data/content';
import { isKanji, hira } from './data/kana';
import { sayLine } from './audio';
import { shiru } from './shiru';
import { shuffle, pick, rl, playBtn, quizFor } from './cards';
import { wrongReadings, wrongSpellings } from './kanjiwords';
import VOCAB from './data/vocab.json';
import LIGHT from './data/light.json';
import CONVOS from './data/convos.json';
import { REUSE } from './reuse';

export const JLEVELS: JLevel[] = ['N5', 'N4', 'N3', 'N2', 'N1'];
const lastStep = (ch: number) => STEPS.indexOf(CHAPTERS[ch].steps.at(-1)!);
const firstStep = (ch: number) => where(STEPS.indexOf(CHAPTERS[ch].steps[0])).first;
/** The steps (0-based, end exclusive) each level covers. */
export const levelRange = (lv: JLevel): [number, number] => {
  const i = JLEVELS.indexOf(lv);
  return [i ? lastStep(LEVEL_END[JLEVELS[i - 1]]) + 1 : 0, lastStep(LEVEL_END[lv]) + 1];
};
/** The test opens when the learner has finished the level's last chapter. */
export const testOpenAt = (lv: JLevel) => lastStep(LEVEL_END[lv]);
export const testOpen = (lv: JLevel) => dev.on || S.step > testOpenAt(lv);

const strip = (s: string) => s.replace(/[。、？！\s]/g, '');
interface W { id: string; at: number }
const words = (): W[] => [...WORDS.map((w) => ({ id: w.id, at: w.step - 1 })), ...(VOCAB as W[])].filter((w) => L[w.id]);
/** A stretch of the course: steps from a up to (not including) b. */
export type Range = [number, number];
export type Tally = Record<string, [number, number]>;
export const newTally = (): Tally => Object.fromEntries(SECTIONS.map((s) => [s, [0, 0]])) as Tally;
/** Words of a stretch written with kanji that are all taught by its end. */
function kanjiWords([a, b]: Range): W[] {
  const known = new Set(STEP_KANA[b - 1]);
  const seen = new Set<string>();
  return words().filter((w) => {
    const t = strip(L[w.id].tts), k = strip(L[w.id].ja);
    if (w.at < a || w.at >= b || !/[㐀-鿿]/.test(t) || [...t].some((c) => isKanji(c) && !known.has(c)) || t === k || seen.has(t)) return false;
    seen.add(t); return true;
  });
}

export interface Q { sec: Sec; card: Card; right?: string; wrong?: string[]; /** Set when it was answered wrong. */ missed?: boolean; /** For the list after the test: the question, the answer, what it means. */ show?: [string, string]; item?: string }
type Sec = 'Words' | 'Kanji reading' | 'Writing in kanji' | 'Grammar' | 'Reading' | 'Listening';
export const SECTIONS: Sec[] = ['Words', 'Kanji reading', 'Writing in kanji', 'Grammar', 'Reading', 'Listening'];

/** Three wrong answers: the close ones, then others from the stretch. */
const fill = (close: string[], rest: string[], right: string) => [...new Set([...close, ...shuffle(rest)])].filter((x) => x !== right).slice(0, 3);
/** A four-choice question that records its own section's score. */
function four(sec: Sec, tally: Tally, o: { prompt: string; big?: () => Node; audio?: () => void; right: string; wrong: string[]; why: string; jp?: boolean; show?: [string, string]; item?: string }): Q {
  const q: Q = { sec, right: o.right, wrong: o.wrong, show: o.show, item: o.item, card: { tag: sec === 'Listening' ? 'listen' : 'read', practice: true, build(run, body) {
    const opts = shuffle([o.right, ...o.wrong]), grid = h('div', { class: 'opts one' });
    body.append(h('p', { class: 'ey' }, `${sec}`), h('p', { class: 'p' }, o.prompt));
    if (o.big) body.append(o.big());
    if (o.audio) { body.append(h('div', { class: 'row c' }, playBtn(o.audio))); o.audio(); }
    opts.forEach((t) => {
      const b = h('button', { class: `opt ${o.jp === false ? '' : 'jp'}`, lang: o.jp === false ? null : 'ja', onclick: () => {
        if (grid.classList.contains('done')) return;
        grid.classList.add('done'); const ok = t === o.right; b.classList.add(ok ? 'ok' : 'no');
        if (!ok) [...grid.children].find((x) => x.textContent === o.right)?.classList.add('ok');
        tally[sec][1]++; if (ok) tally[sec][0]++; else q.missed = true;
        run.answer(ok, `${ok ? 'Correct. ' : `It’s ${o.right}. `}${o.why}`);
      } }, t);
      grid.append(b);
    });
    body.append(grid);
    run.footer('Next', run.next, false);
  } } };
  return q;
}

/** Kanji reading: a word in kanji, four readings. */
export function readingQs(at: Range, n: number, tally: Tally): Q[] {
  const pool = kanjiWords(at);
  return pick(pool, n).map((w) => {
    const k = strip(L[w.id].ja), len = k.length;
    const near = pool.filter((x) => x.id !== w.id && Math.abs(strip(L[x.id].ja).length - len) <= 1 && strip(L[x.id].ja) !== k);
    return four('Kanji reading', tally, { prompt: 'How is the word in kanji read?', big: () => bigWord(strip(L[w.id].tts)),
      right: k, wrong: fill(wrongReadings(w.id, 3, pool.map((x) => x.id)), near.map((x) => strip(L[x.id].ja)), k), why: `${strip(L[w.id].tts)} (${k}): ${L[w.id].en}.`, item: `w:${w.id}`, show: [strip(L[w.id].tts), `${k}, ${L[w.id].en}`] });
  }).filter((q) => q.card);
}
/** Words: a word as the course writes it by then, four English meanings (used by the level check). */
export function wordQs([a, b]: Range, n: number, tally: Tally): Q[] {
  const known = new Set(STEP_KANA[b - 1]), pool = words().filter((w) => w.at >= a && w.at < b);
  return pick(pool, n).map((w) => {
    const t = strip(L[w.id].tts), k = strip(L[w.id].ja), show = [...t].every((c) => !isKanji(c) || known.has(c)) ? t : k;
    return four('Words', tally, { prompt: 'What does this mean?', big: () => bigWord(show), right: L[w.id].en,
      wrong: pick([...new Set(pool.map((x) => L[x.id].en))].filter((e) => e !== L[w.id].en), 3), why: `${show}${show === k ? '' : ` (${k})`}: ${L[w.id].en}.`, jp: false });
  });
}
/** Writing in kanji: a word in kana, four spellings; the wrong ones share a kanji with it where they can. */
function writingQs(at: Range, n: number, tally: Tally): Q[] {
  const pool = kanjiWords(at);
  return pick(pool, n).map((w) => {
    const t = strip(L[w.id].tts), others = pool.filter((x) => x.id !== w.id && strip(L[x.id].tts) !== t);
    const wrong = fill(wrongSpellings(w.id, 3, pool.map((x) => x.id)), others.map((x) => strip(L[x.id].tts)), t);
    return four('Writing in kanji', tally, { prompt: 'Which is the right way to write this word?', big: () => bigWord(strip(L[w.id].ja)),
      right: t, wrong, why: `${strip(L[w.id].ja)} is written ${t}: ${L[w.id].en}.`, item: `w:${w.id}`, show: [t, `${strip(L[w.id].ja)}, ${L[w.id].en}`] });
  });
}
/** The chunk of an example that holds the grammar point: found from the kana in the point's title. */
function gapOf(gid: string, title: string, ex: string): number {
  const key = title.split(' · ').at(-1)!.split(/[/,]/)[0].split('…').map((x) => x.replace(/[()（）\s〜~]/g, '')).filter((x) => /^[ぁ-ゖァ-ヺー]+$/.test(x)).sort((a, b) => b.length - a.length)[0];
  if (!key || !L[ex] || L[ex].chunks.length < 3) return -1;
  const k = hira(key).slice(0, Math.min(3, key.length));
  return L[ex].chunks.findIndex((c) => hira(c[0]).includes(k));
}
/** Grammar: a sentence with the grammar point taken out, four chunks to fill it. With too few points in the stretch, it starts
 * from the earlier step `wider` instead. */
export function grammarQs([a, b]: Range, n: number, tally: Tally, wider?: number): Q[] {
  const light = new Set(LIGHT as string[]), firstAt = new Map<string, number>();
  STEPS.forEach((s, i) => s.items.forEach((x) => { if (x.startsWith('g:') && !firstAt.has(x)) firstAt.set(x, i); }));
  const cands = GRAMMAR.filter((g) => !light.has(g.id) && g.title.includes('…') && (firstAt.get(`g:${g.id}`) ?? -1) >= a && firstAt.get(`g:${g.id}`)! < b)
    .flatMap((g) => g.examples.map((ex) => ({ g, ex, at: gapOf(g.id, g.title, ex) })).filter((x) => x.at >= 0).slice(0, 2));
  const fillers = [...new Set(cands.map((x) => L[x.ex].chunks[x.at][0].replace(/[。、]/g, '')))];
  if (wider != null && wider < a && new Set(cands.map((x) => x.g.id)).size < n) return grammarQs([wider, b], n, tally);
  const used = new Set<string>();
  return shuffle(cands).filter((x) => !used.has(x.g.id) && used.add(x.g.id)).slice(0, n).map(({ g, ex, at }) => {
    const ch = L[ex].chunks, right = ch[at][0].replace(/[。、]/g, '');
    const sen = () => h('div', null, h('div', { class: 'gsen jp', lang: 'ja' }, ...ch.map((c, i) => (i === at ? h('b', null, `＿＿＿${c[0].match(/[。、]$/)?.[0] ?? ''}`) : `${c[0]} `))), h('p', { class: 'hint c' }, L[ex].en));
    return four('Grammar', tally, { prompt: 'Which fits in the gap?', big: sen, right, wrong: pick(fillers.filter((f) => f !== right && !right.includes(f) && !f.includes(right)), 3), why: `${g.title}. ${L[ex].en}`, item: `g:${g.id}`, show: [ch.map((c) => c[2] ?? c[0]).join(' '), `${g.title}. ${L[ex].en}`] });
  });
}
/** Reading: a short passage of the level and a question on it. */
function readingTextQs([a, b]: Range, n: number, tally: Tally): Q[] {
  return pick(REUSE.filter((e) => !e.w && e.q && e.at >= a && e.at < b), n).map((e) => four('Reading', tally, {
    prompt: `Read the passage. ${e.q}`, big: () => rl(e.id), right: e.a!, wrong: [...(e.no ?? [])], why: L[e.id].en, jp: false, show: [L[e.id].ja, `${e.q} ${e.a}`] }));
}
/** Listening: hear one thing someone says in a chapter conversation (no text) and pick what it means. */
export function listeningQs([a, b]: Range, n: number, tally: Tally): Q[] {
  const C = CONVOS as unknown as Record<string, { voice: 'm' | 'f'; turns: unknown[] }>;
  const inLv = Object.keys(C).filter((k) => { const ch = +k - 1; return ch < CHAPTERS.length && firstStep(ch) >= a && firstStep(ch) < b; });
  const said = inLv.flatMap((k) => C[k].turns.map((_, ti) => ({ id: `cv${k}_${ti}_p`, v: C[k].voice }))).filter((x) => L[x.id] && L[x.id].ja.length >= 6);
  const ens = [...new Set(said.map((x) => L[x.id].en))];
  return pick(said, n).map((x) => four('Listening', tally, { prompt: 'Listen. What did they say?', audio: () => sayLine(x.id, x.v), right: L[x.id].en,
    wrong: pick(ens.filter((e) => e !== L[x.id].en), 3), why: `${L[x.id].ja}`, jp: false, show: [L[x.id].ja, L[x.id].en] }));
}

const COUNTS: Record<Sec, number> = { Words: 0, 'Kanji reading': 6, 'Writing in kanji': 5, Grammar: 8, Reading: 3, Listening: 6 };
export function buildTest(lv: JLevel) {
  const tally = newTally(), at = levelRange(lv), i = JLEVELS.indexOf(lv);
  const qs = [...readingQs(at, COUNTS['Kanji reading'], tally), ...writingQs(at, COUNTS['Writing in kanji'], tally), ...grammarQs(at, COUNTS.Grammar, tally, i ? levelRange(JLEVELS[i - 1])[0] : 0),
    ...readingTextQs(at, COUNTS.Reading, tally), ...listeningQs(at, COUNTS.Listening, tally)];
  return { qs, tally };
}
/** Minutes suggested for the test, like the real one: a little longer for higher levels. */
const MINS: Record<JLevel, number> = { N5: 20, N4: 22, N3: 25, N2: 28, N1: 30 };
export const passed = (t: Record<string, [number, number]>) => {
  const got = SECTIONS.reduce((x, s) => x + t[s][0], 0), all = SECTIONS.reduce((x, s) => x + t[s][1], 0);
  return all > 0 && got / all >= 0.6 && SECTIONS.every((s) => !t[s][1] || t[s][0] / t[s][1] >= 1 / 3);
};

/** Best score per level, kept on the Me record. */
const bests = (): Record<string, number> => { try { return JSON.parse(S.me.jlpt ?? '{}'); } catch { return {}; } };
const top = (title: string, back: () => void) => h('div', { class: 'top' }, h('button', { class: 'x', 'aria-label': 'Back', onclick: back }, ic('back', '')), h('h2', null, title), h('span', { class: 'sp' }));
export function jlptHub(back: () => void) {
  const best = bests();
  show(top('JLPT practice tests', back), h('div', { class: 'pg' },
    h('p', { class: 'p' }, 'A practice test in the JLPT’s own sections: kanji reading, writing in kanji, grammar, reading and listening. Each level opens when the course finishes it, and every try is a new set of questions from what that level taught.'),
    h('p', { class: 'hint' }, 'Like the real test, you pass with 60% overall and at least a third of every section.'),
    ...JLEVELS.map((lv) => {
      const ok = testOpen(lv);
      return h('button', { class: 'rowcard', disabled: !ok, onclick: () => ok && startTest(lv, back) },
        h('span', { class: 'ib read', style: { fontSize: '1rem', fontWeight: '700' } }, lv),
        h('span', { class: 'tx' }, h('b', null, `${lv} practice test`), h('span', { class: 'hint' }, ok ? `${Object.values(COUNTS).reduce((a, b) => a + b)} questions · about ${MINS[lv]} min${best[lv] != null ? ` · best ${best[lv]}%` : ''}` : `Opens after chapter ${LEVEL_END[lv] + 1}`)),
        ok ? ic('chev', 'ico') : null);
    })));
}
function startTest(lv: JLevel, back: () => void) {
  const { qs, tally } = buildTest(lv), t0 = Date.now();
  runSession({ cards: qs.map((q) => q.card), noRetry: true, onExit: () => jlptHub(back), onDone: () => { const missed = qs.filter((q) => q.missed); soon(missed); results(lv, tally, Math.round((Date.now() - t0) / 60000), missed, back); } });
}
function results(lv: JLevel, t: Record<string, [number, number]>, mins: number, missed: Q[], back: () => void) {
  const got = SECTIONS.reduce((x, s) => x + t[s][0], 0), all = SECTIONS.reduce((x, s) => x + t[s][1], 0), pc = all ? Math.round((100 * got) / all) : 0, ok = passed(t);
  const best = bests();
  if (!(best[lv] >= pc)) { best[lv] = pc; S.me.jlpt = JSON.stringify(best); save(); }
  show(h('div', { class: 'pg' }, h('div', { class: 'mid' }, shiru(ok ? 'seal' : 'read', 150), h('p', { class: 'ey' }, `${lv} practice test`), h('h2', { class: 'lt' }, ok ? `Passed: ${pc}%` : `Not yet: ${pc}%`),
    h('p', { class: 'p muted' }, `${got} of ${all} right in ${mins} min (suggested ${MINS[lv]}).`),
    h('div', { class: 'card' }, ...SECTIONS.filter((s) => t[s][1]).map((s) => h('div', { class: 'row', style: { justifyContent: 'space-between', gap: '12px' } }, h('span', null, s), h('b', { style: { color: t[s][0] / t[s][1] < 1 / 3 ? 'var(--no, #b5482f)' : '' } }, `${t[s][0]} / ${t[s][1]}`)))),
    h('p', { class: 'hint' }, ok ? 'You would likely pass this level. Try again any time for a new set.' : 'A section under a third fails the real test even with a good total. The weakest section is the one to review.')),
    missed.length ? h('p', { class: 'ey' }, `What you missed · ${missed.length}`) : null,
    missed.length ? h('div', { class: 'list2' }, ...missed.map((q) => h('div', { class: 'li miss' }, h('span', { class: 'hint' }, q.sec), h('span', { class: 'jp', lang: 'ja' }, q.show![0]), h('span', { class: 'p' }, q.show![1])))) : null,
    missed.some((q) => q.item) ? h('p', { class: 'hint' }, 'The words and grammar here also come back in your next warm-up.') : null),
  h('div', { class: 'ft' }, missed.length ? h('button', { class: 'btn', onclick: () => practiseMissed(missed, () => results(lv, t, mins, missed, back)) }, 'Practise what I missed') : null, h('button', { class: missed.length ? 'btn ghost' : 'btn', onclick: () => jlptHub(back) }, 'Done')));
}
/** What was missed is most in need of a review, so it is due today. */
function soon(missed: Q[]) { for (const q of missed) { const it = q.item && S.items[q.item]; if (it) { it.due = today(); it.s = Math.max(1, Math.min(it.s / 2, (today() - it.last) / 3)); } } save(); }
/** The missed questions once more, each word or grammar point also asked another way. A miss comes back until it is right. */
function practiseMissed(missed: Q[], back: () => void) {
  const other = missed.flatMap((q) => { const c = q.item && S.items[q.item] ? quizFor(q.item) : null; return c ? [{ ...c, item: undefined, practice: true }] : []; });
  runSession({ cards: [...missed.map((q) => q.card), ...shuffle(other)], onExit: back, onDone: back });
}
