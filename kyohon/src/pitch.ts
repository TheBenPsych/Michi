/** Pitch accent: the high-low melody of Tokyo Japanese. src/data/pitch.json gives each course word its downstep mora
 * (0 = flat, heiban), from the Kanjium accent list (scripts/pitch.py, CC BY-SA 4.0). pitchLine() draws it over the kana
 * on word cards; the Pitch accent tool explains the four patterns and drills pairs that differ only in pitch. */
import { h, ic, bigWord } from './ui';
import { show, runSession, Card } from './engine';
import { L } from './data/content';
import { shuffle } from './cards';
import { S } from './store';
import { look, skins } from './look/on';
import P from './data/pitch.json';

export const PITCH = P as Record<string, number>;
const SMALL = 'ゃゅょぁぃぅぇぉゎャュョァィゥェォヮ';
/** Kana split into morae: a small ゃ joins the kana before it; っ, ん and ー are morae of their own. */
export const morae = (kana: string) => [...kana.replace(/[。、？！\s]/g, '')].reduce<string[]>((a, c) => (SMALL.includes(c) && a.length ? [...a.slice(0, -1), a[a.length - 1] + c] : [...a, c]), []);
/** High (true) or low for each mora, plus the particle after it. Flat: low then high, particle high. Drop after mora n. */
export const highs = (n: number, count: number) => Array.from({ length: count + 1 }, (_, i) => (n === 0 ? i > 0 : n === 1 ? i === 0 : i > 0 && i < n));
export const patternName = (n: number, count: number) => (n === 0 ? 'flat (heiban)' : n === 1 ? 'high first (atamadaka)' : n === count ? 'drop after the word (odaka)' : 'middle drop (nakadaka)');

/** The kana with a line over the high morae and a step down where the pitch drops. A faint ○ stands for a particle. */
export function pitchLine(kana: string, n: number, big = false): HTMLElement {
  const m = morae(kana), hi = highs(n, m.length);
  return h('span', { class: `pa${big ? ' big' : ''}`, lang: 'ja', 'aria-label': `Pitch: ${patternName(n, m.length)}` },
    ...[...m, '○'].map((x, i) => h('span', { class: `${hi[i] ? 'hi' : 'lo'}${i > 0 && hi[i] && !hi[i - 1] ? ' up' : ''}${hi[i] && i < m.length && !hi[i + 1] ? ' dn' : ''}${i === m.length ? ' pt' : ''}` }, x)));
}
/** For a word card: its pitch, if known. */
export const wordPitch = (id: string) => (S.settings.pitch !== false && id in PITCH ? h('p', { class: 'c' }, pitchLine(L[id].ja, PITCH[id])) : null);

/** Once, right after the first two words: what the red line over a word means. */
export const tuneCard = (words: string[]): Card => ({
  tag: 'listen',
  build(run, body) {
    if (look.on && skins.tune) return skins.tune(run, body, words);
    body.append(h('p', { class: 'p' }, 'The line over a word shows the tune: your voice is high where the line is, and low where there is none. Listen and copy it.'),
      ...words.map((id) => h('p', { class: 'c' }, pitchLine(L[id].ja, PITCH[id], true))));
    run.footer('Next', run.next);
  },
});

/* ---------- the tool ---------- */
/** Pairs that differ only in pitch. The app's voices don't reliably say these differently, so they are drilled by the line. */
export const PAIRS: { id: string; a: [string, string, number, string]; b: [string, string, number, string] }[] = [
  { id: 'hashi', a: ['箸', 'はし', 1, 'chopsticks'], b: ['橋', 'はし', 2, 'bridge'] },
  { id: 'ame', a: ['雨', 'あめ', 1, 'rain'], b: ['飴', 'あめ', 0, 'sweets, candy'] },
  { id: 'hana', a: ['花', 'はな', 2, 'flower'], b: ['鼻', 'はな', 0, 'nose'] },
  { id: 'kaki', a: ['牡蠣', 'かき', 1, 'oyster'], b: ['柿', 'かき', 0, 'persimmon'] },
  { id: 'kami', a: ['神', 'かみ', 1, 'god'], b: ['紙', 'かみ', 2, 'paper'] },
  { id: 'ima', a: ['今', 'いま', 1, 'now'], b: ['居間', 'いま', 2, 'living room'] },
  { id: 'sake', a: ['鮭', 'さけ', 1, 'salmon'], b: ['酒', 'さけ', 0, 'sake, alcohol'] },
  { id: 'nihon', a: ['二本', 'にほん', 1, 'two (long things)'], b: ['日本', 'にほん', 2, 'Japan'] },
];

const top = (title: string, back: () => void) => h('div', { class: 'top' }, h('button', { class: 'x', 'aria-label': 'Back', onclick: back }, ic('back', '')), h('h2', null, title), h('span', { class: 'sp' }));
const EX: [string, number, string][] = [['さかな', 0, 'fish: flat, and the particle stays high'], ['ねこ', 1, 'cat: high first, then down'], ['たまご', 2, 'egg: up, then down inside the word'], ['いもうと', 4, 'younger sister: up, and the drop falls on the particle']];
export function pitchTool(back: () => void) {
  show(top('Pitch accent', back), h('div', { class: 'pg' },
    h('p', { class: 'p' }, 'Japanese words have a melody: each mora is high or low, and where the pitch drops can change the word. はし with a drop after は is chopsticks; with a drop after し it is bridge.'),
    h('div', { class: 'note' }, h('h4', null, 'Three rules'), h('p', null, 'The first and second mora are always different: low-high or high-low. Once the pitch drops it stays low to the end of the word. A word is known by where it drops, or that it never does (flat).')),
    h('p', { class: 'ey' }, 'The four patterns'),
    ...EX.map(([k, n, en]) => h('div', { class: 'card row', style: { justifyContent: 'space-between', gap: '12px' } }, pitchLine(k, n, true), h('span', { class: 'hint' }, en))),
    h('p', { class: 'hint' }, 'Every word card in the course now shows this line over the kana (turn it off in Settings). Copy it out loud in the Pitch mirror, which draws your own voice’s rise and fall.'),
    h('p', { class: 'ey' }, 'Pairs that only pitch tells apart'),
    ...PAIRS.map((p) => h('div', { class: 'card' }, ...(['a', 'b'] as const).map((s) => h('div', { class: 'row', style: { gap: '12px', alignItems: 'center' } },
      h('b', { class: 'jp', lang: 'ja', style: { minWidth: '3em' } }, p[s][0]), pitchLine(p[s][1], p[s][2]), h('span', { class: 'hint' }, p[s][3]))))),
    h('p', { class: 'hint' }, 'To hear them, try a dictionary app with recorded audio, or ask a speaker: the app’s voices don’t always say these pairs differently.'),
    h('div', { class: 'ft' }, h('button', { class: 'btn', onclick: () => pairDrill(back) }, 'Which line is it? · 8 questions'))));
}
function pairDrill(back: () => void) {
  const cards: Card[] = shuffle(PAIRS).map((p) => {
    const s = Math.random() < 0.5 ? 'a' : 'b';
    return { tag: 'read', practice: true, build(run, body) {
      const grid = h('div', { class: 'opts two' });
      body.append(h('p', { class: 'p' }, `Which line is ${p[s][1]}, “${p[s][3]}”?`), bigWord(p[s][0]), grid);
      (shuffle(['a', 'b'] as const)).forEach((o) => {
        const b = h('button', { class: 'opt', onclick: () => {
          if (grid.classList.contains('done')) return;
          grid.classList.add('done'); const ok = o === s; b.classList.add(ok ? 'ok' : 'no');
          run.answer(ok, `${ok ? 'Correct.' : 'Not quite.'} ${p[s][0]} is ${patternName(p[s][2], morae(p[s][1]).length)}; ${p[o === 'a' ? 'b' : 'a'][0]} is ${p[o === 'a' ? 'b' : 'a'][3]}.`, { undo: true });
        } }, pitchLine(p[o][1], p[o][2], true));
        grid.append(b);
      });
      run.footer('Next', run.next, false);
    } };
  });
  runSession({ cards, onExit: () => pitchTool(back), onDone: () => pitchTool(back) });
}
