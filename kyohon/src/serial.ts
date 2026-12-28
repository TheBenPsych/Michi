/** Mika's diary: a short episode at the end of each chapter, written only with what has been taught, read aloud by Nanami.
 * Then circling questions about it (TPRS style: simple questions that bring the same words back; answer out loud, then tap),
 * and a writing task with model answers and a checklist of the chapter's grammar. Practice only, nothing graded. */
import { look, skins } from './look/on';
import { h } from './ui';
import { Card } from './engine';
import { choose, practise, playBtn } from './cards';
import { S, save } from './store';
import { CHAPTERS, grammar } from './data/content';
import { playClip } from './audio';
import SERIAL from './data/serial.json';

export interface Episode { t: string; l: [string, string][]; q: [string, string, string[]][]; w: { p: string; m: [string, string][] } }
export const SERIALS = SERIAL as unknown as Record<string, Episode>;
const ja = (t: string) => h('span', { class: 'jp', lang: 'ja' }, t);

function storyCard(n: number, e: Episode): Card {
  return {
    tag: 'listen', practice: true,
    build(run, body) {
      if (look.on) skins.scene?.(body, 'diary');
      let playing = false;
      const all = async () => { if (playing) return; playing = true; for (let i = 0; i < e.l.length; i++) { if (!body.isConnected) break; await playClip(`sr${n}_${i}`, 'f'); } playing = false; };
      body.append(h('div', { class: 'note' }, h('b', null, e.t.startsWith('Mika’s diary') || e.t.startsWith("Mika's diary") ? e.t : `Mika’s diary · ${e.t}`), h('p', null, 'Listen and read. Tap a line for the English.')),
        h('div', { class: 'row c' }, h('button', { class: 'btn ghost', onclick: all }, '▶ Play it all')),
        h('div', { class: 'chat' }, ...e.l.map(([j, en], i) => {
          const en_ = h('small', { hidden: true }, en);
          return h('div', { class: 'bub l', style: { maxWidth: '100%', flexDirection: 'row', alignItems: 'center', gap: '8px' } },
            playBtn(() => playClip(`sr${n}_${i}`, 'f'), '▶', 'sm'),
            h('button', { style: { all: 'unset', cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: '2px' }, onclick: () => { en_.hidden = !en_.hidden; } }, ja(j), en_));
        })));
      all();
      run.footer('Next', run.next);
    },
  };
}

/** The chapter's grammar, as a checklist for the writing task. */
const patterns = (ch: number) => [...new Set(CHAPTERS[ch].steps.flatMap((s) => s.items).filter((x) => x.startsWith('g:')).map((x) => grammar(x.slice(2))?.pattern).filter(Boolean))] as string[];

function writeCard(ch: number, e: Episode): Card {
  const n = String(ch + 1);
  return {
    tag: 'read', practice: true,
    build(run, body) {
      if (look.on) skins.scene?.(body, 'pen');
      const ta = h('textarea', { class: 'in jp', lang: 'ja', rows: 4, style: { width: '100%', minHeight: '110px', resize: 'vertical' }, placeholder: 'Write in kana (or romaji if you have no Japanese keyboard yet)', 'aria-label': 'Your writing' }) as HTMLTextAreaElement;
      ta.value = S.journal[n] ?? '';
      const models = h('div', { hidden: true }, h('p', { class: 'ey' }, 'Model answers at your level'), h('div', { class: 'chat' }, ...e.w.m.map(([j, en]) => h('div', { class: 'bub r' }, ja(j), h('small', null, en)))),
        h('p', { class: 'hint' }, 'Compare: is anything in the models you could add to yours? Change your text if you like. Nothing is marked.'));
      const pats = patterns(ch);
      const check = h('div', null, h('p', { class: 'ey' }, pats.length ? 'Did you use this chapter’s grammar?' : 'Use anything from the last few chapters.'),
        ...pats.map((p) => h('label', { class: 'row', style: { gap: '8px', alignItems: 'center' } }, h('input', { type: 'checkbox' }), ja(p))));
      const keep = () => { S.journal[n] = ta.value.trim(); save(); };
      ta.oninput = () => run.footer(ta.value.trim() ? 'Save and go on' : 'Skip', () => { keep(); run.next(); });
      body.append(h('div', { class: 'note' }, h('b', null, 'Write'), h('p', null, e.w.p)), ta, check,
        h('div', { class: 'row c' }, h('button', { class: 'btn ghost', onclick: (ev: Event) => { (ev.currentTarget as HTMLElement).remove(); models.hidden = false; keep(); } }, 'Compare with model answers')), models);
      run.footer(ta.value.trim() ? 'Save and go on' : 'Skip', () => { keep(); run.next(); });
    },
  };
}

/** Diary, questions and writing for a chapter (0-based), if it has an episode. */
export function serialCards(ch: number): Card[] {
  const n = ch + 1, e = SERIALS[String(n)];
  if (!e) return [];
  const qs = e.q.map(([q, en, opts], i) => practise(choose({ tag: 'listen', look: ['aloud', `${n}`], prompt: `Answer out loud, then tap. ${en}`, audio: () => playClip(`sq${n}_${i}`, 'm'), cols: 1, lines: true,
    opts: opts.map((o, k) => ({ jp: o, ok: k === 0 })), ok: `Right: ${opts[0]}`, no: `In the diary: ${opts[0]}` })));
  return [storyCard(n, e), ...qs, writeCard(ch, e)];
}
