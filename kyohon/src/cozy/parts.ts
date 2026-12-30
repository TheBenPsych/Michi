/** The kanji-part cards and the parts page. parts.ts decides what is taught when; this draws it, with the cozy page and Aya, who is
 * always writing. Nothing is graded: a guess is allowed to be wrong. */
import './parts.css';
import { h, ic, jp } from '../ui';
import { show, type Card } from '../engine';
import { sfx, sayKana } from '../audio';
import { knows } from '../store';
import { kanaOf } from '../data/kana';
import { strokesOf } from '../strokes';
import { look } from '../look/on';
import { stage, svg, raw, t } from '../look/kit';
import { kread, shuffle } from '../cards';
import { NEW_PART, PART_AGAIN, PARTS, MODEL, partOf, partStep, strokesIn, builtFrom, kanjiWith, knowsPart, without, wrongMeans, wrongParts, wrongSounds, meansOf, fullOf, type Part, type Plan } from '../parts';
import { PIC, HORN } from './partart';
import { hostRow } from './host';

/** A kanji drawn from its strokes, with one part in colour. */
export function kanjiEl(k: string, id = '', cls = ''): HTMLElement {
  const on = new Set(id ? strokesIn(k, id) : []); let i = 0;
  return raw(svg(strokesOf(k).map((d, n) => `<path d="${d}" pathLength="100"${on.has(n) ? ` class="on" style="--i:${i++}"` : ''}/>`).join(''), 109, 109, `kp ${cls}`), '', 'width:100%;display:grid;place-items:center');
}
/** The part alone, cut out of a kanji that has it. */
export function partEl(id: string, cls = ''): HTMLElement {
  const [k, [x, y, w]] = MODEL[id], ds = strokesOf(k);
  return raw(`<svg class="kp ${cls}" viewBox="${x} ${y} ${w} ${w}" aria-hidden="true">${strokesIn(k, id)!.map((n, i) => `<path class="on" pathLength="100" style="--i:${i}" d="${ds[n]}"/>`).join('')}</svg>`, '', 'width:100%;display:grid;place-items:center');
}
export const picEl = (p: Part) => raw(svg(p.name ? PIC[p.id]() : HORN(), 100, 100), 'pp');
const called = (p: Part) => p.name ?? p.kana!;
/** A kanji to look at: what it means or how it is read, whichever the part is about. Tap it to hear it. */
const sample = (p: Part, k: string, i = 0) => h('button', { class: 'pt-k pt-pop', style: `--i:${i}`, 'aria-label': `${k}, ${meansOf(k)}. Play`, onclick: () => sayKana(k) }, kanjiEl(k, p.id), p.name ? null : h('small', { class: 'jp', lang: 'ja' }, kread(k)), h('small', null, meansOf(k)));

/** The page, with whoever is in the lesson, or Aya. */
function page(body: HTMLElement, says: (Node | string)[], ...mid: (Node | null)[]) {
  look.host ||= 'aya';
  stage(body, 'cozy').classList.add('quiz');
  const m = h('div', { class: 'cz-mid' }, ...mid); body.append(hostRow(...says), m); return m;
}
const card = (build: Card['build']): Card => ({ tag: 'read', practice: true, build });

/** Meet it: the picture, the part drawing itself beside it, and the kanji you already know that have it. */
const meet = (p: Part, ex: string[]): Card => card((run, body) => {
  const full = fullOf(p.id), self = full !== p.id && knows(full);
  page(body, p.name ? [h('b', null, 'A kanji is built from parts. '), 'This one means ', h('b', null, p.name), '.'] : [h('b', null, 'Some parts tell you the sound. '), 'This one often says ', h('b', { class: 'jp', lang: 'ja' }, p.kana!), '.'],
    h('div', { class: 'pt-duo' }, picEl(p), h('div', { class: 'pt-cell' }, partEl(p.id, 'draw'))),
    t('pt-note', p.name ? p.note : `${p.odds![0] === p.odds![1] ? `All ${p.odds![1]}` : `${p.odds![0]} of the ${p.odds![1]}`} kanji with it in this course can be read ${p.kana}. ${p.odds![0] === p.odds![1] ? '' : 'It is a good first guess, not a promise.'}`),
    h('div', { class: 'pt-ex' }, ...[...(self ? [full] : []), ...ex].slice(0, 3).map((k, i) => sample(p, k, i + 2))));
  body.classList.remove('quiz'); run.footer('Got it', run.next);
});
/** Find it: tap every kanji that has the part. */
const find = (p: Part, ex: string[]): Card => card((run, body) => {
  const right = ex.filter((k) => k !== p.id).slice(0, 3), all = shuffle([...right, ...without(p.id, 6 - right.length)]);
  let left = right.length, slips = 0;
  const count = t('lk-hint', ''), say = () => { count.textContent = left ? `${left} left to find` : ''; };
  const grid = h('div', { class: 'pt-grid' }, ...all.map((k, i) => { const ok = right.includes(k), b = h('button', { class: 'pt-t pt-pop', style: `--i:${i}`, lang: 'ja', 'aria-label': k, onclick: () => {
    if (b.classList.contains('hit') || b.classList.contains('miss') || !left) return;
    if (ok) { b.classList.add('hit'); b.replaceChildren(kanjiEl(k, p.id)); left--; say(); if (left) sfx('good'); else done(); } else { slips++; sfx('bad'); b.classList.add('miss'); }
  } }, kanjiEl(k)); return b; }));
  const done = () => run.answer(true, h('span', null, `${right.map((k) => `${k} ${meansOf(k)}`).join(' · ')}. ${p.name ? `Each has the ${p.name} part.` : `Each is read ${p.kana}.`}`), { title: slips ? 'Found them' : 'Sharp eyes' });
  page(body, ['Tap every kanji with ', h('b', null, p.name ? `the ${p.name} part` : 'this part'), ' in it.'], h('div', { class: 'pt-key' }, picEl(p), h('span', { style: 'width:44px' }, partEl(p.id))), grid, count);
  say(); run.footer('Next', run.next, false);
});
interface Choice { label: string; ok?: boolean; pic?: Part; ja?: boolean }
/** What is said and shown is made when the card opens: a card can be made long before, or shown twice. */
const ask = (says: () => (Node | string)[], k: string, id: string, key: (() => Node) | null, choices: Choice[], yes: string, no: string): Card => card((run, body) => {
  const grid = h('div', { class: 'opts cz-opts one' }, ...shuffle(choices).map((o) => { const b = h('button', { class: 'opt', 'data-ok': o.ok ? '1' : null, onclick: () => {
    if (grid.classList.contains('done')) return;
    grid.classList.add('done'); b.classList.add(o.ok ? 'ok' : 'no'); if (!o.ok) grid.querySelector('[data-ok]')?.classList.add('ok');
    sayKana(k); mid.replaceChildren(big, t('pt-name', `${meansOf(k)} · `, jp(kread(k))));
    // A wrong guess is part of the exercise: it is told, and the lesson goes on.
    run.tell(!!o.ok, o.ok ? yes : no, o.ok ? 'You worked it out' : 'A fair guess', ['Next', run.next]);
    body.classList.add('answered', o.ok ? 'ok' : 'no');
  } }, o.pic ? picEl(o.pic) : null, h('span', o.ja ? { class: 'jp', lang: 'ja' } : null, o.label)); return b; }));
  const big = h('div', { class: 'pt-big' }, kanjiEl(k, id, 'pale')), mid = page(body, says(), big, key?.() ?? null);
  body.append(h('div', { class: 'lk-ask' }, grid)); run.footer('Next', run.next, false);
});
/** Work out a kanji nobody has told you yet, from its part. */
const guess = (p: Part, plan: Plan): Card => {
  const k = plan.k;
  return p.name ? ask(() => [h('b', null, 'You have never seen this one. '), 'What could it mean?'], k, p.id, () => h('div', { class: 'pt-key' }, picEl(p), p.name), [{ label: meansOf(k), ok: true }, ...wrongMeans(plan).map((label) => ({ label }))],
    `${k} is “${meansOf(k)}”. The ${p.name} part gave it away. You learn it properly next.`, `${k} is “${meansOf(k)}”. Look for the ${p.name} part. You learn it properly next.`)
    : ask(() => [h('b', null, 'You have never seen this one. '), 'How could it be read?'], k, p.id, null, [{ label: p.kana!, ja: true, ok: true }, ...wrongSounds(plan).map((label) => ({ label, ja: true }))],
      `${k} is read ${p.kana}, like ${plan.ex.slice(0, 2).join(' and ')}. It means “${meansOf(k)}”.`, `The part says ${p.kana}, as in ${plan.ex.slice(0, 2).join(' and ')}. ${k} means “${meansOf(k)}”.`);
};
/** Much later: a new kanji has a part from before. What did it say? */
const again = (p: Part, plan: Plan): Card => (p.name
  ? ask(() => [h('b', null, 'A new kanji, an old friend. '), 'What does the coloured part mean?'], plan.k, p.id, null, [{ label: p.name, pic: p, ok: true }, ...wrongParts(plan).map((x) => ({ label: x.name!, pic: x }))],
    `That part is ${p.name}, and ${plan.k} is “${meansOf(plan.k)}”.`, `That part is ${p.name}, as in ${plan.ex.slice(0, 2).join(' and ')}. ${plan.k} is “${meansOf(plan.k)}”.`)
  : guess(p, plan));

/** The part cards of step n (0-based), or none. They stand just before the new kanji they lead to. */
export function partCards(n: number): { k: string; cards: Card[] } | null {
  const plan = NEW_PART.get(n), old = PART_AGAIN.get(n);
  if (plan) { const p = partOf(plan.id), known = [...plan.ex]; return { k: plan.k, cards: [meet(p, known), find(p, known), guess(p, plan)] }; }
  return old ? { k: old.k, cards: [again(partOf(old.id), old)] } : null;
}
/** Puts them there. A kanji the learner already met (a step played again) keeps its cards, as a reminder. */
export function withParts(cards: Card[], n: number): Card[] {
  const x = partCards(n); if (!x) return cards;
  const at = Math.max(0, cards.findIndex((c) => c.learn === `k:${x.k}`));
  return [...cards.slice(0, at), ...x.cards, ...cards.slice(at)];
}

/* ---------- parts elsewhere in the app ---------- */
/** "Built from": the parts of this kanji the learner has been taught, as small buttons. */
export function fromRow(k: string, open?: (id: string) => void): HTMLElement | null {
  const ps = builtFrom(k); if (!ps.length) return null;
  return h('div', { class: 'pt-from', 'aria-label': 'Built from' }, ...ps.map((p) => h(open ? 'button' : 'div', { class: 'pt-chip', style: open ? null : 'cursor:default', onclick: open ? () => open(p.id) : null }, picEl(p), h('span', { style: 'width:30px' }, partEl(p.id)),
    h('span', null, h('small', null, p.name ? 'it is about' : 'it sounds like'), h('b', p.name ? null : { class: 'jp', lang: 'ja' }, called(p))))));
}
const top = (title: string, back: () => void) => h('div', { class: 'top' }, h('button', { class: 'x', 'aria-label': 'Back', onclick: back }, ic('back', '')), h('h2', null, title), h('span', { class: 'sp' }));
export const partsKnown = () => PARTS.filter((p) => knowsPart(p.id)).sort((a, b) => partStep.get(a.id)! - partStep.get(b.id)!);
/** Every part met so far. */
export function partsPage(back: () => void) {
  const ps = partsKnown(), list = (xs: Part[]) => h('div', { class: 'pt-list' }, ...xs.map((p) => h('button', { class: 'pt-item', onclick: () => partPage(p.id, () => partsPage(back)) }, picEl(p), h('span', { class: 'pt-row' }, h('span', { style: 'width:24px' }, partEl(p.id)), h('span', p.name ? null : { class: 'jp', lang: 'ja' }, called(p))))));
  const mean = ps.filter((p) => p.name), snd = ps.filter((p) => !p.name);
  show(top('Kanji parts', back), h('div', { class: 'pg' }, h('p', { class: 'p' }, `Kanji are built from smaller parts. You know ${ps.length} of ${PARTS.length}. Each one helps you guess kanji you have never seen.`),
    mean.length ? h('p', { class: 'ey' }, 'What a kanji is about') : null, mean.length ? list(mean) : null, snd.length ? h('p', { class: 'ey' }, 'How a kanji sounds') : null, snd.length ? list(snd) : null));
}
/** One part, and the kanji you know that have it. */
export function partPage(id: string, back: () => void) {
  const p = partOf(id), ks = kanjiWith(id).filter(knows), fit = ks.filter((k) => p.fits.includes(k)), rest = ks.filter((k) => !p.fits.includes(k));
  const row = (xs: string[]) => h('div', { class: 'pt-ex' }, ...xs.slice(0, 60).map((k) => sample(p, k)));
  show(top(p.name ? `The ${p.name} part` : `The ${p.kana} part`, back), h('div', { class: 'pg' }, h('div', { class: 'pt-duo' }, picEl(p), h('div', { class: 'pt-cell' }, partEl(id, 'draw'))),
    h('p', { class: 'p c' }, p.name ? p.note : `${p.odds![0]} of the ${p.odds![1]} kanji with it in this course can be read ${p.kana}.`),
    fit.length ? h('p', { class: 'ey' }, p.name ? 'Kanji you know where it fits' : 'Kanji you know that say it') : null, fit.length ? row(fit) : null,
    rest.length ? h('p', { class: 'ey' }, 'It is in these too') : null, rest.length ? h('p', { class: 'hint' }, p.name ? 'Here it is only a shape, or the link is an old one.' : 'These are usually read another way.') : null, rest.length ? row(rest) : null));
}
