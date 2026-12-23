/** Extras that slot into existing tabs: Shirube radio and Mika's diary in the Library, Walk and talk (audio-only answering,
 * Pimsleur style) in Practice, and Corrections from a partner or tutor in Words. Everything only uses chapters already done. */
import { h, ic } from './ui';
import { show, runSession, Card } from './engine';
import { S, save, meet, today, dev } from './store';
import { CHAPTERS, STEPS } from './data/content';
import { playClip, stopAudio, keepPlaying, endPlaying, rest, PlayAction } from './audio';
import { CONVO, lineId, SLOT } from './convo';
import { SERIALS, Episode } from './serial';
import { ABOUTME, answerOf } from './aboutme';
import { practiceHub } from './gym';
import { library } from './listen';
import { tabs } from './screens';

const ja = (t: string, cls = '') => h('span', { class: `jp ${cls}`, lang: 'ja' }, t);
const top = (title: string, back: () => void) => h('div', { class: 'top' }, h('button', { class: 'x', 'aria-label': 'Back', onclick: back }, ic('back', '')), h('h2', null, title), h('span', { class: 'sp' }));
/** True once a chapter (1-based) is finished. */
export const chDone = (n: number) => { const c = CHAPTERS[n - 1]; return !!c && (dev.on || S.step > STEPS.indexOf(c.steps.at(-1)!)); };
const other = (v: 'm' | 'f') => (v === 'f' ? 'm' : 'f');

/* ---------- Mika's diary in the Library ---------- */
export const diaryDone = () => Object.keys(SERIALS).map(Number).filter(chDone).sort((a, b) => b - a);
export function diaryPage(n: number, back: () => void) {
  const e = SERIALS[String(n)];
  let gen = 0;
  const all = async () => { const g = ++gen; for (let i = 0; i < e.l.length && g === gen; i++) await playClip(`sr${n}_${i}`, 'f'); };
  const en = h('div', { class: 'note', hidden: true }, ...e.l.map((x) => h('p', null, x[1])));
  show(top(e.t, () => { gen++; stopAudio(); back(); }), h('div', { class: 'pg' },
    h('p', { class: 'hint' }, `Mika’s diary · chapter ${n}`),
    h('div', { class: 'row' }, h('button', { class: 'btn ghost', onclick: all }, '▶ Listen to it all'), h('button', { class: 'btn ghost', onclick: () => { gen++; stopAudio(); } }, 'Stop')),
    h('div', { class: 'list2 plist' }, ...e.l.map(([j], i) => h('div', { class: 'li' }, h('span', { class: 'shw wide' }, ja(j)), h('button', { class: 'play', 'aria-label': 'Play', onclick: () => playClip(`sr${n}_${i}`, 'f') }, '▶')))),
    h('button', { class: 'link c', onclick: () => { en.hidden = !en.hidden; } }, 'Show or hide the English'), en,
    S.journal[String(n)] ? h('div', { class: 'note' }, h('b', null, 'What you wrote then'), ja(S.journal[String(n)])) : null));
}
export const diaryRows = () => diaryDone().map((n) => h('button', { class: 'li', onclick: () => diaryPage(n, library) },
  h('span', { class: 'shw wide' }, h('span', null, SERIALS[String(n)].t), h('span', { class: 'hint' }, `Mika’s diary · chapter ${n}`)), ic('chev', 'ico')));

/* ---------- Shirube radio ---------- */
type Clip = [string, string];
interface Show { title: string; clips: Clip[] }
function convoShow(n: number): Show | null {
  const c = CONVO[String(n)]; if (!c) return null;
  const ch = n - 1, me = other(c.voice), clips: Clip[] = [];
  if (c.open) clips.push([lineId(ch, 'open'), c.voice]);
  c.turns.forEach((t, i) => {
    const j = t.o.findIndex((o) => !o[0].includes(SLOT));
    clips.push([lineId(ch, `${i}_p`), c.voice]);
    if (j >= 0) clips.push([lineId(ch, `${i}_${j}_me`), me], [lineId(ch, `${i}_${j}_re`), c.voice]);
  });
  clips.push([lineId(ch, 'close'), c.voice]);
  return { title: `Conversation · ${c.title}`, clips };
}
const diaryShow = (n: number): Show => { const e: Episode = SERIALS[String(n)]; return { title: `Mika’s diary · ${e.t}`, clips: e.l.map((_, i) => [`sr${n}_${i}`, 'f'] as Clip) }; };
/** Everything finished so far, newest chapter first, then older ones mixed, so recent material comes round most. */
export function playlist(): Show[] {
  const done = CHAPTERS.map((_, i) => i + 1).filter(chDone).reverse();
  const shows = (n: number) => [...(SERIALS[String(n)] ? [diaryShow(n)] : []), ...[convoShow(n)].filter((x): x is Show => !!x)];
  const recent = done.slice(0, 3).flatMap(shows), older = done.slice(3).flatMap(shows).sort(() => Math.random() - 0.5);
  return [...recent, ...older];
}
export function radio() {
  const list = playlist();
  let gen = 0, k = 0;
  const now = h('p', { class: 'p c' }, list.length ? 'Press play and put the phone down. Listen while you cook, walk or clean.' : 'Finish a chapter with a conversation or a diary entry first.');
  const go = h('button', { class: 'btn', disabled: !list.length }, '▶ Play');
  const lock = (on: boolean) => keepPlaying(list[k % list.length].title, 'Shirube radio', on, act);
  const run = async () => {
    const g = ++gen; go.textContent = '❚❚ Pause';
    while (g === gen) {
      const s = list[k % list.length]; now.replaceChildren(h('b', null, s.title), h('br'), h('span', { class: 'hint' }, `${(k % list.length) + 1} of ${list.length}`)); lock(true);
      for (const [id, v] of s.clips) { await playClip(id, v); await rest(350); if (g !== gen || !go.isConnected) return; }
      await rest(1500); if (g !== gen || !go.isConnected) return; k++;
    }
  };
  const pause = () => { gen++; stopAudio(); go.textContent = '▶ Play'; };
  const skip = () => { gen++; stopAudio(); k++; run(); };
  function act(a: PlayAction) { if (a === 'play') run(); else if (a === 'next') skip(); else { pause(); if (a === 'pause') lock(false); else endPlaying(); } }
  go.onclick = () => act(go.textContent === '▶ Play' ? 'play' : 'pause');
  show(top('Shirube radio', library), h('div', { class: 'pg' },
    h('p', { class: 'hint' }, 'Hours of listening add up. The radio plays every diary entry and conversation you have finished, the newest first, then the older ones in a mixed order. It keeps playing with the screen off.'),
    h('div', { class: 'mid' }, h('span', { class: 'bigico listen' }, ic('sound', '')), now),
    h('div', { class: 'row' }, go, h('button', { class: 'btn ghost', disabled: !list.length, onclick: skip }, 'Skip'))));
}

/* ---------- Walk and talk ---------- */
export interface Prompt { q: Clip; en: string; a: Clip | null; mine?: string }
/** Questions from finished conversations and About-you answers, shuffled. */
export function prompts(n = 12): Prompt[] {
  const out: Prompt[] = [];
  for (const n of CHAPTERS.map((_, i) => i + 1).filter(chDone)) {
    const c = CONVO[String(n)]; if (!c) continue;
    c.turns.forEach((t, i) => { const j = t.o.findIndex((o) => !o[0].includes(SLOT)); out.push({ q: [lineId(n - 1, `${i}_p`), c.voice], en: t.p[1], a: j >= 0 ? [lineId(n - 1, `${i}_${j}_me`), other(c.voice)] : null }); });
  }
  for (const t of ABOUTME) if (answerOf(t)) { const i = t.o?.findIndex((o) => o[0] === S.me[t.key]) ?? -1; out.push({ q: [`me_${t.key}_q`, 'm'], en: t.q[1], a: i >= 0 ? [`me_${t.key}_${i}`, 'f'] : null, mine: answerOf(t)! }); }
  return out.sort(() => Math.random() - 0.5).slice(0, n);
}
export function walkTalk() {
  const ps = prompts();
  let gen = 0, i = 0;
  const big = h('div', { class: 'c', style: { fontSize: '2.4rem', fontWeight: '600', minHeight: '3rem' } }, ''), line = h('p', { class: 'p c' }, ps.length ? 'Questions from your finished conversations and your About-you answers. Each one is asked, you get a few seconds to answer out loud, then you hear an answer.' : 'Finish a chapter with a conversation first.');
  const go = h('button', { class: 'btn', disabled: !ps.length }, '▶ Start');
  const lock = (on: boolean) => keepPlaying(`Question ${i + 1} of ${ps.length}`, 'Walk and talk', on, act);
  const run = async () => {
    const g = ++gen, off = () => g !== gen || !go.isConnected; go.textContent = '❚❚ Pause';
    for (; i < ps.length; i++) {
      const p = ps[i]; lock(true);
      big.textContent = `${i + 1} / ${ps.length}`; line.textContent = 'Listen…';
      await playClip(...p.q); if (off()) return;
      for (let s = 6; s > 0; s--) { line.textContent = `Answer out loud · ${s}`; await rest(1000); if (off()) return; }
      line.textContent = p.mine ? `Your answer: ${p.mine}` : p.a ? 'One good answer:' : `(${p.en}) Any answer of yours works here.`;
      if (p.a) await playClip(...p.a); else await rest(1500);
      await rest(900); if (off()) return;
    }
    i = 0; big.textContent = '✓'; line.textContent = 'Done. Start again to go through them once more.'; go.textContent = '▶ Start'; endPlaying();
  };
  const pause = () => { gen++; stopAudio(); go.textContent = '▶ Continue'; };
  function act(a: PlayAction) {
    if (a === 'play') run();
    else if (a === 'next') { gen++; stopAudio(); i = (i + 1) % ps.length; run(); }
    else { pause(); if (a === 'pause') lock(false); else endPlaying(); }
  }
  go.onclick = () => act(go.textContent!.startsWith('▶') ? 'play' : 'pause');
  show(top('Walk and talk', practiceHub), h('div', { class: 'pg' },
    h('p', { class: 'hint' }, 'For walks, the car or chores: no reading, no tapping. A question, a pause for you to answer aloud, then an answer to compare. Pulling the answer out yourself is what makes it stick. It keeps going with the screen off.'),
    h('div', { class: 'mid' }, h('span', { class: 'bigico speak' }, ic('mic', '')), big, line), h('div', { class: 'row' }, go, h('button', { class: 'btn ghost', disabled: !ps.length, onclick: () => act('next') }, 'Skip'))));
}

/* ---------- Corrections ---------- */
export function corrections(back: () => void) {
  const said = h('input', { class: 'in jp', type: 'text', lang: 'ja', placeholder: 'What you said or wrote', 'aria-label': 'What you said' }) as HTMLInputElement;
  const fix = h('input', { class: 'in jp', type: 'text', lang: 'ja', placeholder: 'How they corrected it', 'aria-label': 'The correction' }) as HTMLInputElement;
  const note = h('input', { class: 'in', type: 'text', placeholder: 'Why, in your words (optional)', 'aria-label': 'Note' }) as HTMLInputElement;
  const add = () => {
    if (!said.value.trim() || !fix.value.trim()) return;
    const id = Date.now(); S.fixes.unshift({ id, said: said.value.trim(), fix: fix.value.trim(), note: note.value.trim(), day: today() }); meet(`x:${id}`); save(); corrections(back);
  };
  show(top('Corrections', back), h('div', { class: 'pg' },
    h('p', { class: 'hint' }, 'When a language partner or tutor corrects you, put it here. Each correction joins your warm-up reviews: you see what you said and recall the better version.'),
    h('div', { class: 'fixf' }, said, fix, note), h('button', { class: 'btn', onclick: add }, 'Save correction'),
    S.fixes.length ? h('p', { class: 'ey' }, `Saved · ${S.fixes.length}`) : null,
    h('div', { class: 'list2 plist' }, ...S.fixes.map((f) => h('div', { class: 'li', style: { alignItems: 'flex-start' } },
      h('span', { class: 'shw wide' }, h('s', { class: 'jp hint', lang: 'ja' }, f.said), ja(f.fix), f.note ? h('span', { class: 'hint' }, f.note) : null),
      h('button', { class: 'link', 'aria-label': 'Delete', onclick: () => { S.fixes = S.fixes.filter((x) => x.id !== f.id); delete S.items[`x:${f.id}`]; save(); corrections(back); } }, 'Delete')))),
    S.fixes.length >= 1 ? h('button', { class: 'btn ghost', onclick: () => runSession({ cards: S.fixes.slice(0, 12).map((f) => fixQuiz(`x:${f.id}`)).filter((c): c is Card => !!c), onExit: () => corrections(back), onDone: () => corrections(back) }) }, 'Practise them now') : null),
  tabs('words'));
}
/** Review card for a correction: see what you said, recall the better version, then check yourself. */
export function fixQuiz(item: string): Card | null {
  const f = S.fixes.find((x) => `x:${x.id}` === item); if (!f) return null;
  return {
    item, tag: 'read',
    build(run, body) {
      const ans = h('div');
      body.append(h('p', { class: 'p' }, 'You once said this, and someone corrected you. Say the better version, then check.'), h('div', { class: 'gbig jp', lang: 'ja', style: { textDecoration: 'line-through', opacity: '.7' } }, f.said), ans);
      run.footer('Show the correction', () => {
        ans.append(h('div', { class: 'bub r' }, ja(f.fix), f.note ? h('small', null, f.note) : null));
        const done = (ok: boolean, msg: string) => { row.remove(); run.answer(ok, msg); };
        const row = h('div', { class: 'row' }, h('button', { class: 'btn ghost', onclick: () => done(false, `The better version: ${f.fix}`) }, 'Not yet'), h('button', { class: 'btn', onclick: () => done(true, 'Good. It will come back later.') }, 'I had it'));
        body.append(row);
        run.footer('Next', run.next, false);
      });
    },
  };
}

