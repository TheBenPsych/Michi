/** What the playful lesson cards share: a small stage with things and people that move, the line that is spoken with its words
 * lighting up, and a few drawings. Nothing here is graded, and nobody ever has to wait for a movement: every button works at once. */
import './play.css';
import { h } from '../ui';
import { playClip, speaker, stopAudio } from '../audio';
import { L } from '../data/content';
import { rl } from '../cards';
import { dress } from '../look/on';
import { moves, raw, sound, slow } from '../look/kit';
import { fig } from '../cozy/figs';
import { lend } from '../cozy/host';
import type { Fig } from '../cozy/rig';
import type { Run } from '../engine';

/** A pause between two movements; none at all when movement is switched off. */
export const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, moves() ? ms : 0));
/** The page of a playful card: its name for the styles, and what to do in one line. */
export function playPage(body: HTMLElement, name: string, ask: string) { dress('cozy'); body.classList.add('pl', `pl-${name}`); const a = h('h2', { class: 'pl-ask' }, ask); body.append(a); return a; }

/** Something on the stage. to(x, y) moves it: x = its middle, y = how far above the floor, both in hundredths of the stage's width. */
export interface Thing { el: HTMLElement; to(x: number, y: number, o?: { s?: number; r?: number; hide?: boolean; ms?: number }): Thing }
export function scene(...low: Node[]) {
  const el = h('div', { class: 'pl-sc' }, h('i', { class: 'fl' }), ...low);
  const put = (node: Element, w: number, x: number, y: number, cls = ''): Thing => {
    const box = h('div', { class: `pl-th ${cls}`, style: { width: `${w}cqw` } }, node); el.append(box);
    const me: Thing = { el: box, to(x1, y1, o = {}) { box.style.transitionDuration = o.ms === undefined ? '' : `${o.ms}ms`; box.style.transform = `translate(calc(${x1}cqw - 50%),${-y1}cqw) rotate(${o.r ?? 0}deg) scale(${o.s ?? 1})`; box.style.opacity = o.hide ? '0' : ''; return me; } };
    return me.to(x, y);
  };
  return { el, put };
}
export type Stage = ReturnType<typeof scene>;
/** Someone on the stage, `w` wide. Those who can run (Kenji) have a second drawing for it. */
export interface Actor extends Thing { fig: Fig; who: string; run(x: number, ms: number): Promise<void> }
export function actor(st: Stage, who: string, w: number, x: number, y = 3, flip = false): Actor {
  const f = fig(who, 'stand'), box = h('div', { class: `pl-ac${flip ? ' flip' : ''}` }, f), t = st.put(box, w, x, y, 'who');
  let fast: Fig | undefined;
  return Object.assign(t, { fig: f, who, async run(x1: number, ms: number) {
    if (who === 'kenji') { fast ??= fig(who, 'do'); fast.classList.add('fast'); if (!fast.isConnected) box.append(fast); box.classList.add('running'); }
    t.to(x1, y, { ms }); await wait(ms); box.classList.remove('running');
  } });
}

/** A line as text whose words light up with the voice. say() plays it; someone on the page can speak it. */
export function spoken(id: string, voice: 'f' | 'm') {
  const el = h('div', { class: 'pl-line' }, rl(id)), words = () => [...el.querySelector('.rl')!.children];
  let turn = 0, plain = false;
  const clear = () => el.classList.remove('dim');
  const say = async (slowly = false, f?: Fig, who = '') => {
    const me = ++turn; stopAudio(); clear(); if (f) lend(f, who); const had = speaker.start, ws = words(), size = L[id].chunks.map((c) => [...c[0]].length), all = size.reduce((a, b) => a + b, 0);
    speaker.start = (src, sec) => { had?.(src, sec); speaker.start = had; if (me !== turn || plain) return; ws.forEach((w) => w.classList.remove('said')); el.classList.add('dim'); let at = 0; const long = Math.max(0.4, sec - 0.7); size.forEach((n, i) => { window.setTimeout(() => me === turn && ws[i]?.classList.add('said'), (0.22 + (at / all) * long) * 1000); at += n; }); window.setTimeout(() => me === turn && clear(), sec * 1000); };
    await playClip(id, L[id].voices.includes(voice) ? voice : L[id].voices[0], slowly); if (speaker.start !== had && me === turn) speaker.start = had;
  };
  return { el, say, /** All of it at once, and no more lighting up. */ show() { plain = true; clear(); } };
}
/** Someone who asks, with what they say as sound. text() shows the words too. */
export function caller(who: string, line: string, voice: 'f' | 'm') {
  const f = fig(who, 'stand'), sp = spoken(line, voice), say = (s = false) => { f.play('hello'); void sp.say(s, f, who); }, bub = h('div', { class: 'cz-bub' }, h('div', { class: 'cz-snds' }, sound(() => say(), 'l'), slow(() => say(true), 's')));
  return { el: h('div', { class: 'pl-call' }, f, bub), fig: f, say, text() { if (!sp.el.isConnected) { sp.show(); bub.append(sp.el); } } };
}
/** The choices of a question inside a playful card. */
export function choices(opts: [string, string, string], done: (ok: boolean) => void) {
  const list = opts.map((t, i) => ({ t, ok: !i })); for (let i = 2; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
  let over = false; const box = h('div', { class: 'cz-opts one pl-opts' }, ...list.map((o) => { const b = h('button', { class: 'opt', onclick: () => { if (over || b.classList.contains('no')) return; b.classList.add(o.ok ? 'ok' : 'no'); if (o.ok) over = true; done(o.ok); } }, o.t); return b; }));
  return box;
}
/** Not right yet: say why, and let the learner try again on the same page. */
export const again = (run: Run, title: string, msg: string | Node, label: string, back: () => void) => run.tell(false, msg, title, [label, back]);

/* ---------- drawings ---------- */
const S = (box: string, s: string, cls = '') => raw(`<svg viewBox="${box}" aria-hidden="true">${s}</svg>`, cls);
export const umbrella = (c: string, dark: string) => S('0 0 200 200', `<g class="shut"><path d="M100 30V172q0 18-16 18t-16-16" fill="none" stroke="#5C7385" stroke-width="9" stroke-linecap="round"/><path d="M100 24L122 150Q100 162 78 150Z" fill="${c}"/><path d="M100 24L122 150Q110 156 100 156Z" fill="${dark}"/></g><g class="open"><path d="M100 60V172q0 18-16 18t-16-16" fill="none" stroke="#5C7385" stroke-width="9" stroke-linecap="round"/><path d="M6 96Q14 18 100 14Q186 18 194 96Q178 80 162 96Q146 80 131 96Q116 80 100 96Q84 80 69 96Q54 80 38 96Q22 80 6 96Z" fill="${c}"/><path d="M100 14Q186 18 194 96Q178 80 162 96Q146 80 131 96Q128 40 100 14Z" fill="${dark}"/><path d="M100 4V16" stroke="#5C7385" stroke-width="8" stroke-linecap="round"/></g>`, 'umb');
export const cakeOn = (c: string) => S('0 0 160 150', `<path d="M20 126H140L132 142H28Z" fill="#9FB6C4"/><ellipse cx="80" cy="124" rx="70" ry="12" fill="#E8F1F6"/><path d="M34 70H126V112Q80 128 34 112Z" fill="#FFE2A6"/><path d="M34 88H126V98H34Z" fill="${c}"/><path d="M30 66Q30 46 80 44Q130 46 130 66V74Q122 86 112 74Q100 92 88 76Q76 90 64 76Q50 88 42 76Q30 82 30 66Z" fill="#fff"/><circle cx="80" cy="34" r="15" fill="${c}"/><path d="M80 20Q84 8 96 8" stroke="#6BBF59" stroke-width="5" fill="none" stroke-linecap="round"/>`);
export const bag = () => S('0 0 180 170', '<path d="M58 54Q58 14 90 14Q122 14 122 54" fill="none" stroke="#22508F" stroke-width="12"/><rect x="16" y="46" width="148" height="112" rx="22" fill="#3B7BE0"/><path d="M90 46H142Q164 46 164 68V136Q164 158 142 158H90Z" fill="#2F66C2"/><path d="M16 74H164V92Q128 108 90 108T16 92Z" fill="#6FA3F2"/><rect x="76" y="92" width="28" height="26" rx="7" fill="#FFD45E"/>');
/** A crab. Its eyes look where they like, and it can open its mouth. */
export const crab = () => S('-10 -20 260 200', '<g stroke="#D9503F" stroke-width="11" stroke-linecap="round" fill="none"><path d="M62 128L34 156M80 140L60 170M178 128L206 156M160 140L180 170"/><path d="M52 92Q20 84 22 54M188 92Q220 84 218 54"/></g><path d="M24 58Q-6 50 2 14Q16 22 20 34Q26 16 44 12Q50 46 24 58Z" fill="#F0705C"/><path d="M216 58Q246 50 238 14Q224 22 220 34Q214 16 196 12Q190 46 216 58Z" fill="#F0705C"/><path d="M96 66V40M144 66V40" stroke="#D9503F" stroke-width="9"/><ellipse cx="120" cy="106" rx="76" ry="48" fill="#F0705C"/><path d="M120 58Q196 60 196 106Q196 150 130 154Q176 110 120 58Z" fill="#D9503F"/><circle cx="96" cy="34" r="17" fill="#fff"/><circle cx="144" cy="34" r="17" fill="#fff"/><circle cx="92" cy="36" r="8" fill="#2A2631"/><circle cx="140" cy="36" r="8" fill="#2A2631"/><path d="M78 22H114V32Q96 26 78 34ZM126 22H162V34Q144 26 126 32Z" fill="#D9503F"/><path class="sh" d="M96 112Q118 126 140 112" fill="none" stroke="#7A2231" stroke-width="6" stroke-linecap="round"/><path class="op" d="M76 104Q120 92 164 104Q156 150 120 150Q84 150 76 104Z" fill="#7A2231"/><path class="op" d="M80 105Q120 95 160 105L156 114Q120 106 84 114Z" fill="#fff"/>', 'crab');
export const plate = () => S('0 0 200 50', '<ellipse cx="100" cy="22" rx="96" ry="18" fill="#E8F1F6"/><ellipse cx="100" cy="20" rx="66" ry="10" fill="#C9DAE4"/>');
const win = (x: number, y: number, w = 22, hh = 24) => `<rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="4" fill="#FFE9A8"/>`;
/** The four places Kenji can run to. */
export const PLACE: Record<string, () => HTMLElement> = {
  gakkou: () => S('0 0 200 170', `<path d="M70 52L100 22L130 52V160H70Z" fill="#F3F8FB"/><path d="M62 56L100 16L138 56" fill="none" stroke="#1FA38F" stroke-width="12" stroke-linejoin="round" stroke-linecap="round"/><rect x="8" y="74" width="184" height="86" rx="8" fill="#DCE9F0"/><path d="M8 74H192V88H8Z" fill="#1FA38F"/>${[22, 50, 128, 156].map((x) => win(x, 100)).join('')}<circle cx="100" cy="62" r="15" fill="#fff" stroke="#5C7385" stroke-width="5"/><path d="M100 54V62H107" stroke="#33323A" stroke-width="4" fill="none" stroke-linecap="round"/><rect x="84" y="112" width="32" height="48" rx="6" fill="#3B7BE0"/>`),
  uchi: () => S('0 0 200 170', `<rect x="34" y="76" width="132" height="84" rx="6" fill="#FFF3D9"/><path d="M12 84L100 20L188 84Z" fill="#7A57C9"/><path d="M100 20L188 84H100Z" fill="#6344AC"/>${win(50, 100, 34, 28)}<rect x="110" y="102" width="36" height="58" rx="6" fill="#1FA38F"/><circle cx="138" cy="132" r="4" fill="#FFE9A8"/>`),
  toshokan: () => S('0 0 200 170', `<path d="M14 62L100 18L186 62Z" fill="#4C6FB8"/><rect x="20" y="62" width="160" height="98" fill="#E8F1F6"/>${[30, 64, 120, 154].map((x) => `<rect x="${x}" y="68" width="16" height="84" rx="3" fill="#B9CEDB"/>`).join('')}<rect x="86" y="104" width="28" height="56" rx="5" fill="#2F4E8F"/><path d="M78 40Q90 34 100 42Q110 34 122 40V56Q110 50 100 57Q90 50 78 56Z" fill="#fff"/><rect x="12" y="152" width="176" height="10" rx="3" fill="#B9CEDB"/>`),
  depaato: () => S('0 0 200 170', `<rect x="24" y="14" width="152" height="146" rx="8" fill="#F58FB8"/><path d="M100 14H168Q176 14 176 22V160H100Z" fill="#E0709F"/>${[36, 66, 112, 142].flatMap((x) => [40, 72].map((y) => win(x, y, 22, 22))).join('')}<path d="M18 104H182V118Q170 132 157 118Q144 132 131 118Q118 132 104 118Q92 132 78 118Q66 132 52 118Q38 132 18 118Z" fill="#fff"/><rect x="74" y="128" width="52" height="32" rx="4" fill="#3A566A"/>`),
};
