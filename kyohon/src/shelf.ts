/** The Shelf tab: the full offline dictionary, every grammar note and kanji met so far, and the reader for any Japanese text. */
import { h, ic, clear } from './ui';
import { show, runSession, Card } from './engine';
import { S, save, knows, meet, today, Saved, From } from './store';
import { GRAMMAR, STEP_ITEMS, where, L, WORDS, PHRASES, grammar } from './data/content';
import { KANJI } from './data/kana';
import { load, ready, search, Entry, Hit, kanjiInfo, wordsWith, tokenize, ruby, Token, word, reading, gloss, common, count } from './dict';
import { sayLine, sayText } from './audio';
import { strokeAnim } from './strokes';
import { fromRow, partPage, partsKnown, partsPage } from './cozy/parts';
import { quizFor, rl, choose, shuffle, pick, voiceOf } from './cards';
import { tabs, wordList } from './screens';
import { cameraButtons, canCamera } from './realia';
import { flashDeck, dueCards } from './flash';

type Tab = 'dict' | 'grammar' | 'kanji' | 'read';
let TAB: Tab = 'dict', Q = '';

/** Plain-English names for the dictionary's word-type codes. */
const POS: Record<string, string> = {
  n: 'noun', 'adj-i': 'い-adjective', 'adj-ix': 'い-adjective (いい/よい)', 'adj-na': 'な-adjective', 'adj-no': 'noun, takes の', 'adj-pn': 'pre-noun', adv: 'adverb', exp: 'expression',
  v1: 'る-verb', vk: 'irregular verb (来る)', vs: 'する verb', 'vs-i': 'する verb', vt: 'transitive', vi: 'intransitive', prt: 'particle', conj: 'conjunction', int: 'interjection',
  ctr: 'counter', pn: 'pronoun', pref: 'prefix', suf: 'suffix', 'aux-v': 'helper verb', num: 'number', uk: 'usually in kana', arch: 'old-fashioned', obsc: 'rare', sl: 'slang',
  col: 'casual', abbr: 'short form', hon: 'respectful', hum: 'humble', pol: 'polite', 'on-mim': 'sound word', vulg: 'vulgar', 'v5k-s': 'う-verb (行く)',
};
const posName = (p: string) => POS[p] ?? (p.startsWith('v5') ? 'う-verb' : '');
const ja = (t: string, cls = '') => h('span', { class: `jp ${cls}`, lang: 'ja' }, t);

/** How a course word is written in a dictionary: its kanji, or * when it is a kana word (or a ます form, which no entry has). */
const spelling = (id: string) => { const t = L[id].tts.replace(/[。、]/g, ''); return /[一-鿿々]/.test(t) && !/ます$/.test(t) ? t : '*'; };
/** Words the learner has met in the course or saved, as written. Course words also leave "reading=kanji", so 箸 learned as はし does not make 橋 known. */
function knownWords(): Set<string> {
  const s = new Set<string>();
  for (const w of WORDS) if (S.items[`w:${w.id}`]) {
    const r = L[w.id].ja.replace(/[。、]/g, ''), k = spelling(w.id);
    s.add(r); s.add(`${r}=`); s.add(`${r}=${k}`);
  }
  for (const p of PHRASES) if (S.items[`p:${p.id}`]) s.add(L[p.id].ja.replace(/[。、]/g, ''));
  for (const g of GRAMMAR) if (S.items[`g:${g.id}`]) for (const m of g.pattern.match(/[ぁ-んァ-ヶー]{2,}/g) ?? []) s.add(m);
  for (const v of Object.values(S.saved)) { s.add(v.w); s.add(v.r); }
  return s;
}
const knownEntry = (e: Entry, ks = knownWords()) => e.k.some((k) => ks.has(k)) || e.r.some((r) => ks.has(r) && (!e.k.length || !ks.has(`${r}=`) || ks.has(`${r}=*`) || e.k.some((k) => ks.has(`${r}=${k}`)))) || e.s.some((x) => x.pos.some((p) => p === 'prt' || p === 'aux-v' || p === 'cop'));
/** A word in running text is known if its entry is, or the surface form (minus a trailing particle) is a word the course taught. */
const knownTok = (x: Token, ks: Set<string>) => knownEntry(x.hit!.e, ks) || ks.has(x.t) || ks.has(x.t.replace(/[にでをはがもへとのや]$/, ''));
const savedKey = (e: Entry) => `${word(e)}|${reading(e)}`;
/** The sentence around a place in a text: from the last full stop to the next one. Nothing when it would be a whole page. */
export function sentenceAt(text: string, at: number): string {
  let a = at, b = at; while (a > 0 && !/[。！？!?\n]/.test(text[a - 1])) a--; while (b < text.length && !/[。！？!?\n]/.test(text[b])) b++;
  const s = text.slice(a, b + 1).replace(/^[」』）\s]+/, '').trim(); return [...s].length <= 90 ? s : '';
}
/** The sentence a word was saved from, with the word marked, its English, and the voice when the course recorded it. */
export function savedFrom(v: Saved): HTMLElement | null {
  const f = v.from; if (!f) return null; const i = f.ja.indexOf(f.t);
  return h('div', { class: 'fsent' }, h('span', { class: 'jp', lang: 'ja' }, ...(i < 0 ? [f.ja] : [f.ja.slice(0, i), h('mark', null, f.t), f.ja.slice(i + f.t.length)])), f.en ? h('span', { class: 'hint' }, f.en) : null,
    h('button', { class: 'link', onclick: () => (f.line && L[f.line] ? sayLine(f.line, voiceOf(f.line)) : sayText(f.ja)) }, '▶ Hear the sentence'));
}
export const isSaved = (e: Entry) => !!S.saved[savedKey(e)];
export function toggleSave(e: Entry, from?: From) {
  const k = savedKey(e);
  if (S.saved[k]) { delete S.saved[k]; delete S.items[`d:${k}`]; }
  else { S.saved[k] = { w: word(e), r: reading(e), en: gloss(e).split('; ').slice(0, 2).join('; '), day: today(), ...(from && from.ja !== from.t ? { from } : {}) }; meet(`d:${k}`); }
  save();
}
/** Where a grammar point is taught. */
const chapterOf = (item: string) => { const n = STEP_ITEMS.findIndex((it) => it.includes(item)); return n < 0 ? -1 : where(n).ch + 1; };

/** Waits for the dictionary on first use, with a plain progress line. */
export function withDict(box: HTMLElement, then: () => void) {
  if (ready()) return then();
  box.append(h('p', { class: 'hint c', style: { padding: '24px 0' } }, 'Opening the dictionary…'));
  load().then(then).catch(() => { clear(box).append(h('p', { class: 'hint c' }, 'The dictionary could not be opened. Try again after restarting Shirube.')); });
}

/* ---------- the tab ---------- */
export function shelf(tab: Tab = TAB) {
  TAB = tab;
  const box = h('div', { class: 'shres' });
  const input = h('input', { class: 'shq', type: 'search', placeholder: tab === 'dict' ? 'English, romaji, kana or kanji' : 'Search', value: Q, 'aria-label': 'Search', lang: 'ja', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false' }) as HTMLInputElement;
  let timer = 0;
  input.addEventListener('input', () => { Q = input.value; clearTimeout(timer); timer = window.setTimeout(fill, 220); });
  const segBtn = (t: Tab, name: string) => h('button', { 'aria-pressed': String(t === tab), onclick: () => shelf(t) }, name);
  function fill() {
    clear(box);
    if (tab === 'dict') dictList(box, Q);
    else if (tab === 'grammar') grammarList(box, Q);
    else if (tab === 'kanji') kanjiList(box, Q);
    else readList(box);
  }
  if (tab === 'read') return show(h('div', { class: 'pg shelf' },
    h('div', { class: 'top' }, h('button', { class: 'x', 'aria-label': 'Back', onclick: () => shelf('dict') }, ic('back', '')), h('h2', null, 'Read anything'), h('span', { class: 'sp' })), box), tabs('shelf')), fill();
  show(h('div', { class: 'pg shelf' },
    h('div', { class: 'hello' }, h('h1', null, 'Shelf'), h('span', { class: 'hint' }, 'Look up anything')),
    input,
    h('div', { class: 'seg shseg', role: 'group', 'aria-label': 'Search in' }, segBtn('dict', 'Words'), segBtn('kanji', 'Kanji'), segBtn('grammar', 'Grammar'), h('button', { 'aria-pressed': 'false', onclick: () => wordList() }, 'Mine')),
    box,
    Q.trim() ? null : h('button', { class: 'rowcard', onclick: () => shelf('read') }, h('span', { class: 'ib good jp', lang: 'ja', style: { fontSize: '1.3rem' } }, '読'),
      h('span', { class: 'tx' }, h('b', null, 'Read anything'), h('span', { class: 'hint' }, 'Paste Japanese text: see how much you know, with help only on the words you don’t')), ic('chev', 'ico'))), tabs('shelf'));
  fill();
}

/** "I wanted to say…": things the learner could not say in a conversation, kept to look up later (self-talk, real talk). */
function gapsBox() {
  const inp = h('input', { class: 'in', type: 'text', placeholder: 'I wanted to say… (in English)', 'aria-label': 'Something you wanted to say', autocomplete: 'off' }) as HTMLInputElement;
  const add = () => { const en = inp.value.trim(); if (!en) return; S.gaps.unshift({ en, day: today() }); save(); Q = en; shelf('dict'); };
  inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') add(); });
  return h('div', { class: 'note' }, h('b', null, 'Things I wanted to say'), h('p', null, 'Stuck for a word while talking or thinking in Japanese? Note it here and look it up. Save the word to review it.'),
    h('div', { class: 'gaprow' }, inp, h('button', { class: 'btn ghost', onclick: add }, 'Add')),
    ...S.gaps.slice(0, 12).map((g, i) => h('div', { class: 'row', style: { alignItems: 'center' } },
      h('button', { class: 'link', style: { flex: '1', textAlign: 'left' }, onclick: () => { Q = g.en; shelf('dict'); } }, `“${g.en}”`),
      h('button', { class: 'link', 'aria-label': 'Remove', onclick: () => { S.gaps.splice(i, 1); save(); shelf('dict'); } }, '✕'))));
}

function dictList(box: HTMLElement, q: string) {
  if (!q.trim()) {
    const sv = Object.entries(S.saved).sort((a, b) => b[1].day - a[1].day);
    box.append(h('p', { class: 'hint' }, `${ready() ? count().toLocaleString() : 'About 190,000'} words, all offline. Type in English (“eat”), romaji (“taberu”), kana or kanji. Conjugated words work too: 食べなかった finds 食べる.`));
    box.append(gapsBox());
    if (sv.length) {
      box.append(h('p', { class: 'ey' }, `Your saved words · ${sv.length}`), h('div', { class: 'list2' }, ...sv.map(([k, v]) => h('button', { class: 'li', onclick: () => withDict(box, () => openSaved(k)) },
        h('span', { class: 'shw' }, ja(v.w), v.w !== v.r ? ja(v.r, 'hint') : null), h('span', { class: 'hint shg' }, v.en)))));
      box.append(h('div', { class: 'row' }, h('button', { class: 'btn', onclick: () => flashDeck(() => shelf('dict')) }, dueCards().length ? `Flashcards · ${dueCards().length} to study` : 'Flashcards'),
        sv.length >= 3 ? h('button', { class: 'btn ghost', onclick: quizSaved }, 'Quick quiz') : null));
    } else box.append(h('p', { class: 'hint' }, 'Tap any Japanese word anywhere in the app to see what it means, then save it. Saved words show here, become flashcards and join your warm-up reviews.'));
    return;
  }
  withDict(box, () => {
    clear(box);
    const hits = search(q);
    if (!hits.length) { box.append(h('p', { class: 'hint c' }, 'Nothing found. Try another spelling, or English.')); return; }
    const ks = knownWords();
    box.append(h('div', { class: 'list2' }, ...hits.map((x) => resultRow(x, ks, () => entryPage(x.e, () => shelf('dict'), x)))));
  });
}
function resultRow(x: Hit, ks: Set<string>, go: () => void) {
  const e = x.e, w = word(e);
  return h('button', { class: 'li shrow', onclick: go },
    h('span', { class: 'shw' }, ja(w, 'big'), w !== reading(e) ? ja(reading(e), 'hint') : null),
    h('span', { class: 'shg' }, h('span', null, gloss(e)), h('span', { class: 'chips' },
      x.why.length ? h('span', { class: 'chip' }, x.why.join(' · ')) : null,
      knownEntry(e, ks) ? h('span', { class: 'chip ok' }, 'You know this') : common(e) ? h('span', { class: 'chip' }, 'Common') : null,
      isSaved(e) ? h('span', { class: 'chip' }, 'Saved') : null)));
}
function openSaved(k: string) {
  const v = S.saved[k], hit = search(v.w, 10).find((x) => word(x.e) === v.w && reading(x.e) === v.r) ?? search(v.r, 1)[0];
  if (hit) entryPage(hit.e, () => shelf('dict'));
}

/* ---------- one dictionary entry ---------- */
export function entryPage(e: Entry, back: () => void, from?: Hit) {
  const w = word(e), kj = [...new Set([...w].filter((c) => kanjiInfo(c)))];
  const saveBtn = h('button', { class: 'btn ghost' }, isSaved(e) ? 'Saved · tap to remove' : 'Save to my words');
  saveBtn.onclick = () => { toggleSave(e); saveBtn.textContent = isSaved(e) ? 'Saved · tap to remove' : 'Save to my words'; };
  const inCourse = WORDS.find((x) => e.r.includes(L[x.id].ja) && (!e.k.length || spelling(x.id) === '*' || e.k.includes(spelling(x.id))));
  show(top('Dictionary', back), h('div', { class: 'pg' },
    h('div', { class: 'card shent' },
      h('div', { class: 'row', style: { justifyContent: 'space-between', alignItems: 'flex-start' } },
        h('div', null, ja(w, 'shbig'), h('div', null, ja(e.r.join('、'), 'hint'))),
        h('button', { class: 'play', 'aria-label': 'Play', onclick: () => sayText(reading(e)) }, '▶')),
      from?.why.length ? h('p', { class: 'hint' }, `${from.why.join(' · ')} of ${from.base}`) : null,
      h('div', { class: 'chips' }, common(e) ? h('span', { class: 'chip' }, 'Common word') : h('span', { class: 'chip' }, 'Less common'),
        inCourse ? h('span', { class: 'chip ok' }, `In your course · Chapter ${where(inCourse.step - 1).ch + 1}`) : null,
        e.k.length > 1 ? h('span', { class: 'chip' }, `Also written ${e.k.slice(1, 4).join('、')}`) : null)),
    h('ol', { class: 'senses' }, ...e.s.map((s) => h('li', null, s.pos.length ? h('span', { class: 'hint' }, s.pos.map(posName).filter(Boolean).join(' · ')) : null, h('span', null, s.g)))),
    kj.length ? h('p', { class: 'ey' }, 'Kanji in this word') : null,
    ...kj.map((c) => { const k = kanjiInfo(c)!; return h('button', { class: 'rowcard', onclick: () => kanjiPage(c, () => entryPage(e, back, from)) },
      ja(c, 'shk'), h('span', { class: 'tx' }, h('b', null, k.mean.split('; ').slice(0, 3).join(', ')), h('span', { class: 'hint' }, [k.on.join('、'), k.kun.join('、')].filter(Boolean).join(' · ')))); }),
    saveBtn,
    h('p', { class: 'hint', style: { fontSize: '.75rem' } }, 'From JMdict and KANJIDIC by the Electronic Dictionary Research and Development Group (CC BY-SA 4.0). See Me › Sources.')));
}
const top = (title: string, back: () => void) => h('div', { class: 'top' }, h('button', { class: 'x', 'aria-label': 'Back', onclick: back }, ic('back', '')), h('h2', null, title), h('span', { class: 'sp' }));

/* ---------- kanji ---------- */
function kanjiList(box: HTMLElement, q: string) {
  const met = KANJI.filter((k) => knows(k.k) && (!q || k.k.includes(q) || (k.mean ?? '').includes(q.toLowerCase())));
  if (!met.length && !q) { box.append(h('p', { class: 'hint' }, 'Kanji show here as you meet them in the chapters. Any other kanji: search the dictionary.')); return; }
  if (!q && partsKnown().length) box.append(h('button', { class: 'btn ghost', onclick: () => partsPage(() => shelf('kanji')) }, `Kanji parts (${partsKnown().length})`));
  box.append(h('p', { class: 'hint' }, `${met.length} kanji you have met`), h('div', { class: 'shkg' }, ...met.map((k) => h('button', { class: 'shkc', onclick: () => withDict(box, () => kanjiPage(k.k, () => shelf('kanji'))) }, ja(k.k), h('small', null, k.mean ?? '')))));
}
export function kanjiPage(c: string, back: () => void) {
  const k = kanjiInfo(c), course = KANJI.find((x) => x.k === c), anim = h('div', { class: 'shanim' });
  show(top('Kanji', back), h('div', { class: 'pg' },
    h('div', { class: 'card', style: { alignItems: 'center', textAlign: 'center' } }, anim,
      h('b', null, course?.mean ?? k?.mean.split('; ').slice(0, 3).join(', ') ?? ''),
      k ? h('span', { class: 'hint' }, [`${k.strokes} strokes`, k.grade ? (k.grade <= 6 ? `school grade ${k.grade}` : 'secondary school') : '', k.freq ? `#${k.freq} most used` : ''].filter(Boolean).join(' · ')) : null,
      course ? h('span', { class: 'chip ok' }, knows(c) ? 'Learned in your course' : 'Coming in your course') : null),
    k ? h('div', { class: 'list2' },
      h('div', { class: 'li' }, 'On reading (from Chinese)', ja(k.on.join('、') || '–')),
      h('div', { class: 'li' }, 'Kun reading (Japanese)', ja(k.kun.join('、') || '–')),
      h('div', { class: 'li' }, 'Meanings', h('span', { class: 'hint', style: { textAlign: 'right' } }, k.mean))) : null,
    fromRow(c, (id) => partPage(id, () => kanjiPage(c, back))),
    course?.hook ? h('div', { class: 'note' }, h('h4', null, 'Memory hook'), h('p', null, course.hook)) : null,
    h('p', { class: 'ey' }, 'Common words with it'),
    h('div', { class: 'list2' }, ...wordsWith(c).map((e) => resultRow({ e, base: word(e), why: [] }, knownWords(), () => entryPage(e, () => kanjiPage(c, back)))))));
  try { anim.append(strokeAnim(c)); } catch { anim.append(ja(c, 'shbig')); }
}

/* ---------- grammar ---------- */
function grammarList(box: HTMLElement, q: string) {
  const ql = q.toLowerCase().trim();
  const met = GRAMMAR.filter((g) => S.items[`g:${g.id}`]).filter((g) => !ql || `${g.title} ${g.pattern} ${g.note} ${g.more}`.toLowerCase().includes(ql));
  if (!met.length) { box.append(h('p', { class: 'hint' }, ql ? 'No grammar note matches that yet.' : 'Every grammar note you meet in the chapters is kept here, in order.')); return; }
  const byCh = new Map<number, typeof met>();
  for (const g of met) { const c = chapterOf(`g:${g.id}`); byCh.set(c, [...(byCh.get(c) ?? []), g]); }
  box.append(h('p', { class: 'hint' }, `${met.length} grammar notes`));
  for (const [c, gs] of [...byCh].sort((a, b) => a[0] - b[0])) box.append(h('p', { class: 'ey' }, c > 0 ? `Chapter ${c}` : 'Other'),
    h('div', { class: 'list2' }, ...gs.map((g) => h('button', { class: 'li', onclick: () => grammarPage(g.id, () => shelf('grammar')) }, h('span', { class: 'shw wide' }, h('span', null, g.title), ja(g.pattern, 'hint')), ic('chev', 'ico')))));
}
export function grammarPage(id: string, back: () => void) {
  const g = grammar(id), c = chapterOf(`g:${id}`);
  const practise = () => { const cards = Array.from({ length: 4 }, () => quizFor(`g:${id}`)).filter((x): x is Card => !!x); if (cards.length) runSession({ cards, onExit: () => grammarPage(id, back), onDone: () => grammarPage(id, back) }); };
  show(top('Grammar', back), h('div', { class: 'pg' },
    h('div', { class: 'card' }, c > 0 ? h('span', { class: 'ey' }, `Chapter ${c}`) : null, h('h2', { class: 'lt' }, g.title), ja(g.pattern, 'shpat')),
    h('p', { class: 'p' }, g.note), g.more ? h('p', { class: 'p muted' }, g.more) : null,
    h('p', { class: 'ey' }, 'Examples'),
    ...g.examples.filter((x) => L[x]).map((x) => h('button', { class: 'rowcard', onclick: () => sayLine(x) }, h('span', { class: 'ib listen' }, ic('sound')), h('span', { class: 'tx' }, rl(x), h('span', { class: 'hint' }, L[x].en)))),
    quizFor(`g:${id}`) ? h('button', { class: 'btn', onclick: practise }, 'Practise this') : null));
}

/* ---------- reader ---------- */
function readList(box: HTMLElement) {
  const ta = h('textarea', { class: 'shta', lang: 'ja', placeholder: 'Paste any Japanese here: a message, a news story, song lyrics…', rows: '5' }) as HTMLTextAreaElement;
  const pasteBtn = navigator.clipboard?.readText ? h('button', { class: 'btn ghost', onclick: async () => { try { ta.value = await navigator.clipboard.readText(); } catch { ta.focus(); } } }, 'Paste from clipboard') : null;
  const status = h('p', { class: 'hint', 'aria-live': 'polite' });
  box.append(h('p', { class: 'hint' }, canCamera() ? 'Read anything with the dictionary under your finger: paste it, use Share › Shirube from any app, or photograph a sign, menu or page.' : 'Read anything with the dictionary under your finger.'), ta,
    h('div', { class: 'row' }, pasteBtn, h('button', { class: 'btn', onclick: () => { if (ta.value.trim()) openText(ta.value); } }, 'Read it')), cameraButtons(status) ?? '', status);
  if (S.texts.length) box.append(h('p', { class: 'ey' }, 'Your reading pile'), h('div', { class: 'list2' }, ...S.texts.map((t) => h('button', { class: 'li', onclick: () => reader(t.id) },
    h('span', { class: 'shw wide' }, ja(t.title), h('span', { class: 'hint' }, `${t.text.length} characters`)), ic('chev', 'ico')))));
}
/** Keep a new text on the reading pile (newest first, at most 30) and open it. */
export function openText(text: string) {
  text = text.trim().slice(0, 20000);
  const old = S.texts.find((t) => t.text === text);
  const t = old ?? { id: Date.now(), title: text.replace(/\s+/g, ' ').slice(0, 24) + (text.length > 24 ? '…' : ''), text, day: today() };
  S.texts = [t, ...S.texts.filter((x) => x !== old)].slice(0, 30); save();
  reader(t.id);
}
export function reader(id: number) {
  const t = S.texts.find((x) => x.id === id); if (!t) return shelf('read');
  const body = h('div', { class: 'pg rdpg' }), v = show(top('Read', () => shelf('read')), body);
  withDict(body, () => {
    clear(body);
    textView(v, body, t.text.split('\n'), () => reader(id));
    body.append(h('button', { class: 'link c', onclick: () => { S.texts = S.texts.filter((x) => x.id !== id); save(); shelf('read'); } }, 'Remove from my reading pile'));
  });
}
/** Tappable Japanese: line(text) gives word spans (furigana by setting, dotted if new); tapping one opens the dictionary sheet. Append sheet to v. Call inside withDict. */
export function tapper(v: HTMLElement, redraw: () => void, ks = knownWords()) {
  const furi = (c: string) => S.settings.furi === 'all' || (S.settings.furi === 'new' && !knows(c));
  const sheet = h('div', { class: 'rdsheet', hidden: true });
  const tokEl = (x: Token, from: () => string) => {
    if (!x.hit) return document.createTextNode(x.t);
    const isNew = !knownTok(x, ks);
    const el = h('span', { class: `tk${isNew ? ' new' : ''}`, onclick: () => { v.querySelectorAll('.tk.on').forEach((e) => e.classList.remove('on')); el.classList.add('on'); openSheet(x, from()); } },
      ...ruby(x.t, x.hit).map(([s, r]) => (r && [...s].some(furi) ? h('ruby', null, s, h('rt', null, r)) : s)));
    return el;
  };
  function openSheet(x: Token, from?: string) {
    const e = x.hit!.e, w = word(e);
    const sv = h('button', { class: 'btn ghost' }, isSaved(e) ? 'Saved' : 'Save word');
    sv.onclick = () => { toggleSave(e, from ? { t: x.t, ja: from } : undefined); sv.textContent = isSaved(e) ? 'Saved' : 'Save word'; };
    clear(sheet).append(
      h('div', { class: 'row', style: { justifyContent: 'space-between' } }, h('span', null, ja(x.t, 'big'), x.t !== w ? h('span', { class: 'hint' }, ` ← ${w}`) : null), h('button', { class: 'x', 'aria-label': 'Close', onclick: () => { sheet.hidden = true; } }, ic('close', ''))),
      h('span', { class: 'hint' }, [reading(e), x.hit!.why.join(' · ')].filter(Boolean).join(' · ')),
      h('p', { class: 'p' }, e.s.slice(0, 2).map((s) => s.g).join(' / ')),
      h('div', { class: 'row' }, h('button', { class: 'btn ghost', onclick: () => sayText(x.t) }, '▶ Hear'), sv, h('button', { class: 'btn ghost', onclick: () => entryPage(e, redraw, x.hit) }, 'More')));
    sheet.hidden = false;
  }
  const line = (text: string) => { let at = 0; return tokenize(text).map((x) => { const here = at; at += x.t.length; return tokEl(x, () => sentenceAt(text, here)); }); };
  return { sheet, line };
}
/** Japanese text with the dictionary under the finger: known-word share, furigana switch, tap any word for a bottom sheet.
 * Each paragraph can carry an extra control before it (a play button, for the library). Call inside withDict. */
export function textView(v: HTMLElement, body: HTMLElement, paras: string[], redraw: () => void, before?: (i: number) => Node | null) {
  const toks = tokenize(paras.join('\n')), ks = knownWords();
  const words = toks.filter((x) => x.hit), known = words.filter((x) => knownTok(x, ks));
  const pctK = words.length ? Math.round((100 * known.length) / words.length) : 0;
  const { sheet, line } = tapper(v, redraw, ks);
  const mode = (m: 'new' | 'all' | 'none', name: string) => h('button', { 'aria-pressed': String(S.settings.furi === m), onclick: () => { S.settings.furi = m; save(); redraw(); } }, name);
  body.append(
    h('div', { class: 'card' }, h('b', null, `You know ${pctK}% of the words here`), h('div', { class: 'prog' }, h('i', { style: { width: `${pctK}%` } })),
      h('span', { class: 'hint' }, pctK >= 95 ? 'A comfortable read: guess the rest from context.' : pctK >= 80 ? 'A stretch. Tap the dotted words as you go.' : 'Hard going for now. Fine for looking things up; for easy reading, try something simpler.')),
    h('div', { class: 'row', style: { justifyContent: 'space-between' } }, h('span', { class: 'hint' }, 'Furigana'), h('div', { class: 'seg' }, mode('new', 'New kanji'), mode('all', 'All'), mode('none', 'None'))),
    h('div', { class: 'card rdtx', lang: 'ja' }, ...paras.map((para, i) => h('p', { class: before ? 'rdline' : '' }, before?.(i) ?? null, h('span', null, ...line(para))))),
    h('p', { class: 'hint' }, 'Tap any word. Dotted words are new to you.'));
  v.append(sheet);
  return pctK;
}

/* ---------- saved words in review ---------- */
const FILLER = ['to eat', 'house', 'tomorrow', 'to go', 'big', 'water', 'teacher', 'interesting', 'to see', 'train station'];
/** A review question for a saved dictionary word: its meaning from the Japanese, or the Japanese from its meaning. */
export function savedQuiz(item: string): Card | null {
  const k = item.slice(2), v = S.saved[k]; if (!v) return null;
  const others = Object.entries(S.saved).filter(([o]) => o !== k).map(([, o]) => o);
  const wrong = pick(others, 2), fill = pick(FILLER.filter((f) => f !== v.en), 2 - wrong.length);
  if (Math.random() < 0.5 || wrong.length < 2) return choose({ item, tag: 'read', prompt: 'What does this mean?', big: v.w, audio: () => sayText(v.r), delay: true, cols: 1,
    opts: [{ label: v.en, ok: true }, ...wrong.map((o) => ({ label: o.en })), ...fill.map((f) => ({ label: f }))], ok: `${v.w} (${v.r}): ${v.en}`, no: `${v.w} (${v.r}) means ${v.en}` });
  return choose({ item, tag: 'read', prompt: `Which one means “${v.en}”?`, delay: true, cols: 1, opts: [{ jp: v.w, ok: true }, ...wrong.map((o) => ({ jp: o.w }))], ok: `${v.w}, read ${v.r}`, no: `It is ${v.w}, read ${v.r}` });
}
function quizSaved() {
  const cards = shuffle(Object.keys(S.saved)).slice(0, 10).map((k) => savedQuiz(`d:${k}`)).filter((c): c is Card => !!c);
  runSession({ cards, onExit: () => shelf('dict'), onDone: () => shelf('dict') });
}
