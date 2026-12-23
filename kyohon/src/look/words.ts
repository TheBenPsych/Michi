/** Words: a picture you bring to life by saying its word, a vending machine for the ear, a shop curtain for reading,
 * lanterns for spelling, and ink that turns black again when you remember. */
import { h } from '../ui';
import { ill } from '../art';
import { sfx, sayLine, sayKana } from '../audio';
import { L, WORDS, word } from '../data/content';
import { knows, S } from '../store';
import { rl, punct } from '../cards';
import { PITCH, pitchLine } from '../pitch';
import { kanaOf } from '../data/kana';
import { dress, PickCtx, Skins } from './on';
import { stage, sound, slow, t, art, waves, raw, svg, P, C, R, E as El, G } from './kit';
import { ART, wordArt, groundOf } from './art';
import { later } from './letters';

export const readable = (s: string) => [...s].every((c) => knows(c) || punct(c));
/** The picture of a word: drawn by us when there is one, otherwise the scene the course already has. */
export const picOf = (id: string, go = false) => wordArt(id, go) ?? (word(id)?.scene ? ill(word(id).scene, 'lk-ill') : null);
/** The word a sentence is about, if it has a picture. */
export const topicOf = (id: string): string | undefined => {
  // Only words we have drawn: さん after a name is not the number three.
  const ws = L[id].chunks.map((c) => c[0].replace(/[。、]/g, '')).flatMap((ja) => WORDS.filter((w) => ART[w.id] && [ja, ja.replace(/^お/, '')].includes(L[w.id].ja)).map((w) => w.id));
  return ws.find((w) => !['watashi', 'hai', 'iie'].includes(w)) ?? ws.find((w) => w === 'watashi');
};
/** Japanese in one piece: plain when it can be read, with help under it when it can't. */
export const ja = (id: string, cls = '') => { const r = rl(id); r.classList.add('lk-ja', ...cls.split(' ').filter(Boolean)); r.style.setProperty('--n', `${Math.max(...L[id].chunks.map((c) => [...c[0]].length), readable(L[id].ja) ? [...L[id].ja].length : 0)}`); return r; };

/* ---------- a new word ---------- */
export const meetWord: Skins['meetWord'] = (run, body, id, n) => {
  const a = ART[id], pic = a ? wordArt(id, false, true)! : picOf(id); if (!pic) return false;
  stage(body, 'word', a?.rest ?? a?.tone ?? 'sand');
  const can = readable(L[id].ja), kj = L[id].tts.replace(/[。、]/g, ''), kanji = kj !== L[id].ja && [...kj].every(knows);
  const big = can && S.settings.pitch !== false && id in PITCH ? h('div', { class: 'lk-ja pit' }, pitchLine(L[id].ja, PITCH[id], true)) : ja(id);
  big.style.setProperty('--n', `${can ? [...L[id].ja].length : [...L[id].ja].length + 1}`);
  const hint = t('lk-hint', a ? `Say it aloud to ${a.does}.` : 'Listen, then say it aloud.');
  const go = () => {
    if (!a || pic.classList.contains('go')) return;
    pic.classList.add('go'); if (a.rest) dress('word', a.tone); sfx('good'); hint.textContent = '\u00a0'; run.footer('Next', run.next);
  };
  if (big.classList.contains('pit')) big.onclick = () => { hint.textContent = 'The red line is your voice. Go high where you see it.'; sayLine(id); };
  const box = h('div', { class: `lk-scene${a ? '' : ' old'}`, onclick: go }, pic, h('div', { class: 'lk-sides' }, sound(() => sayLine(id), 'l', 'play'), slow(() => sayLine(id, 'f', true), 'l')));
  const g = groundOf(id); if (g) { document.getElementById('app')!.style.setProperty('--ftg', g); body.classList.add('floor'); }
  body.append(h('div', { class: 'lk-wd' }, n ? t('lk-ey', `New word ${n[0]} of ${n[1]}`) : null, big, kanji ? h('p', { class: 'jp c', lang: 'ja' }, `Also written ${kj}`) : null, t('lk-h c', L[id].en), hint), box);
  run.footer('I said it', a ? go : run.next);
  return true;
};

/* ---------- the vending machine: pick what you hear ---------- */
function machine(c: PickCtx, id: string) {
  const { body, spec } = c, pics = c.opts.map((o) => (o.id ? picOf(o.id, true) : null)); if (pics.some((p) => !p)) return false;
  stage(body, 'machine').classList.add('quiz');
  const tray = h('div', { class: 'tray' }), wins = h('div', { class: `opts wins n${c.opts.length}` }, ...c.opts.map((o, i) => {
    const b = h('button', { class: 'opt', 'aria-label': L[o.id!].en, onclick: () => {
      if (wins.classList.contains('done')) return;
      wins.classList.add('done'); b.classList.add(o.ok ? 'ok' : 'no'); [...wins.children][c.opts.findIndex((x) => x.ok)]?.classList.add('ok');
      const w = L[id].ja, say = readable(w) ? w : L[id].chunks.map((x) => x[1]).join('');
      tray.append(h('div', { class: 'drop', 'data-tone': ART[id]?.tone ?? 'sand' }, picOf(id)!)); later(() => tray.querySelector('.wa')?.classList.add('go'), 700);
      c.answer(o, { title: o.ok ? `${say}, ${L[id].en}.` : `That was ${say}, ${L[id].en}.`, msg: o.ok ? 'That is the one you heard.' : `You pressed ${L[o.id!].en}.` });
    } }, h('span', { class: 'win', 'data-tone': ART[o.id!]?.tone ?? 'sand' }, pics[i]!), h('span', { class: 'key' }, L[o.id!].en));
    return b;
  }), c.opts.length % 2 ? raw(svg(R(20, 12, 100, 66, '#22363F', 8) + '<text x="70" y="55" text-anchor="middle" font-size="26" font-weight="700" fill="#7FE0B0" font-family="Lexend,sans-serif">¥ 0</text>' + R(64, 96, 12, 40, '#22363F', 6) + C(70, 170, 17, '#22363F') + C(70, 170, 9, '#8CA0A8'), 140, 200), 'coin') : null);
  body.append(h('div', { class: 'lk-top' }, sound(() => spec.audio?.(), 'l'), h('div', { class: 'g' }, t('lk-h', 'Press what you hear.'), waves())),
    h('div', { class: 'vend' }, h('div', { class: 'glass' }, wins), h('div', { class: 'low' }, tray, raw('<i></i><b></b>', 'change'))));
  spec.audio?.();
}

/* ---------- the shop curtain: what does it mean? ---------- */
function curtain(c: PickCtx, id: string) {
  const { body, spec } = c, isWord = !!word(id), can = readable(L[id].ja), ks = [...L[id].ja], panels = isWord && can && ks.length < 6;
  stage(body, 'curtain').classList.add('quiz');
  const about = isWord ? id : topicOf(id), inside = about ? picOf(about) : null;
  const shop = h('div', { class: 'shop' }, h('div', { class: 'in', 'data-tone': about ? ART[about]?.tone ?? 'sand' : 'sand' }, inside ?? t('lk-h c', L[id].en)),
    h('div', { class: `cloths${panels ? '' : ' wide'}` }, ...(panels ? ks.map((k) => h('div', { class: 'cloth jp', lang: 'ja' }, h('span', null, k))) : [h('div', { class: 'cloth' }), h('div', { class: 'cloth' }), h('div', { class: 'on' }, ja(id))])));
  if (panels) shop.querySelector('.cloths')!.setAttribute('style', `--n:${ks.length}`);
  const grid = h('div', { class: 'opts one' }, ...c.opts.map((o) => { const b = h('button', { class: 'opt', onclick: () => {
    if (grid.classList.contains('done')) return;
    grid.classList.add('done'); body.classList.add('open'); later(() => inside?.classList.add('go'), 500);
    b.classList.add(o.ok ? 'ok' : 'no'); if (isWord) sayLine(id);
    c.answer(o, { title: o.ok ? `Right, ${isWord ? L[id].en : 'you read it well'}.` : undefined, msg: o.ok ? (isWord ? 'The curtain opens for you.' : L[id].en) : isWord ? `This one means ${L[id].en}.` : `It means: ${L[id].en}` });
  } }, o.id ? L[o.id].en : o.label ?? ''); return b; }));
  const after = h('div', { class: 'lk-fill after' }, isWord ? ja(id) : ja(id, 'line'), t('lk-h c', L[id].en));
  body.append(shop, h('div', { class: 'lk-ask' }, h('div', { class: 'askrow' }, t('lk-q g', 'What does it mean?'), spec.audio ? sound(() => spec.audio?.(), 'm', 'play') : null), grid), after);
  spec.audio?.();
}

/* ---------- lanterns: spell it ---------- */
const bloom = (x: number, y: number, s: number) => G(Array.from({ length: 5 }, (_, i) => El(0, -11, 8, 11, '#F7A8B8', `transform="rotate(${72 * i})"`)).join('') + C(0, 0, 4.5, '#D9546E'), `translate(${x} ${y}) scale(${s})`);
const BRANCH = P('M390 34C330 40 280 62 214 58M330 44C312 70 296 84 268 96M262 60C250 46 240 38 222 30', 'none', '#7B3F26', 8) + ([[214, 58, 1.2], [250, 50, .9], [268, 96, 1.2], [300, 78, .95], [330, 42, 1.15], [222, 28, .85], [366, 36, 1.05], [294, 48, .8]] as [number, number, number][]).map((q) => bloom(...q)).join('');
const PETALS = [[60, 60], [130, 120], [210, 40], [280, 140], [350, 70], [90, 220], [240, 240], [330, 260]].map(([x, y], i) => G(El(0, 0, 9, 6, '#F7A8B8', `class="petal" style="--i:${i}"`), `translate(${x} ${y})`)).join('');
const LANTERN = '<circle class="halo" cx="60" cy="84" r="84"/><path d="M60 -30V18" stroke="#8A97BC" stroke-width="3"/><rect x="38" y="16" width="44" height="13" rx="3" fill="#121C38"/><rect x="38" y="136" width="44" height="13" rx="3" fill="#121C38"/><path class="body" d="M38 28H82C122 44 122 122 82 138H38C-2 122 -2 44 38 28Z"/><path class="rib" d="M22 44H98M13 64H107M10 84H110M13 104H107M22 122H98" stroke-width="2.5"/><path d="M60 149V172M54 152V168M66 152V168" stroke="#E5533C" stroke-width="4" stroke-linecap="round"/>';
export const spell: Skins['spell'] = (m) => {
  const { run, body, id } = m, n = m.letters.length;
  stage(body, 'lantern', 'night');
  let built = '', locked = false; const used: HTMLButtonElement[] = [];
  const lamps = m.letters.map((_, i) => h('div', { class: 'lamp', style: `--y:${n > 1 ? Math.round(14 * Math.sin((Math.PI * i) / (n - 1))) : 10}px` }, raw(svg(LANTERN, 120, 176)), h('b', { class: 'jp', lang: 'ja' })));
  const draw = () => lamps.forEach((x, i) => { const k = [...built][i] ?? ''; x.querySelector('b')!.textContent = k; x.classList.toggle('on', !!k); });
  const undo = h('button', { class: 'tile undo', 'aria-label': 'Delete', onclick: () => { if (locked || !used.length) return; sfx('tap'); used.pop()!.disabled = false; built = [...built].slice(0, -1).join(''); draw(); undo.disabled = !built; } }, 'Undo');
  undo.disabled = true;
  const tiles = m.tiles.map((k) => { const b = h('button', { class: 'tile', lang: 'ja', onclick: () => {
    if (locked || b.disabled) return;
    sfx('tap'); b.disabled = true; used.push(b); built += k; undo.disabled = false; draw();
    if ([...built].length < n) return;
    locked = true;
    const got = [...built], ok = m.finish(built);
    if (!ok) later(() => { lamps.forEach((x, i) => { if (got[i] !== m.letters[i]) x.classList.add('fix'); }); built = m.letters.join(''); draw(); }, 700);
    else body.classList.add('lit');
    tilesBox.replaceWith(h('div', { class: 'lk-fill' }, t('lk-h c', L[id].en), t('lk-sub c', L[id].chunks.map((c) => c[1]).join(' '))));
  } }, k); return b; });
  const tilesBox = h('div', { class: 'tiles', style: `--n:${Math.min(4, Math.ceil((tiles.length + 1) / 2))}` }, ...tiles, undo);
  body.append(raw(svg(BRANCH, 390, 120), 'branch'), raw(svg(PETALS, 390, 560), 'petals'),
    h('div', { class: 'lk-cue' }, m.cue === 'pic' ? h('div', null, t('lk-sub', 'Spell it'), t('lk-h', L[id].en)) : h('div', { class: 'row' }, sound(m.say, 'l'), slow(m.slow, 'm'))),
    h('div', { class: 'rope', style: `--n:${n}` }, ...lamps), ...(m.cue === 'audio' ? [t('lk-q', 'Spell what you hear.')] : []), tilesBox);
  run.footer('Next', run.next, false); body.classList.add('quiz');
};

/* ---------- ink that comes back ---------- */
export const recall: Skins['recall'] = (run, body, item) => {
  const [kind, id] = item.split(':'), letter = kind === 'k', d = letter ? kanaOf(id) : null; if (d?.mean) return false;
  stage(body, 'ink');
  const say = () => (letter ? sayKana(id) : sayLine(id)), big = letter ? h('p', { class: 'lk-ja jp', lang: 'ja', style: '--n:1' }, id) : ja(id, kind === 'p' ? 'line' : '');
  const pic = letter ? null : picOf(id), slot = h('div', { class: 'lk-back' }), q = t('lk-h c', letter ? 'What sound was this?' : 'What did this mean?'), sub = t('lk-sub c', 'Say it to yourself, then look.');
  body.append(h('div', { class: 'lines' }), h('div', { class: 'lk-fill' }, big, q, sub, slot));
  run.footer('Show me', () => {
    body.classList.add('back'); q.remove(); sub.remove();
    if (pic) { slot.append(pic); later(() => pic.classList.add('go'), 400); }
    slot.append(h('div', { class: 'row c' }, t('lk-h', letter ? d!.r : L[id].en), sound(say, 'm', 'play')));
    body.append(h('div', { class: 'again' }, h('button', { class: 'btn ghost', onclick: () => run.mark(false) }, 'Again soon')));
    say(); run.footer('I knew it', () => run.mark(true));
  });
  return true;
};
export const pickWords: Record<string, (c: PickCtx, k: string) => boolean | void> = { machine, curtain };
