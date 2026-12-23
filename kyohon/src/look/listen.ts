/** Listening: two lit windows across a street at night. Only listen first; the words come after. */
import { h } from '../ui';
import { sayLine } from '../audio';
import { L } from '../data/content';
import type { PickCtx, Skins } from './on';
import { stage, sound, slow, t, raw, svg, P, C, R, G } from './kit';
import { ja } from './words';
import { who, castOf, people } from './who';
import type { CastEl } from '../cast';

type Line = [string, 'f' | 'm', string];
const CAT = '<path d="M16 86V62C16 50 22 44 24 38L22 24L32 31H42L52 24L50 38C54 46 60 54 60 66V86Z" fill="#2B2520"/><path d="M60 82C74 84 76 66 70 58" fill="none" stroke="#2B2520" stroke-width="6" stroke-linecap="round"/>';
const POT = '<path d="M20 62H56L52 86H24Z" fill="#C8412D"/><path d="M38 62C36 46 24 42 18 30C32 30 38 40 38 48C38 34 46 26 58 24C58 40 46 48 38 62Z" fill="#3F9268"/>';
const win = (x: number, y: number, w: number, hh: number, on = '', inner = '') => G(R(0, 0, w, hh, '#2C3A66', 4) + (on ? R(0, 0, w, hh, '#F7C65B', 4, `class="lamp-${on}"`) + inner : '') + (inner.startsWith('<svg') ? `<rect x="-2" y="-2" width="${w + 4}" height="${hh + 4}" rx="5" fill="none" stroke="#8A5A2A" stroke-width="5"/>` : P(`M${w / 2} 0V${hh}M0 ${hh * .42}H${w}`, 'none', on ? '#8A5A2A' : '#3D4C7D', 4)) + R(-5, hh, w + 10, 8, '#7C89B5', 2), `translate(${x} ${y})`);
/** The two lit windows, bigger when someone of the story stands in them. */
const lit = (x: number, y: number, on: string, name: string, plain: string) => { const k = castOf(name); return k ? win(x - 9, y - 8, 102, 104, on, `<svg width="102" height="104" style="overflow:hidden"><g class="in-${on}">${who(k, 51, k === 'kato' ? 296 : 184, k === 'kato' ? 300 : 178)}</g></svg>`) : win(x, y, 84, 92, on, plain); };
const STARS = [[24, 40, 2.5], [222, 20, 2], [196, 110, 2.5], [214, 72, 2], [262, 60, 2.5], [120, 90, 2], [60, 110, 2]].map(([x, y, r]) => C(x, y, r, '#FFFCF6')).join('');
const talk = (cls: string, d: string) => `<path class="said-${cls}" d="${d}" fill="none" stroke="#F7C65B" stroke-width="6" stroke-linecap="round"/>`;
const town = (a: string, b: string) => STARS + P('M330 14A30 30 0 1 0 352 64A36 36 0 0 1 330 14Z', '#FFE9A8') + R(-1200, 178, 1376, 900, '#46558C') + R(-1210, 166, 1394, 18, '#5E6FA8') + R(214, 128, 1376, 900, '#54447F') + R(206, 116, 1390, 18, '#6F5DA0') + R(176, 184, 38, 900, '#141D3A')
  + win(24, 206, 56, 62) + win(98, 206, 56, 62) + lit(46, 302, 'a', a, CAT) + win(24, 430, 56, 62) + win(98, 430, 56, 62) + win(238, 158, 56, 62) + win(312, 158, 56, 62) + lit(260, 252, 'b', b, POT) + win(238, 384, 56, 62) + win(312, 384, 56, 62) + win(238, 480, 56, 62) + win(312, 480, 56, 62) + win(24, 530, 56, 62) + win(98, 530, 56, 62)
  + talk('a', 'M150 322C158 334 158 350 150 362M164 310C178 330 178 354 164 374') + talk('b', 'M248 272C240 284 240 300 248 312M232 260C218 280 218 304 232 324');
const top = (a: string, b: string) => STARS + R(-1200, 20, 1350, 500, '#46558C') + R(-1210, 10, 1368, 16, '#5E6FA8') + R(240, 20, 1350, 500, '#54447F') + R(232, 10, 1360, 16, '#6F5DA0') + lit(32, 44, 'a', a, CAT) + lit(274, 44, 'b', b, POT) + talk('a', 'M130 74C138 84 138 98 130 108M146 62C158 80 158 102 146 120') + talk('b', 'M260 74C252 84 252 98 260 108M244 62C232 80 232 102 244 120');
/** The first speaker lives on the left. */
const side = (lines: Line[], who: string) => (who === lines[0][0] ? 'a' : 'b');
/** Light a window; whoever stands in it starts to talk. */
const speak = (body: HTMLElement, w: string) => { body.dataset.said = w; body.querySelector<CastEl>(`.in-${w} .cast`)?.play('talk'); };
/** Play every line and light the window of whoever speaks. */
async function playAll(body: HTMLElement, lines: Line[], slowly = false) {
  const turn = `${Date.now()}`; body.dataset.turn = turn;
  for (const [name, v, id] of lines) { if (!body.isConnected || body.dataset.turn !== turn) return; speak(body, side(lines, name)); await sayLine(id, v, slowly); }
  if (body.dataset.turn === turn) delete body.dataset.said;
}
const says = (body: HTMLElement, lines: Line[]) => lines.map(([name, v, id], i) => h('div', { class: `say ${side(lines, name)}`, style: `--i:${i}` }, h('div', { class: 'g' }, h('small', null, name), ja(id, 'line'), h('p', { class: 'lk-sub' }, L[id].en)), sound(() => { playAll(body, [[name, v, id]].map((x) => x as Line)); speak(body, side(lines, name)); }, 's', 'play')));
const street = (full: boolean, lines: Line[]) => { const a = lines[0][0], b = lines.find((l) => l[0] !== a)?.[0] ?? ''; return people(raw(svg((full ? town : top)(a, b), 390, full ? 480 : 170), `lk-art street${full ? '' : ' top'}`)); };
export const dialogue: Skins['dialogue'] = (run, body, title, lines) => {
  const names = [...new Set(lines.map((l) => l[0]))];
  stage(body, 'street', 'night'); body.dataset.said = '';
  body.append(h('div', { class: 'who1' }, t('lk-h', title), t('lk-sub', names.length > 1 ? `Left window: ${names[0]}. Right window: ${names[1]}.` : `${names[0]} is talking.`)), street(true, lines),
    h('div', { class: 'deck' }, sound(() => { playAll(body, lines); }, 'l'), slow(() => { playAll(body, lines, true); }, 'm'), t('lk-b g', 'Listen once without any words.')));
  playAll(body, lines);
  run.footer('Show me the words', () => {
    stage(body, 'street', 'night');
    body.append(street(false, lines), h('div', { class: 'chat' }, ...says(body, lines), h('div', { class: 'row c' }, sound(() => { playAll(body, lines); }, 'm'), t('lk-b', lines.length > 1 ? 'Play it all again' : 'Play it again'))));
    playAll(body, lines); run.footer('Next', run.next);
  });
};
/** Listen without reading, then say what was said. The words appear once the question is answered. */
function listenq(c: PickCtx) {
  const { body, spec } = c, lines = spec.talk?.lines; if (!lines) return false;
  stage(body, 'street', 'night').classList.add('quiz', 'ask');
  const grid = h('div', { class: 'opts one' }, ...c.opts.map((o) => { const b = h('button', { class: 'opt', onclick: () => {
    if (grid.classList.contains('done')) return;
    grid.classList.add('done'); b.classList.add(o.ok ? 'ok' : 'no'); body.append(h('div', { class: 'chat' }, ...says(body, lines)));
    c.answer(o, { title: o.ok ? 'You heard it right.' : undefined, msg: spec.opts.find((x) => x.ok)!.label });
  } }, o.label ?? ''); return b; }));
  body.append(street(false, lines), h('div', { class: 'lk-ask' }, h('div', { class: 'askrow' }, sound(() => { playAll(body, lines); }, 'l'), slow(() => { playAll(body, lines, true); }, 'm'), t('lk-b g', spec.talk!.ask)), grid));
  playAll(body, lines);
}
export const pickListen: Record<string, (c: PickCtx, k: string) => boolean | void> = { listenq };
