/** Grammar: a small machine that shows what the pattern does, a train to build sentences, and a frog crossing on stones to fill a gap. */
import { h } from '../ui';
import { sfx, sayLine } from '../audio';
import { L, grammar as point } from '../data/content';
import { knows } from '../store';
import { punct, voiceOf } from '../cards';
import type { Skins } from './on';
import { stage, sound, t, raw, svg, P, C, R, E as El, G, M, cloud } from './kit';
import { later } from './letters';
import { ja } from './words';
import { ART } from './art';

const W = '#FFFCF6', INK = '#2B2520', DB = '#7B3F26', RED = '#E5533C', YE = '#F2B632', GR = '#3F9268';
const txt = (x: number, y: number, s: string, z: number, c = INK) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="var(--jp)" font-size="${z}" font-weight="700" fill="${c}">${s}</text>`;
/** A piece of a sentence, with romaji under letters not taught yet. */
export const bit = (c: string[], hi = false) => { const all = [...c[0]].every((k) => knows(k) || punct(k)); return h('span', { class: hi ? 'hi' : '' }, h('span', { style: { flexDirection: 'row' } }, ...[...c[0]].map((k) => (knows(k) || punct(k) ? k : h('i', null, k)))), h('small', { lang: 'en' }, all ? '' : c[1])); };
const sent = (chunks: string[][], hi: number[] = []) => { const r = h('div', { class: 'rl lk-ja line big', lang: 'ja' }, ...chunks.map((c, i) => bit(c, hi.includes(i)))); r.style.setProperty('--n', `${chunks.reduce((n, c) => n + [...c[0]].length, 0) + chunks.length * .3}`); return r; };

/* ---------- a new pattern ---------- */
interface Show { act: string; from: [string[][], string, string?]; to: [string, number[], string]; pic: string }
const stand = (x: number, s: string, ro: string, dim = false) => G(R(-6, 60, 12, 70, '#5E4630') + R(-30, 126, 60, 10, '#5E4630', 4) + R(-52, 0, 104, 66, dim ? '#6A5F6E' : W, 6) + txt(0, 34, s, 26, dim ? '#40364A' : INK) + `<text x="0" y="56" text-anchor="middle" font-family="var(--en)" font-size="14" font-weight="600" fill="${dim ? '#40364A' : '#6B5F52'}">${ro}</text>`, `translate(${x} 100)`);
const CAT = 'M-44 74V22C-44 -8 -30 -18 -26 -30L-30 -58L-8 -42H14L36 -58L32 -30C40 -14 52 8 52 40V74Z';
const SHOW: Record<string, Show> = {
  desu: { act: 'Add です', from: [[['かさ', 'kasa']], 'umbrella', 'kasa'], to: ['s_kasa', [1], 'It’s an umbrella.'],
    pic: `<g class="go still">${ART.kasa.s.replace(/<g transform="translate\((20|64|250|286|22|276|30|262) \d+\)"><path class="fall".*?<\/g>/g, '')}</g>` + `<g class="fi">${M(P('M138 170C176 176 196 184 214 200', 'none', DB, 4) + P('M196 196L214 184H300C304 184 308 188 308 192V244C308 248 304 252 300 252H214L196 240Z', YE) + C(212, 218, 5, DB) + txt(260, 230, 'です', 34), 'translate(120px,-60px) rotate(30deg)', 'none', '138px 170px')}</g>` },
  wa: { act: 'Turn on the spotlight', from: [[['がくせい', 'gakusei'], ['です。', 'desu.']], 'Someone is a student. But who?'], to: ['s_wgaku', [1], 'I’m a student.'],
    pic: R(-1200, -400, 2700, 1200, '#3A2A44') + R(-1200, 232, 2700, 500, '#7B4A33') + stand(48, 'みか', 'mika', true) + stand(254, 'かとうさん', 'katō-san', true).replace('font-size="26"', 'font-size="19"') + G(stand(0, 'わたし', 'watashi', true), 'translate(151 0)') + `<g class="fi">${P('M128 -30H174L250 236H52Z', '#FFF1BF', '', 0, 'opacity=".5"')}${El(151, 236, 100, 14, '#FFF1BF', 'opacity=".75"')}${stand(151, 'わたし', 'watashi')}${G(R(-24, -14, 48, 28, RED, 6) + txt(0, 9, 'は', 24, W), 'translate(204 98)')}</g>` + P('M120 -60H182L176 -18H126Z', '#22182A') + `<g class="fi">${El(151, -18, 26, 6, '#FFF6D8')}</g>` },
  ka: { act: 'Add か', from: [[['ねこ', 'neko'], ['です。', 'desu.']], 'It’s a cat.'], to: ['s_neko_ka', [1], 'Is it a cat?'],
    pic: R(-1200, 236, 2700, 500, 'var(--ground)') + R(40, 20, 220, 216, '#CFE6EE') + G(P(CAT, '#EFA653') + P('M52 60C82 64 88 30 72 14', 'none', '#EFA653', 15) + C(-12, -14, 6, INK) + C(18, -14, 6, INK) + P('M-2 -4H8L3 2Z', RED), 'translate(142 162)') + M(R(40, 20, 220, 216, '#FFF8E6') + G(P(CAT, '#B9A98C') + P('M52 60C82 64 88 30 72 14', 'none', '#B9A98C', 15), 'translate(142 162)') + P('M40 92H260M40 164H260M95 20V236M150 20V236M205 20V236', 'none', '#A9784E', 5) + P('M42 22H258V234H42Z', 'none', DB, 9), 'translate(236px,0)', 'none') + P('M-1160 12H1460', 'none', DB, 12) + `<g class="fi">${G(C(0, 0, 38, RED) + `<text y="20" text-anchor="middle" font-family="var(--en)" font-size="56" font-weight="700" fill="${W}">?</text>`, 'translate(244 40)')}</g>` },
  nan: { act: 'Open the box', from: [[['なん', 'nan'], ['ですか。', 'desu ka.']], 'What is it?', 's_nan'], to: ['s_momo_desu', [0], 'It’s a peach.'],
    pic: R(-1200, 236, 2700, 500, 'var(--ground)') + El(150, 250, 116, 12, INK, 'opacity=".13"') + `<g class="fi">${M(P('M150 60C104 44 68 80 74 130C80 172 118 198 150 202C182 198 220 172 226 130C232 80 196 44 150 60Z', '#F29BB0') + P('M150 60C196 44 232 80 226 130C220 172 182 198 150 202Z', '#EC7F9A') + P('M150 58C128 54 118 40 120 26C140 26 152 40 150 58ZM150 58C156 38 172 30 188 34C186 50 172 62 150 58Z', GR), 'translate(0,120px) scale(.6)', 'translate(0,-10px)', '150px 130px')}</g>` + R(62, 136, 176, 114, '#3E7FD0', 5) + R(62, 136, 176, 12, '#2A5C9E') + `<text x="150" y="222" text-anchor="middle" font-family="var(--en)" font-size="70" font-weight="700" fill="${W}">?</text>` + M(R(50, 106, 200, 36, '#2F66AE', 5), 'none', 'translate(78px,-34px) rotate(38deg)', '240px 130px') },
};
export const grammar: Skins['grammar'] = (run, body, gid, examples, rest) => {
  const s = SHOW[gid]; if (!s) return false;
  const g = point(gid);
  stage(body, 'power', gid === 'wa' ? 'stagelight' : { desu: 'sky', ka: 'mint', nan: 'peach' }[gid]);
  const pic = raw(svg(s.pic, 300, 300), 'lk-art grow'), box = h('div', { class: 'lk-fill said' }, sent(s.from[0]), t('lk-h c', s.from[1]));
  body.append(pic, box); if (s.from[2]) sayLine(s.from[2]);
  const go = () => {
    if (pic.classList.contains('go')) return;
    pic.classList.add('go'); sfx('good'); const id = s.to[0];
    box.replaceChildren(sent(L[id].chunks as string[][], s.to[1]), h('div', { class: 'row c' }, t('lk-h c', s.to[2]), sound(() => sayLine(id, voiceOf(id)), 'm', 'play'))); sayLine(id, voiceOf(id));
    run.footer('How it works', note);
  };
  const row = (id: string) => h('div', { class: 'exrow' }, h('div', { class: 'g' }, ja(id), h('div', { class: 'lk-sub' }, L[id].en)), sound(() => sayLine(id, voiceOf(id)), 's', 'play'));
  const note = () => {
    stage(body, 'page'); const [name, does] = g.title.split(' · ');
    body.append(h('div', { class: 'bnote' }, h('p', { class: 'pat', lang: 'ja' }, name), t('lk-h', `${does[0].toUpperCase()}${does.slice(1)}`), t('lk-p', g.note), ...examples.map(row),
      h('details', null, h('summary', null, 'More about this'), t('lk-p', g.more), ...rest.map(row))));
    run.footer('Got it', run.next);
  };
  pic.onclick = go; run.footer(s.act, go);
  return true;
};

/* ---------- the train ---------- */
const HUE = ['#2F62A8', '#1F7468', '#75508F', '#B0602A', '#A83E55', '#4D6B32', '#5A5F7A'];
const LAND = `${R(-1200, -400, 2790, 1000, 'var(--sky)')}<g class="clouds">${cloud(262, 6, .95)}${cloud(28, 42, .7)}</g>${P('M-1200 170C-700 90 -300 100 0 160C70 92 130 98 190 142C250 92 330 92 390 148C700 90 1100 120 1590 170V500H-1200Z', 'var(--h1)')}${P('M-1200 206C-600 170 -200 180 0 214C120 176 270 180 390 210C800 170 1200 180 1590 214V500H-1200Z', 'var(--h2)')}`;
export const build: Skins['build'] = (m) => {
  const { run, body, id, want } = m, n = want.length;
  stage(body, 'wagon').classList.add('quiz');
  const built: string[][] = [], used: HTMLButtonElement[] = []; let locked = false;
  const hue = new Map(m.tiles.map((c, i) => [c, HUE[i % HUE.length]]));
  const rail = h('div', { class: 'cars', lang: 'ja', 'aria-live': 'polite' }), size = want.reduce((q, c) => q + Math.max(2, [...c[0]].length), 0);
  rail.style.setProperty('--n', `${size}`); rail.style.setProperty('--c', `${n}`);
  const draw = (cs: string[][] = built) => rail.replaceChildren(...want.map((w, i) => { const c = cs[i]; return h('div', { class: `car${i === n - 1 ? ' eng' : ''}${c ? '' : ' ghost'}`, style: `flex-grow:${Math.max(2, [...(c ?? w)[0]].length)};${c ? `--c1:${hue.get(c) ?? HUE[i]}` : 'flex-grow:2.6'}` }, c ? h('div', { class: 'rl' }, bit(c)) : null, raw('<i></i><i></i>', 'wh')); }));
  const undo = h('button', { class: 'tile undo', 'aria-label': 'Delete', onclick: () => { if (locked || !built.length) return; sfx('tap'); built.pop(); used.pop()!.disabled = false; undo.disabled = !built.length; draw(); } }, 'Undo');
  undo.disabled = true;
  const tiles = h('div', { class: 'tiles' }, ...m.tiles.map((c) => { const b = h('button', { class: 'tile', lang: 'ja', 'data-k': c[0], style: `--c1:${hue.get(c)}`, onclick: () => {
    if (locked || b.disabled) return;
    sfx('tap'); b.disabled = true; used.push(b); built.push(c); undo.disabled = false; draw();
    if (built.length < n) return;
    locked = true; const ok = m.finish(built);
    if (ok) body.classList.add('off'); else later(() => { draw(want); body.classList.add('off'); }, 900);
    low.replaceChildren(h('div', { class: 'lk-fill said' }, sent(want), h('div', { class: 'row c' }, t('lk-h c', L[id].en), sound(() => sayLine(id, voiceOf(id)), 'm', 'play'))));
  } }, h('div', { class: 'rl' }, bit(c))); return b; }), undo);
  const low = h('div', { class: 'yard' }, t('lk-q', 'Couple the words together.'), tiles);
  body.append(h('div', { class: 'land' }, raw(svg(LAND, 390, 250, '', 'preserveAspectRatio="xMidYMax slice"'), 'lk-art back'), t('lk-h', L[id].en), rail, raw('', 'track')), low);
  draw();
};

/* ---------- stones across a pond ---------- */
const FROG = '<path d="M12 62C0 74 4 82 26 80M88 62C100 74 96 82 74 80" fill="none" stroke="#3E8A45" stroke-width="10" stroke-linecap="round"/><ellipse cx="50" cy="56" rx="38" ry="27" fill="#63B24F"/><circle cx="32" cy="28" r="13" fill="#63B24F"/><circle cx="68" cy="28" r="13" fill="#63B24F"/><circle cx="32" cy="27" r="7.5" fill="#FFFCF6"/><circle cx="68" cy="27" r="7.5" fill="#FFFCF6"/><circle cx="34" cy="27" r="4" fill="#2B2520"/><circle cx="70" cy="27" r="4" fill="#2B2520"/><path d="M34 54C42 61 58 61 66 54" fill="none" stroke="#2B2520" stroke-width="3.5" stroke-linecap="round"/><ellipse cx="50" cy="70" rx="22" ry="11" fill="#CDE8A0"/>';
const lily = (x: number, y: number, s: number, c: string) => P('M0 0L34 -14A36 21 0 1 0 36 8Z', c, '', 0, `transform="translate(${x} ${y}) scale(${s})"`);
export const gap: Skins['gap'] = (m) => {
  const { run, body, id, at } = m, cs = L[id].chunks as string[][], before = cs.slice(0, at), after = cs.slice(at + 1);
  stage(body, 'pond').classList.add('quiz');
  const stone = (c: string[][], cls = '') => h('div', { class: `stone ${cls}`, lang: 'ja' }, h('div', { class: 'rl' }, ...c.map((x) => bit(x))));
  const frog = raw(svg(FROG, 100, 88), 'frog'), hole = h('div', { class: 'stone hole' }), last = after.length ? stone(after, 'b') : null, first = before.length ? stone(before, 'a') : h('div', { class: 'stone pad1' });
  first.append(frog);
  const path = h('div', { class: 'path' }, first, hole, last);
  const row = h('div', { class: 'tiles' }, ...m.tiles.map((c) => { const b = h('button', { class: 'tile', lang: 'ja', 'data-k': c[0], onclick: () => {
    if (row.classList.contains('done')) return;
    row.classList.add('done'); sfx('tap');
    const land = () => { hole.className = 'stone set'; hole.replaceChildren(h('div', { class: 'rl' }, bit(cs[at])), raw('', 'ripple')); later(() => { (last ?? hole).append(frog); frog.classList.add('hop'); }, 450); };
    if (m.right(c)) land(); else { hole.className = 'stone sink'; hole.replaceChildren(h('div', { class: 'rl' }, bit(c)), raw('', 'ripple')); later(land, 900); }
    m.finish(c);
  } }, h('div', { class: 'rl' }, bit(c))); return b; }));
  body.append(raw(svg(lily(322, 60, 1, '#4C9A6A') + lily(18, 250, .9, '#4C9A6A') + lily(352, 380, .8, '#5DAE74') + '<g opacity=".55"><path d="M0 0C10 -12 34 -12 46 0L60 -10V12L46 2C34 14 10 14 0 0Z" fill="#E5835F" transform="translate(300 180) rotate(28)"/><path d="M0 0C10 -12 34 -12 46 0L60 -10V12L46 2C34 14 10 14 0 0Z" fill="#FFFCF6" transform="translate(40 350) rotate(-20) scale(.85)"/></g>', 390, 470, '', 'preserveAspectRatio="xMidYMin slice"'), 'water'),
    path, h('div', { class: 'row c engl' }, t('lk-h c', L[id].en), sound(m.say, 's', 'play')), h('div', { class: 'lk-ask' }, t('lk-q', 'Which stone fits?'), row));
  run.footer('Next', run.next, false);
};
