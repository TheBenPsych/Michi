/** The last look: today's words and kanji as a stack of picture cards at the end of a lesson. Say it, flip it, keep it or put it back.
 * Nothing is graded, but a card that was not known comes up in tomorrow's review. It can be left at any moment. */
import './stack.css';
import { h, ic } from '../ui';
import { show } from '../engine';
import { sayKana, sayLine, sfx } from '../audio';
import { S, knows, save, today } from '../store';
import { L, STEP_ITEMS } from '../data/content';
import { isKanji, kanaOf } from '../data/kana';
import { kread, shuffle } from '../cards';
import { inKanji } from '../kanjiwords';
import { dress, look } from '../look/on';
import { moves } from '../look/kit';
import { ART } from '../look/art';
import { picOf, readable } from '../look/words';
import { hostRow } from './host';
import { fromRow, kanjiEl } from './parts';

const MOST = 8, LEAST = 3;
/** The cards of step n (0-based): new kanji first in line for a place, then words with a picture, then other words. */
export function stackIds(n: number): string[] {
  const met = STEP_ITEMS[n].filter((x) => S.items[x]), ks = met.filter((x) => x.startsWith('k:') && isKanji(x.slice(2))), ws = met.filter((x) => x.startsWith('w:') && readable(L[x.slice(2)].ja));
  const pics = ws.filter((x) => picOf(x.slice(2))), ids = [...new Set([...ks.slice(0, 4), ...pics, ...ws])].slice(0, MOST);
  return ids.length < LEAST ? [] : shuffle(ids);
}
const front = (x: string): HTMLElement => {
  const id = x.slice(2);
  if (x[0] === 'k') return h('div', { class: 'st-f' }, h('div', { class: 'st-k' }, kanjiEl(id)), h('p', null, 'What does it mean?'));
  const p = picOf(id); if (p) p.classList.add('go');
  return h('div', { class: 'st-f' }, p ? h('div', { class: 'cz-pic st-pic', 'data-tone': ART[id]?.tone ?? 'sand' }, p) : null, h('p', { class: p ? '' : 'st-en' }, L[id].en));
};
const say = (x: string) => (x[0] === 'k' ? sayKana(x.slice(2)) : sayLine(x.slice(2)));
const back = (x: string): HTMLElement => {
  const id = x.slice(2), kj = x[0] === 'k' ? null : inKanji(id), ja = x[0] === 'k' ? kread(id) : L[id].ja;
  return h('div', { class: 'st-f st-b' }, x[0] === 'k' ? h('div', { class: 'st-k sm' }, kanjiEl(id)) : null, h('p', { class: 'st-ja jp', lang: 'ja', style: `--n:${[...(kj ?? ja)].length}` }, kj ?? ja), kj ? h('p', { class: 'jp st-rd', lang: 'ja' }, ja) : null, h('p', null, x[0] === 'k' ? kanaOf(id).mean! : L[id].en),
    x[0] === 'k' && knows(id) ? fromRow(id) : null, h('button', { class: 'play lk-p m', 'aria-label': 'Play', onclick: (e: Event) => { e.stopPropagation(); say(x); } }, ic('sound', '')));
};

/** Shows the stack, then calls done. With too few cards it goes straight on. */
export function lastLook(n: number, who: string, done: () => void) {
  const pile = stackIds(n); if (!pile.length) return done();
  const total = pile.length; let kept = 0, flipped = false, busy = false;
  const table = h('div', { class: 'st-table' }), again = h('button', { class: 'btn ghost', onclick: () => put(false) }, 'Not yet'), yes = h('button', { class: 'btn', onclick: () => (flipped ? put(true) : flip()) }, 'Flip');
  const bar = h('i'), top = h('div', { class: 'top' }, h('button', { class: 'x', 'aria-label': 'Skip', onclick: done }, ic('close', '')), h('div', { class: 'prog' }, bar));
  const box = h('div', { class: 'pg stage lk-cozy st-page' }), ft = h('div', { class: 'ft st-ft' }, yes);
  show(top, box, ft).classList.add('lesson'); look.host = who; dress('cozy');
  const host = hostRow(h('b', null, 'One last look. '), 'Say it, then flip the card.'); box.append(host, table);
  let el: HTMLElement;
  const draw = () => {
    flipped = false; busy = false; bar.style.width = `${(kept / total) * 100}%`; yes.textContent = 'Flip'; again.remove();
    if (!pile.length) { busy = true; return done(); }
    el = h('div', { class: 'st-card', role: 'button', tabindex: 0, 'aria-label': 'Flip the card', onclick: () => { if (!flipped && !moved) flip(); } }, front(pile[0]));
    table.replaceChildren(...pile.slice(1, 3).reverse().map((_, i, a) => h('div', { class: 'st-card under', style: `--d:${a.length - i}` })), el); drag();
  };
  const flip = () => { if (busy || flipped) return; flipped = true; el.classList.add('flip'); el.replaceChildren(back(pile[0])); say(pile[0]); yes.textContent = 'Got it'; ft.prepend(again); };
  const put = (ok: boolean) => {
    if (busy) return; busy = true; const x = pile.shift()!; sfx(ok ? 'good' : 'tap');
    if (ok) kept++; else { pile.push(x); const it = S.items[x]; if (it) { it.due = Math.min(it.due, today() + 1); save(); } }
    look.react?.(ok); el.style.transition = 'transform .24s ease-in,opacity .24s'; el.style.transform = `translate(${ok ? 120 : -120}%,-6%) rotate(${ok ? 16 : -16}deg)`; el.style.opacity = '0';
    if (moves()) setTimeout(() => { if (box.isConnected) draw(); }, 200); else draw();
  };
  /** Once flipped, the card can also be pushed aside: right to keep it, left to see it again. */
  let moved = false;
  const drag = () => {
    let x0 = 0, dx = 0, on = false; const c = el; moved = false;
    c.onpointerdown = (e) => { if ((e.target as Element).closest('button')) return; on = true; x0 = e.clientX; dx = 0; moved = false; };
    c.onpointermove = (e) => { if (!on || !flipped || busy) return; dx = e.clientX - x0; if (Math.abs(dx) > 6 && !moved) { moved = true; c.setPointerCapture(e.pointerId); } if (moved) { c.style.transition = 'none'; c.style.transform = `translateX(${dx}px) rotate(${dx / 18}deg)`; } };
    c.onpointerup = c.onpointercancel = () => { if (!on) return; on = false; if (!moved) return; if (Math.abs(dx) > 80) put(dx > 0); else { c.style.transition = ''; c.style.transform = ''; } };
    c.onkeydown = (e) => { if (e.key === 'Enter' && !flipped) { e.stopPropagation(); flip(); } };
  };
  draw();
}
