/** The end of a lesson in the playful chapters. Someone rides in on a band of colour, and who it is, what they say and the colour depend
 * on how it went. The button works from the first moment. "Look back" shows the whole lesson as tiles, each with the reason behind it. */
import './play.css';
import { h } from '../ui';
import { show } from '../engine';
import { sayKana, sayLine, sfx } from '../audio';
import { S } from '../store';
import { L, grammar } from '../data/content';
import { isKanji, kanaOf } from '../data/kana';
import { kread, rl } from '../cards';
import { dress } from '../look/on';
import { moves, sound } from '../look/kit';
import { fig, NAMES } from '../cozy/figs';
import { bits } from '../cozy/path';

export interface Finish { n: number; place: string; can: string; right: number; asked: number; missed: string[]; /** Everything this lesson taught or asked, k: w: p: g: */ seen: string[]; mins: number; /** A week or more away before this lesson. */ back: boolean; main: [string, () => void]; link?: [string, () => void] }
type Mood = 'all' | 'some' | 'back' | 'none';
/** What each person says: every answer right, some missed, a lesson without questions. */
const SAYS: Record<string, Record<'all' | 'some' | 'none', [string, string]>> = {
  nami: { all: ['Not one mistake', 'Nami says she knew it. She did not.'], some: ['A few waves, still standing', 'Nami falls in the sea every summer. Every summer she goes back in.'], none: ['Smooth sailing', 'Nami waves her fan at you. That is high praise.'] },
  mika: { all: ['Every single one', 'Mika throws her rice ball in the air. She catches it, too.'], some: ['Done, and a bit wiser', 'Mika has packed the same box wrong three times. It happens.'], none: ['That was lovely', 'Mika saved you half a rice ball. A small half.'] },
  kenji: { all: ['Perfect, and on time', 'Kenji would like to know how you do that.'], some: ['You made it', 'Kenji trips on the stairs every morning and still gets to work.'], none: ['Made it!', 'Kenji is out of breath. You are not.'] },
  aya: { all: ['Full marks', 'Aya draws her biggest flower circle for you.'], some: ['Good lines, one blot', 'Aya keeps her blots. “They show where I learned something.”'], none: ['Beautifully done', 'Aya lets the ink dry and nods.'] },
  yuta: { all: ['Total victory', 'Yuta has told his beetle all about it.'], some: ['A hard-won battle', 'Yuta’s helmet slipped twice. He won anyway.'], none: ['Quest complete', 'Yuta salutes with his paper sword.'] },
  fumi: { all: ['Not a stitch dropped', 'Grandma Fumi is knitting you a medal. It may take a while.'], some: ['A few dropped stitches', 'Grandma Fumi picks them up again. So did you.'], none: ['That warms the heart', 'Grandma Fumi pours you a cup of tea.'] },
};
const WHO = Object.keys(SAYS);
export const moodOf = (o: Pick<Finish, 'right' | 'asked' | 'back'>): Mood => (o.back ? 'back' : !o.asked ? 'none' : o.right >= o.asked ? 'all' : 'some');

/** What a tile shows: the Japanese, what it means, and why it is so. */
export interface Tile { item: string; face: string; en: string; why: string; say?: () => void; line?: string }
export function tileOf(item: string): Tile | null {
  const at = item.indexOf(':'), k = item.slice(0, at), id = item.slice(at + 1), mine = S.hooks[item];
  if (k === 'k') { const d = kanaOf(id); return d ? { item, face: id, en: isKanji(id) ? kread(id) : d.r, why: mine ?? d.hook, say: () => sayKana(id) } : null; }
  if (k === 'g') { try { const g = grammar(id); return { item, face: '', en: g.pattern, why: g.note, line: g.examples[0] }; } catch { return null; } }
  if ((k === 'w' || k === 'p') && L[id]) return { item, face: k === 'w' ? L[id].ja : '', en: L[id].en, why: mine ?? '', say: () => sayLine(id), line: k === 'p' ? id : undefined };
  return null;
}
export function finishPage(o: Finish) {
  const mood = moodOf(o), who = mood === 'back' ? 'kenji' : WHO[o.n % WHO.length], [head, joke] = mood === 'back' ? ['You came back', 'That is the hardest part. Kenji is late every day, and he still counts it.'] : SAYS[who][mood];
  const f = fig(who, 'stand'), fixed = o.missed.length, tiles = o.seen.map(tileOf).filter((t): t is Tile => !!t), won: [string, string][] = [...(o.asked ? [[`${o.right} of ${o.asked}`, 'right first time'] as [string, string]] : []), ...(fixed ? [[String(fixed), 'to look at again'] as [string, string]] : []), [`${o.mins} min`, 'today']];
  const btn = (t: string, fn: () => void, cls = 'btn') => h('button', { class: cls, onclick: fn }, t);
  const view = show(h('div', { class: 'pg fin', 'data-mood': mood }, h('div', { class: 'fin-in' },
    h('div', { class: 'fin-hero' }, h('i', { class: 'band' }), mood === 'all' ? bits(14, 'big') : h('i'), h('div', { class: 'ride' }, f)),
    h('div', { class: 'fin-txt' }, h('h1', null, head), h('p', null, joke)),
    h('div', { class: 'fin-res' }, ...won.map(([a, b], i) => h('div', { style: `--i:${i}` }, h('b', null, a), h('span', null, b)))),
    h('p', { class: 'hint c' }, `${o.place}.${o.can ? ` You can now ${o.can.replace(/^You can (now )?/i, '').replace(/^./, (c) => c.toLowerCase()).replace(/\.$/, '')}.` : ''}`))),
  h('div', { class: 'ft' }, btn(...o.main), h('div', { class: 'row c' }, ...(tiles.length ? [btn('Look back', () => lookBack(o, tiles), 'link')] : []), ...(o.link ? [btn(o.link[0], o.link[1], 'link')] : []))));
  dress('cozy'); view.classList.add('cozy-fin'); sfx('done'); setTimeout(() => f.play('yes'), moves() ? 480 : 0);
  f.setAttribute('aria-label', NAMES[who]);
}
function lookBack(o: Finish, tiles: Tile[]) {
  const miss = (t: Tile) => o.missed.includes(t.item), box = h('div', { class: 'lb-one', 'aria-live': 'polite' }), grid = h('div', { class: 'lb-grid' });
  const pick = (t: Tile, b: HTMLElement) => { grid.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    box.replaceChildren(h('div', { class: 'lb-top' }, t.face ? h('span', { class: 'jp', lang: 'ja' }, t.face) : t.line ? rl(t.line) : h('span'), t.say ?? t.line ? sound(t.say ?? (() => sayLine(t.line!)), 's', 'play') : h('span')), h('b', null, t.en), o.seen.length && o.asked && miss(t) ? h('p', { class: 'lb-no' }, 'Missed today. It comes back in your next warm-up.') : h('span'), t.why ? h('p', null, t.why) : h('span')); };
  const list = [...tiles].sort((a, b) => +miss(b) - +miss(a)), bs = list.map((t) => { const b = h('button', { class: `lb-t${miss(t) ? ' miss' : ''}${t.face ? '' : ' wide'}`, 'aria-pressed': 'false', onclick: () => pick(t, b) }, h('span', t.face ? { class: 'jp', lang: 'ja' } : {}, t.face || t.en)); return b; }); grid.append(...bs);
  show(h('div', { class: 'top' }, h('button', { class: 'link', onclick: () => finishPage(o) }, 'Back'), h('h2', null, 'Look back'), h('span', { class: 'sp' })), h('div', { class: 'pg lb' }, h('p', { class: 'hint' }, o.missed.length ? 'Tap a tile. The yellow ones are worth a second look.' : 'Tap a tile to see it once more, and why it is so.'), box, grid), h('div', { class: 'ft' }, h('button', { class: 'btn', onclick: o.main[1] }, o.main[0])));
  dress('cozy'); pick(list[0], bs[0]);
}
