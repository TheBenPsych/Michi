/** Seven extra exercise types, added to course steps automatically from what each step already teaches:
 * shadowing, find the mistake, put the conversation in order, listen and answer, rewrite it, translate back, picture talk.
 * Each one starts at the first chapter where it makes sense and grows harder in four tiers (the same chapter bands as
 * fill-the-gap: chapters 1-20, the rest of N5, N4, N3 on). Only the step's own lines (and the last chapter's conversation)
 * are used, so nothing untaught appears. Graded kinds always come as practice first, then once more for real. */
import { h, ic } from './ui';
import { Card } from './engine';
import { L, WORDS, STEP_ITEMS, where, word as wordOf } from './data/content';
import { ill, av } from './art';
import { sayLine, playClip, sfx } from './audio';
import { shuffle, pick, practise, punct, rl, chunkEl, playBtn, voiceOf, gapOk, usable, CLASH, romaOf, toHira, normRo, choose, buildLine } from './cards';
import { canListen, listenJa, heardWord } from './speech';
import { answerBar, covered, liveKana, mark } from './answer';
import { load } from './dict';
import { knows } from './store';
import { look, skins } from './look/on';
import { swapCard } from './typing';
import { CONVO, SLOT, fit, lineId, kanaOf as spoken } from './convo';
import { VERBS, conj } from './conj';
import { hira, isKanji } from './data/kana';

export type Drill = 'shadow' | 'mistake' | 'reorder' | 'listenq' | 'rewrite' | 'translate' | 'picture';
export type Tier = 1 | 2 | 3 | 4;
export const drillTier = (ch: number): Tier => (ch < 20 ? 1 : ch < 60 ? 2 : ch < 105 ? 3 : 4);
const strip = (s: string) => s.replace(/[。、？！?!.,\s]/g, '');
const lead = (c: Card, s: string) => (c.practice ? `Practice. ${s}` : s);
const uniq = <T>(a: T[]) => [...new Set(a)];

/** A microphone button that listens once and hands what it heard to `then`. Without a microphone it says so. */
function micRow(expect: string[], then: (heard: string[]) => void, label = 'Tap and speak') {
  const wrap = h('div', { class: 'row c' }), status = h('p', { class: 'hint c', 'aria-live': 'polite' });
  const mic = h('button', { class: 'mic', 'aria-label': label }, ic('mic', ''));
  mic.onclick = async () => {
    mic.classList.add('on'); status.textContent = 'Listening…';
    try {
      const [heard] = await Promise.all([listenJa(expect), load()]);
      mic.classList.remove('on'); status.textContent = heard.length ? '' : 'Nothing clear came through. Try once more.';
      if (heard.length) then(heard);
    } catch { mic.classList.remove('on'); status.textContent = 'The microphone is not available. Say it aloud and compare with the model.'; then([]); }
  };
  const box = h('div', null, wrap, status);
  canListen().then((ok) => { if (ok) wrap.append(mic); else status.textContent = 'No microphone here: say it aloud, then compare with the model.'; });
  return box;
}
const heardBox = (heard: string[], verdict: string, good: boolean) => h('div', { class: `fb ${good ? 'ok' : 'no'}` }, h('div', null, h('b', null, heard[0] ? `Heard: ${heard[0]}` : 'Nothing heard'), verdict));

/* ---------- 1. Shadowing: speak along with the voice, then say it alone ---------- */
export const shadow = (ids: string[], tier: Tier): Card => ({
  tag: 'speak', practice: true, drill: 'shadow',
  build(run, body) {
    const slow = tier === 1, text = h('div', { class: 'gbox' }, ...ids.map((id) => h('div', { class: 'gline' }, rl(id), h('div', { class: 'hint' }, L[id].en))));
    let talk = () => {};
    const play = async (s = false) => { for (const id of ids) { talk(); await sayLine(id, voiceOf(id), s); } };
    let rounds = 0;
    const count = h('p', { class: 'hint c', 'aria-live': 'polite' }, 'Round 0 of 3');
    const go = (s: boolean) => async () => { rounds++; count.textContent = `Round ${Math.min(rounds, 3)} of 3: speak with the voice, at the same time.`; sfx('tap');
      setTimeout(() => { if (text.isConnected) run.enable(true); }, 4000); // the way on never waits for a sound that was cut off
      await play(s); if (text.isConnected) run.enable(true); };
    const reveal = h('button', { class: 'link c', onclick: () => { text.hidden = false; reveal.remove(); } }, 'Show the words');
    if (tier >= 3) text.hidden = true;
    const result = h('div');
    const alone = micRow(ids.map((id) => L[id].ja), (heard) => {
      const score = heard.length ? Math.max(...heard.map((x) => fit(x, ids.map((id) => L[id].ja).join('')))) : 0;
      result.replaceChildren(heardBox(heard, score >= 0.6 ? ' A close match. Well shadowed.' : ' Not quite yet. Shadow it once more, then try again.', score >= 0.6));
      text.hidden = false; reveal.remove();
    });
    const along = [h('button', { class: 'btn ghost', onclick: go(false) }, 'Shadow'), ...(slow ? [h('button', { class: 'btn ghost', onclick: go(true) }, 'Shadow slowly')] : [])];
    if (look.on && skins.shadow) talk = skins.shadow(body, voiceOf(ids[0]), { text, reveal: tier >= 3 ? reveal : null, listen: playBtn(() => play()), along, count, alone, result });
    else body.append(h('p', { class: 'ey' }, 'Shadowing'),
      h('p', { class: 'p' }, tier >= 3 ? 'Listen first, without the words. Then tap Shadow and speak along with the voice, matching its speed and rhythm.' : 'Listen once. Then tap Shadow and speak along with the voice, matching its speed and rhythm.'),
      text, ...(tier >= 3 ? [reveal] : []),
      h('div', { class: 'row c' }, playBtn(() => play()), ...along),
      count, h('p', { class: 'hint c' }, 'Then say it on your own:'), alone, result);
    play(slow);
    run.footer('Next', run.next, false);
  },
});

/* ---------- 2. Find the mistake: one particle (later: or ending) is wrong; tap it, then fix it ---------- */
/** For each particle, a swap that is wrong in the sentences the course uses. Lines where the swap could be right are skipped. */
const WRONG: Record<string, string> = { は: 'を', が: 'で', を: 'に', に: 'を', へ: 'を', で: 'を', と: 'を', の: 'を', です: 'ます' };
const MOVE = /あるき|あるく|はしり|はしる|およぎ|およぐ|さんぽ|わたり|わたる|歩|走|泳|散歩|渡/;
const FIXES = ['は', 'が', 'を', 'に', 'で', 'へ', 'と', 'の'];
const PRO: Record<string, string> = { は: 'wa', が: 'ga', を: 'o', に: 'ni', で: 'de', へ: 'e', と: 'to', の: 'no', です: 'desu', ます: 'masu' };
/** Where a line can carry the mistake: a particle chunk (は), or a word with its particle attached (えいがは, "eiga wa"). */
/** に is also the number two: ごご に じ (2 p.m.), に ひゃく (200). Those are not particles. */
const COUNTED = /^(じ|じはん|じゅう.*|ひゃく.*|せん|まん|さい|えん|にん|ねん|がつ|まい|さつ)$/;
const isNumber = (id: string, i: number) => strip(L[id].chunks[i][0]) === 'に' && COUNTED.test(strip(L[id].chunks[i + 1]?.[0] ?? ''));
export interface Spot { i: number; p: string; head: string; rhead: string }
export function mistakeAt(id: string, tier: Tier): Spot | null {
  const ch = L[id].chunks, all = L[id].ja, last = strip(ch[ch.length - 1][0]);
  const spots: Spot[] = [];
  ch.forEach(([ja, ro], i) => {
    const k = strip(ja), r = ro.replace(/[.?!,]/g, '').trim();
    let p = '', head = '', rhead = '';
    if (WRONG[k] && i > 0 && !isNumber(id, i)) p = k;
    else { const m = r.match(/^(.+)\s(wa|ga|o|ni|de|e|to|no)$/); const kp = m && Object.keys(PRO).find((x) => PRO[x] === m[2]); if (m && kp && k.endsWith(kp) && k.length > kp.length) { p = kp; head = k.slice(0, -kp.length); rhead = m[1]; } }
    if (!p || !WRONG[p] || (p === 'です' && tier < 2)) return;
    if (p === 'を' && /し|する|な/.test(last.slice(-4))) return; // ～にします / ～になります could be right
    if (p === 'で' && MOVE.test(all)) return;
    if (p === 'です' && /い$/.test(strip(ch[i - 1][0]))) return;
    if (p === 'の' && head) return; // "X no" inside a phrase: too easy to misread
    if (head && /(た|だ|です|ます|[るうくぐむぶぬつす]|い)$/.test(head) && p !== 'は') return; // a clause, not a noun: が "but", と quote, に purpose
    spots.push({ i, p, head, rhead });
  });
  return spots.length ? pick(spots, 1)[0] : null;
}
const asChunk = (s: Spot, p: string, dot: string) => [s.head + p + dot, s.head ? `${s.rhead} ${PRO[p] ?? p}` : PRO[p] ?? p];
export const findMistake = (ids: string[], tier: Tier, item?: string): Card => ({
  item, tag: 'read', drill: 'mistake',
  build(run, body) {
    const lines = shuffle(ids), bad = lines.indexOf(ids[0]), spot = mistakeAt(ids[0], tier)!;
    const orig = L[ids[0]].chunks[spot.i], dot = orig[0].endsWith('。') ? '。' : '', wrong = WRONG[spot.p];
    const wrongChunk = asChunk(spot, wrong, dot);
    let tapped = false, pen: ReturnType<NonNullable<typeof skins.redpen>> | null = null, hitBtn: HTMLElement | null = null;
    const box = h('div', { class: `gbox t${tier}` });
    const full = lines.map((x) => L[x].ja).join(' ');
    const finish = (ok: boolean, why: string) => {
      (async () => { for (const x of lines) await sayLine(x, voiceOf(x)); })();
      run.answer(ok, ok ? `Correct. ${full}` : `${why} The sentence is ${full} (${lines.map((x) => L[x].chunks.map((c) => c[1]).join(' ')).join(' ')}).`, { undo: true });
    };
    const fixStep = (slot: HTMLElement) => {
      slot.classList.add('gap');
      const put = (p: string) => { if (pen) pen.fix(slot, chunkEl(wrongChunk), chunkEl(asChunk(spot, spot.p, dot))); else slot.replaceChildren(chunkEl(asChunk(spot, p, dot))); slot.classList.add('on'); finish(p === spot.p, `It should be ${spot.p} (${PRO[spot.p]}).`); };
      if (tier >= 3) {
        const input = h('input', { class: 'in', type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', placeholder: 'kana or romaji', 'aria-label': 'The right particle' }) as HTMLInputElement;
        const check = () => { if (!input.value.trim() || input.disabled) return; input.disabled = true; const t = input.value.trim(); const ok = gapOk([spot.p, PRO[spot.p]], t) || (spot.p === 'は' && /^ha$/i.test(t)) || (spot.p === 'へ' && /^he$/i.test(t)); put(ok ? spot.p : '＿'); };
        input.addEventListener('input', () => run.enable(!!input.value.trim()));
        input.addEventListener('keydown', (e) => { if ((e as KeyboardEvent).key === 'Enter') check(); });
        body.append(h('p', { class: 'p' }, spot.p === 'です' ? 'Now type the right word, in kana or romaji.' : 'Now type the right particle, in kana or romaji.'), h('div', { class: 'row' }, input));
        run.footer('Check', check, false); input.focus();
        return;
      }
      const opts = spot.p === 'です' ? ['です', 'だ', 'ある'] : [spot.p, ...shuffle(FIXES.filter((x) => x !== spot.p && x !== wrong && !CLASH[spot.p]?.includes(x))).slice(0, 2)];
      const grid = h('div', { class: 'tiles' });
      for (const p of shuffle(opts)) grid.append(h('button', { class: 'tile', lang: 'ja', style: { width: 'auto', padding: '6px 12px' }, onclick: () => { if (grid.classList.contains('done')) return; grid.classList.add('done'); sfx('tap'); put(p); } }, chunkEl([p, PRO[p] ?? (p === 'だ' ? 'da' : 'aru')])));
      if (pen) pen.next(h('p', { class: 'lk-q' }, 'What should it be?'), grid); else body.append(h('p', { class: 'p' }, 'What should it be?'), grid);
    };
    lines.forEach((x, li) => {
      const row = h('div', { class: 'jp', lang: 'ja' });
      L[x].chunks.forEach((c, i) => {
        const hit = li === bad && i === spot.i;
        const b = h('button', { class: 'chip dchip', onclick: () => {
          if (tapped) return; tapped = true; sfx('tap'); b.classList.add('no');
          if (hit) return fixStep(b);
          if (pen && hitBtn) { b.classList.remove('no'); pen.fix(hitBtn, chunkEl(wrongChunk), chunkEl(asChunk(spot, spot.p, dot))); }
          finish(false, `The mistake was ${wrongChunk[0]}.`);
        } }, chunkEl(hit ? wrongChunk : c));
        if (hit) hitBtn = b;
        row.append(b);
      });
      box.append(h('div', { class: 'gline' }, row, ...(tier < 4 ? [h('div', { class: 'hint' }, L[x].en)] : [])));
    });
    if (look.on && skins.redpen && tier < 3) { pen = skins.redpen(body, box, 'One word is wrong. Tap it.'); return run.footer('Next', run.next, false); }
    body.append(h('p', { class: 'ey' }, 'Find the mistake'),
      h('p', { class: 'p' }, lead(this as Card, tier === 1 ? 'One particle is wrong. Tap it.' : tier === 4 ? 'One word in this passage is wrong. Tap it.' : 'One part of this sentence is wrong. Tap it.')), box);
    run.footer('Next', run.next, false);
  },
});

/* ---------- 3. Put the conversation in order (last chapter's conversation) ---------- */
interface CvLine { who: string; ja: string; en: string; clip: string; v: 'f' | 'm' }
export function convoLines(ch: number): CvLine[] {
  const c = CONVO[String(ch + 1)]; if (!c) return [];
  const me = c.voice === 'f' ? 'm' : 'f', out: CvLine[] = [];
  if (c.open) out.push({ who: c.who, ja: c.open[0], en: c.open[1], clip: lineId(ch, 'open'), v: c.voice });
  c.turns.forEach((t, i) => {
    const j = t.o.findIndex((o) => !o[0].includes(SLOT)); if (j < 0) return;
    out.push({ who: c.who, ja: t.p[0], en: t.p[1], clip: lineId(ch, `${i}_p`), v: c.voice },
      { who: 'You', ja: t.o[j][0], en: t.o[j][1], clip: lineId(ch, `${i}_${j}_me`), v: me },
      { who: c.who, ja: t.o[j][2], en: t.o[j][3], clip: lineId(ch, `${i}_${j}_re`), v: c.voice });
  });
  out.push({ who: c.who, ja: c.close[0], en: c.close[1], clip: lineId(ch, 'close'), v: c.voice });
  return out;
}
/** A window of the conversation to order: 3 lines early, then 4, 6, and the whole conversation (up to 8) from N3. */
export function orderWindow(ch: number, tier: Tier): CvLine[] | null {
  const all = convoLines(ch), n = [3, 4, 6, 8][tier - 1];
  if (all.length < 3) return null;
  const starts = all.map((_, i) => i).filter((i) => i + Math.min(n, all.length) <= all.length && (tier === 4 || all[i].who !== 'You'));
  for (const s of shuffle(starts)) { const w = all.slice(s, s + Math.min(n, all.length)); if (new Set(w.map((x) => x.ja)).size === w.length) return w; }
  return null;
}
export const reorder = (win: CvLine[], tier: Tier, title: string): Card => ({
  tag: 'read', practice: true, drill: 'reorder',
  build(run, body) {
    const placed: number[] = [], list = h('ol', { class: 'olist' }), grid = h('div', { class: 'opts one' });
    const lineEl = (x: CvLine) => h('span', { class: 'tx' }, tier < 4 ? h('small', { class: 'who' }, x.who) : null, h('span', { class: 'jp', lang: 'ja' }, x.ja), tier === 1 ? h('small', null, x.en) : null);
    const order = shuffle(win.map((_, i) => i));
    const playAll = async () => { for (const x of win) await playClip(x.clip, x.v); };
    const draw = () => list.replaceChildren(...placed.map((i) => h('li', null, lineEl(win[i]))));
    const btns = order.map((i) => {
      const b = h('button', { class: 'opt', onclick: () => {
        if (b.disabled || placed.length === win.length) return; sfx('tap'); b.disabled = true; placed.push(i); draw();
        if (placed.length === win.length) {
          const ok = placed.every((x, k) => x === k);
          playAll();
          run.answer(ok, ok ? 'Correct. That is how the conversation went.' : 'This is the order it went in:', { extra: ok ? undefined : h('ol', { class: 'olist' }, ...win.map((x) => h('li', null, h('span', { class: 'tx' }, h('span', { class: 'jp', lang: 'ja' }, x.ja), h('small', null, x.en))))) });
        }
      } }, lineEl(win[i])) as HTMLButtonElement;
      grid.append(b); return b;
    });
    const undo = h('button', { class: 'link', onclick: () => { if (!placed.length || placed.length === win.length) return; btns[order.indexOf(placed.pop()!)].disabled = false; draw(); } }, 'Take back the last one');
    body.append(h('p', { class: 'ey' }, 'Put it in order'),
      h('p', { class: 'p' }, `Practice. ${title} Tap the lines in the order they were said.`), list, grid,
      h('div', { class: 'row c' }, tier <= 2 ? playBtn(playAll) : null, undo));
    run.footer('Next', run.next, false);
  },
});

/* ---------- Listen: a whole conversation, as a model for the learner's own turn at the end of the chapter ---------- */
/** Lessons put this where a chapter's listening goes; withDrills swaps it for a real conversation (hearTalk). */
export const HEAR: Card = { tag: 'listen', hear: true, build(run) { run.next(); } };
/** The conversation to hear in a step: the chapter's own on its last step (the learner speaks it at the end of the step),
 * and one from two chapters back anywhere earlier, so nothing in it is new. */
export const hearCh = (ch: number, last: boolean) => (last && CONVO[String(ch + 1)] ? ch : CONVO[String(ch - 1)] ? ch - 2 : ch - 1);
/** One question on a turn: the answer that was given, or what the other person asked. */
function talkQuestion(ch: number, tier: Tier, turn: number, kind: 'answer' | 'ask', intro: string): Card | null {
  const all = convoLines(ch), qs = all.map((_, i) => i).filter((i) => all[i].who === 'You');
  const at = qs[turn % qs.length], ask = all[at - 1], ans = all[at], hit = kind === 'answer' ? ans : ask;
  // Wrong choices come from the lines heard; a conversation with few of them lends the answers and questions it did not use.
  const other = (l: string[]) => uniq(l).filter((e) => e !== ans.en && e !== ask.en && !e.includes('('));
  const heardToo = other(qs.map((i) => (kind === 'answer' ? all[i] : all[i - 1]).en));
  const unused = other(CONVO[String(ch + 1)].turns.flatMap((t) => (kind === 'answer' ? t.o.map((o) => o[1]) : [t.p[1]]))).filter((e) => !heardToo.includes(e));
  const wrong = [...pick(heardToo, 2), ...pick(unused, 2)].slice(0, 2);
  if (wrong.length < 2) return null;
  const heard = tier === 1 ? [ask, ans] : all;
  const say = (slow = false) => (async () => { for (const x of heard) await playClip(x.clip, x.v, slow); })();
  const c = choose({ tag: 'listen', cols: 1, prompt: `Practice. Listen without reading. ${kind === 'answer' ? `${ask.who} says “${ask.en}” What is the answer?` : `“${ans.en}” is the answer. What did ${ask.who} say just before it?`}`,
    audio: () => { say(); }, pre: tier <= 2 ? () => h('div', { class: 'row c' }, h('button', { class: 'play', 'aria-label': 'Play slowly', onclick: () => say(true) }, '½')) : undefined,
    opts: [{ label: hit.en, ok: true }, ...wrong.map((label) => ({ label }))], ok: `Correct. ${hit.ja} ${hit.en}`, no: `It was: ${hit.ja} ${hit.en}` });
  return { ...c, practice: true, drill: 'listenq', build(run, body) { body.append(h('p', { class: 'ey' }, 'Listen and answer'), ...(intro ? [h('p', { class: 'p' }, intro)] : [])); c.build.call(this, run, body); } };
}
export function hearTalk(ch: number, tier: Tier, own: boolean): Card[] {
  const all = convoLines(ch), c = CONVO[String(ch + 1)]; if (!c || !all.length) return [];
  const scene = `“${c.title}”. ${c.scene}`, turns = c.turns.length;
  const read: Card = {
    tag: 'listen',
    build(run, body) {
      const row = (x: CvLine) => h('div', { class: 'dl' }, av(x.v), h('div', null, h('div', { class: 'who' }, x.who), h('div', { class: 'ja jp', lang: 'ja' }, x.ja), h('div', { class: 'hint' }, x.en)), playBtn(() => playClip(x.clip, x.v), '▶', 'sm'));
      const play = async () => { for (const x of all) await playClip(x.clip, x.v); };
      body.append(h('p', { class: 'ey' }, 'Listen'), h('p', { class: 'p' }, tier === 1 ? scene : 'Now read it while you listen. Tap ▶ on a line to hear it again.'),
        h('div', { class: 'row c' }, playBtn(play)), ...all.map(row),
        h('p', { class: 'hint' }, own ? 'At the end of this step it is your turn: you play the part marked You.' : 'You had this conversation two chapters ago. How much of it still comes back?'));
      if (tier === 1) play();
      run.footer('Next', run.next);
    },
  };
  const q = [talkQuestion(ch, tier, ch % turns, 'answer', tier === 1 ? '' : scene), ...(tier >= 3 ? [talkQuestion(ch, tier, (ch + 1) % turns, 'ask', '')] : [])].filter((x): x is Card => !!x);
  return tier === 1 ? [read, ...q] : [...q, read];
}

/* ---------- 4. Listen and answer: hear a short dialogue, then answer a question about it ---------- */
export const listenAnswer = (lines: [string, 'f' | 'm', string][], pool: string[], tier: Tier): Card | null => {
  const ok = lines.map((_, j) => j).filter((j) => j >= 1 && L[lines[j][2]]);
  if (!ok.length) return null;
  const j = tier >= 3 ? ok[ok.length - 1] : pick(ok, 1)[0], [who, , id] = lines[j];
  const near = tier === 4 ? lines.map((x) => x[2]) : [...lines.map((x) => x[2]), ...pool];
  const wrong = uniq(near.filter((x) => L[x] && x !== id && L[x].en !== L[id].en && x !== lines[j - 1][2]).map((x) => L[x].en));
  const extra = wrong.length >= 2 ? pick(wrong, 2) : [...wrong, L[lines[j - 1][2]].en].slice(0, 2);
  if (extra.length < 2) return null;
  const play = tier === 1 ? lines.slice(j - 1, j + 1) : lines;
  const say = (slow = false) => (async () => { for (const [, v, x] of play) await sayLine(x, v, slow); })();
  const ask = tier === 1 ? `What did ${who} say?` : tier === 2 ? `After “${L[lines[j - 1][2]].en}”, what did ${who} say?` : j === lines.length - 1 ? `What did ${who} say at the end?` : `What did ${who} say after the line before?`;
  const c = choose({ tag: 'listen', prompt: `Practice. Listen without reading. ${ask}`, cols: 1, look: ['listenq', id], talk: { lines: play, ask }, audio: () => { say(); },
    pre: tier === 1 ? () => h('div', { class: 'row c' }, h('button', { class: 'play', 'aria-label': 'Play slowly', onclick: () => say(true) }, '½')) : undefined,
    opts: [{ label: L[id].en, ok: true }, ...extra.map((e) => ({ label: e }))], ok: `Correct. ${who} said ${L[id].ja}: ${L[id].en}`, no: `${who} said ${L[id].ja}: ${L[id].en}` });
  return { ...c, practice: true, drill: 'listenq', build(run, body) {
    if (look.on) return c.build.call(this, run, body);
    body.append(h('p', { class: 'ey' }, 'Listen and answer'));
    c.build.call(this, run, body);
    const transcript = h('details', { class: 'note' }, h('summary', null, 'Show what was said'), ...play.map(([w, , x]) => h('div', { class: 'gline' }, h('small', { class: 'who' }, w), rl(x), h('div', { class: 'hint' }, L[x].en))));
    body.append(transcript);
  } };
};

/* ---------- 5. Rewrite it: change a sentence's form (negative, past, casual, polite) ---------- */
type F = 'masu' | 'masen' | 'mashita' | 'masendeshita' | 'plain' | 'nai' | 'ta' | 'nakatta';
const SUF: [F, string, string][] = [['masendeshita', 'ませんでした', 'masen deshita'], ['mashita', 'ました', 'mashita'], ['masen', 'ません', 'masen'], ['masu', 'ます', 'masu']];
const NEG: Record<F, F> = { masu: 'masen', masen: 'masu', mashita: 'masendeshita', masendeshita: 'mashita', plain: 'nai', nai: 'plain', ta: 'nakatta', nakatta: 'ta' };
const PAST: Record<F, F> = { masu: 'mashita', mashita: 'masu', masen: 'masendeshita', masendeshita: 'masen', plain: 'ta', ta: 'plain', nai: 'nakatta', nakatta: 'nai' };
const REG: Record<F, F> = { masu: 'plain', plain: 'masu', masen: 'nai', nai: 'masen', mashita: 'ta', ta: 'mashita', masendeshita: 'nakatta', nakatta: 'masendeshita' };
const isNeg = (f: F) => ['masen', 'masendeshita', 'nai', 'nakatta'].includes(f), isPast = (f: F) => ['mashita', 'masendeshita', 'ta', 'nakatta'].includes(f), isCasual = (f: F) => ['plain', 'nai', 'ta', 'nakatta'].includes(f);
const SOON = /あした|明日|らいしゅう|来週|らいねん|来年|こんばん|今晩|こんど|今度|あとで|これから/, BEFORE = /きのう|昨日|せんしゅう|先週|けさ|きょねん|去年|このあいだ|むかし|昔/;
const firstStep: Record<string, number> = {};
STEP_ITEMS.forEach((items, n) => items.forEach((it) => { if (!(it in firstStep)) firstStep[it] = n; }));
/** Taught in an earlier step than n (so it is never tested the step it is introduced). */
export const taughtBefore = (g: string, n: number) => (firstStep[`g:${g}`] ?? Infinity) < n;
export interface Rewrite { id: string; at: number; from: F; to: F; ask: string; want: [string, string]; others: [string, string][] }
/** Every form of the line's final verb, if it is one the course can rewrite. */
function forms(id: string): { at: number; from: F; all: Partial<Record<F, [string, string]>> } | null {
  const ch = L[id].chunks, at = ch.length - 1, ja = strip(ch[at][0]), ro = ch[at][1].replace(/[.?!,]/g, '').trim();
  // Only short, simple sentences: a clause before the verb (…ので、…ないで) or a yes/no reply would change meaning, not just form.
  if (ch.length > 4 || /[、]/.test(L[id].ja) || /^(はい|いいえ|ええ)/.test(L[id].ja) || /か$|？/.test(L[id].ja) || /おねがい|ください|ましょう|ございます|でしょう/.test(ja)) return null;
  // …and the verb must follow a plain noun phrase: no other verb form, negative or grammar pattern before it (ないでは いられない).
  if (ch.slice(0, -1).some((c) => /ない|なく|ず|て|で[はも]?$|ば$|たら|なら|ので|から$|けど|ふり|よう|こと|ため|まま|そう/.test(strip(c[0])) && !/^(で|では|でも)$/.test(strip(c[0])))) return null;
  const s = SUF.find(([, k, r]) => ja.endsWith(k) && ro.endsWith(r)); if (!s) return null;
  const stem = ja.slice(0, -s[1].length), rstem = ro.slice(0, -s[2].length);
  // Set phrases that only exist one way round: すみません, かもしれません, にちがいありません, とはかぎりません, なければいけません…
  if (!stem || ch.length < 2 || /(すみ|しれ|ちがいあり|かぎり|いけ|かまい|たまり|しかたあり|しょうがあり)$/.test(stem) || /なければ|なくては|なくちゃ|ないと$/.test(L[id].ja.slice(0, -4))) return null;
  const all: Partial<Record<F, [string, string]>> = {};
  for (const [f, k, r] of SUF) all[f] = [stem + k, rstem + r];
  const kanji = [...stem].some(isKanji), v = VERBS.find((x) => [conj(x, 'masu').k, conj(x, 'masu').r].includes(stem + 'ます'));
  if (v) for (const [f, cf] of [['plain', null], ['nai', 'nai'], ['ta', 'ta'], ['nakatta', 'nakatta']] as [F, 'nai' | 'ta' | 'nakatta' | null][]) {
    const r = cf ? conj(v, cf).r : v.r, k = cf ? conj(v, cf).k : v.k;
    all[f] = [kanji ? k : r, romaOf(hira(r))];
  }
  return { at, from: s[0], all };
}
const NAME: Record<F, string> = { masu: 'polite present', masen: 'polite negative', mashita: 'polite past', masendeshita: 'polite past negative', plain: 'casual (dictionary form)', nai: 'casual negative', ta: 'casual past', nakatta: 'casual past negative' };
const GID: Record<F, string> = { masu: 'masu', masen: 'masen', mashita: 'mashita', masendeshita: 'masendeshita', plain: 'plain', nai: 'nai', ta: 'ta', nakatta: 'nakatta' };
/** A rewrite task for a line, using only forms taught before step n. Tier 4 may change two things at once. */
export function rewriteOf(id: string, n: number, tier: Tier): Rewrite | null {
  const f = forms(id); if (!f) return null;
  const ok = (x: F) => !!f.all[x] && taughtBefore(GID[x], n) && taughtBefore(GID[f.from], n);
  const lineJa = L[id].ja, cands: [F, string][] = [];
  const tense = (to: F) => !(isPast(to) && SOON.test(lineJa)) && !(!isPast(to) && BEFORE.test(lineJa));
  const a = NEG[f.from], b = PAST[f.from], c = REG[f.from];
  if (ok(a)) cands.push([a, isNeg(a) ? 'Make it negative.' : 'Make it positive.']);
  if (ok(b) && tense(b)) cands.push([b, isPast(b) ? 'Make it past.' : 'Make it present.']);
  if (tier >= 2 && ok(c)) cands.push([c, isCasual(c) ? 'Make it casual, as to a friend.' : 'Make it polite.']);
  if (tier === 4) { const d = PAST[NEG[f.from]]; if (ok(d) && tense(d)) cands.push([d, `Make it ${isNeg(d) ? 'negative' : 'positive'} and ${isPast(d) ? 'past' : 'present'}.`]); const e = REG[PAST[f.from]]; if (ok(e) && tense(e)) cands.push([e, `Make it ${isPast(e) ? 'past' : 'present'} and ${isCasual(e) ? 'casual' : 'polite'}.`]); }
  if (!cands.length) return null;
  const [to, ask] = pick(cands, 1)[0];
  const others = (Object.keys(f.all) as F[]).filter((x) => x !== to && taughtBefore(GID[x], n)).map((x) => f.all[x]!);
  return { id, at: f.at, from: f.from, to, ask, want: f.all[to]!, others };
}
export const rewrite = (r: Rewrite, tier: Tier, item?: string): Card => ({
  item, tag: 'read', drill: 'rewrite',
  build(run, body) {
    const ch = L[r.id].chunks, dot = ch[r.at][0].endsWith('。') ? '。' : '';
    const newLine = () => ch.map((c, i) => (i === r.at ? r.want[0] + dot : c[0])).join('');
    const slot = h('span', { class: 'gap' }, '　');
    const finish = (ok: boolean) => { slot.replaceChildren(chunkEl([r.want[0], r.want[1]])); slot.classList.add('on'); run.answer(ok, ok ? `Correct. ${newLine()}` : `It is ${r.want[0]} (${r.want[1]}): ${newLine()}`, { undo: true }); };
    body.append(h('p', { class: 'ey' }, 'Rewrite it'), h('p', { class: 'p' }, lead(this as Card, r.ask)),
      h('div', { class: 'gbox' }, h('div', { class: 'gline' }, h('div', { class: 'jp', lang: 'ja' }, ...ch.map((c) => chunkEl(c))), h('div', { class: 'hint' }, L[r.id].en)),
        h('div', { class: 'gline' }, h('div', { class: 'jp', lang: 'ja' }, ...ch.map((c, i) => (i === r.at ? slot : chunkEl(c)))), h('div', { class: 'hint' }, `${NAME[r.to]}`))),
      h('div', { class: 'row c' }, playBtn(() => sayLine(r.id, voiceOf(r.id)))));
    if (tier >= 3) {
      const input = h('input', { class: 'in', type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', placeholder: 'kana or romaji', 'aria-label': 'The new ending' }) as HTMLInputElement;
      liveKana(input);
      const check = () => { if (!input.value.trim() || input.disabled) return; input.disabled = true; const t = input.value; finish(gapOk([r.want[0], r.want[1]], t) || strip(hira(t)) === strip(hira(toHira(r.want[1])))); };
      input.addEventListener('input', () => run.enable(!!input.value.trim()));
      input.addEventListener('keydown', (e) => { if ((e as KeyboardEvent).key === 'Enter') check(); });
      body.append(h('p', { class: 'hint' }, 'Type the new verb, in kana or romaji.'), h('div', { class: 'row' }, input));
      run.footer('Check', check, false); return;
    }
    const opts = uniq([r.want[0], ...shuffle(r.others.map((o) => o[0]))]).slice(0, 3).map((k) => [k, (r.others.find((o) => o[0] === k) ?? r.want)[1]]);
    const grid = h('div', { class: 'tiles' });
    for (const c of shuffle(opts)) grid.append(h('button', { class: 'tile', lang: 'ja', style: { width: 'auto', padding: '6px 12px' }, onclick: () => { if (grid.classList.contains('done')) return; grid.classList.add('done'); sfx('tap'); finish(c[0] === r.want[0]); } }, chunkEl(c)));
    body.append(grid);
    run.footer('Next', run.next, false);
  },
});

/* ---------- 6. Translate back: see the English, write the Japanese from memory (tiles as a hint) ---------- */
const longs = (s: string) => s.replace(/ou/g, 'o').replace(/uu/g, 'u').replace(/aa/g, 'a').replace(/ii/g, 'i').replace(/ee/g, 'e').replace(/oo/g, 'o').replace(/wo/g, 'o');
/** True when typed Japanese (kana, kanji or romaji) says the same as the line. Needs the dictionary loaded for kanji. */
export function sameLine(id: string, typed: string): boolean {
  const t = strip(typed); if (!t) return false;
  const l = L[id];
  if (/^[a-zāīūēō' -]+$/i.test(typed.trim())) return longs(normRo(typed)) === longs(normRo(l.chunks.map((c) => c[1]).join('')));
  const want = new Set([l.ja, ...l.heard].map((x) => strip(hira(x))));
  want.add(strip(hira(l.chunks.map((c) => ([...c[0]].some(isKanji) ? toHira(c[1]) : c[0])).join(''))));
  try { want.add(strip(spoken(l.ja))); } catch { /* dictionary not loaded */ }
  if (want.has(strip(hira(t)))) return true;
  try { return want.has(strip(spoken(t))); } catch { return false; }
}
export const translateBack = (id: string, pool: string[], tier: Tier, item?: string): Card => ({
  item, tag: 'read', drill: 'translate',
  build(run, body) {
    const me = this as Card;
    const known = [...L[id].ja].every((c) => knows(c) || punct(c));
    const bar = answerBar({ expect: L[id].heard, live: known, onInput: (on) => run.enable(on), onAnswer(texts, spoken) {
      const m = mark(id, texts, spoken, spoken || !known), ok = m.ok || sameLine(id, texts[0]); bar.off();
      sayLine(id, voiceOf(id));
      if (!ok) bar.el.before(covered(id, 1, m.hits));
      run.answer(ok, ok ? `Correct. ${L[id].ja}` : `It is ${L[id].ja} (${L[id].chunks.map((c) => c[1]).join(' ')}). You ${spoken ? 'said' : 'wrote'}: ${m.said}`, { undo: true });
    } });
    const tiles = h('button', { class: 'link c', onclick: () => {
      // The hint swaps in the tile builder for the same sentence; a graded card stays graded.
      body.replaceChildren(); buildLine(id, pool, item).build.call(me, run, body);
    } }, 'Show tiles as a hint');
    body.append(h('p', { class: 'ey' }, 'Translate back'), h('p', { class: 'p' }, lead(me, 'Say or write this in Japanese, from memory.')),
      h('p', { class: 'p' }, h('b', null, L[id].en)), bar.el, tiles);
    run.footer('Check', bar.submit, false);
  },
});

/* ---------- 7. Picture talk: describe a picture out loud; the app listens for the key words ---------- */
/** Words in a line that the learner has met by step n, with a picture. */
export const keyWords = (id: string, n: number) => uniq(L[id].chunks.map((c) => strip(c[0]))
  .map((k) => WORDS.find((w) => w.scene && w.step - 1 <= n && strip(L[w.id].ja) === k)?.id).filter((x): x is string => !!x)).slice(0, 2);
export const pictureTalk = (ids: string[], n: number, tier: Tier): Card => ({
  tag: 'speak', practice: true, drill: 'picture',
  build(run, body) {
    const kws = ids.map((id) => keyWords(id, n));
    const pics = h('div', { class: 'row c', style: { gap: '12px', flexWrap: 'wrap' } }, ...ids.map((_, i) => ill(wordOf(kws[i][0]).scene)));
    const kwRow = (i: number) => h('div', { class: 'tiles' }, ...kws[i].map((w) => h('span', { class: 'chip' }, tier === 3 ? h('small', { lang: 'en', style: { fontSize: '.9rem' } }, L[w].en) : chunkEl(L[w].chunks.length === 1 ? L[w].chunks[0] : [L[w].ja, L[w].chunks.map((c) => c[1]).join('')]))));
    const ask = tier === 1 ? `Say: “${ids.map((id) => L[id].en).join(' ')}” Use these words:` : tier === 2 ? 'Say one sentence about this picture with these words:' : tier === 3 ? 'Say one sentence about this picture. Use the Japanese for:' : 'Say one sentence about each picture.';
    const hint = h('details', { class: 'note' }, h('summary', null, 'A hint'), ...ids.map((id) => h('p', null, L[id].en)));
    const model = h('div', { class: 'gbox', hidden: true }, h('p', { class: 'ey' }, 'One way to say it'), ...ids.map((id) => h('div', { class: 'dl' }, h('div', null, rl(id), h('div', { class: 'hint' }, L[id].en)), playBtn(() => sayLine(id, voiceOf(id))))));
    const result = h('div');
    let cheer = () => {};
    const show = () => { model.hidden = false; sayAll(); cheer(); run.enable(true); showBtn.remove(); };
    const sayAll = async () => { for (const id of ids) await sayLine(id, voiceOf(id)); };
    const showBtn = h('button', { class: 'link c', onclick: show }, 'Show a model answer');
    const all = kws.flat();
    const mic = answerBar({ expect: ids.map((id) => L[id].ja), live: all.every((w) => [...L[w].ja].every((c) => knows(c) || punct(c))), onAnswer(heard, spoken) {
      const got = all.map((w) => [w, heardWord(heard, [L[w].ja, ...L[w].heard])] as const), n = got.filter((g) => g[1]).length;
      result.replaceChildren(h('div', { class: `fb ${n === all.length ? 'ok' : 'no'}` }, h('div', null, h('b', null, `${spoken ? 'Heard' : 'You wrote'}: ${heard[0]}`), ` ${n} of ${all.length} key words there.`)),
        h('div', { class: 'tiles' }, ...got.map(([w, ok]) => h('span', { class: `chip ${ok ? 'ok' : 'no'}` }, `${ok ? '✓' : '✗'} `, chunkEl([L[w].ja, L[w].chunks.map((c) => c[1]).join('')])))));
      show();
    } });
    if (look.on && skins.theatre && tier === 1) cheer = skins.theatre(body, kws.map((k) => k[0]), ids.map((id) => L[id].en).join(' '), ids.map((_, i) => kwRow(i)), [mic.el, result, showBtn, model]);
    else body.append(h('p', { class: 'ey' }, 'Picture talk'), h('p', { class: 'p' }, `Practice. ${ask}`), pics,
      ...(tier <= 3 ? ids.map((_, i) => kwRow(i)) : [hint]), ...(tier === 2 ? [hint] : []), mic.el, result, showBtn, model);
    run.footer('Next', run.next, false);
  },
});

/* ---------- putting them into the course ---------- */
export const BUILD_DRILLS: Drill[] = ['shadow', 'mistake', 'rewrite', 'translate', 'picture'];
/** Adds the extra exercises to a step's cards. Steps that build sentences get two of the five sentence drills, in rotation, so
 * every chapter sees them all (one of the two when the step has a quick swap run); graded kinds come as practice first (after the first build) and graded at the end of the step.
 * A step with a dialogue gets listen-and-answer; a chapter's last step gets the previous chapter's conversation to put in order. */
export function withDrills(cards: Card[], n: number): Card[] {
  const w = where(n), ch = w.ch, tier = drillTier(ch), out = [...cards], pre: Card[] = [], end: Card[] = [], swap = swapCard(n);
  const builds = cards.filter((c) => c.gap && !c.fill && L[c.gap.id] && usable(c.gap.id));
  const graded = builds.find((c) => !c.practice && c.item)?.item;
  if (builds.length) {
    const built = uniq(builds.map((c) => c.gap!.id)), pool = uniq(builds.flatMap((c) => c.gap!.pool)).filter((x) => L[x] && usable(x));
    const two = (first: string, from: string[]) => [first, ...shuffle(from.filter((x) => x !== first && L[x].en !== L[first].en))].slice(0, tier === 4 ? 2 : 1);
    const make: Record<string, () => [Card, Card?] | null> = {
      shadow: () => [shadow(two(pick(built, 1)[0], built), tier)],
      mistake: () => {
        const ok = shuffle(pool.filter((x) => mistakeAt(x, tier) != null)); if (!ok.length) return null;
        const p = findMistake(two(ok[0], pool), tier, graded), g = graded ? findMistake(two(ok[1] ?? ok[0], pool), tier, graded) : undefined;
        return [practise(p), g];
      },
      rewrite: () => {
        const rs = shuffle(pool).map((x) => rewriteOf(x, n, tier)).filter((x): x is Rewrite => !!x); if (!rs.length) return null;
        const item = `g:${GID[rs[0].to]}`, g = rs.find((r) => r.id !== rs[0].id) ?? rs[0];
        return [practise(rewrite(rs[0], tier, item)), graded ? rewrite(g, tier, `g:${GID[g.to]}`) : undefined];
      },
      translate: () => {
        if (tier < 2) return null;
        const by = [...built].sort((a, b) => L[a].chunks.length - L[b].chunks.length), first = tier === 2 ? by[0] : tier === 4 ? by[by.length - 1] : pick(by, 1)[0];
        const p = translateBack(first, pool, tier, graded), other = built.find((x) => x !== first) ?? first;
        return [practise(p), tier >= 3 && graded ? translateBack(other, pool, tier, graded) : undefined];
      },
      picture: () => {
        const ok = shuffle(built.filter((x) => keyWords(x, n).length)); if (!ok.length) return null;
        return [pictureTalk(tier === 4 ? ok.slice(0, 2) : ok.slice(0, 1), n, tier)];
      },
    };
    const start = (ch * 3 + w.i * 2) % BUILD_DRILLS.length;
    for (let k = 0, got = swap ? 1 : 0; k < BUILD_DRILLS.length && got < 2; k++) {
      const made = make[BUILD_DRILLS[(start + k) % BUILD_DRILLS.length]]();
      if (made) { pre.push(made[0]); if (made[1]) end.push(made[1]); got++; }
    }
    const at = out.indexOf(builds[0]) + 1;
    out.splice(at, 0, ...pre);
  }
  if (swap) end.push(swap);
  const hear = out.findIndex((c) => c.hear), own = w.i === w.count - 1;
  if (hear >= 0) { const hc = hearCh(ch, own); out.splice(hear, 1, ...hearTalk(hc, tier, hc === ch)); }
  const dlg = cards.find((c) => c.dlg && c.dlg.length >= 2);
  if (dlg) { const pool = uniq(cards.flatMap((c) => c.gap?.pool ?? [])); const la = listenAnswer(dlg.dlg!, pool, tier); if (la) end.push(la); }
  if (w.i === w.count - 1 && ch >= 1) { const win = orderWindow(ch - 1, tier); if (win) end.push(reorder(win, tier, `From last chapter’s conversation: “${CONVO[String(ch)].title}”.`)); }
  return [...out, ...end];
}
