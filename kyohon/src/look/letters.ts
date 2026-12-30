/** Letters: practice paper, memory pictures, station signs, card grabbing, mouths and a finished row. */
import { h } from '../ui';
import { sayKana, sayLine } from '../audio';
import { L, WORDS } from '../data/content';
import { ALL, MARKED, COMBOS, kanaOf } from '../data/kana';
import { knows } from '../store';
import { shiru } from '../shiru';
import { leaving } from '../engine';
import type { PickCtx, Skins } from './on';
import { ask, stage, glyphEl, cell, sound, slow, t, art, waves, HANA, raw, svg, P, E as El, moves } from './kit';
import { trick } from './tricks';
import { strokesOf } from '../strokes';
import { writePad } from '../pad';
import { wordArt } from './art';

/** A card's own timer, stopped when the learner leaves. */
export const later = (fn: () => void, ms: number) => { const id = window.setTimeout(fn, moves() ? ms : 0), was = leaving.fn; leaving.fn = () => { clearTimeout(id); was?.(); }; };

/** Meet a letter: big on the paper, then its memory picture. */
export const meetKana: Skins['meetKana'] = (run, body, k, then) => {
  const d = kanaOf(k), pic = trick(k);
  const name = (big = true) => h('div', { class: 'lk-name' }, h('div', { class: 'g' }, t(big && !d.r.startsWith('(') ? 'lk-ro' : 'lk-h', d.r.startsWith('(') ? 'a short pause' : d.r), d.sound && big ? t('lk-sub', d.sound) : null), slow(() => sayKana(k, true)), sound(() => sayKana(k), 'l red', 'play'));
  const look = () => {
    stage(body, 'paper');
    const c = cell('big', glyphEl(k, 6.8, 'write')); c.setAttribute('lang', 'ja'); c.setAttribute('aria-label', k);
    if (pic) { c.setAttribute('role', 'button'); c.onclick = show; }
    body.append(c, h('div', { class: 'lk-fill' }, name(), t('lk-hint', pic ? 'Tap the letter to see its trick.' : d.hook)));
    if (pic) run.footer('Show me the trick', show); else run.footer(then, run.next);
  };
  const show = () => {
    stage(body, 'trick', pic!.tone);
    const p = raw(pic!.svg, 'lk-trick'); p.onclick = look; p.setAttribute('aria-label', `${k}: ${d.hook}`);
    body.append(p, h('div', { class: 'lk-fill low' }, t('lk-h', d.hook), h('div', { class: 'lk-name' }, h('p', { class: 'lk-sub g' }, h('b', { class: 'jp', lang: 'ja' }, k), ` is ${d.r.startsWith('(') ? 'a short pause' : d.r}`), slow(() => sayKana(k, true)), sound(() => sayKana(k), 'm', 'play'))));
    sayKana(k); run.footer(then, run.next);
  };
  look();
};

/** The red flower over a letter written well. */
export const flower = () => raw(svg(HANA(), 109, 109), 'lk-hana');

/* ---------- a station sign ---------- */
const TRAIN = `<path d="M64 6H620V206H18C8 206 6 196 9 184L36 34C39 16 48 6 64 6Z" fill="#F4F1E8"/><path d="M14 158H620V182H9Z" fill="#2C7A58"/><path d="M62 34H128V104H46Z" fill="#33454E"/><g fill="#33454E"><rect x="226" y="34" width="92" height="70" rx="8"/><rect x="430" y="34" width="92" height="70" rx="8"/></g><g fill="#DAD6C8"><rect x="150" y="26" width="56" height="156" rx="5"/><rect x="342" y="26" width="64" height="156" rx="5"/></g><g fill="#33454E"><rect x="160" y="38" width="36" height="62" rx="5"/><rect x="352" y="38" width="44" height="62" rx="5"/></g><circle cx="30" cy="136" r="9" fill="#FFD66B"/><rect y="206" x="24" width="596" height="14" fill="#46535A"/>`;
/** The line each letter's station is on: the letter table, the marked letters, the ones said as one. */
const LINES = [ALL, MARKED.flat(), COMBOS].map((l) => l.map((x) => x.k));
function sign(c: PickCtx, k: string) {
  const { body } = c, r = kanaOf(k).r, ORDER = LINES.find((l) => l.includes(k)) ?? [], i = ORDER.indexOf(k);
  stage(body, 'sign').classList.add('quiz');
  // The stops on each side are the letters before and after, shown only once they have been taught.
  const near = (x?: string) => h('div', null, x && knows(x) ? [h('b', { class: 'jp', lang: 'ja' }, x), h('small', null, kanaOf(x).r)] : null);
  const gap = h('div', { class: 'gap' }, '?');
  const board = h('div', { class: 'lk-board' }, h('div', { class: 'face' }, glyphEl(k, 8), gap), h('div', { class: 'band' }, raw('', 'here')), h('div', { class: 'stops' }, near(i > 0 ? ORDER[i - 1] : undefined), near(i >= 0 ? ORDER[i + 1] : undefined)));
  const grid = h('div', { class: 'opts wait' }, ...c.opts.map((o) => h('button', { class: 'opt', onclick: () => {
    if (grid.classList.contains('done')) return;
    grid.classList.add('done'); gap.textContent = r; gap.classList.add(o.ok ? 'ok' : 'no');
    const next = i >= 0 ? ORDER[i + 1] : undefined;
    if (c.answer(o, o.ok ? { title: `Right. This stop is ${r}.`, msg: next && knows(next) ? `Next stop: ${kanaOf(next).r}` : 'The train is here.' } : { title: `This stop is ${r}.`, msg: kanaOf(k).hook })) board.after(raw(svg(TRAIN, 620, 236), 'lk-train'));
  } }, o.label ?? '')));
  body.append(raw('<i></i><b></b><b></b>', 'lk-roof'), board, h('div', { class: 'lk-ask' }, t('lk-q', 'Say it to yourself. Then fill in the sign.'), grid));
  later(() => grid.classList.remove('wait'), 1200);
}

/* ---------- grab the card ---------- */
function karuta(c: PickCtx, k: string) {
  const { body, spec } = c, play = () => spec.audio?.();
  stage(body, 'karuta').classList.add('quiz');
  const mat = h('div', { class: 'opts mat', style: `--n:${c.opts.length}` }, ...c.opts.map((o, i) => {
    const b = h('button', { class: 'opt', lang: 'ja', 'aria-label': o.jp ?? '', style: `--r:${[-4, 3, -2, 4][i]}deg`, onclick: () => {
      if (mat.classList.contains('done')) return;
      mat.classList.add('done'); b.classList.add(o.ok ? 'ok' : 'no');
      if (!o.ok) [...mat.children][c.opts.findIndex((x) => x.ok)]?.classList.add('ok');
      c.answer(o, { title: o.ok ? 'You got it.' : undefined });
    } }, glyphEl(o.jp ?? '', 7.6));
    return b;
  }));
  body.append(h('div', { class: 'lk-top' }, sound(play, 'l green'), h('div', { class: 'g' }, t('lk-h', 'Listen. Then grab it.'), waves())), mat);
  play(); void k;
}

/* ---------- where your mouth goes ---------- */
const LIP = '#C4574A', IN = '#5A1E1C', WH = '#FFFCF6', TO = '#EE8F87';
/** Seen from the front. "stop" = the tongue closes the way first; "hiss" and "puff" = air. */
const MOUTHS: Record<string, string> = {
  a: El(95, 62, 78, 52, LIP) + El(95, 64, 60, 38, IN) + P('M44 46C64 34 126 34 146 46L138 54H52Z', WH) + El(95, 88, 34, 14, TO),
  i: P('M8 60C40 34 74 30 95 36C116 30 150 34 182 60C150 88 122 94 95 94C68 94 40 88 8 60Z', LIP) + P('M28 60C56 46 134 46 162 60C134 76 56 76 28 60Z', WH) + P('M28 60H162', 'none', '#D9CFC2', 3),
  u: El(95, 62, 46, 40, LIP) + El(95, 62, 20, 14, IN), e: El(95, 62, 80, 40, LIP) + El(95, 63, 62, 26, IN) + P('M42 54C64 44 126 44 148 54L140 60H50Z', WH) + El(95, 80, 34, 9, TO),
  o: El(95, 62, 52, 50, LIP) + El(95, 63, 30, 30, IN), n: '<path d="M10 58C40 22 72 12 95 24C118 12 150 22 180 58C160 104 126 118 95 118C64 118 30 104 10 58Z" fill="#C4574A"/><path d="M30 58C56 40 76 38 95 42C114 38 134 40 160 58C144 90 120 98 95 98C70 98 46 90 30 58Z" fill="#5A1E1C"/><path d="M42 52C64 41 78 40 95 43C112 40 126 41 148 52L142 62H48Z" fill="#FFFCF6"/><path d="M58 90C60 66 78 58 95 58C112 58 130 66 132 90C120 97 108 98 95 98C82 98 70 97 58 90Z" fill="#EE8F87"/>',
  m: '<path d="M14 66C44 40 74 34 95 44C116 34 146 40 176 66C150 92 122 98 95 98C68 98 40 92 14 66Z" fill="#C4574A"/><path d="M16 66C52 62 76 70 95 68C114 70 138 62 174 66" fill="none" stroke="#7A2B25" stroke-width="5" stroke-linecap="round"/>',
};
const AIR: Record<string, string> = {
  buzz: P('M204 50L214 40L224 60L234 40L244 60L254 40L264 50M204 82L214 72L224 92L234 72L244 92L254 72L264 82', 'none', 'var(--rk)', 5.5, 'class="air"'),
  hiss: P('M204 44C216 36 226 52 238 44S260 36 268 44M204 66C216 58 226 74 238 66S260 58 268 66M204 88C216 80 226 96 238 88S260 80 268 88', 'none', 'currentColor', 5, 'class="air"'),
  puff: P('M206 52C222 46 234 46 246 52M206 78C222 84 234 84 246 78M206 65H258', 'none', 'currentColor', 5, 'class="air"'),
  stop: P('M212 65H216M228 40L222 48M246 65H232M228 90L222 82M214 34V42M214 96V88', 'none', 'currentColor', 6, 'class="air"'), none: '',
};
const SAID: Record<string, [string, string, string]> = {
  ち: ['i', 'stop', 'Tongue stops the air, then lets go.'], し: ['i', 'hiss', 'Air runs on and on: shhh.'], つ: ['u', 'stop', 'A small stop first: t, then su.'], す: ['u', 'hiss', 'Air runs on, no stop: sss.'],
  は: ['a', 'puff', 'A puff of breath first.'], ひ: ['i', 'puff', 'A light hiss first.'], ふ: ['u', 'puff', 'Blow softly, lips almost shut.'], へ: ['e', 'puff', 'A soft puff first.'], ほ: ['o', 'puff', 'A breath first.'],
  あ: ['a', 'none', 'No breath, just the vowel.'], い: ['i', 'none', 'No breath, just the vowel.'], う: ['u', 'none', 'No air before it.'], え: ['e', 'none', 'Starts straight on the vowel.'], お: ['o', 'none', 'No breath, just the vowel.'],
  ぬ: ['n', 'none', 'Mouth open, tongue up behind your teeth.'], む: ['m', 'none', 'Lips shut first, then open.'],
};
/** For letters without their own line: the vowel shapes the mouth, the consonant says what the air does. */
const HOW: [RegExp, string, string][] = [[/^[gzdbj]/, 'buzz', 'Hand on your throat: it buzzes.'], [/^[ktpc]/, 'stop', 'Crisp and quiet. No buzz.'], [/^[sh]/, 'hiss', 'Only air. No buzz.'], [/^r/, 'none', 'One light flick of the tongue.']];
const howSaid = (k: string): [string, string, string] | null => { const r = kanaOf(k)?.r, how = r && HOW.find(([re]) => re.test(r)); return how ? [r[r.length - 1], how[1], how[2]] : null; };
/** How two letters that sound alike are said: a picture of the mouth and one line for each. */
export function mouthPair(a: string, b: string) {
  const voiced = [a, b].some((k) => /^[gzdbj]/.test(kanaOf(k).r)), said = (k: string) => (voiced ? howSaid(k) : null) ?? SAID[k] ?? howSaid(k);
  return said(a) && said(b) ? [a, b].map((k) => { const [m, air, tip] = said(k)!; return { k, tip, pic: () => raw(svg(MOUTHS[m] + AIR[air], 274, 126), 'mouth') }; }) : null;
}
function mouths(c: PickCtx, key: string): boolean {
  const [a, b, target] = [...key], voiced = [a, b].some((k) => /^[gzdbj]/.test(kanaOf(k).r)), said = (k: string) => (voiced ? howSaid(k) : null) ?? SAID[k] ?? howSaid(k); if (!said(a) || !said(b)) return false;
  const { run, body, spec } = c, pair = [a, b];
  stage(body, 'mouths');
  const half = (k: string) => { const [m, air, tip] = said(k)!; return h('div', { class: 'half', onclick: () => sayKana(k) },
    h('div', { class: 'r' }, glyphEl(k, 7.4), t('lk-ro sm', kanaOf(k).r), raw(svg(MOUTHS[m] + AIR[air], 274, 126), 'mouth')), h('div', { class: 'r' }, t('lk-b g', tip), sound(() => sayKana(k), 'm', 'play'))); };
  body.append(...pair.map(half));
  run.footer('Test my ears', () => {
    stage(body, 'mouths').classList.add('quiz', 'test');
    const grid = h('div', { class: 'opts one' }, ...pair.map((k) => { const o = spec.opts.find((x) => x.jp === k)!; const el = h('button', { class: 'opt', lang: 'ja', 'aria-label': k, onclick: () => {
      if (grid.classList.contains('done')) return;
      grid.classList.add('done'); [...grid.children].forEach((x, i) => x.classList.toggle('ok', pair[i] === target)); if (!o.ok) el.classList.add('no');
      c.answer(o, { title: o.ok ? `Yes, that was ${kanaOf(target).r}.` : `That was ${kanaOf(target).r}.`, msg: o.ok ? said(target)![2] : spec.note?.text });
    } }, glyphEl(k, 7.4)); return el; }));
    body.append(grid, sound(() => spec.audio?.(), 'xl mid'), t('lk-q over', 'Which one do you hear?'));
    spec.audio?.();
  });
  return true;
}

export const pickLetters: Record<string, (c: PickCtx, k: string) => boolean | void> = { sign, karuta, mouths };

/* ---------- type the sounds ---------- */
export const typeSound: Skins['typeSound'] = (run, body, kana, want, done) => {
  stage(body, 'paper');
  const cs = [...kana], word = WORDS.find((w) => L[w.id].ja === kana)?.id;
  const under = cs.map(() => h('span')), cells = cs.map((k, i) => h('div', { class: 'col' }, cell('', glyphEl(k, 6.6)), h('div', { class: 'ro' }, under[i])));
  const input = h('input', { class: 'in', type: 'text', autocapitalize: 'none', autocomplete: 'off', autocorrect: 'off', spellcheck: 'false', placeholder: cs.length > 1 ? 'for example: a ka' : 'for example: ka', 'aria-label': 'The sound in English letters' });
  /** Share what has been typed out over the squares: a sound moves on once it is complete. */
  const spread = (v: string) => {
    let rest = v.toLowerCase().replace(/[^a-z]/g, ''), at = -1;
    cs.forEach((k, i) => { const r = kanaOf(k).r, alt = [r, r.replace('sh', 's').replace('ch', 't').replace('ts', 't').replace('f', 'h')], hit = alt.find((x) => rest.startsWith(x)); const s = at >= 0 ? '' : hit ?? rest; if (!hit && at < 0) at = i; rest = at >= 0 && at !== i ? rest : rest.slice(s.length); under[i].textContent = i === cs.length - 1 && at < 0 ? s + rest : s; });
    cells.forEach((x, i) => { x.classList.toggle('now', i === at); x.classList.toggle('done', at < 0 || i < at); });
  };
  const slot = h('div', { class: 'lk-reveal' });
  const check = () => {
    if (!input.value.trim() || input.disabled) return;
    input.disabled = true; input.blur();
    done(input.value, (ok) => ok ? (word ? { title: 'You just read a real word.', msg: `${want} means ${L[word].en}.` } : { title: `Right, ${want}.` }) : { title: `This is ${want}.`, msg: word ? `${kana} means ${L[word].en}.` : undefined });
    cs.forEach((k, i) => { under[i].textContent = kanaOf(k).r; cells[i].classList.remove('now'); });
    if (word) { const p = wordArt(word); if (p) { slot.append(p, t('lk-h c', L[word].en)); later(() => p.classList.add('go'), 60); } sayLine(word); }
    input.remove();
  };
  input.addEventListener('input', () => { spread(input.value); run.enable(!!input.value.trim()); });
  input.addEventListener('keydown', (e) => { if ((e as KeyboardEvent).key === 'Enter') check(); });
  body.append(ask('Type what you read.'), h('div', { class: 'cols', lang: 'ja', role: 'img', 'aria-label': kana, style: `--n:${cs.length}` }, ...cells), slot, h('div', { class: 'lk-inrow' }, input));
  spread(''); run.footer('Check', check, false);
};

/** A row finished: a flower on every letter. Shiru may come, because nothing is being asked. */
export const rowDone: Skins['rowDone'] = (run, body, letters) => {
  stage(body, 'paper');
  const all = async () => { for (const k of letters) await sayKana(k); };
  body.append(h('div', { class: 'grid3' }, ...letters.map((k, i) => { const c = cell('', glyphEl(k, 6.6), flower()); c.style.setProperty('--d', `${i * .28}s`); c.onclick = () => sayKana(k); return c; }), cell('', sound(() => { all(); }, 'l red', 'play'))),
    h('div', { class: 'lk-fill' }, t('lk-h', `${['', 'One letter, one flower', 'Two letters, two flowers', 'Three letters, three flowers', 'Four letters, four flowers', 'Five letters, five flowers'][letters.length] ?? 'Every letter has its flower'}.`), t('lk-sub', 'They come back in your next warm-ups, so they stay with you.')), h('div', { class: 'lk-shiru' }, shiru('write', 190)));
  run.footer('Next', run.next);
};
void art;

/* ---------- write it ---------- */
/** Watch, trace, then write from memory. Good work gets the teacher's flower; a slip is put right in red pen on top of yours. */
export const writeKana: Skins['writeKana'] = (run, body, k, mode, name) => {
  const d = strokesOf(k), n = d.length, many = `${n} stroke${n === 1 ? '' : 's'}`, graded = mode === 'free';
  let tried = false;
  const strip = () => h('div', { class: 'strip' }, ...d.map((_, i) => cell('', raw(svg(`<g fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="8">${d.slice(0, i + 1).map((q, j) => `<path d="${q}" stroke="${j === i ? 'var(--rk)' : 'currentColor'}"/>`).join('')}</g>`, 109, 109), 'lk-gl'))));
  const big = () => { const c = cell('big', glyphEl(k, 6.8, 'write')); c.setAttribute('aria-label', `Watch ${k} again`); c.setAttribute('role', 'button'); c.onclick = () => c.replaceChildren(glyphEl(k, 6.8, 'write')); return c; };
  const watch = () => {
    stage(body, 'paper'); body.append(ask('Watch how ', h('b', { class: 'red' }, name), ' is written.'), strip(), big(), t('lk-hint', `${many}. Tap the letter to watch again.`));
    run.footer('My turn', () => practise(mode === 'trace'));
  };
  /** For anyone writing on paper: show the model, then they say whether theirs matched. */
  const paperCheck = () => {
    stage(body, 'paper'); body.append(ask('Compare with yours: ', h('b', { class: 'red' }, name)), strip(), big(),
      h('div', { class: 'row c px' }, h('button', { class: 'btn ghost', onclick: () => { if (graded && !tried) { tried = true; run.answer(false, 'It is marked for review and will come back.', { title: 'No problem.' }); } else if (graded) run.next(); else watch(); } }, 'Missed it')));
    run.footer('Got it', () => { if (graded && !tried) { tried = true; run.answer(true, 'Same strokes, same order.', { title: 'A flower for that one.' }); body.querySelector('.lk-cell.big')?.append(flower()); } else run.next(); });
  };
  const practise = (guide: boolean) => {
    stage(body, 'paper');
    let misses = 0;
    const pad = writePad(k, guide, () => run.enable(true)), box = h('div', { class: 'lk-pad' }, pad.el);
    const tools = h('div', { class: 'row c px tools' }, h('button', { class: 'btn ghost', onclick: watch }, 'Watch the strokes'), h('button', { class: 'btn ghost', onclick: () => again() }, 'Clear'));
    const again = () => { pad.clear(); box.querySelector('.lk-hana')?.remove(); body.classList.remove('marked', 'answered', 'no', 'ok'); run.footer('Check my writing', check, false); };
    const check = () => {
      const v = pad.check(); body.classList.add('marked');
      if (v.ok) {
        box.append(flower());
        if (graded && !tried) run.answer(true, `Same strokes, same order.${guide ? '' : ' From memory, too.'}`, { title: 'A flower for that one.' }); else run.tell(true, guide ? 'Next, without the guide.' : 'Same strokes, same order.', 'A flower for that one.', ['Next', run.next]);
        return;
      }
      misses++;
      // The red pen goes over the strokes to change; the rest of the model stays faint.
      const red = [...pad.el.querySelectorAll('.m')]; red.forEach((m, i) => { m.setAttribute('pathLength', '100'); if (v.bad.length && !v.bad.includes(i)) m.classList.add('thin'); });
      const last = misses >= 3, then: [string, () => void] = last ? ['Next', run.next] : [`Try again (${misses} of 3)`, again];
      if (last) { box.replaceChildren(big()); }
      const msg = last ? `${v.msg} Here is how it goes. ${graded ? 'It is marked for review.' : 'You will write it again soon.'}` : v.msg;
      if (graded && !tried) { tried = true; run.answer(false, msg, { title: 'So close.', then }); } else run.tell(false, msg, last ? 'No problem.' : 'So close.', then);
    };
    body.append(ask(guide ? 'Trace ' : 'Now write ', h('b', { class: 'red' }, name), guide ? '.' : ' from memory.'), box, tools, h('button', { class: 'link c', onclick: paperCheck }, 'I wrote it on paper'));
    run.footer('Check my writing', check, false);
  };
  if (mode === 'trace') watch(); else practise(false);
};
