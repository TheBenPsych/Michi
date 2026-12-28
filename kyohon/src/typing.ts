/** Exercises answered with whole Japanese, not tiles: listen and type, a word from memory, and quick swaps. They take the place of
 * tapping cards that test the same thing (fromMemory), so a step stays as long as it was. All of them use the answer bar. */
import { look, skins } from './look/on';
import { h } from './ui';
import { Card } from './engine';
import { S, knows, save } from './store';
import { L, STEPS, where, word } from './data/content';
import { sayLine, sfx } from './audio';
import { answerBar, covered, mark } from './answer';
import { playBtn, punct, rl, sayIt, voiceOf } from './cards';
import { named } from './kanjiwords';
import RUNS from './data/swaps.json';

const spelled = (id: string) => [...L[id].ja].every((c) => knows(c) || punct(c));

/* ---------- listen and type ---------- */
/** Hear a word or a sentence and write it. The check marks each part; after a miss the slow voice plays and there is one more try. */
export const dictate = (id: string, item?: string): Card => ({
  item, tag: 'listen', typed: 'dictate', line: id,
  build(run, body) {
    const one = L[id].chunks.length === 1, v = voiceOf(id), known = spelled(id), slot = h('div', { class: 'slot' });
    let tries = 0;
    const done = (ok: boolean) => {
      bar.off(); slot.replaceChildren(h('div', { class: 'full' }, rl(id), h('p', { class: 'hint c' }, L[id].en)));
      if (ok) sayLine(id, v);
      const it = one ? named(id) : L[id].ja;
      run.answer(ok, ok ? (tries > 1 ? `Got it on the second listen. ${it}` : `Correct. ${it}`) : `It is ${L[id].ja} (${L[id].chunks.map((c) => c[1]).join(' ')}).`, { undo: !ok, free: ok && tries > 1 });
    };
    const bar = answerBar({ keys: true, expect: L[id].heard, live: known, onInput: (on) => run.enable(on), onAnswer(texts) {
      const m = mark(id, texts, false, !known), got = m.hits.filter(Boolean).length; tries++;
      if (m.ok || tries > 1) return done(m.ok);
      sfx('bad');
      slot.replaceChildren(...(one ? [] : [covered(id, 0, m.hits)]), h('div', { class: 'fb no', role: 'status' }, h('b', null, got ? 'Nearly' : 'Not yet'),
        m.extra ? 'Every part is there, but there is something extra.' : one ? 'Listen again, slowly. One more try.' : `${got} of ${m.hits.length} parts. Listen again, slowly, and fill in the rest.`));
      sayLine(id, v, true);
    } });
    if (look.on) skins.scene?.(body, 'typer');
    body.append(h('p', { class: 'ey' }, 'Listen and type'), h('p', { class: 'p' }, one ? 'Type the word you hear.' : 'Type the sentence you hear. Kana is fine.'),
      h('div', { class: 'row c' }, playBtn(() => sayLine(id, v)), playBtn(() => sayLine(id, v, true), '½')), slot, bar.el);
    sayLine(id, v); run.footer('Check', bar.submit, false);
  },
});

/** Say or type a word from its picture or its meaning. */
export const recallWord = (id: string): Card => ({ ...sayIt({ id, item: `w:${id}`, cue: `How do you say “${L[id].en}”?`, scene: word(id)?.scene }), typed: 'word' });

/* ---------- quick swaps ---------- */
const clockOf = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
export const swapLines = (run: string) => [0, 1, 2, 3, 4, 5].map((i) => `sw_${run}_${i}`);
/** The English with the words that changed in bold, so the eye goes to what to swap. */
function changed(en: string, before: string): HTMLElement {
  const left = before.split(' ');
  return h('p', { class: 'cue' }, ...en.split(' ').flatMap((w) => { const i = left.indexOf(w); if (i >= 0) left.splice(i, 1); return [i >= 0 ? w : h('b', null, w), ' ']; }));
}
/** One sentence changed a piece at a time, against the clock. The second time round the learner races their own last time. */
export const swapRun = (id: string): Card => ({
  tag: 'speak', practice: true, typed: 'swap',
  build(run, body) {
    const ids = swapLines(id), last = ids.length - 1;
    const start = () => {
      let i = 1, t0 = 0, looked = 0;
      const top = h('div', { class: 'swapnow' }), cue = h('div', { 'aria-live': 'polite' }), slot = h('div', { class: 'slot' }), count = h('span', { class: 'hint' }), clock = h('b', { class: 'clock' }, '0:00');
      const go = () => { if (!t0) t0 = Date.now(); };
      const tick = setInterval(() => { if (!clock.isConnected) return clearInterval(tick); if (t0) clock.textContent = clockOf((Date.now() - t0) / 1000); }, 500);
      const peek = h('button', { class: 'link c', onclick: () => { go(); looked++; peek.hidden = true; slot.replaceChildren(covered(ids[i], 0, L[ids[i]].chunks.map(() => true))); } }, 'Show me');
      const draw = () => { top.replaceChildren(rl(ids[i - 1]), h('p', { class: 'hint c' }, L[ids[i - 1]].en)); cue.replaceChildren(changed(L[ids[i]].en, L[ids[i - 1]].en)); count.textContent = `Swap ${i} of ${last}`; peek.hidden = false; slot.replaceChildren(); };
      const end = () => {
        clearInterval(tick); bar.off();
        const secs = Math.round((Date.now() - t0) / 1000), best = S.swaps[id], clean = !looked;
        if (clean && (!best || secs < best)) { S.swaps[id] = secs; save(); }
        sfx('good');
        body.replaceChildren(h('p', { class: 'ey' }, 'Quick swaps'), h('div', { class: 'fb ok', role: 'status' }, h('b', null, `${last} swaps in ${clockOf(secs)}`),
          !clean ? `You looked at ${looked}. Without looking, your time counts.` : !best ? 'No help needed. This run comes back later: beat this time.' : secs < best ? `Faster than your best, ${clockOf(best)}.` : `Your best is still ${clockOf(best)}.`),
        h('div', { class: 'gbox' }, ...ids.map((x) => h('div', { class: 'dl' }, h('div', null, rl(x), h('div', { class: 'hint' }, L[x].en)), playBtn(() => sayLine(x, voiceOf(x)), '▶', 'sm')))),
        h('button', { class: 'link c', onclick: () => { body.replaceChildren(); start(); } }, 'Run it again, faster'));
        body.scrollTop = 0; run.footer('Next', run.next);
      };
      const bar = answerBar({ again: true, expect: ids.map((x) => L[x].ja), live: ids.every(spelled), onInput: (on) => { if (on) go(); run.enable(on); }, onAnswer(texts, spoken) {
        go();
        const m = mark(ids[i], texts, spoken);
        if (m.ok) { bar.clear(); sfx('tap'); if (i === last) { sayLine(ids[i], voiceOf(ids[i])); return end(); } i++; draw(); return; }
        const got = m.hits.filter(Boolean).length;
        slot.replaceChildren(covered(ids[i], 0, m.hits), h('p', { class: 'hint c', role: 'status' }, m.extra ? 'Every part is there, but there is something extra.' : got ? `${spoken ? `Heard: ${m.said}. ` : ''}Change the red part.` : `${spoken ? `Heard: ${m.said}. ` : ''}Not yet. Change only the bold words.`));
      } });
      bar.el.querySelector('.mic')?.addEventListener('click', go);
      const best = S.swaps[id];
      body.append(h('p', { class: 'ey' }, 'Quick swaps'), h('div', { class: 'row sb' }, count, h('span', { class: 'hint' }, best ? `Best ${clockOf(best)} · ` : '', clock)), top,
        h('p', { class: 'hint c' }, 'Now say or type:'), cue, slot, bar.el, peek);
      draw(); sayLine(ids[0], voiceOf(ids[0])); run.footer('Check', bar.submit, false);
    };
    start();
  },
});

/** Which run each step gets: a new one as soon as its words and grammar are taught, then the same run again after longer and longer gaps. */
const GAPS = [4, 20, 80, 300, 900];
export const SWAP_AT = new Map<number, { id: string; time: number }>();
{
  const wait = [...RUNS], due: { id: string; at: number; time: number }[] = [];
  for (let n = 0; n < STEPS.length; n++) {
    // Not on two steps in a row, so there is room for the other exercises.
    if (SWAP_AT.has(n - 1)) continue;
    due.sort((a, b) => a.at - b.at);
    const old = due.length && due[0].at <= n ? due[0] : null, next = wait.length && wait[0].step <= n ? wait[0] : null;
    if (next && !(old && old.at < n - 8)) { wait.shift(); SWAP_AT.set(n, { id: next.id, time: 1 }); due.push({ id: next.id, at: n + GAPS[0], time: 1 }); } else if (old) {
      old.time++; SWAP_AT.set(n, { id: old.id, time: old.time });
      if (GAPS[old.time - 1]) old.at = n + GAPS[old.time - 1]; else due.splice(due.indexOf(old), 1);
    }
  }
}
export const swapCard = (n: number): Card | null => { const s = SWAP_AT.get(n); return s ? swapRun(s.id) : null; };

/* ---------- into the lessons ---------- */
/** Longest sentence to write by ear, in letters, for each chapter band (drillTier). */
const LONG = [10, 18, 26, 30];
/** Swaps tapping cards for the same question answered from memory: a word heard is typed, a word asked for is said or typed, and on
 * every second step the graded gap becomes a whole sentence by ear. From chapter 8; before that most letters are still new. */
export function fromMemory(cards: Card[], n: number, tier: number): Card[] {
  const ch = where(n).ch; if (ch < 7) return cards;
  let meant = 0, pics = 0, builds = 0;
  return cards.map((c) => {
    const s = c.spells, item = c.item;
    if (s && item) {
      if (s.cue === 'audio') return dictate(s.id, item);
      if (s.cue === 'pic' ? ch >= 20 && pics++ % 2 === 0 : ch >= 20 && meant++ % 2 === 0) return recallWord(s.id);
      return c;
    }
    if (c.fill && c.line && item && !c.practice && n % 2 && L[c.line].chunks.length > 1 && [...L[c.line].ja].length <= LONG[tier - 1]) return dictate(c.line, item);
    // The first sentence of a step is still built from tiles; the ones after it are said or typed from the English.
    if (c.gap && ch >= 20 && L[c.gap.id].chunks.length > 1 && builds++ && [...L[c.gap.id].ja].length <= LONG[tier - 1]) return { ...sayIt({ id: c.gap.id, item, cue: `Say “${L[c.gap.id].en}”` }), item, learn: c.learn, practice: c.practice, typed: 'word' };
    return c;
  });
}
