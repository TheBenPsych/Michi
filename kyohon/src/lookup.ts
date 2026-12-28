/** Tap any Japanese word, anywhere in the app, to see what it means: its reading in kana (romaji small under), its meanings,
 * a play button and a save button. Saved words become flashcards (flash.ts). Works on any element with lang="ja" that is
 * not a button or a field. During a graded question it stays shut, so it never gives an answer away. */
import { h, clear } from './ui';
import { load, ready, prefer, word, reading, Token, romaji, wordAt, wordInChunk } from './dict';
import { isKanji } from './data/kana';
import { sayText } from './audio';
import { isSaved, toggleSave, sentenceAt } from './shelf';
import { S, From } from './store';
import { lookupLock } from './engine';
import { L, WORDS } from './data/content';

/** Kana on top, romaji small under: how the app shows any reading. */
export const kanaRo = (kana: string, big = false) => h('span', { class: `lkr${big ? ' big' : ''}` }, h('span', { class: 'jp', lang: 'ja' }, kana), h('small', { lang: 'en' }, romaji(kana)));

/* ---------- finding the word under the finger ---------- */
/** Text of a Japanese element as the learner reads it: romaji (lang="en") and furigana (rt) left out. Returns the text and
 * where the tapped character sits in it. */
export function textAt(root: Element, node: Node | null, off: number): { text: string; at: number } {
  let text = '', at = -1;
  const walk = (n: Node) => {
    if (n.nodeType === 3) { if (n === node) at = text.length + off; text += n.textContent ?? ''; return; }
    const el = n as Element;
    if (el.tagName === 'RT' || el.tagName === 'SMALL' || el.getAttribute?.('lang') === 'en') return;
    if (n === node) at = text.length;
    n.childNodes.forEach(walk);
  };
  walk(root);
  return { text, at };
}
function caret(x: number, y: number): { node: Node; off: number } | null {
  const d = document as Document & { caretPositionFromPoint?: (x: number, y: number) => { offsetNode: Node; offset: number } | null };
  if (d.caretPositionFromPoint) { const p = d.caretPositionFromPoint(x, y); return p ? { node: p.offsetNode, off: p.offset } : null; }
  const r = document.caretRangeFromPoint?.(x, y);
  return r ? { node: r.startContainer, off: r.startOffset } : null;
}

let card: HTMLElement | null = null;
function closeCard() { card?.remove(); card = null; document.querySelectorAll('.lkon').forEach((e) => e.classList.remove('lkon')); }
/** The small sheet from the bottom with one word in it. */
function sheet(...kids: (Node | null)[]) {
  closeCard();
  const inner = h('div', { class: 'msheet-card lkcard', role: 'dialog', 'aria-label': 'Word' }, ...kids);
  card = h('div', { class: 'msheet lk', onclick: (e: Event) => { if (e.target === card) closeCard(); } }, inner);
  document.body.append(card);
  return inner;
}
/** The sentence a tapped word stands in. A course line that is one sentence brings its English and its recording. */
export function sentenceOf(t: string, text: string, pos: number, line?: string): From {
  const ja = sentenceAt(text, pos), whole = !!line && !!L[line] && ja.replace(/\s/g, '') === text.replace(/\s/g, '');
  return { t, ja: ja || t, ...(whole ? { en: L[line!].en, line } : {}) };
}
export function wordCard(t: Token, rl?: HTMLElement & { kana?: () => void }, from?: From) {
  const e = t.hit!.e, w = word(e), rd = reading(e), why = t.hit!.why;
  const sv = h('button', { class: 'btn ghost' }, isSaved(e) ? 'Saved ✓' : 'Save to flashcards');
  sv.onclick = () => { toggleSave(e, from); sv.textContent = isSaved(e) ? 'Saved ✓' : 'Save to flashcards'; };
  const hasKanji = [...w].some(isKanji) || [...t.t].some(isKanji);
  sheet(
    h('div', { class: 'row', style: { justifyContent: 'space-between', alignItems: 'flex-start' } },
      h('div', null, h('div', { class: 'jp lkw', lang: 'ja' }, t.t), why.length ? h('div', { class: 'hint' }, `${why.join(' · ')} of `, h('span', { class: 'jp', lang: 'ja' }, w)) : t.t !== w ? h('div', { class: 'hint' }, 'Dictionary form ', h('span', { class: 'jp', lang: 'ja' }, w)) : null),
      h('button', { class: 'link', onclick: closeCard }, 'Close')),
    hasKanji || rd !== t.t ? h('div', { class: 'lkread' }, h('span', { class: 'hint' }, 'Read'), kanaRo(rd, true)) : h('div', { class: 'lkread' }, kanaRo(rd, true)),
    h('ol', { class: 'senses lksen' }, ...e.s.slice(0, 3).map((s) => h('li', null, s.g.split('; ').slice(0, 4).join('; ')))),
    h('div', { class: 'row' }, h('button', { class: 'btn ghost', onclick: () => sayText(rd) }, '▶ Hear'), sv),
    rl?.kana ? h('button', { class: 'link c', onclick: () => { rl.kana!(); closeCard(); } }, 'Show the whole sentence in kana') : null);
}

/** The words the course teaches come first among words that sound the same. Filled in on the first look-up. */
let learned = false;
function learnWords() {
  if (learned) return; learned = true;
  for (const w of WORDS) { const l = L[w.id], k = l.tts.replace(/[。、]/g, ''), r = l.ja.replace(/[。、]/g, ''); if (/[一-鿿]/.test(k) && r.length > 1 && !prefer.has(r)) prefer.set(r, k); }
}
/** One listener for the whole app. */
export function installLookup() {
  document.addEventListener('click', (ev) => {
    const tgt = ev.target as Element | null;
    if (!tgt || !(tgt instanceof Element) || (ev as MouseEvent).button) return;
    if (tgt.closest('button, a, input, textarea, select, label, [contenteditable], .tk, .msheet, [data-nolook]')) return;
    if (window.getSelection()?.toString()) return;
    const root = tgt.closest('[lang]');
    if (!root || root.getAttribute('lang') !== 'ja') return;
    const top = (root.closest('.rl') ?? root.parentElement?.closest('[lang="ja"]') ?? root) as HTMLElement & { kana?: () => void; chunks?: string[][] };
    const c = caret((ev as MouseEvent).clientX, (ev as MouseEvent).clientY);
    if (!c || !top.contains(c.node)) return;
    // A course sentence is drawn as one element per word: look only inside the one that was tapped.
    const part = top.chunks ? [...top.children].findIndex((x) => x.contains(c.node)) : -1;
    const { text, at } = textAt(part < 0 ? top : top.children[part], c.node, c.off);
    // The caret lands between letters: on the right half of a letter it points past it, so step back when that is not Japanese.
    const pos = at > 0 && (at >= text.length || !/[぀-ヿ一-鿿々]/.test(text[at])) ? at - 1 : at;
    if (lookupLock.on) {
      if (/[぀-ヿ一-鿿々]/.test(text[pos] ?? '')) sheet(h('p', { class: 'p' }, 'Answer first: look-ups open again after this question.'), h('button', { class: 'btn ghost', onclick: closeCard }, 'OK'));
      return;
    }
    if (!/[぀-ヿ一-鿿々]/.test(text[pos] ?? '')) return;
    ev.stopPropagation();
    const go = () => { learnWords(); const t = part < 0 ? wordAt(text, pos) : wordInChunk(top.chunks!, part, pos, top.children[part].classList.contains('kj')); if (t?.name) sheet(h('div', { class: 'jp lkw', lang: 'ja' }, t.t), kanaRo(t.t), h('p', { class: 'p' }, 'A person’s name.')); else if (t) { top.classList.add('lkon'); const all = part < 0 ? { text, at: pos } : textAt(top, c.node, c.off); wordCard(t, top.kana ? top : undefined, sentenceOf(t.t, all.text, Math.max(0, Math.min(all.at, all.text.length - 1)), top.dataset.line)); } else if (top.kana) top.kana(); };
    if (ready()) return go();
    const wait = sheet(h('p', { class: 'hint c' }, 'Opening the dictionary…'));
    load().then(() => { if (card?.contains(wait)) go(); }).catch(() => { clear(wait).append(h('p', { class: 'hint c' }, 'The dictionary could not be opened.')); });
  }, true);
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && card) { e.stopPropagation(); closeCard(); } }, true);
}
export const savedCount = () => Object.keys(S.saved).length;
