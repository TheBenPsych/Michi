/** JLPT practice tests, N5 to N1 (Practice tab). Each level's test opens once the course reaches the end of that level
 * (LEVEL_END in content.ts) and is built fresh every time from what the course taught in that level, in the JLPT's own
 * sections: kanji reading, writing in kanji, grammar, reading and listening (quick response). Like the real test it
 * shows a score per section and a pass mark: 60% overall and at least a third in every section. Nothing is graded into
 * memory and a missed question does not come back. */
import { h, ic } from './ui';
import { show, runSession, Card } from './engine';
import { S, save, dev } from './store';
import { L, WORDS, GRAMMAR, STEPS, STEP_KANA, CHAPTERS, where, LEVEL_END, JLevel } from './data/content';
import { isKanji, hira } from './data/kana';
import { sayLine } from './audio';
import { shuffle, pick, rl, playBtn } from './cards';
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
/** Words of the level written with kanji that are all taught by the level's end. */
function kanjiWords(lv: JLevel): W[] {
  const [a, b] = levelRange(lv), known = new Set(STEP_KANA[b - 1]);
  const seen = new Set<string>();
  return words().filter((w) => {
    const t = strip(L[w.id].tts), k = strip(L[w.id].ja);
    if (w.at < a || w.at >= b || !/[㐀-鿿]/.test(t) || [...t].some((c) => isKanji(c) && !known.has(c)) || t === k || seen.has(t)) return false;
    seen.add(t); return true;
  });
}

interface Q { sec: Sec; card: Card; right?: string; wrong?: string[] }
type Sec = 'Kanji reading' | 'Writing in kanji' | 'Grammar' | 'Reading' | 'Listening';
export const SECTIONS: Sec[] = ['Kanji reading', 'Writing in kanji', 'Grammar', 'Reading', 'Listening'];

/** A four-choice question that records its own section's score. */
function four(sec: Sec, tally: Record<string, [number, number]>, o: { prompt: string; big?: () => Node; audio?: () => void; right: string; wrong: string[]; why: string; jp?: boolean }): Q {
  return { sec, right: o.right, wrong: o.wrong, card: { tag: sec === 'Listening' ? 'listen' : 'read', practice: true, build(run, body) {
    const opts = shuffle([o.right, ...o.wrong]), grid = h('div', { class: 'opts one' });
    body.append(h('p', { class: 'ey' }, `${sec}`), h('p', { class: 'p' }, o.prompt));
    if (o.big) body.append(o.big());
    if (o.audio) { body.append(h('div', { class: 'row c' }, playBtn(o.audio))); o.audio(); }
    opts.forEach((t) => {
      const b = h('button', { class: `opt ${o.jp === false ? '' : 'jp'}`, lang: o.jp === false ? null : 'ja', onclick: () => {
        if (grid.classList.contains('done')) return;
        grid.classList.add('done'); const ok = t === o.right; b.classList.add(ok ? 'ok' : 'no');
        if (!ok) [...grid.children].find((x) => x.textContent === o.right)?.classList.add('ok');
        tally[sec][1]++; if (ok) tally[sec][0]++;
        run.answer(ok, `${ok ? 'Correct. ' : `It’s ${o.right}. `}${o.why}`);
      } }, t);
      grid.append(b);
    });
    body.append(grid);
    run.footer('Next', run.next, false);
  } } };
}

/** Kanji reading: a word in kanji, four readings. */
function readingQs(lv: JLevel, n: number, tally: Record<string, [number, number]>): Q[] {
  const pool = kanjiWords(lv);
  return pick(pool, n).map((w) => {
    const k = strip(L[w.id].ja), len = k.length;
    const near = pool.filter((x) => x.id !== w.id && Math.abs(strip(L[x.id].ja).length - len) <= 1 && strip(L[x.id].ja) !== k);
    return four('Kanji reading', tally, { prompt: 'How is the word in kanji read?', big: () => h('div', { class: 'kbig jp two', lang: 'ja' }, strip(L[w.id].tts)),
      right: k, wrong: pick([...new Set(near.map((x) => strip(L[x.id].ja)))], 3), why: `${strip(L[w.id].tts)} (${k}): ${L[w.id].en}.` });
  }).filter((q) => q.card);
}
/** Writing in kanji: a word in kana, four spellings; the wrong ones share a kanji with it where they can. */
function writingQs(lv: JLevel, n: number, tally: Record<string, [number, number]>): Q[] {
  const pool = kanjiWords(lv);
  return pick(pool, n).map((w) => {
    const t = strip(L[w.id].tts), others = pool.filter((x) => x.id !== w.id && strip(L[x.id].tts) !== t);
    const share = others.filter((x) => [...strip(L[x.id].tts)].some((c) => isKanji(c) && t.includes(c)));
    const wrong = [...new Set([...shuffle(share), ...shuffle(others)].map((x) => strip(L[x.id].tts)))].slice(0, 3);
    return four('Writing in kanji', tally, { prompt: 'Which is the right way to write this word?', big: () => h('div', { class: 'kbig jp two', lang: 'ja' }, strip(L[w.id].ja)),
      right: t, wrong, why: `${strip(L[w.id].ja)} is written ${t}: ${L[w.id].en}.` });
  });
}
/** The chunk of an example that holds the grammar point: found from the kana in the point's title. */
function gapOf(gid: string, title: string, ex: string): number {
  const key = title.split(' · ').at(-1)!.split(/[/,]/)[0].split('…').map((x) => x.replace(/[()（）\s〜~]/g, '')).filter((x) => /^[ぁ-ゖァ-ヺー]+$/.test(x)).sort((a, b) => b.length - a.length)[0];
  if (!key || !L[ex] || L[ex].chunks.length < 3) return -1;
  const k = hira(key).slice(0, Math.min(3, key.length));
  return L[ex].chunks.findIndex((c) => hira(c[0]).includes(k));
}
/** Grammar: a sentence with the grammar point taken out, four chunks to fill it. */
function grammarQs(lv: JLevel, n: number, tally: Record<string, [number, number]>, wide = false): Q[] {
  const i = JLEVELS.indexOf(lv), [a, b] = [levelRange(wide && i ? JLEVELS[i - 1] : lv)[0], levelRange(lv)[1]], light = new Set(LIGHT as string[]), firstAt = new Map<string, number>();
  STEPS.forEach((s, i) => s.items.forEach((x) => { if (x.startsWith('g:') && !firstAt.has(x)) firstAt.set(x, i); }));
  const cands = GRAMMAR.filter((g) => !light.has(g.id) && g.title.includes('…') && (firstAt.get(`g:${g.id}`) ?? -1) >= a && firstAt.get(`g:${g.id}`)! < b)
    .flatMap((g) => g.examples.map((ex) => ({ g, ex, at: gapOf(g.id, g.title, ex) })).filter((x) => x.at >= 0).slice(0, 2));
  const fillers = [...new Set(cands.map((x) => L[x.ex].chunks[x.at][0].replace(/[。、]/g, '')))];
  if (!wide && new Set(cands.map((x) => x.g.id)).size < n) return grammarQs(lv, n, tally, true);
  const used = new Set<string>();
  return shuffle(cands).filter((x) => !used.has(x.g.id) && used.add(x.g.id)).slice(0, n).map(({ g, ex, at }) => {
    const ch = L[ex].chunks, right = ch[at][0].replace(/[。、]/g, '');
    const sen = () => h('div', null, h('div', { class: 'gsen jp', lang: 'ja' }, ...ch.map((c, i) => (i === at ? h('b', null, `＿＿＿${c[0].match(/[。、]$/)?.[0] ?? ''}`) : `${c[0]} `))), h('p', { class: 'hint c' }, L[ex].en));
    return four('Grammar', tally, { prompt: 'Which fits in the gap?', big: sen, right, wrong: pick(fillers.filter((f) => f !== right && !right.includes(f) && !f.includes(right)), 3), why: `${g.title}. ${L[ex].en}` });
  });
}
/** Reading: a short passage of the level and a question on it. */
function readingTextQs(lv: JLevel, n: number, tally: Record<string, [number, number]>): Q[] {
  const [a, b] = levelRange(lv);
  return pick(REUSE.filter((e) => !e.w && e.q && e.at >= a && e.at < b), n).map((e) => four('Reading', tally, {
    prompt: `Read the passage. ${e.q}`, big: () => rl(e.id), right: e.a!, wrong: [...(e.no ?? [])], why: L[e.id].en, jp: false }));
}
/** Listening: hear one thing someone says in a chapter conversation (no text) and pick what it means. */
function listeningQs(lv: JLevel, n: number, tally: Record<string, [number, number]>): Q[] {
  const [a, b] = levelRange(lv), C = CONVOS as unknown as Record<string, { voice: 'm' | 'f'; turns: unknown[] }>;
  const inLv = Object.keys(C).filter((k) => { const ch = +k - 1; return ch < CHAPTERS.length && firstStep(ch) >= a && firstStep(ch) < b; });
  const said = inLv.flatMap((k) => C[k].turns.map((_, ti) => ({ id: `cv${k}_${ti}_p`, v: C[k].voice }))).filter((x) => L[x.id] && L[x.id].ja.length >= 6);
  const ens = [...new Set(said.map((x) => L[x.id].en))];
  return pick(said, n).map((x) => four('Listening', tally, { prompt: 'Listen. What did they say?', audio: () => sayLine(x.id, x.v), right: L[x.id].en,
    wrong: pick(ens.filter((e) => e !== L[x.id].en), 3), why: `${L[x.id].ja}`, jp: false }));
}

const COUNTS: Record<Sec, number> = { 'Kanji reading': 6, 'Writing in kanji': 5, Grammar: 8, Reading: 3, Listening: 6 };
export function buildTest(lv: JLevel) {
  const tally = Object.fromEntries(SECTIONS.map((s) => [s, [0, 0]])) as Record<string, [number, number]>;
  const qs = [...readingQs(lv, COUNTS['Kanji reading'], tally), ...writingQs(lv, COUNTS['Writing in kanji'], tally), ...grammarQs(lv, COUNTS.Grammar, tally),
    ...readingTextQs(lv, COUNTS.Reading, tally), ...listeningQs(lv, COUNTS.Listening, tally)];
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
  runSession({ cards: qs.map((q) => q.card), noRetry: true, onExit: () => jlptHub(back), onDone: () => results(lv, tally, Math.round((Date.now() - t0) / 60000), back) });
}
function results(lv: JLevel, t: Record<string, [number, number]>, mins: number, back: () => void) {
  const got = SECTIONS.reduce((x, s) => x + t[s][0], 0), all = SECTIONS.reduce((x, s) => x + t[s][1], 0), pc = all ? Math.round((100 * got) / all) : 0, ok = passed(t);
  const best = bests();
  if (!(best[lv] >= pc)) { best[lv] = pc; S.me.jlpt = JSON.stringify(best); save(); }
  show(h('div', { class: 'pg' }, h('div', { class: 'mid' }, h('p', { class: 'ey' }, `${lv} practice test`), h('h2', { class: 'lt' }, ok ? `Passed: ${pc}%` : `Not yet: ${pc}%`),
    h('p', { class: 'p muted' }, `${got} of ${all} right in ${mins} min (suggested ${MINS[lv]}).`),
    h('div', { class: 'card' }, ...SECTIONS.filter((s) => t[s][1]).map((s) => h('div', { class: 'row', style: { justifyContent: 'space-between', gap: '12px' } }, h('span', null, s), h('b', { style: { color: t[s][0] / t[s][1] < 1 / 3 ? 'var(--no, #b5482f)' : '' } }, `${t[s][0]} / ${t[s][1]}`)))),
    h('p', { class: 'hint' }, ok ? 'You would likely pass this level. Try again any time for a new set.' : 'A section under a third fails the real test even with a good total. The weakest section is the one to review.'))),
  h('div', { class: 'ft' }, h('button', { class: 'btn', onclick: () => jlptHub(back) }, 'Done')));
}
