/** Runs a list of cards one at a time: progress bar on top, one thing in the middle, one main button at the bottom. */
import { h, clear, ic } from './ui';
import { sfx, stopAudio, endPlaying } from './audio';
import { grade, ungrade, snapshot, Graded, S, dev } from './store';
import { resetKeys } from './desk';
import { look, undress } from './look/on';

export interface Card {
  /** The item this card tests (k:あ, w:ie, p:ohayo). Graded on the first try only. */
  item?: string;
  retry?: boolean;
  /** In the mistakes round at the end: which one this is, of how many. */
  round?: [number, number];
  /** The item this card teaches (study) or lets the learner try without grading (practice). Used by the pacing test. */
  learn?: string;
  practice?: boolean;
  /** What kind of task this is: shown as a coloured tag above the card. */
  tag?: Tag;
  /** A sentence-building card's line and pool, so the course can put a fill-the-gap card before it. */
  gap?: { id: string; pool: string[] };
  /** Set on fill-the-gap cards: their tier (1-4). */
  fill?: number;
  /** Set on the seven extra exercise types (drills.ts): which one it is. */
  drill?: string;
  /** Set on the playful cards (src/play): which kind. */
  play?: 'act' | 'hand' | 'tale' | 'fade';
  /** A fill-the-gap card's (first) line, so the course can ask for the whole of it by ear instead (typing.ts). */
  line?: string;
  /** A card that asks for one word by tapping: which word, and from what (its sound, its picture or its meaning). */
  spells?: { id: string; cue: 'audio' | 'pic' | 'mean' };
  /** Set on cards answered with whole Japanese (typing.ts): which kind. */
  typed?: 'dictate' | 'word' | 'swap' | 'fix';
  /** Set on cards about a word written in kanji (kanjiwords.ts): what they ask. */
  inKanji?: 'meet' | 'pick' | 'which' | 'mean' | 'type';
  /** A listening card's dialogue lines, so the course can add a listen-and-answer card after it. */
  dlg?: [string, 'f' | 'm', string][];
  /** Marks where a chapter conversation is to be listened to (drills.ts, HEAR). */
  hear?: boolean;
  build(run: Run, body: HTMLElement): void;
}
export type Tag = 'listen' | 'read' | 'speak';
const TAGS: Record<Tag, [string, string]> = { listen: ['Listen', 'ear'], read: ['Read and write', 'pen'], speak: ['Speak', 'mic'] };
export const tagEl = (t: Tag) => h('span', { class: `tag ${t}` }, ic(TAGS[t][1], ''), TAGS[t][0]);
export interface Stats { asked: number; right: number; missed: string[]; /** Everything that was asked, in order. */ seen?: string[] }
export interface Run {
  next(): void;
  /** Set the main button. */
  footer(label: string, fn: () => void, enabled?: boolean): void;
  enable(on: boolean): void;
  /** Show the result of an answer, record it, and bring a missed card back a little later. */
  answer(ok: boolean, msg: string | Node, o?: { undo?: boolean; extra?: Node; /** The answer was looked at first: go on, but record nothing. */ free?: boolean; /** Instead of "Right" or "Not this time". */ title?: string; /** Instead of Next. */ then?: [string, () => void] }): void;
  /** Show the same result panel without recording anything. */
  tell(ok: boolean, msg: string | Node, title: string, then: [string, () => void]): void;
  /** Record a self-marked answer and go straight on (a miss comes back a little later). */
  mark(ok: boolean): void;
  redraw(): void;
}
let root: HTMLElement;
export const mount = (el: HTMLElement) => { root = el; };
/** True while the home (or welcome) screen is showing; used by the Android back button. */
export const nav: { home: boolean; /** The side menu for tool pages on wide screens, set by the screens. */ side?: () => Node } = { home: false };
/** Extra help shown under a missed answer (the memory hook), set by the screens. */
export const help: { hint?: (item: string) => Node | null } = {};
/** True while a graded question is on screen, so tapping a word (lookup.ts) never shows the answer. */
export const lookupLock = { on: false };
/** Something a screen started that must end when the learner leaves it by any route (its own buttons, the side menu, Android Back). */
export const leaving: { fn?: () => void } = {};
/** Swap the whole screen. */
export function show(...kids: (Node | null | false)[]) {
  undress(); look.on = false; look.host = ''; look.react = undefined;
  const off = leaving.fn; leaving.fn = undefined; off?.();
  endPlaying(); stopAudio(); // a new screen never hears the last screen's voice
  lookupLock.on = false; document.querySelector('.msheet.lk')?.remove();
  const v = h('div', { class: 'view' }, ...kids);
  // A tool or detail page (it has a Back button) keeps the side menu on a wide screen; the phone hides it.
  if (nav.side && v.querySelector(':scope>.top>[aria-label="Back"]') && !v.querySelector(':scope>.tabs')) v.append(nav.side());
  nav.home = false; resetKeys();
  clear(root); root.classList.toggle('motion', S.settings.motion); root.appendChild(v);
  if (dev.on) root.appendChild(h('div', { class: 'devbar', 'aria-hidden': 'true' }, 'DEV'));
  return v;
}
/** Feedback: a mark, a one-word verdict and the explanation. */
export const fb = (ok: boolean, msg: string | Node, title = ok ? 'Right' : 'Not this time') => {
  const text = typeof msg === 'string' ? msg.replace(/^Correct\.\s*/, '') : msg;
  return h('div', { class: `fb ${ok ? 'ok' : 'no'}`, role: 'status' }, h('span', { class: 'mk' }, ic(ok ? 'check' : 'close', '')), h('div', null, h('b', null, title), text));
};

/** Wide screens only: the notes panel beside a lesson. Shown in full on teaching cards, folded away during questions. */
function notesPanel(notes: () => Node[], testing: boolean) {
  const body = h('div', { class: 'nb' }, ...notes());
  const aside = h('aside', { class: 'notes', 'aria-label': 'Notes' }, h('p', { class: 'ey' }, 'Notes'));
  if (testing) {
    const peek = h('button', { class: 'btn ghost', onclick: () => peek.replaceWith(body) }, 'Show notes');
    aside.append(h('p', { class: 'hint' }, 'Hidden during this question, so you recall it yourself first.'), peek);
  } else aside.append(body);
  aside.append(h('p', { class: 'keys' }, h('span', null, h('kbd', null, '1'), '–', h('kbd', null, '4'), ' answer'), h('span', null, h('kbd', null, 'Space'), ' sound'),
    h('span', null, h('kbd', null, 'Enter'), ' next'), h('span', null, h('kbd', null, 'N'), ' hide notes'), h('span', null, h('kbd', null, 'Esc'), ' close')));
  return aside;
}

/** Keep a centred question where it was when the answer sheet shortens the page; move it up only as far as the sheet needs. */
function hold(body: HTMLElement, y0: number) {
  const first = body.firstElementChild, last = body.lastElementChild;
  if (!first || !last || body.querySelector(':scope>.mid') || body.classList.contains('stage')) return;
  body.classList.add('held');
  const need = last.getBoundingClientRect().bottom - first.getBoundingClientRect().top;
  body.style.paddingTop = `${Math.max(10, Math.min(y0, body.clientHeight - need - 18))}px`;
  body.querySelector('.opt.ok')?.scrollIntoView({ block: 'nearest' });
}

/** The mistakes round is never longer than this. */
const MOST_AGAIN = 6;
export function runSession(o: { cards: Card[]; start?: number; /** A test: a missed card does not come back. */ noRetry?: boolean; onPos?: (i: number) => void; onDone: (s: Stats) => void; onExit: () => void; notes?: () => Node[]; /** Draw the cards with the custom looks (look/on.ts). */ look?: boolean; /** Who is with the learner at this card (cozy chapters). */ host?: (past: number) => string; /** Called between two cards. True = it shows a page of its own and calls go() to carry on. */ pause?: (past: number, s: Stats, go: () => void) => boolean; /** Shown before the mistakes round (what was missed, once more, all together). Without it there is no round. */ round?: (n: number, go: () => void, skip: () => void) => void }) {
  const queue = [...o.cards], total = queue.length, stats: Stats = { asked: 0, right: 0, missed: [] };
  let i = Math.min(o.start ?? 0, Math.max(0, total - 1));
  // Cards of the lesson itself that are behind the learner. Missed cards that come back are extra, so they must not count:
  // the place saved for next time would run ahead and skip cards never seen.
  let past = i, rested = i, row = 0; // row: right answers one after another
  /** Graded cards missed the first time, for one round together at the end. A test has none. */
  const tricky: Card[] = []; let rounded = false;
  const draw = () => {
    if (i >= queue.length) {
      if (o.round && !rounded && tricky.length) {
        rounded = true; const again = tricky.slice(-MOST_AGAIN);
        return o.round(again.length, () => { queue.push(...again.map((c, n): Card => ({ ...c, retry: true, round: [n + 1, again.length] }))); draw(); }, () => o.onDone(stats));
      }
      return o.onDone(stats);
    }
    const card = queue[i], body = h('div', { class: 'pg' }), btn = h('button', { class: 'btn', disabled: true }, 'Next'), ft = h('div', { class: 'ft' }, btn);
    let action = () => {}, sheet = false;
    const clearSheet = () => { ft.classList.remove('sheet', 'ok', 'no'); while (ft.firstChild !== btn) ft.firstChild!.remove(); };
    btn.addEventListener('click', () => action());
    /** The bar moves on as soon as the answer is in, and gets warmer with every right one in a row. A miss lets it cool down. */
    const warm = (ok: boolean) => { row = ok ? row + 1 : 0; look.react?.(ok, row); const p = v.querySelector<HTMLElement>('.prog'); if (!p || !look.host) return; p.style.setProperty('--heat', `${Math.min(row, 6) * 15}%`); if (ok) { if (!card.retry) (p.firstElementChild as HTMLElement).style.width = `${((past + 1) / total) * 100}%`; p.classList.add('up'); } };
    const run: Run = {
      next() { if (!card.retry) past++; i++; if (!queue[i]?.retry) o.onPos?.(past);
        if (o.pause && queue[i] && !queue[i].retry && past !== rested) { rested = past; if (o.pause(past, stats, draw)) return; }
        draw(); },
      footer(label, fn, enabled = true) { if (!sheet) clearSheet(); sheet = false; btn.textContent = label; action = fn; btn.disabled = !enabled; },
      enable(on) { btn.disabled = !on; },
      redraw: draw,
      mark(ok) {
        lookupLock.on = false;
        sfx(ok ? 'good' : 'bad');
        if (card.item && !card.retry) { grade(card.item, ok); stats.asked++; (stats.seen ??= []).push(card.item); if (ok) stats.right++; else if (!stats.missed.includes(card.item)) stats.missed.push(card.item); if (!ok) tricky.push(card); }
        if (!ok && !o.noRetry) queue.splice(Math.min(i + 3, queue.length), 0, { ...card, retry: true });
        run.next();
      },
      answer(ok, msg, opt = {}) {
        lookupLock.on = false;
        sfx(ok ? 'good' : 'bad'); warm(ok);
        let clone: Card | null = null, before: Graded | null = null;
        if (card.item && !card.retry && !opt.free) { before = snapshot(card.item); grade(card.item, ok); stats.asked++; (stats.seen ??= []).push(card.item); if (ok) stats.right++; else if (!stats.missed.includes(card.item)) stats.missed.push(card.item); if (!ok) tricky.push(card); }
        if (!ok && !o.noRetry) { clone = { ...card, retry: true }; queue.splice(Math.min(i + 3, queue.length), 0, clone); }
        const first = body.firstElementChild, y0 = first ? first.getBoundingClientRect().top - body.getBoundingClientRect().top : 0;
        // The answer rises from the bottom with the Next button inside it, so the thumb never moves.
        clearSheet();
        ft.classList.add('sheet', ok ? 'ok' : 'no');
        body.classList.add('answered', ok ? 'ok' : 'no');
        const extra: Node[] = [fb(ok, msg, opt.title)];
        if (opt.extra) body.append(opt.extra);
        if (!ok && opt.undo) {
          extra.push(h('button', { class: 'link', onclick: () => {
            if (clone) queue.splice(queue.indexOf(clone), 1);
            if (tricky.includes(card)) tricky.splice(tricky.indexOf(card), 1);
            if (card.item && before) { ungrade(card.item, before); stats.asked--; stats.missed = stats.missed.filter((m) => m !== card.item); }
            draw();
          } }, 'I tapped by mistake · undo'));
        } else if (clone) extra.push(h('p', { class: 'hint' }, 'This one will come back in a moment.'));
        const hook = !ok && card.item ? help.hint?.(card.item) : null;
        if (hook) extra.splice(1, 0, hook);
        ft.prepend(...extra);
        sheet = true;
        run.footer(...(opt.then ?? ['Next', run.next] as [string, () => void]));
        hold(body, y0);
      },
      tell(ok, msg, title, then) {
        sfx(ok ? 'good' : 'bad'); warm(ok);
        clearSheet();
        ft.classList.add('sheet', ok ? 'ok' : 'no');
        ft.prepend(fb(ok, msg, title));
        sheet = true;
        run.footer(...then);
      },
    };
    const v = show(
      h('div', { class: 'top' }, h('button', { class: 'x', 'aria-label': 'Close', onclick: o.onExit }, ic('close', '')),
        h('div', { class: 'prog', style: `--heat:${Math.min(row, 6) * 15}%` }, h('i', { style: { width: `${(past / total) * 100}%` } }))),
      h('div', { class: 'tagrow' }, card.tag ? tagEl(card.tag) : h('span'), h('span', { class: 'count' }, card.round ? `Once more · ${card.round[0]} of ${card.round[1]}` : `${Math.min(past + 1, total)} of ${total}`)),
      body, ft);
    v.classList.add('lesson');
    if (o.notes) { v.classList.add('has-notes'); v.append(notesPanel(o.notes, !!card.item && !card.practice)); }
    lookupLock.on = !!card.item && !card.practice;
    look.on = !!o.look; look.host = (look.on && o.host?.(past)) || '';
    card.build(run, body);
  };
  draw();
}
