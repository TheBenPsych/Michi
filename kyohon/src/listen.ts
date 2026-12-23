/** Listening and reading tools on the Practice tab: the graded library, real-speed listening (textbook, natural, noisy),
 * dictation of lines already met, and the sound lab (long vowels, small っ, ゅ/ゆ). All practice: nothing changes memory strength. */
import { h, ic, clear } from './ui';
import { show, runSession, leaving, Card } from './engine';
import { S, slip, save, today } from './store';
import { L, STEP_ITEMS, where, GRAMMAR } from './data/content';
import { hira } from './data/kana';
import { tokenize, ruby, toKana } from './dict';
import { playClip, stopAudio, setPhone } from './audio';
import { shuffle, pick } from './cards';
import { practiceHub } from './gym';
import { shiruRow } from './shiru';
import { withDict, textView } from './shelf';
import LIB from './data/library.json';
import { radio, diaryDone, diaryRows } from './extras';

const ja = (t: string, cls = '') => h('span', { class: `jp ${cls}`, lang: 'ja' }, t);
const top = (title: string, back: () => void) => h('div', { class: 'top' }, h('button', { class: 'x', 'aria-label': 'Back', onclick: back }, ic('back', '')), h('h2', null, title), h('span', { class: 'sp' }));
const chOf = (step: number) => where(Math.min(step, STEP_ITEMS.length - 1)).ch + 1;
const open = (step: number) => S.step >= step;
const play = (id: string, voice: string) => h('button', { class: 'play', 'aria-label': 'Play', onclick: (e: Event) => { e.stopPropagation(); playClip(id, voice); } }, '▶');

/* ---------- graded library ---------- */
interface Txt { id: string; title: string; en: string; step: number; voice: string; s: [string, string][]; q: [string, string[], number][] }
const TEXTS = LIB.texts as Txt[];
/** The newest five diary entries, with the rest behind a button. */
function diaryList() {
  const rows = diaryRows(), box = h('div', { class: 'list2 plist' }, ...rows.slice(0, 5));
  if (rows.length > 5) { const more = h('button', { class: 'link c', onclick: () => { more.remove(); box.append(...rows.slice(5)); } }, `Show all ${rows.length}`); return h('div', null, box, more); }
  return box;
}
export function library() {
  show(top('Library', practiceHub), h('div', { class: 'pg' },
    shiruRow('read', h('p', { class: 'p' }, 'Stories written for each stage of the course, read aloud by Nanami and Keita.')),
    h('p', { class: 'p' }, 'Read for the gist and tap any word you need. Tap “I’ve finished reading” to see your speed, then reread it in a few days to watch it climb.'),
    speedCard(),
    h('button', { class: 'rowcard', onclick: radio }, h('span', { class: 'ib listen' }, ic('sound')), h('span', { class: 'tx' }, h('b', null, 'Shirube radio'), h('span', { class: 'hint' }, 'Everything you have finished, played back to back, hands-free'))),
    diaryDone().length ? h('p', { class: 'ey' }, 'Mika’s diary') : null, diaryDone().length ? diaryList() : null,
    h('p', { class: 'ey' }, 'Stories'),
    h('div', { class: 'list2 plist' }, ...TEXTS.map((t) => h('button', { class: 'li', disabled: !open(t.step), onclick: () => open(t.step) && readStory(t) },
      h('span', { class: 'shw wide' }, open(t.step) ? ja(t.title) : h('span', null, t.en), h('span', { class: 'hint' }, open(t.step) ? `${t.en} · ${jaLen(t)} characters${reads(t.id).length ? ` · read ${reads(t.id).length}×` : ''}` : `Opens at chapter ${chOf(t.step)}`)), open(t.step) ? ic('chev', 'ico') : ic('lock', 'ico lk0'))))));
}
/* Reading speed and the reread ladder: each finished read is timed (characters a minute); the same story read again a few
 * days later shows the speed climbing. Three reads of a story complete its ladder. */
const jaLen = (t: Txt) => t.s.reduce((n, [j]) => n + j.replace(/[\s。、「」！？…・]/g, '').length, 0);
const reads = (id: string) => S.reads[id] ?? [];
const REREAD_DAYS = 2;
/** Stories read once or twice, last read at least two days ago: due for a faster reread. */
const rereadDue = () => TEXTS.filter((t) => { const r = reads(t.id); return r.length > 0 && r.length < 3 && today() - r[r.length - 1][0] >= REREAD_DAYS; });
let timing: { id: string; at: number } | null = null;
function speedCard() {
  const all = Object.values(S.reads).flat();
  if (!all.length) return null;
  const last = all.reduce((a, b) => (b[0] >= a[0] ? b : a)), best = Math.max(...all.map((x) => x[1])), due = rereadDue();
  return h('div', { class: 'card' }, h('b', null, `Reading speed: about ${last[1]} characters a minute`),
    h('span', { class: 'hint' }, `Best ${best} · ${all.length} timed read${all.length === 1 ? '' : 's'}. Native readers manage 400 to 600; rereading the same story is the fastest way up.`),
    ...(due.length ? [h('p', { class: 'ey' }, 'Ready to reread'), h('div', { class: 'chips' }, ...due.map((t) => h('button', { class: 'chip', onclick: () => readStory(t) }, ja(t.title), ` · read ${reads(t.id).length + 1} of 3`)))] : []));
}
export function readStory(t: Txt) {
  const body = h('div', { class: 'pg rdpg' }), v = show(top(t.title, () => { timing = null; library(); }), body);
  if (!timing || timing.id !== t.id || Date.now() - timing.at > 45 * 60000) timing = { id: t.id, at: Date.now() };
  let stop = false;
  const all = async () => { stop = false; for (let i = 0; i < t.s.length && !stop; i++) { await playClip(`lb_${t.id}_${i}`, t.voice); } };
  withDict(body, () => {
    clear(body);
    body.append(h('div', { class: 'row' }, h('button', { class: 'btn ghost', onclick: all }, '▶ Listen to it all'), h('button', { class: 'btn ghost', onclick: () => { stop = true; stopAudio(); } }, 'Stop')));
    textView(v, body, t.s.map((x) => x[0]), () => readStory(t), (i) => play(`lb_${t.id}_${i}`, t.voice));
    const en = h('div', { class: 'note', hidden: true }, ...t.s.map((x) => h('p', null, x[1])));
    body.append(h('button', { class: 'link c', onclick: () => { en.hidden = !en.hidden; } }, 'Show or hide the English'), en,
      finishBtn(t), h('button', { class: 'btn ghost', onclick: () => storyQs(t) }, 'Quick questions'));
  });
}
/** "I've finished reading": time the read, save it, and show the speed and where this story is on its reread ladder. */
function finishBtn(t: Txt) {
  const out = h('div');
  const b = h('button', { class: 'btn', onclick: () => {
    if (!timing) return;
    const secs = (Date.now() - timing.at) / 1000; timing = null; b.remove();
    if (secs < 15) { out.append(h('p', { class: 'hint c' }, 'That was too quick to time. Next time read it through, then tap the button.')); return; }
    const cpm = Math.round(jaLen(t) / (secs / 60)), prev = reads(t.id);
    if (cpm > 1200) { out.append(h('p', { class: 'hint c' }, `That works out at ${cpm} characters a minute, faster than native readers, so it looks like a skim. Not saved.`)); return; }
    S.reads[t.id] = [...prev, [today(), cpm]]; save();
    const n = S.reads[t.id].length, before = prev.at(-1)?.[1];
    out.append(h('div', { class: 'note' }, h('b', null, `About ${cpm} characters a minute`),
      h('p', null, before ? (cpm > before ? `Faster than last time (${before}). That’s the reread effect: the words are becoming automatic.` : `Last time: ${before}. Speed varies; what counts is the trend.`) : 'Your first timed read of this story.'),
      h('p', { class: 'hint' }, n >= 3 ? 'Reread ladder done for this story.' : `Read ${n} of 3. Come back in ${REREAD_DAYS} days and read it again, a little faster, without the English.`)));
  } }, 'I’ve finished reading');
  return h('div', null, b, out);
}
function storyQs(t: Txt) {
  const cards: Card[] = t.q.map(([q, opts, ok]) => ({
    tag: 'read', practice: true,
    build(run, body) {
      const grid = h('div', { class: 'opts one' });
      body.append(h('p', { class: 'p' }, q), grid);
      shuffle(opts.map((o, i) => [o, i] as [string, number])).forEach(([o, i]) => {
        const b = h('button', { class: 'opt gopt', onclick: () => { grid.classList.add('done'); b.classList.add(i === ok ? 'ok' : 'no'); run.answer(i === ok, i === ok ? 'Correct.' : `It was: ${opts[ok]}.`, { undo: true }); } }, o);
        grid.append(b);
      });
      run.footer('Next', run.next, false);
    },
  }));
  runSession({ cards, onExit: () => readStory(t), onDone: () => library() });
}

/* ---------- real-speed listening ---------- */
interface Talk { id: string; title: string; step: number; l: [string, string, string, string][]; q?: [string, string[], number][] }
interface Narrow { id: string; title: string; step: number; v: { label: string; voice: string; l: [string, string][] }[]; q: [string, string[], number][] }
const NARROW = (LIB as unknown as { narrow: Narrow[] }).narrow;
const TALKS = LIB.listen as Talk[];
type Mode = 't' | 'n' | 'noise' | 'phone';
let noise: { ctx: AudioContext; src: AudioBufferSourceNode } | null = null;
/** A café or street murmur under the voices: filtered noise with a slow swell, made on the phone. */
function noiseOn(level: number) {
  noiseOff();
  try {
    const ctx = new AudioContext(), len = ctx.sampleRate * 4, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    let b = 0; for (let i = 0; i < len; i++) { b = 0.985 * b + 0.15 * (Math.random() * 2 - 1); d[i] = b * (0.75 + 0.25 * Math.sin(i / ctx.sampleRate * 1.3)); }
    const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = buf; src.loop = true; f.type = 'bandpass'; f.frequency.value = 650; f.Q.value = 0.6; g.gain.value = level;
    src.connect(f).connect(g).connect(ctx.destination); src.start(); noise = { ctx, src }; leaving.fn = noiseOff;
  } catch { /* no audio */ }
}
function noiseOff() { setPhone(false); if (noise) { try { noise.src.stop(); noise.ctx.close(); } catch { /* closed */ } noise = null; } }
export function realSpeed() {
  noiseOff();
  const row = (title: string, step: number, sub: string, go: () => void) => h('button', { class: 'li', disabled: !open(step), onclick: () => open(step) && go() },
    h('span', { class: 'shw wide' }, h('span', null, title), h('span', { class: 'hint' }, open(step) ? sub : `Opens at chapter ${chOf(step)}`)), open(step) ? ic('chev', 'ico') : ic('lock', 'ico lk0'));
  show(top('Real-speed listening', practiceHub), h('div', { class: 'pg' },
    h('p', { class: 'p' }, 'Textbook audio is slow and tidy. Real people run words together (わすれちゃった, まってる), talk over noise and phone you. Hear each conversation in four ways, by ear first.'),
    h('p', { class: 'ey' }, 'Conversations'),
    h('div', { class: 'list2 plist' }, ...TALKS.map((t) => row(t.title, t.step, `${t.l.length} lines${t.q ? ' · questions' : ''}`, () => talk(t, 'n')))),
    h('p', { class: 'ey' }, 'Narrow listening: one story, four tellers'),
    h('p', { class: 'hint' }, 'The same event told politely, casually, in Osaka dialect and as fast news. Hearing one topic several ways is one of the quickest routes to following natural speech.'),
    h('div', { class: 'list2 plist' }, ...NARROW.map((n) => row(n.title, n.step, n.v.map((v) => v.label.split(',')[0]).join(' · '), () => narrowSet(n))))));
}
/** Two or three gist questions after a conversation or story. */
function gistQs(qs: [string, string[], number][], back: () => void) {
  const cards: Card[] = qs.map(([q, opts, ok]) => ({
    tag: 'listen', practice: true,
    build(run, body) {
      const grid = h('div', { class: 'opts one' });
      body.append(h('p', { class: 'p' }, q), grid);
      shuffle(opts.map((o, i) => [o, i] as [string, number])).forEach(([o, i]) => {
        const b = h('button', { class: 'opt gopt', onclick: () => { grid.classList.add('done'); b.classList.add(i === ok ? 'ok' : 'no'); run.answer(i === ok, i === ok ? 'Correct.' : `It was: ${opts[ok]}.`, { undo: true }); } }, o);
        grid.append(b);
      });
      run.footer('Next', run.next, false);
    },
  }));
  runSession({ cards, onExit: back, onDone: back });
}
export function talk(t: Talk, mode: Mode, shown = false) {
  noiseOff();
  const clip = (i: number) => (mode === 't' ? [`rs_${t.id}_${i}_t`, t.l[i][0]] : [`rs_${t.id}_${i}_n`, `${t.l[i][0]}q`]);
  let stop = false;
  const all = async () => { stop = false; if (mode === 'noise') noiseOn(0.35); if (mode === 'phone') { noiseOn(0.06); setPhone(true); leaving.fn = noiseOff; } for (let i = 0; i < t.l.length && !stop; i++) { const [id, v] = clip(i); await playClip(id, v); } noiseOff(); };
  const m = (k: Mode, name: string) => h('button', { 'aria-pressed': String(mode === k), onclick: () => talk(t, k, k === 'phone' ? false : shown) }, name);
  show(top(t.title, () => { noiseOff(); realSpeed(); }), h('div', { class: 'pg' },
    h('div', { class: 'seg', role: 'group' }, m('t', 'Textbook'), m('n', 'Natural'), m('noise', 'Noisy'), m('phone', 'Phone')),
    h('p', { class: 'hint' }, mode === 't' ? 'Clear, slow and complete: what the course plays.' : mode === 'n' ? 'Natural speed, with the short casual forms people really use.' : mode === 'noise' ? 'Natural speed, in a busy café. Can you still follow it?' : 'A phone call: natural speed, a thin phone line, no faces and no text. The hardest way to listen.'),
    h('div', { class: 'row' }, h('button', { class: 'btn', onclick: all }, '▶ Play the conversation'), h('button', { class: 'btn ghost', style: { flex: '0 0 30%' }, onclick: () => { stop = true; noiseOff(); stopAudio(); } }, 'Stop')),
    t.q ? h('button', { class: 'btn ghost', onclick: () => { stop = true; noiseOff(); stopAudio(); gistQs(t.q!, () => talk(t, mode, shown)); } }, 'Quick questions (answer by ear)') : null,
    shown ? h('div', { class: 'list2 plist' }, ...t.l.map((x, i) => h('div', { class: 'li', style: { alignItems: 'flex-start' } },
      h('span', { class: 'shw wide' }, ja(mode === 't' ? x[1] : x[2]), mode !== 't' ? ja(x[1], 'hint') : null, h('span', { class: 'hint' }, x[3])), play(...(clip(i) as [string, string])))))
      : h('button', { class: 'btn ghost', onclick: () => talk(t, mode, true) }, 'Show the words (try it by ear first)')));
}
/** One narrow-listening set: each version with its own play button; words hidden until asked for. */
export function narrowSet(n: Narrow, shown: number[] = []) {
  let stop = false;
  const playV = async (k: number) => { stop = false; for (let i = 0; i < n.v[k].l.length && !stop; i++) await playClip(`nl_${n.id}_${k}_${i}`, n.v[k].voice); };
  show(top(n.title, () => { stopAudio(); realSpeed(); }), h('div', { class: 'pg' },
    h('p', { class: 'hint' }, 'Listen to each version, top to bottom, before reading anything. By the last one, most of the words should feel familiar.'),
    ...n.v.map((v, k) => h('div', { class: 'card' },
      h('div', { class: 'row', style: { justifyContent: 'space-between', alignItems: 'center' } }, h('b', null, `${k + 1}. ${v.label}`), h('button', { class: 'play', 'aria-label': `Play version ${k + 1}`, onclick: () => playV(k) }, '▶')),
      shown.includes(k) ? h('div', null, ...v.l.map(([j, en]) => h('p', null, ja(j), h('br'), h('span', { class: 'hint' }, en))))
        : h('button', { class: 'link', onclick: () => narrowSet(n, [...shown, k]) }, 'Show the words'))),
    h('div', { class: 'row' }, h('button', { class: 'btn ghost', onclick: () => { stop = true; stopAudio(); } }, 'Stop'), h('button', { class: 'btn', onclick: () => { stop = true; stopAudio(); gistQs(n.q, () => narrowSet(n, shown)); } }, 'Quick questions'))));
}

/* ---------- dictation ---------- */
/** Lines the learner has met: grammar examples and library sentences they have reached. */
function metLines(): string[] {
  const out = GRAMMAR.filter((g) => S.items[`g:${g.id}`]).flatMap((g) => g.examples).filter((id) => L[id] && L[id].ja.length >= 5);
  for (const t of TEXTS) if (open(t.step)) t.s.forEach((_, i) => out.push(`lb_${t.id}_${i}`));
  return [...new Set(out)];
}
/** The line as kana, read with the dictionary (駅の近く → えきのちかく). */
const kanaOf = (ja: string) => tokenize(ja).map((t) => (t.hit ? ruby(t.t, t.hit).map(([s, r]) => r || s).join('') : t.t)).join('');
const strip = (s: string) => hira(s).replace(/[\s。、！？!?.,「」]/g, '');
/** Typed in romaji, the particles は, を and へ come out as they sound: わ, お, え. */
const SOUND: Record<string, string> = { は: 'わ', を: 'お', へ: 'え' };
/** Marks each letter of the right answer that the learner's answer misses (a simple alignment). */
function diff(want: string, got: string, ro = false): Node[] {
  const same = (a: string, b: string) => a === b || (ro && SOUND[a] === b);
  const n = want.length, m = got.length, dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i][j] = same(want[i], got[j]) ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const out: Node[] = []; let i = 0, j = 0;
  while (i < n) { if (j < m && same(want[i], got[j])) { out.push(document.createTextNode(want[i])); i++; j++; } else if (j < m && dp[i][j + 1] >= dp[i + 1][j]) j++; else { out.push(h('mark', null, want[i])); i++; } }
  return out;
}
const KINDS: [RegExp, string][] = [[/[っッ]/, 'small っ'], [/[ゃゅょャュョ]/, 'small ゃゅょ'], [/[ー]|([あいうえお])(?=\1)|おう|えい/, 'long vowels'], [/[はがをにでともへ]/, 'particles']];
export function dictation() {
  const pool = metLines();
  if (pool.length < 4) { show(top('Dictation', practiceHub), h('div', { class: 'pg' }, h('p', { class: 'p' }, 'Dictation uses sentences you have met. Finish a few more chapters and it will open.'))); return; }
  const wait = h('div', { class: 'pg' });
  show(top('Dictation', practiceHub), wait);
  withDict(wait, () => {
    const cards: Card[] = pick(pool, 8).map((id) => ({
      tag: 'listen', practice: true,
      build(run, body) {
        const want = strip(kanaOf(L[id].ja)), voice = L[id].voices[0];
        const input = h('input', { class: 'in jp', type: 'text', lang: 'ja', autocapitalize: 'none', autocomplete: 'off', spellcheck: 'false', placeholder: 'Type what you hear, in kana or romaji', 'aria-label': 'What you heard' }) as HTMLInputElement;
        const go = () => playClip(id, voice), slow = () => playClip(id, voice, true);
        const check = () => {
          if (!input.value.trim()) return;
          const ro = /[a-z]/i.test(input.value), got = strip(ro ? toKana(input.value) : input.value), ok = got === want || (ro && got.length === want.length && [...want].every((c, i) => c === got[i] || SOUND[c] === got[i])) || strip(input.value) === strip(L[id].ja);
          input.disabled = true;
          if (!ok) for (const [rx, k] of KINDS) if (rx.test(want) && !rx.test(got)) slip(`hear:${k}`);
          run.answer(ok, ok ? `Correct. ${L[id].ja}` : h('span', null, h('span', { class: 'jp dict' }, ...diff(want, got, ro)), h('br'), h('span', { class: 'hint' }, `Highlighted: what you missed. ${L[id].ja} · ${L[id].en}`)), { undo: true });
        };
        input.addEventListener('input', () => run.enable(!!input.value.trim()));
        input.addEventListener('keydown', (e) => { if ((e as KeyboardEvent).key === 'Enter' && !input.disabled) check(); });
        body.append(h('p', { class: 'p' }, 'Listen, then type the whole sentence.'), h('div', { class: 'row c' }, h('button', { class: 'play', onclick: go }, '▶'), h('button', { class: 'play', onclick: slow }, '½')), h('div', { class: 'row' }, input));
        go(); run.footer('Check', check, false);
      },
    }));
    runSession({ cards, onExit: practiceHub, onDone: practiceHub });
  });
}

/* ---------- dictogloss ---------- */
/** A short passage (two to four sentences from a story the learner has opened), heard twice, then rewritten from memory. */
function passage(): { t: Txt; from: number; to: number } | null {
  const ts = TEXTS.filter((t) => open(t.step) && t.s.length >= 3).slice(-6); // the newest stories: right at the learner's level
  if (!ts.length) return null;
  const t = pick(ts, 1)[0], n = Math.min(t.s.length, ts.length > 10 ? 4 : 3), from = Math.floor(Math.random() * (t.s.length - n + 1));
  return { t, from, to: from + n };
}
export function dictogloss() {
  const p = passage();
  if (!p) { show(top('Dictogloss', practiceHub), h('div', { class: 'pg' }, h('p', { class: 'p' }, 'Dictogloss uses the Library stories. It opens with the first one.'))); return; }
  const { t, from, to } = p, ids = Array.from({ length: to - from }, (_, i) => `lb_${t.id}_${from + i}`);
  let heard = 0;
  const playAll = async () => { for (const id of ids) { if (!go.isConnected) return; await playClip(id, t.voice); } heard++; go.textContent = heard < 2 ? '▶ Hear it a second time' : '▶ Hear it again'; if (heard >= 2) ta.disabled = false; };
  const go = h('button', { class: 'btn' }, '▶ Hear the passage') as HTMLButtonElement;
  go.onclick = playAll;
  const ta = h('textarea', { class: 'in jp', lang: 'ja', rows: 5, disabled: true, style: { width: '100%', height: '140px', flex: 'none', resize: 'vertical' }, placeholder: 'After the second listening: write it from memory, in your own words if you need to', 'aria-label': 'Your version' }) as HTMLTextAreaElement;
  const after = h('div');
  const check = h('button', { class: 'btn ghost', onclick: () => {
    if (!ta.value.trim()) return;
    check.remove(); ta.disabled = true;
    const want = strip(kanaOf(t.s.slice(from, to).map((x) => x[0]).join(''))), got = strip(/[a-z]/i.test(ta.value) ? toKana(ta.value) : kanaOf(ta.value));
    after.append(h('p', { class: 'ey' }, 'The original'), h('div', { class: 'note' }, ...t.s.slice(from, to).map(([j, en]) => h('p', null, ja(j), h('br'), h('span', { class: 'hint' }, en)))),
      h('p', { class: 'ey' }, 'Sounds you missed are highlighted'), h('p', { class: 'jp dict' }, ...diff(want, got, /[a-z]/i.test(ta.value))),
      h('p', { class: 'hint' }, 'Your own words are fine: the goal is the meaning and the grammar, not a perfect copy. Look at what you left out; that is your next thing to notice.'),
      h('button', { class: 'btn', onclick: dictogloss }, 'Another passage'));
  } }, 'Compare with the original');
  show(top('Dictogloss', practiceHub), h('div', { class: 'pg' },
    h('p', { class: 'p' }, `Hear a short passage twice, then write it from memory. From “${t.title}”.`), h('div', { class: 'row c' }, go), ta, h('div', { class: 'row c' }, check), after));
}

/* ---------- sound lab ---------- */
const PAIRS = LIB.pairs as [string, string, string, string][];
export function soundLab() {
  const pool = PAIRS.map((p, i) => ({ p, i })).filter(({ p }) => [...p[0] + p[1]].every((c) => S.kana.includes(c) || S.kana.includes(String.fromCharCode(c.charCodeAt(0) - 0x60)) || 'ー'.includes(c)));
  if (pool.length < 3) { show(top('Sound lab', practiceHub), h('div', { class: 'pg' }, h('p', { class: 'p' }, 'The sound lab opens once you have learned hiragana and katakana.'))); return; }
  const rounds = Array.from({ length: 16 }, () => pick(pool, 1)[0]);
  const cards: Card[] = rounds.map(({ p, i }) => {
    const which = Math.random() < 0.5 ? 'a' : 'b', voice = Math.random() < 0.5 ? 'f' : 'm', slow = Math.random() < 0.25;
    return {
      tag: 'listen', practice: true,
      build(run, body) {
        const say = () => playClip(`sl_${i}_${which}`, voice, slow), grid = h('div', { class: 'opts two' });
        body.append(h('p', { class: 'p' }, 'Which did you hear?'), h('div', { class: 'row c' }, h('button', { class: 'play', onclick: say }, '▶')), grid);
        (['a', 'b'] as const).forEach((k, n) => {
          const b = h('button', { class: 'opt gopt jp', lang: 'ja', onclick: () => {
            grid.classList.add('done'); const ok = k === which; b.classList.add(ok ? 'ok' : 'no');
            if (!ok) { grid.children[n === 0 ? 1 : 0].classList.add('ok'); slip(`hear:${p[3]}`); }
            run.answer(ok, `${ok ? 'Correct. ' : ''}${p[which === 'a' ? 0 : 1]} (${p[2].split(' / ')[which === 'a' ? 0 : 1]}). The difference: ${p[3]}.`, { undo: true,
              extra: h('div', { class: 'row c' }, h('button', { class: 'btn ghost', onclick: () => playClip(`sl_${i}_a`, voice) }, `▶ ${p[0]}`), h('button', { class: 'btn ghost', onclick: () => playClip(`sl_${i}_b`, voice) }, `▶ ${p[1]}`)) });
          } }, p[n]);
          grid.append(b);
        });
        say(); run.footer('Next', run.next, false);
      },
    };
  });
  runSession({ cards, onExit: practiceHub, onDone: practiceHub });
}
