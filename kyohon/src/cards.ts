/** Every kind of lesson card. Each one asks the learner to do something: hear, say, write, spell or choose. */
import { h, jp, ic, moreBtn, bigWord, enTap } from './ui';
import { Card, Run, fb, Tag } from './engine';
import { ill, av } from './art';
import { sayLine, sayKana, sfx } from './audio';
import { L, Scene, phrase, word, PHRASES, WORDS, STEPS, STEP_ITEMS, GRAMMAR, LEVEL_END, where, grammar } from './data/content';
import { ALL, MARKED, COMBOS, KALL, KANJI, kanaOf, isKata, isKanji, soundAlike } from './data/kana';
import { S, knows, meet, learnKana, confuse, reviewable } from './store';
import { strokeAnim, strokesOf } from './strokes';
import { writePad } from './pad';
import { DEVICE } from './desk';
import { answerBar, covered, Hint, liveKana, mark } from './answer';
import { sayInstead } from './sayit';
import { savedQuiz } from './shelf';
import { closest } from './closest';
import { wordPitch } from './pitch';
import { look, skins } from './look/on';
import { fromRow } from './cozy/parts';
import { askKanji, inKanji, kanjiQuiz, named, seenKanji } from './kanjiwords';

export const shuffle = <T>(a: T[]): T[] => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
export const pick = <T>(a: T[], n: number) => shuffle(a).slice(0, n);

/** Turn a test card into practice: same task, but nothing is recorded, and a miss just comes back a little later. */
export const practise = (c: Card): Card => ({ ...c, item: undefined, learn: c.item, practice: true });

export const playBtn = (fn: () => void, label = '▶', cls = '') => h('button', { class: `play ${cls}`, 'aria-label': label === '▶' ? 'Play' : 'Play slowly', onclick: fn }, label);
/** Japanese with romaji under any chunk that has a letter the learner has not been taught. Taught letters are in ink. */
/** Punctuation and symbols (。！?「」… and the like) are never letters to learn, so they never bring up romaji. */
export const punct = (c: string) => !/[ぁ-ゖァ-ヺー\u3400-\u9fff々〆ヶ]/.test(c);
/** Kanji the learner knows are shown in kanji (the chunk's third element, from scripts/kanjimix.py), so every taught kanji
 * keeps coming back in later sentences, as in Genki. Tap a word to look it up; its card can switch the sentence to kana. */
export function rl(id: string): HTMLElement {
  let kana = false;
  const box = h('div', { class: `rl${[...L[id].ja].length > 34 ? ' long' : ''}`, lang: 'ja', 'data-line': id });
  const draw = () => box.replaceChildren(...L[id].chunks.map(([ja, ro, kj]) => {
    if (kj && !kana && [...kj].every((c) => !isKanji(c) || knows(c))) return h('span', { class: 'kj' }, h('span', { style: { flexDirection: 'row' } }, kj), h('small', { lang: 'en' }, ''));
    const all = [...ja].every((c) => knows(c) || punct(c));
    return h('span', null, h('span', { style: { flexDirection: 'row' } }, ...[...ja].map((c) => (knows(c) || punct(c) ? c : h('i', null, c)))), h('small', { lang: 'en' }, all ? '' : ro));
  }));
  draw();
  (box as HTMLElement & { chunks?: string[][] }).chunks = L[id].chunks as string[][];
  // Tapping a word opens it in the dictionary (lookup.ts); the word card offers this switch to all-kana.
  if (L[id].chunks.some((c) => c[2])) (box as HTMLElement & { kana?: () => void }).kana = () => { kana = !kana; draw(); };
  return box;
}
const audioRow = (id: string) => h('div', { class: 'row c' }, playBtn(() => sayLine(id)), playBtn(() => sayLine(id, 'f', true), '½'));

/** Hear a phrase, see when it is used, say it aloud. */
export const hear = (id: string): Card => ({
  tag: 'listen',
  learn: `p:${id}`,
  build(run, body) {
    if (look.on && skins.hear?.(run, body, id)) return;
    const p = phrase(id);
    body.append(ill(p.scene), h('p', { class: 'hint c' }, p.when), rl(id), h('p', { class: 'p c' }, h('b', null, L[id].en)), audioRow(id), h('p', { class: 'hint c' }, 'Listen, then say it aloud.'));
    sayLine(id); meet(`p:${id}`);
    run.footer('I said it', run.next);
  },
});

export interface Opt { /** The word, phrase or letter this choice stands for. */ id?: string; conf?: string; label?: string; jp?: string; scene?: Scene; small?: string; ok?: boolean; play?: () => void }
export interface PickSpec { tag?: Tag; item?: string; prompt: string; audio?: () => void; big?: string; opts: Opt[]; ok: string; no: string; delay?: boolean; note?: { title: string; text: string }; cols?: 1 | 2 | 3; pre?: () => Node; /** Whole sentences as choices: smaller type. */ lines?: boolean; /** Which custom look draws it (look/), and the letter, word or line it is about. */ look?: [string, string]; /** The lines that are played, for the looks that show who speaks. */ talk?: { lines: [string, 'f' | 'm', string][]; ask: string } }
/** Choose one of two or three answers. With delay, the choices appear a moment later so the learner recalls first. */
export const choose = (s: PickSpec): Card => ({
  item: s.item,
  tag: s.tag ?? (s.big ? 'read' : 'listen'),
  build(run, body) {
    const opts = shuffle(s.opts);
    if (look.on && s.look && skins.pick?.(s.look[0], { run, body, spec: s, opts, practice: !!(this as Card).practice, answer(o, say = {}) {
      if (!o.ok && o.conf && s.item) confuse(s.item, o.conf);
      run.answer(!!o.ok, say.msg ?? (o.ok ? s.ok : s.no), { undo: true, title: say.title });
      return !!o.ok;
    } })) return;
    const cols = s.cols ?? (opts.length === 2 ? 2 : 3);
    const grid = h('div', { class: `opts ${cols === 1 ? 'one' : cols === 2 ? 'two' : ''} ${s.delay ? 'wait' : ''} ${s.lines ? 'lines' : ''}` });
    if (s.note) body.append(h('div', { class: 'note' }, h('h4', null, s.note.title), h('p', null, s.note.text)));
    body.append(h('p', { class: 'p' }, (this as Card).practice && !s.prompt.startsWith('Practice') ? `Practice. ${s.prompt}` : s.prompt));
    if (s.pre) body.append(s.pre());
    if (s.audio) { body.append(h('div', { class: 'row c' }, playBtn(s.audio))); s.audio(); }
    if (s.big) body.append(bigWord(s.big));
    opts.forEach((o) => {
      const b = h('button', { class: `opt ${o.jp ? 'jp' : ''}`, lang: o.jp ? 'ja' : null, onclick: () => {
        grid.classList.add('done');
        b.classList.add(o.ok ? 'ok' : 'no');
        if (!o.ok) [...grid.children][opts.findIndex((x) => x.ok)]?.classList.add('ok');
        if (!o.ok && o.conf && s.item) confuse(s.item, o.conf);
        run.answer(!!o.ok, o.ok ? s.ok : s.no, { undo: true });
      } }, o.scene ? ill(o.scene) : null, o.jp ?? o.label ?? '', o.small ? h('small', null, o.small) : null);
      grid.append(b);
    });
    body.append(grid);
    if (s.delay) setTimeout(() => grid.classList.remove('wait'), 1400);
    run.footer('Next', run.next, false);
  },
});

/** A kanji's reading in kana. Romaji is only a guide to the Japanese sound. */
export const kread = (k: string) => { const d = kanaOf(k); return d.kr ?? toHira(d.r); };
let R2H: Map<string, string> | null = null;
/** Romaji (as the course spells it: kyū, shō, onna) to hiragana. */
export const toHira = (r: string) => {
  if (!R2H) {
    R2H = new Map();
    for (const x of [...ALL, ...MARKED.flat(), ...COMBOS]) if (!R2H.has(x.r)) R2H.set(x.r, x.k);
  }
  const s = r.toLowerCase().replace(/ū/g, 'uu').replace(/ō/g, 'ou').replace(/[^a-z]/g, '');
  let out = '';
  for (let i = 0; i < s.length;) {
    if (s[i] === 'n' && (i === s.length - 1 || !/[aiueoy]/.test(s[i + 1]))) { out += 'ん'; i++; continue; }
    if (i + 1 < s.length && s[i] === s[i + 1] && !/[aiueon]/.test(s[i])) { out += 'っ'; i++; continue; }
    let hit = '';
    for (let n = 4; n > 0 && !hit; n--) { const t = s.slice(i, i + n); if (R2H.get(t)) { hit = R2H.get(t)!; i += n; } }
    if (!hit) return r;
    out += hit;
  }
  return out;
};
/** How feedback names a letter's sound: kana for kanji, with romaji and meaning, so "ten" never reads as English. */
const sayOf = (k: string) => { const d = kanaOf(k); return d.mean ? `${kread(k)} (${d.r}), “${d.mean}”` : d.r; };
/** A word the learner has met that uses this kanji, written only with kanji they know. */
export const exampleOf = (k: string) => WORDS.map((w) => w.id).find((id) => S.items[`w:${id}`] && L[id]?.tts?.includes(k) && [...L[id].tts].every((c) => !isKanji(c) || c === k || knows(c)));
const exampleNote = (k: string) => { const id = exampleOf(k); return id ? ` In a word: ${L[id].tts.replace(/[。？]/g, '')} (${L[id].ja}), “${L[id].en}”.` : ''; };
/** Meet one letter: its shape, its sound and one short memory hook. Kanji also show the reading in kana, the meaning, a known word and any lookalike. */
export const meetKana = (k: string, then = 'Write it'): Card => ({
  tag: 'read',
  learn: `k:${k}`,
  build(run, body) {
    if (look.on && skins.meetKana && !kanaOf(k).mean) { sayKana(k); learnKana([k]); return skins.meetKana(run, body, k, then); }
    const d = kanaOf(k), like = d.like && isKanji(d.like) && knows(d.like) ? kanaOf(d.like) : null, ex = d.mean ? exampleOf(k) : undefined;
    const extra = (): Node[] => [
      ...(d.mean ? [h('p', { class: 'p' }, 'Romaji only spells the Japanese sound. Read it as Japanese, not as English.')] : []),
      ...(ex ? [h('div', { class: 'note' }, h('p', null, h('b', null, 'In a word you know. '), h('span', { class: 'jp', lang: 'ja' }, L[ex].tts.replace(/[。？]/g, '')), ` · ${L[ex].ja} · ${L[ex].en}`))] : []),
      ...(like ? [h('div', { class: 'note' }, h('p', null, h('b', null, 'Do not mix up. '), h('span', { class: 'jp', lang: 'ja' }, k), ` is ${kread(k)}, ${d.mean}. `, h('span', { class: 'jp', lang: 'ja' }, like.k), ` is ${kread(like.k)}, ${like.mean}.`))] : []),
    ];
    body.append(...(d.mean ? [h('p', { class: 'ey c' }, 'New kanji')] : []), h('div', { class: 'kbig jp', lang: 'ja' }, k),
      ...(d.mean ? [h('p', { class: 'p c' }, h('b', null, d.mean)), h('p', { class: 'p c' }, 'Read ', h('b', { class: 'jp', lang: 'ja' }, kread(k)), ` (${d.r})`)]
        : [h('p', { class: 'p c' }, h('b', null, d.r), d.sound ? ` · ${d.sound}` : '')]),
      h('div', { class: 'row c' }, playBtn(() => sayKana(k)), playBtn(() => sayKana(k, true), '½')),
      ...(d.mean ? [fromRow(k)].filter((x): x is HTMLElement => !!x) : []),
      h('div', { class: 'note' }, h('p', null, h('b', null, 'Memory hook. '), d.hook)),
      ...(ex || like || d.mean ? [moreBtn(d.mean ? `${k} · ${d.mean}` : k, extra)] : []));
    sayKana(k); learnKana([k]);
    run.footer(then, run.next);
  },
});

/** Write a letter. "trace" shows the strokes being drawn first and a faint guide; "free" is from memory and is graded. */
export const writeKana = (k: string, mode: 'trace' | 'free'): Card => ({
  tag: 'read',
  item: mode === 'free' ? `k:${k}` : undefined,
  build(run, body) {
    const d = kanaOf(k), n = strokesOf(k).length, strokesWord = `${n} stroke${n === 1 ? '' : 's'}`;
    // Once katakana is in play, say which alphabet: "a" alone could be あ or ア.
    const name = d.mean ? `the kanji for ${d.mean} (${kread(k)}, ${d.r})` : (d.say ?? d.r) + (isKata(k) && k !== 'ー' ? ' in katakana' : S.kana.some((x) => isKata(x)) && !isKata(k) ? ' in hiragana' : '');
    const graded = mode === 'free';
    let tried = false;
    if (look.on && skins.writeKana && !S.settings.paper && !d.mean) return skins.writeKana(run, body, k, mode, name);
    /** Self-check for anyone writing on paper: show the model, then they say whether theirs matched. */
    const paperCheck = () => {
      body.replaceChildren(h('p', { class: 'p' }, 'Compare with yours: ', h('b', null, name), `. ${strokesWord}.`), strokeAnim(k),
        h('p', { class: 'hint c' }, 'Same strokes, same order and direction? Tap the letter to watch again.'),
        h('div', { class: 'row c' }, h('button', { class: 'btn ghost', onclick: () => {
          if (graded && !tried) { tried = true; run.answer(false, 'No problem. It is marked for review and will come back.'); } else if (graded) run.next(); else watch();
        } }, 'Missed it')));
      run.footer('Got it', () => { if (graded && !tried) { tried = true; run.answer(true, 'Good. Same strokes, same order.'); } else run.next(); });
    };
    const paperLink = () => h('button', { class: 'link c', onclick: paperCheck }, 'I wrote it on paper');
    const practise = (guide: boolean) => {
      body.replaceChildren();
      if (S.settings.paper) {
        body.append(h('p', { class: 'p' }, guide ? 'Copy ' : 'Write ', h('b', null, name), guide ? ` on paper. ${strokesWord}, in order.` : ` from memory on paper. ${strokesWord}.`),
          guide ? strokeAnim(k) : h('div', { class: 'note' }, h('p', null, 'Write it in your notebook, then check it against the model.')));
        run.footer(guide ? 'I copied it' : 'Show the answer', guide ? run.next : paperCheck);
        return;
      }
      let misses = 0;
      const pad = writePad(k, guide, () => run.enable(true));
      const slot = h('div', null);
      const again = () => { pad.clear(); slot.replaceChildren(); run.footer('Check my writing', check, false); };
      const check = () => {
        const v = pad.check();
        slot.replaceChildren();
        if (v.ok) { if (graded && !tried) run.answer(true, v.msg); else { sfx('good'); slot.append(fb(true, v.msg)); run.footer('Next', run.next); } return; }
        misses++;
        if (graded && !tried) { tried = true; run.answer(false, v.msg); slot.append(fb(false, v.msg)); } else { sfx('bad'); slot.append(fb(false, v.msg)); }
        // Three tries at most: then show how it goes and move on. A graded miss is already marked for review.
        if (misses >= 3) {
          pad.el.replaceWith(strokeAnim(k));
          slot.append(h('p', { class: 'hint c' }, 'Here is how it goes. No problem: ', graded ? 'it is marked for review.' : 'you will write it again soon.'));
          run.footer('Next', run.next);
        } else run.footer(`Try again (${misses} of 3)`, again);
      };
      body.append(h('p', { class: 'p' }, guide ? 'Trace ' : 'Now write ', h('b', null, name), guide ? `. ${strokesWord}, in order.` : ` from memory. ${strokesWord}.`), pad.el, slot,
        h('div', { class: 'row' }, h('button', { class: 'btn ghost', onclick: watch }, 'Watch the strokes'), h('button', { class: 'btn ghost', onclick: again }, 'Clear')), paperLink());
      run.footer('Check my writing', check, false);
    };
    const watch = () => {
      body.replaceChildren(h('p', { class: 'p' }, 'Watch how ', h('b', null, name), ` is written. ${strokesWord}.`), strokeAnim(k), h('p', { class: 'hint c' }, 'Tap the letter to watch again.'));
      run.footer('My turn', () => practise(mode === 'trace'));
    };
    if (mode === 'trace') watch(); else practise(false);
  },
});

/** A finished row of letters: nothing to do but look at it. Only drawn by the custom looks. */
export const rowDone = (letters: string[]): Card => ({ tag: 'read', build(run, body) { if (look.on && skins.rowDone) skins.rowDone(run, body, letters); else { body.append(h('p', { class: 'p c' }, 'You have met every letter of this row.'), h('div', { class: 'kg5', lang: 'ja' }, ...letters.map((k) => h('span', null, k)))); run.footer('Next', run.next); } } });

/** Study one new word on its own screen: picture, word, meaning and voice. Listen, then say it aloud. Nothing is graded. */
export const meetWord = (id: string, n?: [number, number]): Card => ({
  tag: 'listen',
  learn: `w:${id}`,
  build(run, body) {
    if (look.on && skins.meetWord?.(run, body, id, n)) { sayLine(id); meet(`w:${id}`); return seenKanji(id); }
    if (n) body.append(h('p', { class: 'hint c' }, `New word ${n[0]} of ${n[1]}${[...L[id].ja].every(knows) ? ', made from letters you know' : ''}`));
    const all = [...L[id].ja].every(knows), sc = word(id).scene, kanji = inKanji(id), pitch = all ? wordPitch(id) : null;
    // Once every kanji in it is taught, the word is met in kanji, with its kana above.
    body.append(sc ? ill(sc) : h('p', { class: 'ey c' }, 'Word bank'), ...(kanji ? [h('div', { class: 'kjmeet' }, pitch ?? h('p', { class: 'jp rd', lang: 'ja' }, L[id].ja), bigWord(kanji))] : [all ? bigWord(L[id].ja) : rl(id), ...(pitch ? [pitch] : [])]), h('p', { class: 'p c' }, h('b', null, L[id].en)), audioRow(id),
      h('p', { class: 'hint c' }, 'Listen, then say it aloud.'));
    sayLine(id); meet(`w:${id}`); seenKanji(id);
    run.footer('I said it', run.next);
  },
});
/** Practice, not a test: hear a word or read it, then pick its picture. Misses come back, but nothing is recorded. */
export const pickPic = (id: string, pool: string[], by: 'hear' | 'read', graded = false): Card => {
  const others = pick(pool.filter((x, i) => x !== id && L[x].en !== L[id].en && pool.findIndex((y) => L[y].en === L[x].en) === i), 2), pics = [id, ...others].every((x) => word(x)?.scene);
  // Picture choices when every word has a picture; otherwise the meanings, as text.
  const opts: Opt[] = pics ? [{ id, scene: word(id).scene, small: L[id].en, ok: true }, ...others.map((x) => ({ id: x, scene: word(x).scene, small: L[x].en }))]
    : [{ id, label: L[id].en, ok: true }, ...others.map((x) => ({ id: x, label: L[x].en }))];
  const kanji = by === 'read' ? askKanji(id) : null;
  return { ...choose({ tag: by === 'hear' ? 'listen' : 'read', prompt: `${graded ? '' : 'Practice. '}${by === 'hear' ? 'Listen, then pick the ' : 'Read the word, then pick the '}${pics ? 'picture.' : 'meaning.'}`, audio: by === 'hear' ? () => sayLine(id) : undefined,
    look: [by === 'hear' ? 'machine' : 'curtain', id], big: kanji ?? (by === 'read' && [...L[id].ja].every(knows) ? L[id].ja : undefined), pre: by === 'read' && !kanji && ![...L[id].ja].every(knows) ? () => rl(id) : undefined, cols: pics ? (opts.length === 2 ? 2 : 3) : 1, opts,
    ok: `Correct. ${named(id)} · ${L[id].en}`, no: `${named(id)} means ${L[id].en}.` }), learn: `w:${id}`, practice: true };
};

export interface SpellModel { run: Run; body: HTMLElement; id: string; cue: 'pic' | 'audio'; letters: string[]; tiles: string[]; say(): void; slow(): void; /** Judge and record the finished word. */ finish(built: string): boolean }
/** Spell a word by tapping kana tiles, from its picture or from its sound. */
export const spell = (id: string, cue: 'pic' | 'audio'): Card => ({
  item: `w:${id}`, spells: { id, cue },
  tag: 'read',
  build(run, body) {
    const target = L[id].ja, letters = [...target];
    const kt = letters.some((k) => isKata(k) && k !== 'ー');
    const extra = pick(S.kana.filter((k) => !letters.includes(k) && (isKata(k) === kt || k === 'ー') && !isKanji(k) && [...k].length === 1 && !/[ゃゅょっャュョッー]/.test(k)), Math.max(0, 5 - letters.length));
    const tiles = shuffle([...letters, ...extra]);
    if (look.on && skins.spell) {
      if (cue === 'audio') sayLine(id);
      return skins.spell({ run, body, id, cue, letters, tiles, say: () => sayLine(id), slow: () => sayLine(id, 'f', true), finish(got) {
        const ok = got === target; if (ok && cue === 'pic') sayLine(id);
        run.answer(ok, ok ? `${target} · ${L[id].en}` : `The word is ${target} (${L[id].en}).`, { undo: true, title: ok && !look.host ? `You lit all ${letters.length === 2 ? 'two' : letters.length === 3 ? 'three' : letters.length === 4 ? 'four' : 'of them'}.`.replace('all two', 'both') : undefined });
        return ok;
      } });
    }
    let built = '', locked = false;
    const line = h('div', { class: 'built jp', lang: 'ja', 'aria-live': 'polite' });
    const press = (k: string) => {
      if (locked) return;
      sfx('tap');
      built = k === '⌫' ? [...built].slice(0, -1).join('') : built + k;
      line.textContent = built;
      if ([...built].length === letters.length) {
        locked = true;
        const ok = built === target;
        if (ok && cue === 'pic') sayLine(id);
        seenKanji(id);
        run.answer(ok, ok ? `Correct. ${named(id)} · ${L[id].en}` : `The word is ${named(id)}, “${L[id].en}”.`, { undo: true });
      }
    };
    if (cue === 'pic') body.append(h('p', { class: 'p' }, 'Spell ', h('b', null, L[id].en), '.'), ill(word(id).scene, 'sm'));
    else { body.append(h('p', { class: 'p' }, 'Listen, then spell what you hear.'), h('div', { class: 'row c' }, playBtn(() => sayLine(id)), playBtn(() => sayLine(id, 'f', true), '½'))); sayLine(id); }
    body.append(line, h('div', { class: 'tiles' }, ...tiles.map((k) => h('button', { class: 'tile', lang: 'ja', onclick: () => press(k) }, k))), h('div', { class: 'row c' }, h('button', { class: 'tile undo', 'aria-label': 'Delete', onclick: () => press('⌫') }, '⌫')));
    run.footer('Next', run.next, false);
  },
});

const ALT: Record<string, string[]> = { shi: ['si'], chi: ['ti'], tsu: ['tu'], fu: ['hu'], n: ['nn'], o: ['wo'], ji: ['zi', 'di'], zu: ['du'], sha: ['sya'], shu: ['syu'], sho: ['syo'], cha: ['tya'], chu: ['tyu'], cho: ['tyo'], ja: ['zya', 'jya'], ju: ['zyu', 'jyu'], jo: ['zyo', 'jyo'], che: ['tye'], she: ['sye'], je: ['zye', 'jye'] };
/** Split kana into sound units: a letter with a small ゃ ゅ ょ after it counts as one (きゃ), and っ stays on its own. */
export const units = (kana: string): string[] => {
  const cs = [...kana], out: string[] = [];
  for (let i = 0; i < cs.length; i++) {
    if (/[ゃゅょャュョァィゥェォ]/.test(cs[i + 1] ?? '') && kanaOf(cs[i] + cs[i + 1])) { out.push(cs[i] + cs[i + 1]); i++; } else out.push(cs[i]);
  }
  return out;
};
const optsOf = (u: string[], i: number): string[] => {
  if (u[i] === 'っ' || u[i] === 'ッ') { const nx = kanaOf(u[i + 1] ?? '')?.r ?? ''; return nx ? [nx.startsWith('ch') ? 't' : nx[0]] : ['']; }
  if (u[i] === 'ー') { const v = (kanaOf(u[i - 1] ?? '')?.r ?? '').slice(-1); return [v, '']; }
  const r = kanaOf(u[i]).r; return [r, ...(ALT[r] ?? [])];
};
/** The romaji for some kana, for example きって → kitte, しゃしん → shashin. */
export const romaOf = (kana: string) => { const u = units(kana); return u.map((_, i) => optsOf(u, i)[0]).join(''); };
export const romajiOk = (kana: string, typed: string) => {
  const t = typed.toLowerCase().replace(/[āīūēō]/g, (c) => { const v = 'aiueo'['āīūēō'.indexOf(c)]; return v + v; }).replace(/[^a-z]/g, ''), u = units(kana);
  const walk = (i: number, rest: string): boolean => {
    if (i === u.length) return rest === '';
    return optsOf(u, i).some((x) => rest.startsWith(x) && walk(i + 1, rest.slice(x.length)));
  };
  return walk(0, t);
};
/** Type the sound of one or more kana in English letters. */
export const typeSound = (kana: string, o: { item?: string; skip?: (run: Run) => void; onResult?: (ok: boolean) => void } = {}): Card => ({
  item: o.item,
  tag: 'read',
  build(run, body) {
    const many = units(kana).length > 1, want = units(kana).length > 1 ? romaOf(kana) : kanaOf(kana).r;
    if (look.on && skins.typeSound && !o.skip) return skins.typeSound(run, body, kana, want, (typed, say) => {
      const ok = romajiOk(kana, typed), x = say(ok); o.onResult?.(ok);
      run.answer(ok, x.msg ?? (ok ? `${kana} is ${want}.` : `This is ${want}.`), { undo: !o.onResult, title: x.title });
      return ok;
    });
    const input = h('input', { class: 'in', type: 'text', autocapitalize: 'none', autocomplete: 'off', autocorrect: 'off', spellcheck: 'false', placeholder: many ? 'for example: a ka' : 'for example: ka', 'aria-label': 'The sound in English letters' });
    const check = () => {
      if (!input.value.trim()) return;
      const ok = romajiOk(kana, input.value);
      input.disabled = true; o.onResult?.(ok);
      const like = !many && kanaOf(kana).like;
      run.answer(ok, ok ? `Correct. ${kana} is ${want}.` : `This is ${want}.${like ? ` It is easy to mix up with ${like}.` : ''}`, { undo: !o.onResult });
    };
    input.addEventListener('input', () => run.enable(!!input.value.trim()));
    input.addEventListener('keydown', (e) => { if ((e as KeyboardEvent).key === 'Enter' && !input.disabled) check(); });
    body.append(h('p', { class: 'p' }, many ? 'Type the sounds, in order.' : 'Type the sound.'), bigWord(kana), h('div', { class: 'row' }, input));
    if (o.skip) body.append(h('button', { class: 'link c', onclick: () => o.skip!(run) }, 'I don’t know this one'));
    run.footer('Check', check, false);
  },
});

/** Which voice and face a speaker gets: the women of the story, everyone else the man's voice. */
export const sexOf = (who: string): 'f' | 'm' => (/^(Aya|Mika|Mother|Lin|Fumi|Yōko|Haruka|Interviewer|Neighbour|Friend)/.test(who) ? 'f' : 'm');
export interface SaySpec { id: string; cue: string; scene?: Scene; text?: boolean; partner?: { id: string; who: string }; item?: string }
/** The step (0-based) whose grammar point first showed each example line. */
let shownAt: Map<string, number> | null = null;
/** True once the learner has met this line with its meaning: a phrase or word of their own, or an example of a point already reached. */
export function metLine(id: string): boolean {
  if (S.items[`p:${id}`] || S.items[`w:${id}`]) return true;
  if (!shownAt) {
    const first = new Map<string, number>(); STEP_ITEMS.forEach((items, n) => items.forEach((it) => { if (it.startsWith('g:') && !first.has(it.slice(2))) first.set(it.slice(2), n); }));
    shownAt = new Map(); for (const g of GRAMMAR) for (const x of g.examples) shownAt.set(x, Math.min(shownAt.get(x) ?? Infinity, first.get(g.id) ?? Infinity));
  }
  return (shownAt.get(id) ?? Infinity) <= S.step;
}
const HINTS = ['Hint', 'More help', 'Show me'];
/** Say (or type) a phrase or word from memory. The situation is given, never the Japanese: hints open one step at a time, and the
 * check shows which parts were there. A line not met before is read first, then covered. It never blocks: the learner can overrule
 * the check, and only a typed answer can count as a miss, because speech recognition mishears. */
export const sayIt = (s: SaySpec): Card => ({
  item: s.item,
  tag: 'speak',
  build(run, body) {
    const id = s.id, line = L[id], loud = !!s.text && /read .*aloud/i.test(s.cue), n = line.chunks.length;
    const model = () => sayLine(id), spelled = [...line.ja].every((c) => knows(c) || punct(c));
    const full = () => h('div', { class: 'full' }, rl(id), h('p', { class: 'hint c' }, line.en));
    let cheer = () => {};
    const top = () => {
      if (look.on && skins.say) { cheer = skins.say(body, s); return; }
      body.append(h('p', { class: 'p' }, s.cue));
      if (s.scene) body.append(ill(s.scene));
      if (s.partner) body.append(h('div', { class: 'dl' }, av(sexOf(s.partner.who)), h('div', null, h('div', { class: 'who' }, s.partner.who), h('div', { class: 'ja' }, rl(s.partner.id))), playBtn(() => sayLine(s.partner!.id, sexOf(s.partner!.who)), '▶', 'sm')));
    };
    const partner = () => { if (s.partner) sayLine(s.partner.id, sexOf(s.partner.who)); };
    /** The first time: read it, hear it, then cover it. */
    const read = () => {
      top(); body.append(full(), audioRow(id), h('p', { class: 'hint c' }, 'New sentence. Read it and listen, then cover it and say it from memory.'));
      model(); run.footer('Cover it', () => { body.replaceChildren(); recall(); });
    };
    const recall = () => {
      let hint: Hint | 3 = 0, helped = false, tries = 0, over = false;
      const cov = h('div'), slot = h('div', { class: 'slot' }), hintBtn = h('button', { class: 'link c' }, HINTS[0]);
      const draw = (hits?: boolean[]) => cov.replaceChildren(hint === 3 ? full() : covered(id, hint, hits), ...(hint !== 3 && (s.text || hint || hits) ? [h('p', { class: 'hint c' }, line.en)] : []));
      hintBtn.onclick = () => { slot.replaceChildren(); if (hint === 3) { hint = 0; hintBtn.textContent = HINTS[0]; } else { hint = (n === 1 && hint === 0 ? 2 : hint + 1) as Hint | 3; hintBtn.textContent = hint === 3 ? 'Cover it again' : HINTS[hint]; if (hint === 3) { helped = true; model(); } } draw(); };
      const finish = (ok: boolean, msg: string) => { if (over) return; over = true; bar.off(); hintBtn.remove(); slot.replaceChildren(); hint = 3; draw(); model(); if (ok) cheer(); run.answer(ok, msg, { undo: !ok, free: helped && ok }); };
      const show = (spoken: boolean) => {
        if (!spoken) return finish(false, `It is ${line.ja} (${line.chunks.map((c) => c[1]).join(' ')}).`);
        over = true; bar.off(); hintBtn.remove(); slot.replaceChildren(h('p', { class: 'hint c' }, 'Say it once more with the voice, then go on.')); hint = 3; draw(); model(); cheer(); run.footer('Next', run.next);
      };
      const bar = answerBar({ expect: line.heard, live: spelled, onInput: (on) => { if (!over) run.enable(on); },
        onAnswer(texts, spoken) {
          if (over) return;
          const m = mark(id, texts, spoken, spoken || !spelled), got = m.hits.filter(Boolean).length; tries++;
          if (m.ok) return finish(true, spoken ? `The ${DEVICE} understood you.` : helped ? 'That is it. Next time, without the answer.' : hint ? 'That is it.' : 'All from memory.');
          sfx('bad'); hint = hint === 3 ? 0 : hint; hintBtn.textContent = HINTS[hint]; draw(m.hits);
          slot.replaceChildren(
            h('div', { class: 'fb no', role: 'status' }, h('b', null, got ? 'Nearly' : 'Not yet'), `${spoken ? `The ${DEVICE} heard ${m.said}. ` : ''}${m.extra ? 'Every part is there, but there is something extra.' : n === 1 ? 'Not that one yet.' : got ? `${got} of ${n} parts so far. Fill in the rest.` : 'None of the parts yet. Take a hint and try again.'}`),
            h('div', { class: 'row c wrap' }, h('button', { class: 'btn ghost', onclick: () => finish(true, spoken ? 'Noted. You said it correctly.' : `Noted. Compare it with the usual way: ${line.ja}`) }, spoken ? 'I said it correctly' : 'Mine is right too'),
              h('button', { class: 'btn ghost', onclick: () => show(spoken) }, 'Skip this one')));
          slot.scrollIntoView({ block: 'nearest' });
        },
        onMic(can) {
          // No microphone, or the speaking check is off: typing is checked, saying it aloud is on the learner's word.
          if (can || over) return;
          body.append(h('button', { class: 'link c', onclick: () => { if (!over) show(true); } }, 'I said it aloud: show the answer'));
        },
      });
      top(); body.append(cov, slot, hintBtn, bar.el); draw(); partner();
      run.footer('Check', bar.submit, false);
    };
    if (loud) {
      // Reading aloud is the task here, so the text stays.
      top(); body.append(full(), audioRow(id)); run.footer('I read it aloud', run.next);
    } else if (s.text && !metLine(id)) read(); else recall();
  },
});

/* ---------- questions built from what the learner knows ---------- */
/** `met`: in the middle of a new row, only the letters seen so far. */
const kanaDistractors = (k: string, n = 2, met?: string[]): string[] => {
  // きゃ against きゅ and きょ: the same letter with the other small ones, never a plain vowel that gives the answer away.
  if ([...k].length === 2 && /[ゃゅょャュョ]$/.test(k)) return pick((isKata(k[0]) ? ['ャ', 'ュ', 'ョ'] : ['ゃ', 'ゅ', 'ょ']).filter((y) => y !== k[1]).map((y) => k[0] + y), n);
  const kind = (x: string) => (isKanji(x) ? 2 : isKata(x) ? 1 : 0), kt = kind(k), mine = (met ?? S.kana).filter((x) => kind(x) === kt && x !== 'ー' && [...x].length === [...k].length);
  const like = kanaOf(k).like, r = kanaOf(k).r, pool = (met || mine.length >= 3 ? mine : [ALL, KALL, KANJI][kt].slice(0, 5).map((x) => x.k)).filter((x) => x !== k && x !== like && kanaOf(x)?.r !== r && !(kt === 2 && kanaOf(x)?.line === kanaOf(k).line));
  const out = like && (met ? met.includes(like) : knows(like) || mine.length < 3) ? [like] : [];
  return [...out, ...pick(pool, n)].slice(0, n);
};
const likeNote = (k: string) => { const d = kanaOf(k); if (!d.like) return d.mean ? exampleNote(k) : ''; const o = kanaOf(d.like); return d.mean && o?.mean && knows(d.like) ? ` ${k} is ${d.mean}; ${d.like} is ${kread(d.like)}, ${o.mean}. ${d.hook}${exampleNote(k)}` : ` ${d.hook}`; };
/** See a letter, recall its sound, then choose. */
export const recallSound = (k: string, met?: string[]): Card => {
  const d = kanaOf(k), rs = [...new Map(kanaDistractors(k, 2, met).filter((x) => kanaOf(x).r !== d.r).map((x) => [kanaOf(x).r, x])).entries()];
  // Kanji: choices are readings in kana with romaji under them, so "ten" reads as てん and not the English number.
  if (d.mean) return choose({ item: `k:${k}`, prompt: 'How is this kanji read? Say it to yourself first. Then choose.', big: k, delay: true,
    opts: [{ jp: kread(k), small: d.r, ok: true }, ...rs.map(([r, x]) => ({ jp: kread(x), small: r, conf: x }))], ok: `Correct. ${k} is ${sayOf(k)}.`, no: `${k} is read ${sayOf(k)}.${likeNote(k)}` });
  return choose({ item: `k:${k}`, prompt: 'Say the sound to yourself first. Then choose.', big: k, delay: true, look: ['sign', k],
    opts: [{ label: d.r, ok: true }, ...rs.map(([r, x]) => ({ label: r, conf: x }))], ok: `Correct. ${k} is ${d.r}.`, no: `This one is ${d.r}.${likeNote(k)}` });
};
/** Hear a sound, choose the letter. A known sound-alike (え for へ) is always one of the choices, so the ear learns the difference. */
export const recallLetter = (k: string, met?: string[]): Card => {
  const d = kanaOf(k), alike = soundAlike(k).filter((x) => knows(x.other)), near = alike[0];
  const rest = kanaDistractors(k, 2, met).filter((x) => x !== near?.other);
  return choose({ item: `k:${k}`, prompt: 'Listen. Which letter is it?', audio: () => sayKana(k), look: d.mean ? undefined : ['karuta', k],
    opts: [{ jp: k, ok: true }, ...(near ? [near.other, rest[0]] : rest).filter(Boolean).map((x) => ({ jp: x, conf: x }))], ok: `Correct. ${k} is ${sayOf(k)}.`,
    no: `That sound is ${sayOf(k)}, written ${k}.${near ? ` ${near.tip}` : likeNote(k)}` });
};
/** Practice (not graded): hear two sound-alike letters side by side, with what to listen for, then pick one by ear. */
export const compareSounds = (a: string, b: string, tip: string): Card => {
  const t = Math.random() < 0.5 ? a : b, r = kanaOf(t).r;
  return {
    ...choose({ look: ['mouths', `${a}${b}${t}`], prompt: 'Practice. Tap each letter to hear it. Then listen to the sound below: which one is it?',
      pre: () => h('div', { class: 'row c', style: { gap: '18px' } }, ...[a, b].map((x) => h('button', { class: 'opt jp', lang: 'ja', style: { minWidth: '96px' }, onclick: () => sayKana(x) }, x, h('small', null, `${kanaOf(x).r} ▶`)))),
      note: { title: 'What to listen for', text: tip }, audio: () => sayKana(t), opts: [{ jp: a, ok: t === a }, { jp: b, ok: t === b }], ok: `Yes, that was ${t} (${r}).`, no: `That was ${t} (${r}). ${tip}` }),
    practice: true,
    learn: `k:${b}`,
  };
};
/** Graded: hear one of a sound-alike pair, choose which. */
export const pairHear = (k: string, other: string, tip: string): Card => choose({ item: `k:${k}`, prompt: 'Listen closely. Which one is it?', audio: () => sayKana(k),
  opts: [{ jp: k, ok: true }, { jp: other, conf: other }], ok: `Correct. ${k} is ${sayOf(k)}.`, no: `That was ${k} (${sayOf(k)}), not ${other} (${sayOf(other)}). ${tip}` });
const others = (id: string, pool: string[]) => pick(pool.filter((x) => x !== id), 2);
/** Hear a phrase, choose when it is used. */
export const whenPhrase = (id: string, pool: string[]): Card => {
  const p = phrase(id), o = (x: string, ok = false): Opt => ({ id: x, scene: phrase(x).scene, small: phrase(x).when, ok });
  return choose({ item: `p:${id}`, prompt: 'Listen. When would you say this?', audio: () => sayLine(id), cols: 3, look: ['when', id],
    opts: [o(id, true), ...others(id, pool).map((x) => o(x))], ok: `Correct. That was ${L[id].chunks.map((c) => c[1]).join(' ')}: ${L[id].en.toLowerCase()}.`, no: `That was ${L[id].chunks.map((c) => c[1]).join(' ')}. ${p.when}.` });
};
const roma = (id: string) => { const r = L[id].chunks.map((c) => c[1]).join(' '); return r[0].toUpperCase() + r.slice(1); };
/** See a situation, choose what to say. */
export const whichPhrase = (id: string, pool: string[]): Card => {
  const p = phrase(id);
  return choose({ item: `p:${id}`, prompt: p.cue, pre: () => ill(p.scene), cols: 1, look: ['which', id],
    opts: [{ id, label: roma(id), ok: true }, ...others(id, pool).map((x) => ({ id: x, label: roma(x) }))], ok: `Correct. ${roma(id)}.`, no: `Here you would say ${roma(id)}.` });
};
const GLUE = new Set(['です', 'ですか', 'は', 'さん', 'みか', 'かとう', 'はい、', 'いいえ、', 'なん', 'おなまえ', 'さい', 'みかさん', 'にじゅうご', 'じゅうきゅう', 'さんじゅうに', 'にじゅうろく', 'じ', 'はん', 'さん', 'よ', 'く', 'に', 'しち', 'じゅう', 'の', 'にほんご', 'だれ']);
/** A sentence is fair to test once every word in it has been met (names and grammar words aside). */
export const lineKnown = (id: string) => L[id].chunks.every(([ja]) => GLUE.has(ja.replace('。', '')) || WORDS.some((w) => L[w.id].ja === ja && S.items[`w:${w.id}`]));
/** Review cards for item kinds defined elsewhere (x: corrections, in extras.ts). */
export const quizHooks: Record<string, (item: string) => Card | null> = {};
const SMALL = /^[ゃゅょっャュョッァィゥェォー]$/;
/** The examples of a grammar point that make a question: a real sentence, not a single word. */
const grammarLines = (id: string) => (grammar(id)?.examples ?? []).filter((x) => L[x]?.chunks.length >= 2);
/** Whether quizFor can make a question for an item. Cheap, because it runs over everything the learner has met. */
export function canQuiz(item: string): boolean {
  const i = item.indexOf(':'), kind = item.slice(0, i), id = item.slice(i + 1);
  if (kind === 'k') return !SMALL.test(id);
  if (kind === 'w' || kind === 'p') return !!L[id];
  if (kind === 'g') return askable(id);
  if (kind === 'd') return !!S.saved[id];
  return kind in quizHooks;
}
const asked = new Map<string, boolean>();
const askable = (id: string) => { let a = asked.get(id); if (a == null) asked.set(id, (a = grammarLines(id).length > 0)); return a; };
reviewable.can = canQuiz;
/** One review question for any item, used by the warm-up and by practice. */
export function quizFor(item: string): Card | null {
  const [kind, id] = item.split(':');
  if (kind === 'k') return SMALL.test(id) ? null : Math.random() < 0.5 ? recallSound(id) : recallLetter(id);
  if (kind === 'w') {
    // In kanji once it has been seen that way (the answer to a kana question shows it the first time).
    if (S.items[item]?.kj && inKanji(id)) return kanjiQuiz(id);
    const spelled = [...L[id].ja].every(knows);
    if (spelled && Math.random() < 0.6) return spell(id, word(id)?.scene && Math.random() < 0.5 ? 'pic' : 'audio');
    const pool = WORDS.map((w) => w.id).filter((x) => S.items[`w:${x}`]);
    // What it means, so a word is never only spelled.
    if (pool.length < 3) return spelled ? spell(id, 'audio') : null;
    const q = pickPic(id, pool, 'hear', true);
    return { ...q, item, learn: undefined, practice: undefined, build(run, body) { q.build.call(this, { ...run, answer(ok, msg, o) { seenKanji(id); run.answer(ok, msg, o); } }, body); } };
  }
  if (kind === 'g') {
    // Every example was read with its meaning when the point was taught, so all of them are fair; lines whose words are all met come first.
    const ex = grammarLines(id), known = ex.filter(lineKnown), l = pick(known.length ? known : ex, 1)[0];
    if (!l) return null;
    const kinds = [...(L[l].chunks.length <= 6 ? [() => buildLine(l, ex, item)] : []), ...(ex.length >= 3 ? [() => meaningOf(l, ex, item)] : []), ...(usable(l) ? [() => fillGap(l, ex, item, gapTier(where(Math.min(S.step, STEPS.length - 1)).ch) === 1 ? 1 : 2)] : [])];
    return kinds.length ? pick(kinds, 1)[0]() : null;
  }
  if (kind === 'd') return savedQuiz(item);
  if (quizHooks[kind]) return quizHooks[kind](item);
  if (kind === 'p') { const pool = PHRASES.map((p) => p.id).filter((x) => S.items[`p:${x}`]); return pool.length >= 3 ? (Math.random() < 0.5 ? whenPhrase(id, pool) : whichPhrase(id, pool)) : null; }
  return null;
}

/* ---------- grammar and sentences ---------- */
const playRow = (id: string, kind: 'f' | 'm' = 'f') => playBtn(() => sayLine(id, kind));
export const voiceOf = (id: string): 'f' | 'm' => (L[id].voices.includes('f') ? 'f' : 'm');
/** Study a grammar point: the pattern, a two-sentence note with an optional "more", and examples to hear. Nothing is graded. */
export const grammarNote = (gid: string, examples?: string[]): Card => ({
  tag: 'read',
  learn: `g:${gid}`,
  build(run, body) {
    const g = grammar(gid), ex = examples ?? g.examples.slice(0, 3), shown = ex.slice(0, 2), rest = (examples ? [] : g.examples.slice(2)).concat(ex.slice(2)).filter((id, i, a) => a.indexOf(id) === i);
    if (look.on && skins.grammar?.(run, body, gid, shown, rest)) return meet(`g:${gid}`);
    const exRow = (id: string) => h('div', { class: 'dl' }, h('div', null, rl(id), h('div', { class: 'hint' }, L[id].en)), playRow(id, voiceOf(id)));
    body.append(h('p', { class: 'ey' }, 'Grammar'), h('h3', { class: 'lt' }, g.title), h('div', { class: 'note' }, h('p', null, h('b', null, g.pattern)), h('p', null, g.note)),
      ...(shown.length ? [h('p', { class: 'hint' }, 'Examples. Tap ▶ to hear each one.')] : []), ...shown.map(exRow),
      ...(g.more || rest.length ? [moreBtn(g.title, () => [...(g.more ? [h('p', { class: 'p' }, g.more)] : []), ...(rest.length ? [h('p', { class: 'hint' }, 'More examples')] : []), ...rest.map(exRow)])] : []));
    meet(`g:${gid}`);
    run.footer('Got it', run.next);
  },
});
const TIME = /^(きのう|きょう|あした|あさって|おととい|まいにち|まいあさ|まいばん|けさ|こんばん|せんしゅう|こんしゅう|らいしゅう|せんげつ|こんげつ|らいげつ|きょねん|ことし|らいねん|いつも|よく|ときどき|たいてい)$/;
/** Whether another tile order says the same thing. Japanese keeps the verb last, but "noun + particle" pieces before it can
 * change places (としょかんで ほんを よみます, ほんを としょかんで よみます). Only sure cases count: simple pieces, the topic (は) kept
 * first, no clause in the middle, and never two pieces with the same particle. */
export function sameMeaning(want: string[], got: string[]): boolean {
  const split = (cs: string[]) => {
    const out: string[][] = []; let cur: string[] = [];
    cs.forEach((c, i) => { cur.push(c); if (i < cs.length - 1 && (/[はがをにでへも]$/.test(c) || (cur.length === 1 && TIME.test(c)))) { out.push(cur); cur = []; } });
    return { parts: out, end: cur.join(' ') };
  };
  const a = split(want), b = split(got);
  if (a.end !== b.end || a.parts.length < 2 || a.parts.length !== b.parts.length) return false;
  if (a.end.split(' ').slice(0, -1).some((c) => /(て|で|たら|ば|と|から|けど|ので|のに|、)$/.test(c))) return false;
  const simple = (p: string[]) => !p.some((c) => c.includes('、')) && (p.length === 1 || (p.length === 2 && /^[はがをにでへも]$/.test(p[1])) || p.slice(0, -1).every((c) => /の$/.test(c)));
  const kind = (p: string[]) => (TIME.test(p.join('')) ? 'time' : p[p.length - 1].slice(-1)), kinds = a.parts.map(kind);
  if (!a.parts.every(simple) || new Set(kinds).size !== kinds.length) return false;
  const key = (x: string[][]) => x.map((p) => p.join(' ')).sort().join('|');
  if (key(a.parts) !== key(b.parts)) return false;
  const topic = b.parts.findIndex((p) => kind(p) === 'は');
  return topic <= 0 || b.parts.slice(0, topic).every((p) => kind(p) === 'time');
}
export interface BuildModel { run: Run; body: HTMLElement; id: string; want: string[][]; tiles: string[][]; practice: boolean; /** Judge and record the finished sentence. */ finish(built: string[][]): boolean }
/** Build a sentence from tiles, from its English meaning. Distractor tiles come from the other examples. */
export const buildLine = (id: string, pool: string[], item?: string): Card => ({
  item,
  gap: { id, pool },
  tag: 'read',
  build(run, body) {
    const want = L[id].chunks, have = new Set(want.map((c) => c[0]));
    const extra = pick(pool.filter((x) => x !== id).flatMap((x) => L[x].chunks).filter((c) => !have.has(c[0])).filter((c, i, a) => a.findIndex((d) => d[0] === c[0]) === i), 2);
    const tiles = shuffle([...want, ...extra]);
    const judge = (got: string[][]) => {
      const exact = got.map((x) => x[0]).join('') === L[id].ja, ok = exact || sameMeaning(want.map((x) => x[0]), got.map((x) => x[0]));
      sayLine(id, voiceOf(id));
      run.answer(ok, exact ? `Correct. ${L[id].ja}: ${L[id].en}` : ok ? `That order is fine too. The usual one is ${want.map((x) => x[0]).join(' ')}.` : `It is ${want.map((x) => x[0]).join(' ')} (${want.map((x) => x[1]).join(' ')}).`, { undo: true, title: ok && look.on && !look.host ? 'All aboard.' : undefined });
      return ok;
    };
    if (look.on && skins.build) return skins.build({ run, body, id, want, tiles, practice: !!(this as Card).practice, finish: judge });
    let built: string[][] = [], locked = false;
    const line = h('div', { class: 'built jp', lang: 'ja', 'aria-live': 'polite' });
    const draw = () => line.replaceChildren(...built.map(chunkEl));
    const grid = h('div', { class: 'tiles' });
    tiles.forEach((c) => {
      const b = h('button', { class: 'tile', lang: 'ja', style: { width: 'auto', padding: '6px 12px' }, onclick: () => {
        if (locked || b.disabled) return; sfx('tap'); b.disabled = true; built.push(c); draw();
        if (built.length === want.length) { locked = true; away(); judge(built); }
      } }, chunkEl(c));
      grid.append(b);
    });
    const away = sayInstead(id, grid, () => { if (locked) return; locked = true; away(); built = want; draw(); grid.querySelectorAll('button').forEach((b) => { b.disabled = true; }); judge(want); });
    const undo = h('button', { class: 'tile undo', 'aria-label': 'Take back the last tile', onclick: () => { if (locked || !built.length) return; const c = built.pop()!; [...grid.children].find((b, i) => tiles[i] === c)?.removeAttribute('disabled'); draw(); } }, '⌫');
    body.append(h('p', { class: 'p' }, (this as Card).practice ? 'Practice. Put the tiles in order to say:' : 'Put the tiles in order to say:'), h('p', { class: 'p' }, h('b', null, L[id].en)), line, grid, h('div', { class: 'row c' }, undo));
    run.footer('Next', run.next, false);
  },
});
/** Hear and read a sentence, then choose what it means. */
export const meaningOf = (id: string, pool: string[], item?: string): Card => {
  // One wrong answer about the same thing, one with the same grammar. The first chapters keep to their own sentences.
  const near = S.step >= 15 ? closest(L[id].en, 2, S.step, pool.map((x) => L[x].en)) : [], own = pick([...new Set(pool.map((x) => L[x].en))].filter((en) => en !== L[id].en), 2), others = [...near.slice(0, 1), ...own, ...near.slice(1)].slice(0, 2);
  return choose({ item, tag: 'listen', prompt: 'Listen and read. What does it mean?', audio: () => sayLine(id, voiceOf(id)), pre: () => rl(id), cols: 1, look: ['curtain', id],
    opts: [{ id, label: L[id].en, ok: true }, ...others.map((label) => ({ label }))], ok: `Correct. ${L[id].en}`, no: `It means: ${L[id].en}` });
};
/** From N3 on, a dialogue in a lesson keeps its English back until it is asked for. */
const hideEnglish = () => where(Math.min(S.step, STEPS.length - 1)).ch > LEVEL_END.N4;
/** Listen to a short exchange, line by line, with romaji under any letter not yet taught. */
export const dialogue = (title: string, lines: [string, 'f' | 'm', string][]): Card => ({
  tag: 'listen',
  dlg: lines,
  build(run, body) {
    if (look.on && skins.dialogue) return skins.dialogue(run, body, title, lines);
    body.append(h('p', { class: 'ey' }, 'Listen'), h('p', { class: 'p' }, title));
    lines.forEach(([who, v, id]) => body.append(h('div', { class: 'dl' }, av(v), h('div', null, h('div', { class: 'who' }, who), h('div', { class: 'ja' }, rl(id)), hideEnglish() ? enTap(L[id].en) : h('div', { class: 'hint' }, L[id].en)), playBtn(() => sayLine(id, v), '▶', 'sm'))));
    (async () => { for (const [, v, id] of lines) await sayLine(id, v); })();
    run.footer('Next', run.next);
  },
});

/** Hear a number, type it in digits. */
export const hearNumber = (id: string, item?: string): Card => ({
  item,
  tag: 'listen',
  build(run, body) {
    const want = L[id].en.replace(/\D/g, '');
    if (look.on && skins.number) {
      sayLine(id);
      return skins.number({ run, body, id, want, finish(got) { const ok = got === want, ro = L[id].chunks.map((c) => c[1]).join(' '); run.answer(ok, ok ? `${ro} is ${want}.` : `You typed ${got}. ${ro} is ${want}.`, { undo: true, title: ok ? `Right, ${want}.` : `That was ${want}.` }); return ok; } });
    }
    const input = h('input', { class: 'in', type: 'text', inputmode: 'numeric', autocomplete: 'off', placeholder: 'for example: 42', 'aria-label': 'The number in digits' }) as HTMLInputElement;
    const check = () => {
      if (!input.value.trim()) return;
      const ok = input.value.replace(/\D/g, '') === want; input.disabled = true;
      run.answer(ok, ok ? `Correct. ${L[id].ja} is ${want}.` : `That was ${want}: ${L[id].chunks.map((c) => c[1]).join(' ')}.`, { undo: true });
    };
    input.addEventListener('input', () => run.enable(!!input.value.trim()));
    input.addEventListener('keydown', (e) => { if ((e as KeyboardEvent).key === 'Enter' && !input.disabled) check(); });
    body.append(h('p', { class: 'p' }, (this as Card).practice ? 'Practice. Listen, then type the number.' : 'Listen, then type the number.'), h('div', { class: 'row c' }, playBtn(() => sayLine(id)), playBtn(() => sayLine(id, 'f', true), '½')), h('div', { class: 'row' }, input));
    sayLine(id);
    run.footer('Check', check, false);
  },
});

/* ---------- Fill the gap: a ladder that grows through the course ----------
 * Tier 1 (chapters 1-20): one blank, three choices.
 * Tier 2 (rest of N5): two blanks in one sentence, from a small bank.
 * Tier 3 (N4): type the missing word, in kana or romaji.
 * Tier 4 (N3 on): a short passage of up to three lines, one blank each, one shared bank.
 * Only lines and chunks from the step's own pool are used, so nothing untaught appears. */
export type GapTier = 1 | 2 | 3 | 4;
export const gapTier = (ch: number): GapTier => (ch < 20 ? 1 : ch < 60 ? 2 : ch < 105 ? 3 : 4);
const CORE = new Set(['は', 'が', 'を', 'に', 'で', 'へ', 'と', 'も', 'の', 'か', 'や', 'から', 'まで', 'より', 'ね', 'よ']);
const PARTICLES = new Set([...CORE, 'です', 'ですか', 'ます', 'でした', 'ました', 'じゃないです', 'ません']);
/** Pairs that can both be right in many sentences, so one is never a wrong option for the other. */
export const CLASH: Record<string, string[]> = { は: ['が', 'も'], が: ['は', 'も'], も: ['は', 'が'], に: ['へ'], へ: ['に'], です: ['でした'], でした: ['です'], ます: ['ました'], ました: ['ます'] };
const kanaOnly = (s: string) => [...s].every((c) => !isKanji(c));
export const usable = (id: string) => !!L[id] && L[id].chunks.length >= 2 && L[id].chunks.every((c) => c[1]);
/** Which chunk of a line to blank: a particle or ending first (the grammar), else a word. */
export function gapAt(id: string, n = 1, typed = false): number[] {
  const ch = L[id].chunks, idx = ch.map((_, i) => i).filter((i) => !typed || kanaOnly(ch[i][0]));
  const k = (i: number) => ch[i][0].replace(/[。、？?!！]/g, '');
  const core = idx.filter((i) => i > 0 && CORE.has(k(i))), end = idx.filter((i) => i > 0 && !core.includes(i) && PARTICLES.has(k(i))), rest = idx.filter((i) => !core.includes(i) && !end.includes(i));
  return [...shuffle(core), ...shuffle(end), ...shuffle(rest)].slice(0, Math.min(n, Math.max(1, ch.length - 1))).sort((a, b) => a - b);
}
const clean = (s: string) => s.replace(/[。、？！?!]/g, '');
export const normRo = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̄]/g, '').replace(/[^a-z]/g, '');
/** True when a typed answer matches a chunk: the kana itself, its romaji, or a common romaji spelling. */
export const gapOk = (chunk: string[], typed: string) => {
  const t = typed.trim().replace(/\s/g, '');
  if (!t) return false;
  if (clean(t) === clean(chunk[0])) return true;
  const ro = normRo(chunk[1]), tn = normRo(t);
  const longs = (s: string) => s.replace(/ou/g, 'o').replace(/uu/g, 'u').replace(/aa/g, 'a').replace(/ii/g, 'i').replace(/ee/g, 'e').replace(/oo/g, 'o');
  return tn === ro || longs(tn) === longs(ro) || (kanaOnly(clean(chunk[0])) && romajiOk(clean(chunk[0]), t));
};
/** One part of a sentence, for tiles and gaps: in kanji with its kana underneath once those kanji are taught, with romaji under letters that are not. */
export const chunkEl = (c: string[]) => { const kj = c[2] && [...c[2]].every((k) => !isKanji(k) || knows(k)) ? c[2] : null, small = { fontSize: '.6em', color: 'var(--muted)' };
  return h('span', { style: { display: 'inline-flex', flexDirection: 'column', alignItems: 'center' } }, kj ?? c[0], kj ? h('small', { lang: 'ja', style: small }, c[0]) : [...c[0]].every((k) => knows(k) || punct(k)) ? null : h('small', { lang: 'en', style: small }, c[1])); };
export interface Tier1 { run: Run; body: HTMLElement; id: string; /** Which chunk is missing. */ at: number; tiles: string[][]; practice: boolean; say(): void; right(c: string[]): boolean; finish(c: string[]): boolean }
/** Fill the gap(s). `item` is graded on the whole card (all blanks right). */
export const fillGap = (id: string, pool: string[], item: string | undefined, tier: GapTier): Card => ({
  item,
  fill: tier, line: id,
  tag: 'read',
  build(run, body) {
    const practice = (this as Card).practice;
    const others = shuffle(pool.filter((x) => x !== id && usable(x) && L[x].en !== L[id].en));
    const lines = tier === 4 ? [id, ...others.slice(0, 2)] : [id];
    const gaps = lines.map((x) => ({ id: x, at: tier === 2 ? gapAt(x, 2) : gapAt(x, 1, tier === 3) }));
    const want = gaps.flatMap((g) => g.at.map((i) => L[g.id].chunks[i]));
    const slots: HTMLElement[] = [];
    const lineEl = (g: { id: string; at: number[] }) => h('div', { class: 'gline' },
      h('div', { class: 'jp', lang: 'ja' }, ...L[g.id].chunks.map((c, i) => {
        if (!g.at.includes(i)) return chunkEl(c);
        const s = h('span', { class: 'gap' }, '　'); slots.push(s); return s;
      })),
      h('div', { class: 'hint' }, L[g.id].en));
    const say = async () => { for (const x of lines) await sayLine(x, voiceOf(x)); };
    const intro = practice ? 'Practice. ' : '';
    body.append(h('p', { class: 'p' }, intro + (tier === 3 ? 'Type the missing word, in kana or romaji.' : tier === 4 ? 'Fill each gap in the passage.' : want.length > 1 ? 'Fill both gaps.' : 'Fill the gap.')),
      h('div', { class: `gbox t${tier}` }, ...gaps.map(lineEl)));
    const finish = (ok: boolean) => {
      say();
      const full = lines.map((x) => `${L[x].ja} (${L[x].chunks.map((c) => c[1]).join(' ')})`).join(' ');
      run.answer(ok, ok ? `Correct. ${lines.map((x) => L[x].ja).join(' ')}` : `It is ${want.map((c) => c[0]).join(', ')}. ${full}`, { undo: true });
    };
    if (tier === 3) {
      const c = want[0];
      const input = h('input', { class: 'in', type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', placeholder: 'kana or romaji', 'aria-label': 'The missing word' }) as HTMLInputElement;
      if ([...c[0]].every((k) => knows(k) || punct(k))) liveKana(input);
      const check = () => { if (!input.value.trim() || input.disabled) return; input.disabled = true; slots[0].textContent = c[0]; finish(gapOk(c, input.value)); };
      input.addEventListener('input', () => run.enable(!!input.value.trim()));
      input.addEventListener('keydown', (e) => { if ((e as KeyboardEvent).key === 'Enter') check(); });
      body.append(h('div', { class: 'row' }, input), h('div', { class: 'row c' }, playBtn(() => say())));
      run.footer('Check', check, false);
      return;
    }
    // Wrong options: other chunks from the pool's lines, of the same kind (particle or word), never one that could also be right.
    const used = new Set([...want, ...lines.flatMap((x) => L[x].chunks)].map((c) => clean(c[0])));
    const kindOf = (s: string) => PARTICLES.has(clean(s));
    const cand = pool.filter(usable).flatMap((x) => L[x].chunks).filter((c, i, a) => a.findIndex((d) => clean(d[0]) === clean(c[0])) === i)
      .filter((c) => !used.has(clean(c[0])) && !want.some((w) => CLASH[clean(w[0])]?.includes(clean(c[0]))));
    const same = shuffle(cand.filter((c) => want.some((w) => kindOf(w[0]) === kindOf(c[0])))), diff = shuffle(cand.filter((c) => !same.includes(c)));
    const extra = [...same, ...diff].slice(0, 2);
    const tiles = shuffle([...want, ...extra]);
    if (tier === 1 && look.on && skins.gap) {
      body.replaceChildren();
      return skins.gap({ run, body, id, at: gaps[0].at[0], tiles, practice: !!practice, say, right: (c) => clean(c[0]) === clean(want[0][0]), finish: (c) => { const ok = clean(c[0]) === clean(want[0][0]); finish(ok); return ok; } });
    }
    let filled: string[][] = [], locked = false;
    const draw = () => slots.forEach((s, i) => { s.replaceChildren(filled[i] ? chunkEl(filled[i]) : '　'); s.classList.toggle('on', !!filled[i]); });
    const grid = h('div', { class: 'tiles' });
    const btns = tiles.map((c) => {
      const b = h('button', { class: 'tile', lang: 'ja', style: { width: 'auto', padding: '6px 12px' }, onclick: () => {
        if (locked || b.disabled) return; sfx('tap'); b.disabled = true; filled.push(c); draw();
        if (filled.length === want.length) { locked = true; finish(filled.every((x, i) => clean(x[0]) === clean(want[i][0]))); }
      } }, chunkEl(c)) as HTMLButtonElement;
      grid.append(b); return b;
    });
    const undo = h('button', { class: 'tile undo', 'aria-label': 'Take back the last tile', onclick: () => { if (locked || !filled.length) return; const c = filled.pop()!; btns[tiles.indexOf(c)].disabled = false; draw(); } }, '⌫');
    body.append(grid, h('div', { class: 'row c' }, playBtn(() => say()), undo));
    run.footer('Next', run.next, false);
  },
});

/** Warm-up card: recall it in your head, tap Show, then mark yourself. Quicker than a quiz, and recall is what makes memory last. */
export function recallCard(item: string): Card | null {
  const [kind, id] = item.split(':');
  let front: Node[], back: Node[], play: () => void, q: string;
  if (kind === 'k') {
    if (SMALL.test(id)) return null;
    const d = kanaOf(id);
    front = [h('div', { class: 'kbig jp', lang: 'ja' }, id)]; q = d.mean ? 'What does it mean, and how is it read?' : 'What sound is it?';
    back = d.mean ? [h('p', { class: 'p c' }, h('b', null, d.mean)), h('p', { class: 'p c' }, h('b', { class: 'jp', lang: 'ja' }, kread(id)), ` (${d.r})`)] : [h('p', { class: 'p c' }, h('b', null, d.r))];
    play = () => sayKana(id);
  } else if (kind === 'w' || kind === 'p') {
    if (!L[id]) return null;
    // Words are recalled from their kanji once they have been seen that way; the first time, the back shows it.
    const now = kind === 'w' ? inKanji(id) : null, kj = now && S.items[item]?.kj ? now : null;
    front = [kj ? bigWord(kj) : [...L[id].ja].every(knows) ? bigWord(L[id].ja) : rl(id)]; q = kj ? 'How is it read, and what does it mean?' : 'What does it mean?';
    back = [...(kj ? [h('p', { class: 'jp c rd', lang: 'ja' }, L[id].ja)] : []), h('p', { class: 'p c' }, h('b', null, L[id].en)), ...(now && !kj ? [h('p', { class: 'p c inkj' }, 'In kanji: ', h('b', { class: 'jp', lang: 'ja' }, now))] : [])];
    play = () => sayLine(id);
  } else return null;
  return {
    tag: 'read', item,
    build(run, body) {
      if (look.on && skins.recall?.(run, body, item)) return;
      const ans = h('div', { class: 'recback', hidden: true }, ...back, h('div', { class: 'row c' }, playBtn(play)));
      const again = h('button', { class: 'opt again', hidden: true, onclick: () => run.mark(false) }, 'Again soon');
      body.append(h('p', { class: 'p' }, `${q} Say it to yourself first.`), ...front, ans, again);
      run.footer('Show', () => { if (kind === 'w') seenKanji(id); ans.hidden = false; again.hidden = false; play(); run.footer('I knew it', () => run.mark(true)); });
    },
  };
}
