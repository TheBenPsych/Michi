/** The cozy lesson page, for every kind of card in a cozy chapter: the person with you asks, the thing itself is in the middle, the answers are at the bottom.
 * cards.ts keeps all the rules; this only draws and calls back. */
import { h, ic } from '../ui';
import { sfx, sayLine, sayKana } from '../audio';
import { L, phrase } from '../data/content';
import { S } from '../store';
import { kanaOf } from '../data/kana';
import { PITCH, highs, pitchLine } from '../pitch';
import { look, type PickCtx, type Skins } from '../look/on';
import { heading, stage, sound, slow, t, raw, glyphEl, cell, waves } from '../look/kit';
import { ja, picOf, topicOf, readable } from '../look/words';
import { castOf } from '../look/who';
import { ART } from '../look/art';
import { trick } from '../look/tricks';
import { later } from '../look/letters';
import { MOMENT, gift } from './art';
import { NAMES } from './figs';
import { figOf } from './talk';
import { bubble, hostRow, lend, reacts, stageOf } from './host';

heading.host = (...kids) => hostRow(...kids);
type Kid = Node | null;
type Opt = PickCtx['opts'][number];
const SKY: Record<string, string> = { ohayo: 'morning', konnichiwa: 'day', konbanwa: 'evening' };
const roma = (id: string) => { const r = L[id].chunks.map((c) => c[1]).join(' '); return r[0].toUpperCase() + r.slice(1); };
const word = (id: string) => (readable(L[id].ja) ? L[id].ja : roma(id));
const tile = (id: string, cls = '') => (MOMENT[id] ? raw(MOMENT[id](), `cz-tile ${cls}`) : null);
/** A word's picture. It comes alive by itself, unless it waits for you to say the word. */
export const pic = (id: string, go = true) => { const p = picOf(id); if (!p) return null; if (go) later(() => p.classList.add('go'), 350); return h('div', { class: 'cz-pic', 'data-tone': ART[id]?.tone ?? 'sand' }, p); };
const both = (say: () => void, slowly: () => void, size = 'xl') => h('div', { class: 'cz-snds' }, sound(say, size), slow(slowly, 'm'));
const talk = (c: PickCtx, slowly: () => void) => h('div', { class: 'cz-ear' }, sound(() => c.spec.audio?.(), 'l'), waves(), slow(slowly, 's'));

/** The page: who asks, the middle, and what you answer with. */
export function page(body: HTMLElement, says: Kid | string | (Node | string)[], mid: Kid[], ...low: Kid[]) {
  stage(body, 'cozy').classList.add('quiz');
  const host = hostRow(...(Array.isArray(says) ? says : [says as Node | string])), m = h('div', { class: 'cz-mid' }, ...mid);
  body.append(host, m, ...(low.length ? [h('div', { class: 'lk-ask' }, ...low)] : [])); return { host, mid: m };
}
/** What stays once you have answered: the Japanese, what it means, its picture and its sound. */
function answer(mid: HTMLElement, id: string) {
  const about = ART[id] ? id : topicOf(id), line = !L[id] ? null : ja(id, [...L[id].ja].length > 7 || MOMENT[id] ? 'line' : '');
  mid.replaceChildren(...[MOMENT[id] ? tile(id, 'big') : about ? pic(about) : null, line, h('div', { class: 'cz-mean' }, t('lk-h', L[id].en), sound(() => sayLine(id), 's', 'play'))].filter((x): x is HTMLElement => !!x));
}
const letter = (mid: HTMLElement, k: string) => mid.replaceChildren(glyphEl(k, 8, 'cz-let'), h('div', { class: 'cz-mean' }, t('lk-ro sm', kanaOf(k).r), sound(() => sayKana(k), 's', 'play')));
/** After a miss: what you tapped and what it was, one under the other, so you can see the difference. */
const mixed = (you: string, was: string) => h('span', { class: 'mixes' }, ...[['You tapped', you], ['It was', was]].map(([a, b]) => h('span', { class: 'mix' }, h('small', null, a), h('b', null, b))));
export function options(c: PickCtx, cls: string, face: (o: Opt) => Kid[], name: (o: Opt) => string, done: (o: Opt) => void) {
  const right = c.opts.find((o) => o.ok)!, grid = h('div', { class: `opts cz-opts ${cls}` }, ...c.opts.map((o) => { const b = h('button', { class: 'opt', 'aria-label': name(o), onclick: () => {
    if (grid.classList.contains('done')) return;
    grid.classList.add('done'); b.classList.add(o.ok ? 'ok' : 'no'); done(o); c.answer(o, o.ok ? {} : { msg: mixed(name(o), name(right)) });
  } }, ...face(o)); return b; }));
  return grid;
}
const en = (o: Opt) => (o.id ? L[o.id].en : o.label ?? '');

/* ---------- questions with choices ---------- */
export const cozyPicks: Record<string, (c: PickCtx, k: string) => boolean | void> = {
  /** Hear a phrase, pick its moment. */
  when(c, id) {
    const p = page(c.body, talk(c, () => sayLine(id, 'f', true)), [t('lk-h c', 'When would you say this?')], options(c, 'one', (o) => [tile(o.id!), h('span', null, phrase(o.id!).when)], (o) => phrase(o.id!).when, () => answer(p.mid, id)));
    c.spec.audio?.();
  },
  /** See the moment, pick the phrase. */
  which(c, id) {
    if (!MOMENT[id]) return false;
    const p = page(c.body, phrase(id).cue, [tile(id, 'big')], options(c, 'one', (o) => [h('span', null, o.label ?? '')], (o) => o.label ?? '', () => { answer(p.mid, id); sayLine(id); }));
  },
  polite(c) {
    const { run, body } = c, box = (r: boolean, big: string, who: string) => h('div', { class: 'cz-gift' }, raw(gift(r)), t('lk-h c', big), t('lk-sub c', who));
    page(body, 'Gozaimasu is like a ribbon. It makes your words polite.', [h('div', { class: 'cz-gifts' }, box(false, 'Arigatō', 'to a friend'), box(true, 'Arigatō gozaimasu', 'to anyone, always polite')), t('lk-hint', 'Ohayō works the same way: add gozaimasu when you want to be polite. When you are not sure, add it.')]);
    body.classList.remove('quiz');
    run.footer('Try it', () => {
      const p = page(body, c.spec.prompt, [raw(gift(false), 'cz-one')], options(c, 'one', (o) => [h('span', null, o.label ?? '')], (o) => o.label ?? '', () => p.mid.replaceChildren(raw(gift(true), 'cz-one'), t('lk-h c', 'Arigatō gozaimasu'), t('lk-sub c', 'Thank you, politely'))));
    });
  },
  /** See a letter, tap its sound. */
  sign(c, k) { const p = page(c.body, 'How do you read this one?', [glyphEl(k, 8, 'cz-let')], options(c, 'keys', (o) => [h('span', null, o.label ?? '')], (o) => o.label ?? '', () => letter(p.mid, k))); },
  /** Hear a sound, tap its letter. */
  karuta(c, k) {
    const p = page(c.body, 'Which letter do you hear?', [both(() => c.spec.audio?.(), () => sayKana(k, true))], options(c, 'letters', (o) => [glyphEl(o.jp ?? '', 8)], (o) => `${o.jp} (${kanaOf(o.jp!).r})`, () => letter(p.mid, k)));
    c.spec.audio?.();
  },
  /** Hear a word, tap its picture. */
  machine(c, id) {
    if (c.opts.some((o) => !o.id || !picOf(o.id))) return false;
    const p = page(c.body, 'Which word do you hear?', [both(() => c.spec.audio?.(), () => sayLine(id, 'f', true))], options(c, `pics n${c.opts.length}`, (o) => [pic(o.id!), h('span', null, en(o))], en, () => answer(p.mid, id)));
    c.spec.audio?.();
  },
  /** Read a word, tap what it means. */
  curtain(c, id) {
    const p = page(c.body, 'Read it to yourself. What does it mean?', [ja(id, [...L[id].ja].length > 7 ? 'line' : '')], options(c, 'one', (o) => [o.id ? pic(o.id) : null, h('span', null, en(o))], en, () => { answer(p.mid, id); sayLine(id); }));
    c.spec.audio?.();
  },
};

/* ---------- everything else ---------- */
const HI: Record<string, string> = { ohayo: 'I say this every morning.', konnichiwa: 'This one is for the daytime.', konbanwa: 'And this one, once it gets dark.', arigato: 'Someone was kind to you? Say this.', sumimasen: 'Need to get past, or need some help?', hajimemashite: 'Meeting someone for the first time? Start with this.', yoroshiku: 'You have said your name. Now add this.' };
/** Who you talk to when the task is to ask someone. */
const ASKED: Record<string, string> = { s_onamae: 'student', s_gaku_ka: 'student' };
export const cozy: Partial<Skins> = {
  /** Hear a phrase from someone, then see the words. */
  hear(run, body, id) {
    if (!MOMENT[id]) return false;
    stage(body, 'cozy').classList.add('cz-hear');
    const st = stageOf(look.host, SKY[id] ?? 'day', 'hello'), bub = bubble(h('p', null, HI[id] ?? 'Listen to this one.')), snd = both(() => sayLine(id), () => sayLine(id, 'f', true), 'l');
    const low = h('div', { class: 'cz-low' }, h('div', { class: 'cz-when' }, tile(id), h('span', null, phrase(id).when)), snd, t('lk-hint', 'Just listen. Play it as often as you like.'));
    body.append(bub, st.box, low);
    run.footer('Show me the words', () => {
      bub.replaceChildren(ja(id, 'line'), t('lk-b', L[id].en)); st.el.play('hello'); low.lastElementChild!.textContent = 'Now say it aloud.'; sayLine(id); run.footer('I said it', run.next);
    });
    sayLine(id); return true;
  },
  /** Meet a letter: watch it being written, then see what it looks like. */
  meetKana(run, body, k, then) {
    const d = kanaOf(k), p = trick(k), snds = () => h('div', { class: 'cz-snds' }, sound(() => sayKana(k), 'l'), slow(() => sayKana(k, true), 'm'));
    const show = () => {
      stage(body, 'cozy').append(hostRow(d.hook), h('div', { class: 'cz-mid' }, h('div', { class: 'cz-trick', 'data-tone': p!.tone, 'aria-label': `${k}: ${d.hook}` }, raw(p!.svg)), h('div', { class: 'cz-name' }, h('b', { class: 'jp', lang: 'ja' }, k), h('b', null, d.r)), snds()));
      sayKana(k); run.footer(then, run.next);
    };
    const c = cell('big', glyphEl(k, 6.8, 'write')); c.setAttribute('role', 'button'); c.setAttribute('aria-label', `Watch ${k} again`); c.onclick = () => c.replaceChildren(glyphEl(k, 6.8, 'write'));
    stage(body, 'cozy').append(hostRow('This is ', h('b', null, d.r), '. Watch, then say it with me.'), h('div', { class: 'cz-mid' }, c, h('div', { class: 'cz-name' }, h('b', null, d.r), d.sound ? h('span', null, d.sound) : null), snds()));
    if (p) run.footer('Show me the trick', show); else run.footer(then, run.next);
  },
  /** A finished row of letters. */
  rowDone(run, body, letters) {
    stage(body, 'cozy');
    const row = h('div', { class: 'cz-row' }, ...letters.map((k, i) => h('button', { class: 'cz-chip pop', style: `animation-delay:${i * .12}s`, 'aria-label': kanaOf(k).r, onclick: () => sayKana(k) }, glyphEl(k, 8), h('span', null, kanaOf(k).r)))), host = hostRow(`${letters.length === 5 ? 'Five' : letters.length} letters, and you can read them all!`);
    body.append(host, h('div', { class: 'cz-mid' }, row, t('lk-hint', 'Tap a letter to hear it. They come back in your next warm-ups, so they stay with you.')));
    setTimeout(() => host.fig.play('yes'), 400); run.footer('Next', run.next);
  },
  /** A new word. Say it and its picture comes alive. */
  meetWord(run, body, id, n) {
    const a = ART[id], p = a ? pic(id, false) : null; if (!p) return false;
    stage(body, 'cozy');
    const can = readable(L[id].ja), big = can && S.settings.pitch !== false && id in PITCH ? h('div', { class: 'lk-ja pit' }, pitchLine(L[id].ja, PITCH[id], true)) : ja(id);
    big.style.setProperty('--n', `${[...L[id].ja].length + (can ? 0 : 1)}`);
    const host = hostRow(n ? `New word, ${n[0]} of ${n[1]}. Say it aloud to ${a.does}.` : `Say it aloud to ${a.does}.`), inner = p.firstElementChild!;
    const go = () => { if (inner.classList.contains('go')) return; inner.classList.add('go'); sfx('good'); host.fig.play('yes'); host.bub.replaceChildren(h('p', null, 'Look what you did!')); run.footer('Next', run.next); };
    p.onclick = go;
    body.append(host, h('div', { class: 'cz-mid' }, p, big, t('lk-h c', L[id].en), both(() => sayLine(id), () => sayLine(id, 'f', true), 'l')));
    run.footer('I said it', go); return true;
  },
  /** Spell a word from its picture or its sound. */
  spell(m) {
    const { run, body, id } = m, want = m.letters, built: string[] = [], used: HTMLButtonElement[] = []; let locked = false;
    const line = h('div', { class: 'cz-slots', lang: 'ja', 'aria-live': 'polite' }), draw = () => line.replaceChildren(...want.map((_, i) => h('span', { class: built[i] ? 'on jp' : '' }, built[i] ?? '')));
    const undo = h('button', { class: 'tile undo', disabled: true, onclick: () => { if (locked || !built.length) return; sfx('tap'); built.pop(); used.pop()!.disabled = false; undo.disabled = !built.length; draw(); } }, 'Undo');
    const tiles = h('div', { class: 'tiles' }, ...m.tiles.map((k) => { const b = h('button', { class: 'tile', lang: 'ja', onclick: () => {
      if (locked || b.disabled) return;
      sfx('tap'); b.disabled = true; used.push(b); built.push(k); undo.disabled = false; draw(); if (built.length < want.length) return;
      locked = true; const ok = m.finish(built.join('')); line.classList.add(ok ? 'ok' : 'no'); later(() => answer(p.mid, id), ok ? 0 : 900);
    } }, k); return b; }), undo);
    const p = page(body, m.cue === 'pic' ? ['How do you spell ', h('b', null, L[id].en), '?'] : 'Listen, then spell it.', [m.cue === 'pic' ? pic(id) : both(m.say, m.slow), line], tiles);
    draw(); run.footer('Next', run.next, false);
  },
  /** The tune of a word: two steps, with a ball that hops over them while the word plays. */
  tune(run, body, words) {
    stage(body, 'cozy');
    const rows = words.map((id) => {
      const ks = [...L[id].ja], hi = highs(PITCH[id], ks.length), up = hi[1], steps = h('div', { class: 'cz-steps', style: `--n:${ks.length}` }, ...ks.map((k, i) => h('span', { class: `jp${hi[i] ? ' hi' : ''}`, lang: 'ja' }, k)), h('i', { class: up ? 'up' : 'down' }));
      const el = h('button', { class: 'cz-tune', 'aria-label': `Play: ${L[id].en}` }, steps, h('span', { class: 'g' }, h('b', null, up ? 'Low, then up' : 'High, then down'), h('small', null, L[id].en)), ic('sound', ''));
      const play = () => { el.classList.remove('hop'); void el.offsetWidth; el.classList.add('hop'); return sayLine(id); }; el.onclick = () => { play(); };
      return { el, play };
    });
    body.append(hostRow('Every word has a small tune. Tap one and copy me.'), h('div', { class: 'cz-mid' }, ...rows.map((r) => r.el), t('lk-hint', 'The high step is where your voice goes up. Close is fine: people will understand you.')));
    setTimeout(async () => { for (const r of rows) { if (!r.el.isConnected) return; await r.play(); } }, 600);
    run.footer('Next', run.next);
  },
  /** Say it to someone: they stand there, in the light of that time of day. The card adds the answer below. */
  say(body, s) {
    stage(body, 'cozy').classList.add('cz-say');
    const who = s.partner ? figOf(s.partner.who, true) : ASKED[s.id] ?? look.host, named = castOf(s.partner?.who ?? ''), st = stageOf(who, SKY[s.id] ?? 'day', 'hello'), bub = s.partner ? bubble(h('small', null, figOf(s.partner.who, true) === named ? NAMES[who] : s.partner.who), h('div', { class: 'row' }, ja(s.partner.id, 'line'), sound(() => sayLine(s.partner!.id), 's', 'play')), t('lk-b', L[s.partner.id].en)) : null;
    if (bub) body.append(bub);
    body.append(st.box, t('lk-h c cue', s.cue)); reacts(st.el, null, who); lend(st.el, who);
    return () => {};
  },
  /** Look back: say it to yourself, then check. */
  recall(run, body, item) {
    const [kind, id] = item.split(':'), let1 = kind === 'k'; if (let1 && kanaOf(id).mean) return false;
    stage(body, 'cozy');
    const host = hostRow(let1 ? 'What sound was this? Say it, then look.' : 'What did this mean? Say it to yourself, then look.'), mid = h('div', { class: 'cz-mid' }, let1 ? glyphEl(id, 8, 'cz-let') : ja(id, kind === 'p' ? 'line' : ''));
    body.append(host, mid);
    run.footer('Show me', () => {
      if (let1) { letter(mid, id); sayKana(id); } else { answer(mid, id); sayLine(id); }
      host.bub.replaceChildren(h('p', null, 'Was that what you said?')); body.append(h('div', { class: 'lk-ask' }, h('button', { class: 'btn ghost', onclick: () => run.mark(false) }, 'Again soon'))); run.footer('I knew it', () => run.mark(true));
    });
    return true;
  },
};
