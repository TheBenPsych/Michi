/** Screens that come back at the end of every chapter: reading a note on the wall, a question from the teacher, your own talk, the diary,
 * writing, a conversation in a real place, changed roles, lines on strips of paper, a lifebuoy for when you are lost, and a typewriter.
 * scene() only sets the picture and the colours; the card adds its own parts below it. */
import { h } from '../ui';
import { L } from '../data/content';
import { rl } from '../cards';
import type { CastEl } from '../cast';
import type { PickCtx, Skins, SceneInfo } from './on';
import { stage, sound, t, raw, svg, P, C, R, E as El, G, M, cloud } from './kit';
import { INK, W, RED, RD, BR, DB, BL, YE, GR, GL, ST, SK, L as line, fi } from './pieces';
import { bubble } from './phrases';
import { who, castOf, people } from './who';
import { placeWith } from './ends';
import { classroom } from './speak';

const wide = (inner: string, w: number, hh: number, cls = '') => people(raw(svg(inner, w, hh, '', 'preserveAspectRatio="xMidYMax meet"'), `lk-art ${cls}`));
const view = (pic: HTMLElement, cls = '') => h('div', { class: `view1 ${cls}` }, pic);
const talk = (pic: Element) => pic.querySelector<CastEl>('.cast')?.play('talk');

/* ---------- a note on the class wall ---------- */
/** Who wrote each short text, for the photo beside it. */
const BY: Record<string, string> = { r_aya: 'aya', r_kato: 'kato', r_sato: 'sato', r_mika: 'mika' };
const TINT: Record<string, string> = { aya: '#F6BFC4', kato: SK, sato: '#CDE5C9', mika: '#F9D99A' };
const photo = (id: string) => { const k = BY[id]; return k ? people(raw(svg(R(0, 0, 96, 96, TINT[k]) + who(k, 48, k === 'kato' ? 250 : 178, k === 'kato' ? 262 : 172), 96, 96), 'photo')) : null; };
function passage(c: PickCtx, key: string) {
  const { body, spec } = c, ids = key.split(',');
  stage(body, 'wall1').classList.add('quiz', ids.length > 1 ? 'many' : 'one1');
  const grid = h('div', { class: 'opts one' }, ...c.opts.map((o) => { const b = h('button', { class: 'opt', onclick: () => {
    if (grid.classList.contains('done')) return;
    grid.classList.add('done'); b.classList.add(o.ok ? 'ok' : 'no');
    papers.forEach((p, i) => p.lastElementChild!.append(t('lk-sub en1', L[ids[i]].en))); c.answer(o);
  } }, o.label ?? ''); return b; }));
  const papers = ids.map((id, i) => h('div', { class: 'note1', style: `--r:${[-1.2, .8, -.6][i % 3]}deg` }, photo(id), h('div', { class: 'g' }, rl(id))));
  body.append(h('div', { class: 'cork' }, ...papers), h('div', { class: 'lk-ask' }, t('lk-h', spec.prompt.replace(/^Read it\. /, '')), grid));
}
/** The teacher asks, and you answer aloud before you tap. */
function aloud(c: PickCtx) {
  const { body, spec } = c;
  stage(body, 'aloud').classList.add('quiz');
  const pic = wide(classroom('kato'), 390, 186), play = () => { talk(pic); spec.audio?.(); };
  const grid = h('div', { class: 'opts one' }, ...c.opts.map((o) => { const b = h('button', { class: 'opt', onclick: () => {
    if (grid.classList.contains('done')) return;
    grid.classList.add('done'); b.classList.add(o.ok ? 'ok' : 'no'); (grid.children[c.opts.findIndex((x) => x.ok)] as HTMLElement).classList.add('ok'); c.answer(o);
  } }, h('span', { class: 'jp', lang: 'ja' }, o.jp ?? o.label ?? '')); return b; }));
  body.append(bubble(h('div', { class: 'they' }, sound(play, 'm'), h('p', { class: 'lk-b g' }, spec.prompt.replace(/^Answer out loud, then tap\. /, '')))), view(pic), h('div', { class: 'lk-ask' }, t('lk-sub c', 'Say your answer out loud. Then tap it.'), grid));
  setTimeout(play, 200);
}
export const pickScenes: Record<string, (c: PickCtx, k: string) => boolean | void> = { passage, aloud };

/* ---------- pictures for the other cards ---------- */
/** The strangers of the conversations, by their job. */
const JOB: [RegExp, string][] = [[/assistant|clerk|staff|waiter|stallholder|cashier|officer|driver|guide/i, 'worker'], [/doctor/i, 'mori'], [/friend/i, 'aya'], [/student/i, 'student'], [/neighbo/i, 'sakura']];
const faceOf = (name = '') => castOf(name) || JOB.find(([r]) => r.test(name))?.[1] || 'student';
const badge = (x: number, y: number, s: string, c: string) => G(line('M-26 -44L0 -20L26 -44', c, 6) + R(-58, -20, 116, 60, W, 9) + R(-58, -20, 116, 16, c, 7) + `<text x="0" y="26" text-anchor="middle" font-family="var(--en)" font-size="${s.length > 9 ? 13 : 20}" font-weight="700" fill="${INK}">${s}</text>`, `translate(${x} ${y})`);
const keys = (y: number, n: number, x0: number) => Array.from({ length: n }, (_, i) => C(x0 + i * 30, y, 11, '#2B2520') + C(x0 + i * 30, y - 2, 9.5, W)).join('');
const PIC: Record<string, (i: SceneInfo) => HTMLElement> = {
  // Your classmates, ready to listen, and a microphone for you
  talk1: () => wide(R(-600, -500, 1590, 1100, '#D9CDEE') + R(-600, 150, 1590, 500, '#B9A5DB') + who('mika', 84, 196, 150) + who('aya', 306, 196, 150) + who('kenji', 158, 200, 164) + who('student', 234, 198, 156) + R(-600, 190, 1590, 300, '#8D78B8') + R(191, 128, 8, 90, INK, 3) + R(178, 96, 34, 44, ST, 17) + line('M184 110H206M184 120H206', '#9FB3BE', 3), 390, 200),
  // Mika at her desk in the evening
  diary: () => wide(R(-600, -500, 1590, 1100, '#3E4A7C') + R(238, -10, 116, 100, W, 4) + R(246, -2, 100, 84, '#1F2851', 2) + P('M300 14A20 20 0 1 0 322 46A24 24 0 0 1 300 14Z', '#FFE9A8') + C(266, 26, 2.5, W) + C(332, 66, 2.5, W) + `<path d="M60 60L-10 176H150L88 60Z" fill="#FFE9A8" opacity=".22"/>` + who('mika', 190, 216, 190) + R(-600, 156, 1590, 400, '#8C4F2C') + R(-600, 156, 1590, 8, '#A9653C') + line('M36 156V112L70 66', INK, 7) + P('M54 74L82 44L106 74Z', RED) + El(36, 158, 28, 7, INK) + G(R(-46, -8, 92, 10, W, 2) + line('M-46 -8H46', '#C9BFAE', 2) + G(P('M0 0L6 -40L16 -39L10 1L4 10Z', YE), 'translate(30 -12) rotate(24)'), 'translate(196 162)'), 390, 180),
  // A place of the chapter, with someone in it who wants to talk
  meet: ({ ch = 0, who: name }) => { const k = faceOf(name); return people(placeWith(ch, El(196, 398, 74, 9, INK, 'opacity=".18"') + who(k, 196, 402, k === 'kato' ? 250 : 222))); },
  // Your name badge and theirs change sides
  swap: ({ who: name = '' }) => { const k = faceOf(name); return wide(G(R(-600, -500, 1590, 1100, '#CFE6DC') + R(-600, 214, 1590, 500, '#8CBF9F') + El(120, 226, 66, 8, INK, 'opacity=".14"') + El(276, 226, 66, 8, INK, 'opacity=".14"') + who(k, 120, 228, k === 'kato' ? 214 : 196) + who(k === 'student' ? 'mika' : 'student', 276, 228, 196) + `<g class="go">${line('M150 12C174 -10 218 -10 240 12', INK, 6) + P('M250 24L228 17L244 1Z', INK) + line('M150 34C174 14 218 14 240 34', RED, 6) + P('M140 45L162 39L146 23Z', RED)}</g>` + badge(120, 176, 'You', RED) + badge(276, 176, name.replace(/^the /, '').replace(/^./, (x) => x.toUpperCase()).slice(0, 14), BL), 'translate(0 24)'), 390, 264); },
  // On stage as the other person, with the one who usually is you listening
  mask: ({ who: name = '' }) => { const k = faceOf(name); return wide(R(-600, -500, 1590, 1100, '#5B2B4C') + P('M-600 -500H390V-500H990V24H-600Z', '#7A3A5E') + P('M128 -500L52 206H188L150 -500Z', '#FFE9A8', '', 0, 'opacity=".28"') + R(-600, 196, 1590, 500, '#A65A35') + R(-600, 196, 1590, 8, '#C27A4C') + El(120, 214, 66, 8, INK, 'opacity=".2"') + El(284, 214, 54, 7, INK, 'opacity=".2"') + who(k, 120, 216, k === 'kato' ? 200 : 184) + who(k === 'student' ? 'mika' : 'student', 284, 216, 164), 390, 236); },
  // Lost for words: someone throws you a ring
  buoy: () => wide(R(-600, -500, 1590, 1100, '#BFE3F0') + cloud(38, 16, .8) + cloud(262, 34, .6) + `<g class="bobs">${C(195, 124, 78, W) + [20, 110, 200, 290].map((a) => `<path d="M195 46A78 78 0 0 1 ${(195 + 78 * Math.sin(.85)).toFixed(1)} ${(124 - 78 * Math.cos(.85)).toFixed(1)}L${(195 + 40 * Math.sin(.85)).toFixed(1)} ${(124 - 40 * Math.cos(.85)).toFixed(1)}A40 40 0 0 0 195 84Z" fill="${RED}" transform="rotate(${a} 195 124)"/>`).join('') + C(195, 124, 40, '#BFE3F0') + line('M273 124C320 96 350 60 420 40', '#E9D9A8', 7)}</g>` + P('M-600 168Q-580 152 -560 168' + Array.from({ length: 40 }, () => 't40 0').join('') + 'V700H-600Z', '#4F9CC9') + P('M-600 196Q-580 182 -560 196' + Array.from({ length: 40 }, () => 't40 0').join('') + 'V700H-600Z', '#3B7FAE'), 390, 236),
  typer: () => wide(P('M40 62H350L378 178H12Z', '#2F7468') + P('M12 178H378L384 206H6Z', '#1F5F4A') + R(20, 28, 350, 40, '#3F8F80', 12) + R(0, 38, 26, 20, INK, 6) + R(364, 38, 26, 20, INK, 6) + R(56, 20, 278, 16, INK, 7) + keys(92, 9, 75) + keys(120, 10, 60) + keys(148, 11, 45) + R(118, 164, 154, 14, W, 7), 390, 206),
};
/** Set the picture and the colours of a card that keeps its own parts. False when there is no look for it. */
export const scene: Skins['scene'] = (body, kind, info = {}) => {
  stage(body, kind);
  const pic = PIC[kind]?.(info); if (!pic) return true;
  body.append(view(pic)); if (kind === 'meet') setTimeout(() => talk(pic), 300);
  return true;
};
