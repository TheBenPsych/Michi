/** Words in kanji. Every kanji is taught alone first; from then on the words written with it are read, chosen and reviewed in
 * kanji too, in the lessons and in the warm-up. A word taught after its kanji shows them the first time it is met. One learned
 * in kana first comes back, up to three a step, once its last kanji is taught ("Words you know, now in kanji").
 * Item.kj marks the words the learner has seen in kanji: only those are asked that way. */
import { h, bigWord } from './ui';
import { Card } from './engine';
import { L, WORDS, STEP_KANA } from './data/content';
import { hira, isKanji } from './data/kana';
import { S, knows, save } from './store';
import { sayLine } from './audio';
import { answerBar, mark, sound, typeKana } from './answer';
import { choose, shuffle, Opt } from './cards';
import ALT from './data/altread.json';

const bare = (s: string) => s.replace(/[。、\s]/g, '');
const forms = new Map<string, string | null>();
/** How a word is written in kanji, or null when the course writes it in kana. */
export function kanjiOf(id: string): string | null {
  let f = forms.get(id);
  if (f === undefined) {
    const mixed = bare(L[id].chunks.map((c) => c[2] ?? c[0]).join('')), full = [mixed, bare(L[id].tts)].find((x) => [...x].some(isKanji));
    forms.set(id, (f = full ?? null));
  }
  return f;
}
/** The word in kanji, once the learner knows every kanji in it. */
export const inKanji = (id: string): string | null => { const k = kanjiOf(id); return k && [...k].every((c) => !isKanji(c) || knows(c)) ? k : null; };
/** The word in kanji when it is fair to ask it that way: they have seen it like this, or are about to meet it (meetWord). */
export const askKanji = (id: string): string | null => { const it = S.items[`w:${id}`]; return !it || it.kj ? inKanji(id) : null; };
/** Remember that this word has been shown in kanji. */
export function seenKanji(id: string) { const it = S.items[`w:${id}`]; if (it && !it.kj && inKanji(id)) { it.kj = 1; save(); } }
/** For feedback: 役人 (やくにん) when the kanji are known, the kana when not. */
export const named = (id: string) => { const k = inKanji(id); return k ? `${k} (${L[id].ja})` : L[id].ja; };

/** Every correct way to read a word written like this, in hiragana. */
const readings = (id: string) => [hira(bare(L[id].ja)), ...((ALT as Record<string, string[]>)[kanjiOf(id) ?? ''] ?? [])];
/** Whether a typed reading is right: the course's own, or another one the dictionary has. */
export function readingOk(id: string, typed: string): 'yes' | 'other' | 'no' {
  if (mark(id, [typed], false).ok) return 'yes';
  const t = sound(typeKana(typed, true));
  return readings(id).some((r) => sound(r) === t) ? 'other' : 'no';
}

/* ---------- wrong answers that look right ---------- */
const SMALLWORDS = new Set(['to', 'the', 'a', 'an', 'of', 'in', 'on', 'at', 'my', 'your', 'is', 'be', 'and', 'or', 'for', 'will', 'polite', 'one', 'something', 'someone']);
const sense = (id: string) => new Set(L[id].en.toLowerCase().match(/[a-z]+/g)?.filter((w) => !SMALLWORDS.has(w)) ?? []);
/** Two words whose English says partly the same thing can't stand against each other. */
export const alikeSense = (a: string, b: string) => { const x = sense(a); return L[a].en === L[b].en || [...sense(b)].some((w) => x.has(w)); };
/** The kana a kanji spelling ends in: 食べます ends in べます. */
const tail = (k: string) => k.match(/[ぁ-ゖ]*$/)![0];
/** Words in kanji the learner can read (or the ones in `from`), nearest first: the same sound, then a shared kanji, then the same ending and length. */
function near(id: string, by: 'sound' | 'reading', from?: string[]): string[] {
  const k = kanjiOf(id)!, ja = L[id].ja, score = (x: string) => {
    const o = kanjiOf(x)!, shared = [...o].filter((c) => isKanji(c) && k.includes(c)).length;
    return (by === 'sound' && L[x].ja === ja ? 9 : 0) + shared * 3 + (tail(o) === tail(k) ? 2 : 0) - Math.abs([...o].length - [...k].length) - (by === 'reading' ? 1.5 * Math.abs([...L[x].ja].length - [...ja].length) : 0) + Math.random();
  };
  return (from ?? WORDS.map((w) => w.id)).filter((x) => x !== id && (from ? kanjiOf(x) : inKanji(x)) && kanjiOf(x) !== k).map((x) => [x, score(x)] as const).sort((a, b) => b[1] - a[1]).slice(0, 40).map(([x]) => x);
}
/** Wrong readings, never one the dictionary has for this word. The kana that show in the word stay the same in every choice, so they never give the answer away. */
export function wrongReadings(id: string, n = 2, from?: string[]): string[] {
  const k = kanjiOf(id)!, end = tail(k), head = k.match(/^[ぁ-ゖ]*/)![0], good = new Set(readings(id)), out: string[] = [], pool = near(id, 'reading', from);
  const count = (s: string) => [...s].filter(isKanji).length, long = [...L[id].ja].length;
  // First only words built the same way; then, for the first kanji, any reading that can stand before the same ending.
  for (const strict of [true, false]) for (const x of pool) {
    if (out.length === n) return out;
    const o = kanjiOf(x)!, oe = tail(o), r = bare(L[x].ja), same = oe === end;
    let w = same ? r : (oe && r.endsWith(oe) ? r.slice(0, -oe.length) : r) + end;
    if (head && !w.startsWith(head)) w = head + w;
    if (strict && ((!same && count(o) !== count(k)) || Math.abs([...w].length - long) > (long < 5 ? 1 : 2))) continue;
    if (!same && /っ$/.test(w.slice(0, w.length - end.length))) continue;
    if (!good.has(hira(w)) && !out.includes(w)) out.push(w);
  }
  return out;
}
export const wrongSpellings = (id: string, n = 2, from?: string[]): string[] => {
  const out: string[] = [];
  for (const x of near(id, 'sound', from)) { const k = kanjiOf(x)!; if (!alikeSense(id, x) && !out.includes(k)) out.push(k); if (out.length === n) break; }
  return out;
};
const wrongMeanings = (id: string) => near(id, 'sound').filter((x, i, a) => !alikeSense(id, x) && a.findIndex((y) => L[y].en === L[x].en) === i).slice(0, 2);

/* ---------- the cards ---------- */
interface Ask { /** Practice: nothing is recorded, and a miss just comes back. */ practice?: boolean }
const card = (id: string, tag: Card['tag'], form: Card['inKanji'], o: Ask, build: Card['build']): Card => ({ ...(o.practice ? { learn: `w:${id}`, practice: true } : { item: `w:${id}` }), tag, inKanji: form, build });
const answerOf = (id: string) => `${named(id)}: ${L[id].en}.`;
/** Four choices would crowd a phone: three, picked when the card opens, so only kanji known by then appear. */
const choice = (id: string, form: 'pick' | 'which' | 'mean', o: Ask, make: () => { prompt: string; big?: string; opts: Opt[]; delay?: boolean; audio?: () => void }): Card =>
  card(id, 'read', form, o, function (this: Card, run, body) {
    seenKanji(id); const m = make();
    choose({ item: this.item, tag: 'read', cols: 1, ok: `Correct. ${answerOf(id)}`, no: `It is ${answerOf(id)}`, ...m }).build.call(this, { ...run, answer(ok, msg, x) { if (form !== 'which') sayLine(id); run.answer(ok, msg, x); } }, body);
  });
/** See the word in kanji, choose how it is read. */
export const pickReading = (id: string, o: Ask = {}): Card => choice(id, 'pick', o, () => ({ prompt: 'How is this word read? Say it to yourself first.', big: kanjiOf(id)!, delay: true,
  opts: [{ jp: L[id].ja, ok: true }, ...wrongReadings(id).map((jp) => ({ jp }))] }));
/** Hear the word and see what it means, choose how it is written. */
export const pickSpelling = (id: string, o: Ask = {}): Card => choice(id, 'which', o, () => ({ prompt: `Which one is ${L[id].ja}, “${L[id].en}”?`, audio: () => sayLine(id),
  opts: [{ jp: kanjiOf(id)!, ok: true }, ...wrongSpellings(id).map((jp) => ({ jp }))] }));
/** See the word in kanji, choose what it means. */
export const pickMeaning = (id: string, o: Ask = {}): Card => choice(id, 'mean', o, () => ({ prompt: 'What does this word mean?', big: kanjiOf(id)!,
  opts: [{ label: L[id].en, ok: true }, ...wrongMeanings(id).map((x) => ({ label: L[x].en }))] }));
/** See the word in kanji, type how it is read. */
export const typeReading = (id: string, o: Ask = {}): Card => card(id, 'read', 'type', o, function (this: Card, run, body) {
  seenKanji(id);
  const slot = h('div', { class: 'slot' });
  const bar = answerBar({ keys: true, expect: L[id].heard, onInput: (on) => run.enable(on), onAnswer([t]) {
    if ([...t].some(isKanji)) { slot.replaceChildren(h('p', { class: 'hint c', role: 'status' }, 'Write how it sounds, in kana. Tap the answer to change it.')); return; }
    const r = readingOk(id, t); bar.off(); slot.replaceChildren(); sayLine(id);
    run.answer(r !== 'no', r === 'other' ? `${typeKana(t, true)} is another way to read it. Here it is ${L[id].ja}: ${L[id].en}.` : r === 'yes' ? `Correct. ${answerOf(id)}` : `It is read ${L[id].ja}: ${L[id].en}.`, { undo: r === 'no' });
  } });
  body.append(h('p', { class: 'ey' }, 'Read the kanji'), h('p', { class: 'p' }, `${this.practice ? 'Practice. ' : ''}How is this word read? Type it in kana.`), bigWord(kanjiOf(id)!), slot, bar.el);
  run.footer('Check', bar.submit, false);
});
/** One graded question on a word in kanji, for the warm-up and practice. */
export const kanjiQuiz = (id: string): Card => shuffle([typeReading, pickSpelling, pickMeaning])[0](id);

/* ---------- words learned in kana, now in kanji ---------- */
const firstAt = new Map<string, number>();
STEP_KANA.forEach((ks, n) => { for (const c of ks) if (!firstAt.has(c)) firstAt.set(c, n); });
/** The step (0-based) after which a word can be written in kanji, or null when it never can. */
const readyAt = (id: string): number | null => { const k = kanjiOf(id); if (!k) return null; const at = [...k].filter(isKanji).map((c) => firstAt.get(c) ?? Infinity); return Math.max(...at) === Infinity ? null : Math.max(...at); };
export const PER_STEP = 3;
/** Which words come back in kanji in which step, and the step where each word is first shown in kanji. */
export const NOW_IN_KANJI = new Map<number, string[]>(), shownAt = new Map<string, number>();
{
  const due = new Map<number, string[]>();
  for (const w of WORDS) { const at = readyAt(w.id), met = w.step - 1; if (at == null) continue; if (at < met) shownAt.set(w.id, met); else due.set(at, [...(due.get(at) ?? []), w.id]); }
  const queue: string[] = [];
  for (let n = 0; n < STEP_KANA.length; n++) {
    queue.push(...(due.get(n) ?? []));
    const now = queue.splice(0, PER_STEP);
    if (now.length) { NOW_IN_KANJI.set(n, now); for (const id of now) shownAt.set(id, n); }
  }
}
const meetInKanji = (ids: string[]): Card => ({ tag: 'read', inKanji: 'meet', build(run, body) {
  ids.forEach(seenKanji);
  body.append(h('p', { class: 'ey' }, 'Words you know, now in kanji'), h('p', { class: 'p' }, ids.length > 1 ? 'You know every kanji in these words now. Tap each one to hear it, and read it aloud.' : 'You know every kanji in this word now. Tap it to hear it, and read it aloud.'),
    h('div', { class: 'kjs' }, ...ids.map((id) => h('button', { class: 'card kjw', onclick: () => sayLine(id) }, h('span', { class: 'jp kj', lang: 'ja' }, kanjiOf(id)!), h('span', { class: 'jp', lang: 'ja' }, L[id].ja), h('span', { class: 'hint' }, L[id].en)))));
  if (ids.length === 1) sayLine(ids[0]);
  run.footer('I read them', run.next);
} });
/** The words of step n that can be read in kanji from now on: see them, practise reading them, then a check. */
export function kanjiWordCards(n: number): Card[] {
  const ids = NOW_IN_KANJI.get(n); if (!ids) return [];
  return [meetInKanji(ids), ...shuffle(ids).map((id) => pickReading(id, { practice: true })), ...shuffle(ids).map((id, i) => (i % 2 ? pickSpelling(id) : typeReading(id)))];
}
/** Puts words in kanji into a step: every second word heard and typed is read from its kanji instead, when the learner has seen them. */
export function withKanji(cards: Card[], n: number): Card[] {
  let k = 0;
  const known = (id: string) => { const at = shownAt.get(id); return at != null && (at < n || (at === n && !NOW_IN_KANJI.get(n)?.includes(id))); };
  return [...cards.map((c) => { const id = c.typed === 'dictate' && c.item?.startsWith('w:') && !c.practice ? c.item.slice(2) : ''; return id && known(id) && k++ % 2 === 0 ? typeReading(id) : c; }), ...kanjiWordCards(n)];
}
