/** Flashcards for saved words, Anki-style: see the front, try to recall, show the back, rate it Again / Hard / Good / Easy.
 * Uses the same per-item memory strength as the rest of the course (store.ts), item d:word|reading, so saved words also keep
 * turning up in warm-ups. Words are saved by tapping any Japanese word (lookup.ts) or from the Shelf dictionary. */
import { h, ic } from './ui';
import { show } from './engine';
import { S, save, today, rate, nextIn, strength, recall } from './store';
import { sayText, sfx } from './audio';
import { kanaRo } from './lookup';
import { shiruRow } from './shiru';
import { savedFrom } from './shelf';

type Front = 'ja' | 'en';
const id = (k: string) => `d:${k}`;
/** Saved words that are due today, never studied first, then the ones closest to fading. */
export function dueCards(now = today()): string[] {
  const ks = Object.keys(S.saved);
  const fresh = ks.filter((k) => !S.items[id(k)]?.seen), due = ks.filter((k) => S.items[id(k)]?.seen && S.items[id(k)].due <= now)
    .sort((a, b) => recall(S.items[id(a)], now) - recall(S.items[id(b)], now));
  return [...due, ...fresh];
}
const when = (d: number) => (d <= 1 ? '1 day' : d < 30 ? `${d} days` : d < 365 ? `${Math.round(d / 30)} mo` : `${Math.round(d / 365)} yr`);
const top = (title: string, back: () => void) => h('div', { class: 'top' }, h('button', { class: 'x', 'aria-label': 'Back', onclick: back }, ic('back', '')), h('h2', null, title), h('span', { class: 'sp' }));

/** The deck: how many are due, which side to show first, the list of cards. */
export function flashDeck(back: () => void) {
  const again = () => flashDeck(back), ks = Object.keys(S.saved).sort((a, b) => S.saved[b].day - S.saved[a].day), due = dueCards();
  const mode = S.settings.flash ?? 'ja';
  const segBtn = (m: 'ja' | 'en' | 'mix', name: string) => h('button', { 'aria-pressed': String(mode === m), onclick: () => { S.settings.flash = m; save(); again(); } }, name);
  const next = ks.map((k) => S.items[id(k)]?.due ?? 0).filter((d) => d > today()).sort((a, b) => a - b)[0];
  show(top('Flashcards', back), h('div', { class: 'pg' },
    !ks.length ? h('div', { class: 'card' }, shiruRow('think', h('b', null, 'No cards yet')), h('p', { class: 'p' }, 'Tap any Japanese word in a lesson, story or conversation, then “Save to flashcards”. You can also save words from the dictionary on the Shelf.'))
      : h('div', { class: 'card fdeck' }, h('b', null, due.length ? `${due.length} card${due.length > 1 ? 's' : ''} to study today` : 'All done for today'),
        h('span', { class: 'hint' }, due.length ? `${ks.length} saved words in your deck` : next ? `Next card comes back in ${when(next - today())}.` : `${ks.length} saved words in your deck`),
        h('button', { class: 'btn', onclick: () => study(due.length ? due : fading(ks), again) }, due.length ? 'Study now' : 'Study anyway')),
    ks.length ? h('div', { class: 'row', style: { justifyContent: 'space-between', alignItems: 'center' } }, h('span', { class: 'hint' }, 'Show first'), h('div', { class: 'seg' }, segBtn('ja', 'Japanese'), segBtn('en', 'English'), segBtn('mix', 'Both'))) : null,
    ks.length ? h('p', { class: 'ey' }, 'Your cards') : null,
    ks.length ? h('div', { class: 'list2' }, ...ks.map((k) => { const v = S.saved[k], st = S.items[id(k)]?.seen ? strength(id(k)) : 'new';
      return h('div', { class: 'li fli' },
        h('button', { class: 'link', style: { flex: '1', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '2px' }, onclick: () => sayText(v.r) },
          h('span', null, h('span', { class: 'jp', lang: 'ja', style: { fontSize: '1.15rem' } }, v.w), v.w !== v.r ? h('span', { class: 'jp hint', lang: 'ja' }, `  ${v.r}`) : null),
          h('span', { class: 'hint' }, v.en), v.from ? h('span', { class: 'jp hint', lang: 'ja' }, v.from.ja) : null),
        h('span', { class: `chip${st === 'solid' ? ' ok' : ''}` }, st === 'new' ? 'New' : st === 'solid' ? 'Solid' : 'Learning'),
        h('button', { class: 'link', 'aria-label': `Remove ${v.w}`, onclick: () => { delete S.saved[k]; delete S.items[id(k)]; save(); again(); } }, '✕'));
    })) : null));
}
const fading = (ks: string[]) => [...ks].sort((a, b) => (S.items[id(a)] ? recall(S.items[id(a)]) : 0) - (S.items[id(b)] ? recall(S.items[id(b)]) : 0)).slice(0, 20);

/** One study session. A card rated Again comes back a few cards later; only the first rating of a card is recorded. */
export function study(keys: string[], done: () => void) {
  const queue = keys.map((k) => ({ k, again: false })), total = queue.length, mode = S.settings.flash ?? 'ja';
  let i = 0, rated = 0;
  const onKey = (e: KeyboardEvent) => { const t = e.target as HTMLElement; if (t.matches('input, textarea')) return; const b = document.querySelector<HTMLButtonElement>(e.key === ' ' || e.key === 'Enter' ? '.fshow' : `.frate[data-r="${e.key}"]`); if (b) { e.preventDefault(); b.click(); } };
  const exit = () => { window.removeEventListener('keydown', onKey); done(); };
  window.addEventListener('keydown', onKey);
  const draw = () => {
    if (i >= queue.length) {
      window.removeEventListener('keydown', onKey);
      return show(top('Flashcards', done), h('div', { class: 'pg' }, h('div', { class: 'mid' }, h('p', { class: 'ey' }, 'Session done'),
        h('h2', { class: 'lt' }, `${rated} card${rated === 1 ? '' : 's'} reviewed`), h('p', { class: 'p muted' }, 'Each one comes back just before you would forget it.'))),
        h('div', { class: 'ft' }, h('button', { class: 'btn', onclick: done }, 'Back to the deck')));
    }
    const q = queue[i], v = S.saved[q.k]; if (!v) { i++; return draw(); }
    const front: Front = mode === 'mix' ? ((q.k.length + i) % 2 ? 'en' : 'ja') : mode;
    const jaSide = () => h('div', { class: 'fword jp', lang: 'ja' }, v.w), enSide = () => h('div', { class: 'fen' }, v.en);
    const face = h('div', { class: 'card fcard' }, front === 'ja' ? jaSide() : enSide());
    const ft = h('div', { class: 'ft' });
    const reveal = () => {
      face.querySelector('.fq')?.remove();
      face.append(h('hr', { class: 'fsep' }), ...(front === 'ja' ? [] : [jaSide()]), kanaRo(v.r, true),
        ...(front === 'ja' ? [enSide()] : []), h('button', { class: 'play', 'aria-label': 'Play', onclick: () => sayText(v.r) }, '▶'), ...(v.from ? [savedFrom(v)!] : []));
      sayText(v.r);
      const it = S.items[id(q.k)];
      const btn = (r: 1 | 2 | 3 | 4, name: string, cls: string) => h('button', { class: `btn frate ${cls}`, 'data-r': String(r), onclick: () => {
        sfx(r > 1 ? 'good' : 'bad');
        if (!q.again) { rate(id(q.k), r); rated++; }
        if (r === 1) { queue.splice(Math.min(i + 4, queue.length), 0, { k: q.k, again: true }); }
        i++; draw();
      } }, h('b', null, name), h('small', null, q.again ? (r === 1 ? 'again soon' : 'done') : r === 1 ? 'this session' : when(nextIn(it, r))));
      ft.replaceChildren(h('div', { class: 'frates' }, btn(1, 'Again', 'no'), btn(2, 'Hard', 'ghost'), btn(3, 'Good', ''), btn(4, 'Easy', 'ghost')));
    };
    ft.append(h('button', { class: 'btn fshow', onclick: reveal }, 'Show answer'));
    if (front === 'ja') face.append(h('p', { class: 'hint c fq' }, 'What does it mean, and how is it read?'));
    else face.append(h('p', { class: 'hint c fq' }, 'How do you say it in Japanese?'));
    show(h('div', { class: 'top' }, h('button', { class: 'x', 'aria-label': 'Close', onclick: exit }, ic('close', '')),
      h('div', { class: 'prog' }, h('i', { style: { width: `${(Math.min(i, total) / total) * 100}%` } }))),
    h('div', { class: 'tagrow' }, h('span', { class: 'tag read' }, 'Flashcard'), h('span', { class: 'count' }, `${Math.min(i + 1, queue.length)} of ${queue.length}`)),
    h('div', { class: 'pg' }, face), ft);
  };
  draw();
}
