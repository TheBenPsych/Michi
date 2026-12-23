/** Answering in Japanese, by voice or by keyboard. One bar does both: speak into it, or type in English letters and they turn
 * into kana, with the kanji the learner has been taught offered above, as on a real Japanese keyboard. The same check marks
 * either one part by part, so a miss says which piece is missing instead of only "wrong". No AI: plain matching. */
import { h, ic } from './ui';
import { S, knows, save } from './store';
import { L, WORDS } from './data/content';
import { hira, isKanji } from './data/kana';
import { load, ready, tokenize, ruby } from './dict';
import { canListen, listenJa, heardWord, MicDenied } from './speech';
import { desktop } from './desk';

/* ---------- letters to kana ---------- */
const KANA: Record<string, string> = { '-': 'ー', ya: 'や', yu: 'ゆ', yo: 'よ', wa: 'わ', wo: 'を', shi: 'し', chi: 'ち', tsu: 'つ', fu: 'ふ', ji: 'じ',
  fa: 'ふぁ', fi: 'ふぃ', fe: 'ふぇ', fo: 'ふぉ', she: 'しぇ', che: 'ちぇ', je: 'じぇ', thi: 'てぃ', dhi: 'でぃ', wi: 'うぃ', we: 'うぇ', va: 'ゔぁ', vi: 'ゔぃ', vu: 'ゔ', ve: 'ゔぇ', vo: 'ゔぉ' };
for (const [c, row] of [['', 'あいうえお'], ['k', 'かきくけこ'], ['s', 'さしすせそ'], ['t', 'たちつてと'], ['n', 'なにぬねの'], ['h', 'はひふへほ'], ['m', 'まみむめも'], ['r', 'らりるれろ'],
  ['g', 'がぎぐげご'], ['z', 'ざじずぜぞ'], ['d', 'だぢづでど'], ['b', 'ばびぶべぼ'], ['p', 'ぱぴぷぺぽ']]) [...'aiueo'].forEach((v, i) => { KANA[c + v] = row[i]; });
for (const [cs, k] of [['ky', 'き'], ['sy sh', 'し'], ['ty ch', 'ち'], ['ny', 'に'], ['hy', 'ひ'], ['my', 'み'], ['ry', 'り'], ['gy', 'ぎ'], ['j jy zy', 'じ'], ['by', 'び'], ['py', 'ぴ']])
  for (const c of cs.split(' ')) [['a', 'ゃ'], ['u', 'ゅ'], ['o', 'ょ']].forEach(([v, s]) => { KANA[c + v] = k + s; });
const MACRON: Record<string, string> = { ā: 'a-', ī: 'i-', ū: 'u-', ē: 'e-', ō: 'o-' };
/** English letters to kana, leaving a half-typed syllable alone until it is finished. `end`: nothing more is coming, so a last n is ん. */
export function typeKana(text: string, end = false): string {
  const s = text.replace(/[A-ZĀĪŪĒŌāīūēō]/g, (c) => MACRON[c.toLowerCase()] ?? c.toLowerCase()).replace(/’/g, "'");
  let out = '';
  for (let i = 0; i < s.length;) {
    const c = s[i], rest = s.slice(i);
    if (!/[a-z-]/.test(c)) { out += c; i++; continue; }
    if (c === 'n') {
      // nn before a vowel is ん and then な, に…, because learners write "konnichiwa".
      if (/^nn(?:[aiueo]|y[auo])/.test(rest)) { out += 'ん'; i++; continue; }
      if (rest[1] === "'") { out += 'ん'; i += 2; continue; }
      if (!end && /^n(?:n|y|ny)?$/.test(rest)) return out + rest;
      if (rest[1] === 'n') { out += 'ん'; i += 2; continue; }
      if (!/^n(?:[aiueo]|y[auo])/.test(rest)) { out += 'ん'; i++; continue; }
    }
    if ((c === s[i + 1] && /[bcdfghjkmpqrstvwyz]/.test(c)) || /^tch/.test(rest)) { out += 'っ'; i++; continue; }
    const n = [3, 2, 1].find((x) => KANA[rest.slice(0, x)] && rest.length >= x);
    if (n) { out += KANA[rest.slice(0, n)]; i += n; } else { out += c; i++; }
  }
  return out;
}

/* ---------- the check ---------- */
/** Spoken Japanese as plain hiragana (kanji read through the dictionary), without spaces or punctuation. */
export const kanaOf = (s: string) => hira(tokenize(s).map((t) => (t.hit ? ruby(t.t, t.hit).map(([a, r]) => r || a).join('') : t.t)).join('')).replace(/[\s。、！？!?.,「」…]/g, '');
const bare = (s: string) => s.normalize('NFKC').replace(/[\s。、！？!?.,・「」“”"…〜~]/g, '');
const VOWEL: Record<string, string> = {};
for (const [v, all] of Object.entries({ あ: 'あかさたなはまやらわがざだばぱゃぁ', い: 'いきしちにひみりぎじぢびぴぃ', う: 'うくすつぬふむゆるぐずづぶぷゅぅゔ', え: 'えけせてねへめれげぜでべぺぇ', お: 'おこそとのほもよろをごぞどぼぽょぉ' })) for (const c of all) VOWEL[c] = v;
/** One spelling for what sounds the same: long vowels (こう, こお, こー), and は/わ, を/お, へ/え, づ/ず, ぢ/じ; also てぃ/ち and んや/にゃ,
 * which English letters cannot tell apart. `loose` also lets a long vowel be short. */
export function sound(s: string, loose = false): string {
  let out = '';
  for (const c of hira(bare(s)).replace(/てぃ/g, 'ち').replace(/でぃ/g, 'じ').replace(/ん([やゆよ])/g, (_, y) => `に${{ や: 'ゃ', ゆ: 'ゅ', よ: 'ょ' }[y as 'や']}`)) {
    const v = VOWEL[out.slice(-1)], x = c === 'ー' ? v ?? '' : c === 'う' && v === 'お' ? 'お' : c === 'い' && v === 'え' ? 'え' : c;
    if (!(loose && x === v)) out += x;
  }
  return out.replace(/([あいうえお])っ(?=と)/g, '$1').replace(/は/g, 'わ').replace(/を/g, 'お').replace(/へ/g, 'え').replace(/づ/g, 'ず').replace(/ぢ/g, 'じ');
}
/** The parts of a line in kana (a part written in kanji is read from its romaji). */
const partsOf = (id: string) => L[id].chunks.map((c) => bare([...c[0]].some(isKanji) ? typeKana(c[1], true) : c[0]));
/** What was typed or heard, in kana: the line's own kanji first, then the dictionary. */
function inKana(id: string, text: string): string {
  let t = bare(typeKana(text, true));
  for (const c of [...L[id].chunks].sort((a, b) => (b[2]?.length ?? 0) - (a[2]?.length ?? 0))) if (c[2]) t = t.split(bare(c[2])).join(bare(c[0]));
  if ([...t].some(isKanji) && ready()) t = kanaOf(t);
  return t;
}
/** Which wanted parts are there, in order, and how many letters are left over. */
function align(got: string, want: string[], loose: boolean): { hits: boolean[]; extra: number } {
  const g = [...sound(got, loose)], full = [...sound(want.join(''), loose)];
  // Sounded out as a whole, so a long vowel that runs over two parts still counts; each letter belongs to the part that brings it in.
  const ends = want.map((_, i) => sound(want.slice(0, i + 1).join(''), loose).length), own = full.map((_, k) => Math.max(0, ends.findIndex((e) => e > k)));
  const m = full.length, n = g.length, T = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i--) for (let j = n - 1; j >= 0; j--) T[i][j] = full[i] === g[j] ? T[i + 1][j + 1] + 1 : Math.max(T[i + 1][j], T[i][j + 1]);
  const at = new Array<number>(m).fill(-1);
  for (let i = 0, j = 0; i < m && j < n;) { if (full[i] === g[j]) { at[i++] = j++; } else if (T[i + 1][j] >= T[i][j + 1]) i++; else j++; }
  const hits = want.map((_, w) => { const ix = own.map((o, k) => (o === w ? k : -1)).filter((k) => k >= 0); return ix.every((k, z) => at[k] >= 0 && (z === 0 || at[k] === at[ix[z - 1]] + 1)); });
  return { hits, extra: n - at.filter((x) => x >= 0).length };
}
/** Orders that mean the same: phrases marked with a particle may change places, as long as the verb stays last. */
function orders(id: string): number[][] {
  const ch = L[id].chunks, groups: number[][] = [[]];
  ch.forEach((c, i) => { groups[groups.length - 1].push(i); if (i < ch.length - 1 && /(^|\s)(wa|ga|o|ni|de|e)[,.]?$/.test(c[1]) && !(ch[i + 1] && /^(wa|mo|ga|no|ni|de|o)$/.test(ch[i + 1][1]))) groups.push([]); });
  const last = groups.pop()!;
  if (groups.length < 2 || groups.length > 4 || !last.length) return [ch.map((_, i) => i)];
  const perms = (a: number[][]): number[][][] => (a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((r) => [x, ...r])));
  return perms(groups).map((p) => [...p.flat(), ...last]);
}
const N_ROW: Record<string, string> = { な: 'あ', に: 'い', ぬ: 'う', ね: 'え', の: 'お' };
/** The typed text with な… read as んあ… where the wanted line has it. */
function suggestN(t: string, want: string): string[] {
  let out = t;
  for (const m of hira(bare(want)).matchAll(/([ぁ-ゖー]?)ん([あいうえお])/g)) { const n = Object.keys(N_ROW).find((k) => N_ROW[k] === m[2])!; out = out.replace(m[1] + n, `${m[1]}ん${m[2]}`); }
  return out === t ? [] : [out];
}
export interface Mark { ok: boolean; hits: boolean[]; /** Everything wanted is there, and something else too. */ extra: boolean; said: string }
/** Marks an answer against a line. Spoken answers may have a few words around them and short long vowels; typed ones may not. */
export function mark(id: string, answers: string[], spoken: boolean, loose = spoken): Mark {
  const want = partsOf(id), all = want.map(() => true);
  let best: Mark = { ok: false, hits: want.map(() => false), extra: false, said: answers[0] ?? '' };
  if (!answers.length) return best;
  if (spoken ? heardWord(answers, L[id].heard) : L[id].heard.some((x) => sound(x, loose) === sound(typeKana(answers[0], true), loose))) return { ok: true, hits: all, extra: false, said: answers[0] };
  const count = (m: Mark) => m.hits.filter(Boolean).length;
  // Typed without a space, "zenin" is ぜにん or ぜんいん: with English letters on the page either reading is fine.
  const split = (t: string) => (/[a-z]/i.test(answers[0]) && !spoken ? [t, ...suggestN(t, want.join(''))] : [t]);
  for (const a of answers.slice(0, spoken ? 5 : 1)) {
    const got = inKana(id, a), me = /^(わたし|ぼく)[はわ]/, wantMe = me.test(want.join(''));
    // "I" is usually left out in Japanese, so leaving it out, or putting it in, is never a mistake.
    // Fillers at the start of a spoken answer are normal, and a hyphen in a name (aya-san) is not a long vowel.
    const clean = spoken ? got.replace(/^(えっと|えーと|ええと|あのー?|うーん)+/, '') : /[a-z]-[a-z]/i.test(a) ? inKana(id, a.replace(/([a-z])-(?=[a-z])/gi, '$1')) : got.replace(/ー(?=さん|くん)/g, '');
    const tries = [got, ...(clean !== got ? [clean] : []), ...(me.test(got) && !wantMe ? [got.replace(me, '')] : []), ...(wantMe && !me.test(got) ? [`わたしは${got}`] : [])];
    for (const t of tries.flatMap(split)) for (const o of orders(id)) {
      const r = align(t, o.map((i) => want[i]), loose), hits = want.map((_, i) => r.hits[o.indexOf(i)]), full = hits.every(Boolean), extra = full && r.extra > 0;
      const m: Mark = { ok: full && (spoken || !extra), hits, extra, said: a };
      if (m.ok) return m;
      if (count(m) > count(best)) best = m;
    }
  }
  return best;
}

/* ---------- kanji and katakana to pick while typing ---------- */
let picks: Map<string, Map<string, number>> | null = null;
/** Every way the course writes a word, by its kana: みました → 見ました, はし → 橋, 箸. */
function pickIndex() {
  if (picks) return picks;
  const map = picks = new Map<string, Map<string, number>>();
  const add = (k: string, w: string) => { if (k === w || k.length < 2) return; const m = map.get(k) ?? new Map<string, number>(); map.set(k, m); m.set(w, (m.get(w) ?? 0) + 1); };
  for (const l of Object.values(L)) for (const c of l.chunks) { const k = bare(c[0]); if (c[2]) add(hira(k), bare(c[2])); else if (/[ァ-ヶ]/.test(k)) add(hira(k), k); }
  return map;
}
export function suggest(text: string, max = 3): { from: number; word: string }[] {
  const map = pickIndex(), t = [...text], out: { from: number; word: string }[] = [];
  for (let from = Math.max(0, t.length - 12); from < t.length - 1 && !out.length; from++)
    for (const [w] of [...(map.get(t.slice(from).join('')) ?? [])].sort((a, b) => b[1] - a[1])) if ([...w].every((c) => !isKanji(c) || knows(c)) && out.length < max) out.push({ from, word: w });
  return out;
}

/** Makes a text field turn English letters into kana as they are typed. The caret stays where it was. */
export function liveKana(input: HTMLInputElement | HTMLTextAreaElement) {
  // A Japanese keyboard writes its own kana, and this leaves that alone: it only ever changes finished English syllables.
  input.addEventListener('input', () => {
    const v = typeKana(input.value); if (v === input.value) return;
    const tail = input.value.length - (input.selectionStart ?? input.value.length);
    input.value = v; const at = Math.max(0, v.length - tail); input.setSelectionRange(at, at);
  });
}

/* ---------- the bar ---------- */
export interface AnswerBar { el: HTMLElement; submit(): void; clear(): void; focus(): void; off(): void; text(): string }
export interface BarSpec {
  /** Answers wanted: a help to the Windows recognizer. */
  expect: string[];
  /** What was heard (best guess first), or the one thing typed. */
  onAnswer(texts: string[], spoken: boolean): void;
  onInput?(filled: boolean): void;
  /** False while the answer has letters not taught yet: then English letters stay English letters. */
  live?: boolean;
  /** Keyboard only, whatever the settings: the task is to write. */
  keys?: boolean;
  /** Several answers in a row: the keyboard stays open. */
  again?: boolean;
  /** Called once it is known whether the microphone can be used here. */
  onMic?(can: boolean): void;
}
const TALK_OFF = 'Can’t talk now? Keyboard only', TALK_ON = 'Turn the microphone back on';
export function answerBar(o: BarSpec): AnswerBar {
  const live = o.live !== false;
  const input = h('input', { class: 'in jp', type: 'text', lang: live ? 'ja' : 'en', autocomplete: 'off', autocorrect: 'off', autocapitalize: 'none', spellcheck: 'false', enterkeyhint: o.again ? 'send' : 'done',
    placeholder: live ? 'Type it: ka becomes か' : 'Type it in English letters', 'aria-label': 'Your answer in Japanese' }) as HTMLInputElement;
  const sug = h('div', { class: 'sug' }), status = h('p', { class: 'hint c', 'aria-live': 'polite' }), quiet = h('button', { class: 'link c quiet', hidden: true });
  const mic = h('button', { class: 'mic', 'aria-label': 'Tap and speak', hidden: true }, ic('mic', ''));
  const el = h('div', { class: 'abar' }, sug, h('div', { class: 'abrow' }, input, mic), status, quiet);
  let off = false, can = false;
  const draw = () => {
    sug.replaceChildren(...(live ? suggest(input.value) : []).map((s) => h('button', { class: 'chip', lang: 'ja', onclick: () => { input.value = [...input.value].slice(0, s.from).join('') + s.word; draw(); input.focus(); } }, s.word)));
    o.onInput?.(!!input.value.trim());
  };
  const usable = () => can && S.settings.speech && !o.keys, mode = () => { mic.hidden = !usable() || !!S.settings.quiet; quiet.hidden = !usable(); quiet.textContent = S.settings.quiet ? TALK_ON : TALK_OFF; };
  if (live) liveKana(input);
  input.addEventListener('input', draw);
  const submit = () => { const t = input.value.trim(); if (off || !t) return; if (live) input.value = typeKana(t, true); status.textContent = '';
    // The dictionary is only needed to read kanji, and it takes a moment to open the first time.
    if (![...t].some(isKanji)) return o.onAnswer([t], false);
    status.textContent = 'Checking…'; load().catch(() => {}).then(() => { if (off || !el.isConnected) return; status.textContent = ''; o.onAnswer([t], false); }); };
  input.addEventListener('keydown', (e) => { const k = e as KeyboardEvent; if (k.key === 'Enter' && !k.isComposing) { k.preventDefault(); submit(); } });
  quiet.addEventListener('click', () => { S.settings.quiet = !S.settings.quiet; save(); mode(); if (S.settings.quiet) input.focus(); });
  mic.addEventListener('click', async () => {
    if (off || mic.classList.contains('on')) return;
    mic.classList.add('on'); status.textContent = 'Listening…';
    try {
      const [heard] = await Promise.all([listenJa(o.expect), load().catch(() => {})]);
      if (off || !el.isConnected) return;
      status.textContent = heard.length ? '' : `Nothing clear came through. ${desktop ? 'Speak a little closer to the microphone' : 'Hold the phone closer'} and try again, or type it.`;
      if (heard.length) o.onAnswer(heard, true);
    } catch (e) {
      can = false; mode();
      status.textContent = e instanceof MicDenied ? `Shirube is not allowed to use the microphone, so type it here. ${desktop ? 'Allow it in Windows Settings > Privacy > Microphone.' : 'To speak, allow it in your phone’s Settings > Apps > Shirube > Permissions.'}` : 'The microphone is not available. Type it here instead.';
    } finally { mic.classList.remove('on'); }
  });
  canListen().then((ok) => { can = ok; if (!off) mode(); o.onMic?.(usable()); });
  if (S.settings.quiet || o.keys) setTimeout(() => { if (el.isConnected && !off) input.focus({ preventScroll: true }); }, 60);
  return { el, submit, clear() { input.value = ''; draw(); }, focus: () => input.focus(), text: () => input.value.trim(),
    off() { off = true; input.disabled = true; mic.hidden = true; quiet.hidden = true; sug.replaceChildren(); status.textContent = ''; } };
}

/* ---------- the covered line and its hints ---------- */
const ROLE: Record<string, string> = { wa: 'topic', ga: 'who or what', o: 'object', ni: 'to, at, in', de: 'at, by', e: 'towards', to: 'with, and', no: 'of', mo: 'also', ka: 'question', desu: 'is, am, are', kara: 'from', made: 'until', ne: 'right?', yo: 'I tell you' };
let enOf: Map<string, string> | null = null;
/** A short English label for one part of a line: the word's meaning, or what the particle does. */
function gloss(c: string[]): string {
  enOf ??= new Map(WORDS.map((w) => [bare(L[w.id].ja), L[w.id].en] as [string, string]));
  const k = bare(c[0]), ro = c[1].replace(/[.?!,]/g, '').trim();
  const en = ROLE[ro] ?? enOf.get(k) ?? (/ (wa|ga|o|ni|de|e|to|no|mo)$/.test(ro) ? enOf.get(k.slice(0, -1)) : undefined) ?? '';
  return en.length > 22 ? '' : en;
}
export type Hint = 0 | 1 | 2;
/** The line with its words covered. Hint 0: nothing yet. 1: how many parts, and what each one does. 2: the first letter of each. With `hits`, the parts that were right are shown. */
export function covered(id: string, hint: Hint, hits?: boolean[]): HTMLElement {
  if (!hint && !hits) return h('div', { class: 'cov', hidden: true });
  return h('div', { class: 'cov' }, ...L[id].chunks.map((c, i) => {
    const k = [...bare(c[0])], known = k.every((x) => knows(x) || x === 'ー'), ro = c[1].replace(/[.?!,]/g, '');
    const text = hits?.[i] ? (known ? k.join('') : ro) : hint === 2 ? (known ? k[0] + '＿'.repeat(Math.min(4, k.length - 1)) : `${ro[0]}…`) : '＿'.repeat(Math.min(4, k.length));
    return h('span', { class: hits ? (hits[i] ? 'ok' : 'no') : '' }, h('span', { lang: known ? 'ja' : 'en' }, text), h('small', null, gloss(c)));
  }));
}
