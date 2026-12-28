/** One calm page for every exercise: what to do at the top, the thing itself in the middle, the answers at the bottom.
 * A picture is only here when it is the question, the answer, or a reminder of the word once you have answered. */
import { h } from '../ui';
import { sfx, sayLine, sayKana } from '../audio';
import { L } from '../data/content';
import { voiceOf } from '../cards';
import type { PickCtx, Skins } from './on';
import { stage, sound, slow, t, glyphEl } from './kit';
import { kanaOf } from '../data/kana';
import { ART } from './art';
import { ja, picOf, topicOf } from './words';
import { bit, sent } from './grammar';
import { later } from './letters';

type Kid = Node | null;
/** The page: heading, middle, and whatever the learner uses to answer. */
function page(body: HTMLElement, title: string, mid: Kid[], ...low: Kid[]) {
  stage(body, 'calm').classList.add('quiz');
  const m = h('div', { class: 'mid1' }, ...mid);
  body.append(t('lk-h head1', title), m, h('div', { class: 'lk-ask' }, ...low));
  return m;
}
const card = (id: string) => { const p = picOf(id, true); return p ? h('div', { class: 'pic1', 'data-tone': ART[id]?.tone ?? 'sand' }, p) : null; };
const both = (say: () => void, slowly: () => void) => h('div', { class: 'row c two1' }, sound(say, 'xl'), slow(slowly, 'm'));
/** What stays once you have answered: the Japanese, its meaning, and the picture you learned it with. */
const answer = (mid: HTMLElement, id: string, line: HTMLElement) => { const about = ART[id] ? id : topicOf(id); mid.replaceChildren(...[about ? card(about) : null, line, h('div', { class: 'row c' }, t('lk-h', L[id].en), sound(() => sayLine(id, voiceOf(id)), 's', 'play'))].filter((x): x is HTMLElement => !!x)); };
/** After a miss: what you tapped and what it was, one under the other, so you can see the difference. */
function mixed(c: PickCtx, o: PickCtx['opts'][number]) {
  const right = c.opts.find((x) => x.ok)!, line = (k: string, x: PickCtx['opts'][number]) => h('span', { class: 'mix' }, h('small', null, k), x.id ? h('span', { class: 'jp', lang: 'ja' }, L[x.id].ja) : null, h('b', { class: 'w' }, x.id ? L[x.id].en : x.label ?? ''));
  return h('span', { class: 'mixes' }, line('You tapped', o), line('It was', right));
}
function options(c: PickCtx, face: (o: PickCtx['opts'][number]) => Kid[], cls: string, done: () => void) {
  const grid = h('div', { class: `opts ${cls}` }, ...c.opts.map((o) => { const b = h('button', { class: 'opt', 'aria-label': o.id ? L[o.id].en : o.label ?? '', onclick: () => {
    if (grid.classList.contains('done')) return;
    grid.classList.add('done'); b.classList.add(o.ok ? 'ok' : 'no'); done(); c.answer(o, o.ok ? {} : { msg: mixed(c, o) });
  } }, ...face(o)); return b; }));
  return grid;
}
/** Hear a word, tap its picture. */
export function hearPic(c: PickCtx, id: string) {
  if (c.opts.some((o) => !o.id || !picOf(o.id))) return false;
  const mid: HTMLElement = page(c.body, 'Which word do you hear?', [both(() => c.spec.audio?.(), () => sayLine(id, voiceOf(id), true))],
    options(c, (o) => [card(o.id!), h('span', { class: 'nm' }, L[o.id!].en)], `pics n${c.opts.length}`, () => answer(mid, id, ja(id))));
  c.spec.audio?.();
}
/** Read it, tap what it means. */
export function readIt(c: PickCtx, id: string) {
  const mid: HTMLElement = page(c.body, 'What does it mean?', [ja(id, [...L[id].ja].length > 7 ? 'line' : '')], options(c, (o) => [o.id ? L[o.id].en : o.label ?? ''] as unknown as Kid[], 'one', () => { answer(mid, id, ja(id, [...L[id].ja].length > 7 ? 'line' : '')); sayLine(id); }));
}
/** See a letter, tap its sound. */
export function letterIt(c: PickCtx, k: string) {
  const mid: HTMLElement = page(c.body, 'How do you read it?', [glyphEl(k, 8, 'let1')], options(c, (o) => [o.label ?? ''] as unknown as Kid[], 'keys', () => { mid.replaceChildren(glyphEl(k, 8, 'let1'), h('div', { class: 'row c' }, t('lk-ro sm', kanaOf(k).r), sound(() => sayKana(k), 's', 'play'))); }));
}
/** Boxes that fill up as tiles are tapped, for a word (letters) or a sentence (words). */
function fill(run: { footer: Skins['build'] extends never ? never : any; next: () => void }, body: HTMLElement, id: string, title: string, mid: Kid[], tiles: string[][], want: string[][], finish: (b: string[][]) => boolean, letters: boolean) {
  const built: string[][] = [], used: HTMLButtonElement[] = []; let locked = false;
  const line = h('div', { class: `line1${letters ? ' lets' : ''}`, lang: 'ja', 'aria-live': 'polite' });
  const draw = (cs = built) => line.replaceChildren(...want.map((_, i) => h('span', { class: `box1${cs[i] ? ' on' : ''}` }, cs[i] ? h('div', { class: 'rl' }, bit(cs[i])) : null)));
  const undo = h('button', { class: 'tile undo', disabled: true, onclick: () => { if (locked || !built.length) return; sfx('tap'); built.pop(); used.pop()!.disabled = false; undo.disabled = !built.length; draw(); } }, 'Undo');
  const row = h('div', { class: `tiles${letters ? ' lets' : ''}` }, ...tiles.map((c) => { const b = h('button', { class: 'tile', lang: 'ja', 'data-k': c[0], onclick: () => {
    if (locked || b.disabled) return;
    sfx('tap'); b.disabled = true; used.push(b); built.push(c); undo.disabled = false; draw();
    if (built.length < want.length) return;
    locked = true; const ok = finish(built); later(() => answer(m, id, letters ? ja(id) : sent(want)), ok ? 0 : 700);
  } }, h('div', { class: 'rl' }, bit(c))); return b; }), undo);
  const m = page(body, title, [...mid, line], row); draw(); run.footer('Next', run.next, false);
}
export const calm: Partial<Skins> = {
  spell: (m) => fill(m.run, m.body, m.id, m.cue === 'pic' ? 'Spell the word' : 'Spell what you hear', [m.cue === 'pic' ? card(m.id) : both(m.say, m.slow), m.cue === 'pic' ? t('lk-h c', L[m.id].en) : null], m.tiles.map((k) => [k, '']), m.letters.map((k) => [k, '']), (b) => m.finish(b.map((x) => x[0]).join('')), true),
  build: (m) => fill(m.run, m.body, m.id, 'Say it in Japanese', [t('lk-h c big1', L[m.id].en)], m.tiles, m.want, (b) => m.finish(b), false),
  gap: (m) => {
    const { run, body, id, at } = m, cs = L[id].chunks as string[][];
    const draw = (c?: string[]) => h('div', { class: 'line1 gap1', lang: 'ja' }, ...cs.map((x, i) => (i === at ? h('span', { class: `box1${c ? ' on' : ''}` }, c ? h('div', { class: 'rl' }, bit(c)) : null) : h('div', { class: 'rl' }, bit(x)))));
    const row = h('div', { class: 'tiles' }, ...m.tiles.map((c) => { const b = h('button', { class: 'tile', lang: 'ja', onclick: () => { if (row.classList.contains('done')) return; row.classList.add('done'); sfx('tap'); mid.querySelector('.gap1')!.replaceWith(draw(c)); later(() => answer(mid, id, sent(cs, [at])), m.right(c) ? 0 : 700); m.finish(c); } }, h('div', { class: 'rl' }, bit(c))); return b; }));
    const mid = page(body, 'Fill in the gap', [draw(), h('div', { class: 'row c' }, t('lk-h', L[id].en), sound(m.say, 's', 'play'))], row); run.footer('Next', run.next, false);
  },
  theatre: (body, words, line, chips, after) => { const m = page(body, 'Say it in Japanese', [card(words[0]), t('lk-h c big1', line)]); void m; body.classList.remove('quiz'); body.lastElementChild!.remove(); body.append(h('div', { class: 'low1' }, ...chips, ...after)); return () => {}; },
};
const PLAIN = ['typer', 'buoy', 'swap', 'mask', 'strips', 'talk1'];
/** Put the calm page in place of the dressed-up exercises. */
export function useCalm(skins: Partial<Skins>) {
  const old = { pick: skins.pick!, scene: skins.scene! };
  Object.assign(skins, calm, {
    pick: (kind: string, c: PickCtx) => (kind === 'sign' ? (letterIt(c, c.spec.look![1]), true) : kind === 'machine' ? hearPic(c, c.spec.look![1]) !== false : kind === 'curtain' ? (readIt(c, c.spec.look![1]), true) : old.pick(kind, c)),
    scene: ((body, kind, info) => { const r = old.scene(body, kind, info); if (PLAIN.includes(kind)) { body.querySelector('.view1')?.remove(); document.getElementById('app')!.dataset.look = 'calm'; } return r; }) as Skins['scene'],
  });
}
