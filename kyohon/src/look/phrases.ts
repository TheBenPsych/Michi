/** Set phrases: a wind chime for hearing them first, and small scenes for the moment each one belongs to. When there is
 * someone to speak to, one of the cast stands in the scene and waves back. */
import { h } from '../ui';
import { ill } from '../art';
import { sayLine } from '../audio';
import { L, phrase } from '../data/content';
import { knows } from '../store';
import type { PickCtx, Skins } from './on';
import { stage, sound, slow, t, raw, svg, P, C, R, E as El, G, M, cloud } from './kit';
import { later } from './letters';
import { ja } from './words';
import { who, who as someone, people } from './who';

const W = '#FFFCF6', INK = '#2B2520', DB = '#7B3F26', BR = '#A65A35', RED = '#E5533C', YE = '#F2B632';
const L_ = (d: string, c: string, w = 6, ex = '') => P(d, 'none', c, w, ex);
const fi = (s: string, d = 0) => `<g class="fi" style="--t:${d}s">${s}</g>`;
const steam = (xs: number[], y: number) => fi(xs.map((x, i) => L_(`M${x} ${y}C${x - 10} ${y - 12} ${x + 10} ${y - 22} ${x} ${y - 36}`, W, 6, `class="steam" style="--i:${i}"`)).join(''));
const rays = (x: number, y: number, a: number, b: number, n = 10, from = 0, span = 360) => Array.from({ length: n }, (_, i) => { const q = ((from + (span / n) * i) * Math.PI) / 180; return L_(`M${(x + a * Math.cos(q)).toFixed(1)} ${(y + a * Math.sin(q)).toFixed(1)}L${(x + b * Math.cos(q)).toFixed(1)} ${(y + b * Math.sin(q)).toFixed(1)}`, '#FFE08A', 7); }).join('');
const hills = (a: string, b: string) => P('M-40 138C40 96 118 104 180 132C250 94 340 96 430 134V1100H-40Z', a) + P('M-40 160C70 130 250 132 430 162V1100H-40Z', b);
const roofs = (wall: string, roof: string, win: string) => [[54, 128, 70], [300, 122, 82]].map(([x, y, w]) => P(`M${x - 10} ${y}L${x + w / 2} ${y - 34}L${x + w + 10} ${y}Z`, roof) + R(x, y, w, 60, wall) + R(x + 12, y + 14, 18, 18, win, 2) + R(x + w - 30, y + 14, 18, 18, win, 2)).join('');
/** One moment, 390 × 186. The part that comes alive waits for the class "go". */
const table = (y = 124) => R(-400, y, 1190, 900, BR) + R(-400, y, 1190, 8, '#C27A4C');
const WHO = '<!--who-->';
/** Who you say it to: key, x, floor, height. */
const MEETS: Record<string, [string, number, number, number]> = { ohayo: ['sato', 92, 204, 176], konnichiwa: ['tanaka', 205, 204, 180], konbanwa: ['kato', 208, 206, 190], arigato: ['fumi', 70, 172, 176], sumimasen: ['worker', 116, 196, 196], hajimemashite: ['student', 195, 180, 190], yoroshiku: ['mika', 66, 182, 184], mouichido: ['kenji', 104, 196, 186], wakarimasen: ['worker', 100, 196, 190] };
const MOMENT: Record<string, string> = {
  ohayo: R(-400, -700, 1190, 1600, '#F9C9A0') + R(-400, -700, 1190, 750, '#A9DCEF', 0, 'opacity=".55"') + M(rays(195, 112, 58, 82, 9, 190, 180) + C(195, 112, 46, '#F9B53F'), 'translate(0,44px)', 'none') + hills('#8FC48D', '#4F9A6B') + WHO + G(L_('M0 40V10H36', DB, 7) + R(20, 8, 40, 30, RED, 6) + P('M20 14C20 2 60 2 60 14V22H20Z', '#C8412D') + R(26, 24, 28, 5, W), 'translate(302 108)'),
  konnichiwa: R(-400, -700, 1190, 1600, '#9ED8F0') + M(rays(318, 40, 38, 54, 12) + C(318, 40, 29, '#FFD54F'), 'scale(.8)', 'none', '318px 40px') + M(cloud(40, 14, .9), 'none', 'translate(26px,0)') + M(cloud(176, 40, .6), 'none', 'translate(-18px,0)') + hills('#8FCB88', '#55A56E') + roofs('#FFF1D6', '#3E7FD0', '#5E7A90') + WHO,
  konbanwa: R(-400, -700, 1190, 1600, '#2B3768') + [[40, 28], [110, 54], [210, 22], [350, 88], [250, 66]].map(([x, y], i) => fi(C(x, y, 3, '#FFF3C9'), i * .1)).join('') + M(P('M300 20A30 30 0 1 0 330 68A34 34 0 0 1 300 20Z', '#FFE9A8'), 'translate(0,26px)', 'none') + hills('#25315C', '#1B2447') + roofs('#46558C', '#5E6FA8', '#33406E') + fi(R(66, 142, 18, 18, '#FFD66B', 2) + R(94, 142, 18, 18, '#FFD66B', 2) + R(312, 136, 18, 18, '#FFD66B', 2) + R(352, 136, 18, 18, '#FFD66B', 2)) + WHO,
  arigato: R(-400, -700, 1190, 1600, '#F6BFC4') + WHO + table() + El(195, 128, 74, 8, INK, 'opacity=".15"') + fi(G([[-62, -64, '#3E7FD0'], [-30, -92, YE], [34, -96, '#3F9268'], [66, -66, RED], [0, -108, '#8D6BB8']].map(([x, y, c], i) => (i % 2 ? C(+x, +y, 6, String(c)) : R(+x - 6, +y - 6, 12, 12, String(c), 2, `transform="rotate(${i * 20} ${x} ${y})"`))).join(''), 'translate(195 118)'), .15) + R(147, 70, 96, 58, '#3E7FD0', 4) + R(186, 70, 18, 58, YE) + M(R(140, 50, 110, 22, '#2F66AE', 4) + R(186, 50, 18, 22, '#D99A1C') + P('M195 50C176 24 152 28 158 42C162 52 184 52 195 50ZM195 50C214 24 238 28 232 42C228 52 206 52 195 50Z', YE), 'none', 'translate(54px,-22px) rotate(24deg)', '240px 60px'),
  sumimasen: R(-400, -700, 1190, 1600, '#BFE0D2') + R(34, 12, 134, 82, W, 4) + R(46, 24, 46, 6, '#C9BFAE', 3) + R(46, 40, 90, 6, '#E1D8C8', 3) + R(46, 56, 74, 6, '#E1D8C8', 3) + R(46, 72, 84, 6, '#E1D8C8', 3) + WHO + table(130) + fi(L_('M196 64C188 74 188 90 196 100M178 54C164 72 164 92 178 110M314 64C322 74 322 90 314 100M332 54C346 72 346 92 332 110', RED, 6)) + P('M207 124C207 92 228 76 255 76C282 76 303 92 303 124Z', YE) + L_('M222 112C224 98 232 90 242 87', '#FFE9B0', 6) + R(198, 122, 114, 12, '#5E4630', 5) + M(R(250, 60, 10, 18, '#5E4630') + R(240, 54, 30, 11, '#C8412D', 5), 'translate(0,-5px)', 'translate(0,5px)'),
  hajimemashite: R(-400, -700, 1190, 1600, '#F7DCA6') + R(136, 0, 118, 88, '#A9DCEF', 4) + P('M136 88V66C160 50 210 52 254 70V88Z', '#7FC08C') + L_('M195 0V88M136 46H254', W, 6) + WHO + table(122) + steam([112, 136], 78) + steam([254, 278], 78) + M(P('M90 88H158C158 120 146 132 124 132C102 132 90 120 90 88Z', '#3E7FD0') + El(124, 88, 34, 7, '#A9BE4E'), 'translate(-40px,0)', 'translate(18px,0)') + M(P('M232 88H300C300 120 288 132 266 132C244 132 232 120 232 88Z', RED) + El(266, 88, 34, 7, '#A9BE4E'), 'translate(40px,0)', 'translate(-18px,0)'),
  yoroshiku: R(-400, -700, 1190, 1600, '#D8CCEC') + WHO + table(120) + G(R(0, 0, 104, 64, '#EFE6D2', 5) + R(14, 14, 46, 8, '#C9BFAE', 4) + R(14, 32, 70, 5, '#DDD2BD', 3) + R(14, 44, 58, 5, '#DDD2BD', 3), 'translate(212 92) rotate(6)') + M(R(118, 74, 128, 80, W, 6) + R(118, 74, 10, 80, RED, 4) + `<text x="188" y="118" text-anchor="middle" font-family="var(--jp)" font-size="32" font-weight="700" fill="${INK}">みか</text>` + R(150, 132, 74, 5, '#D8CDB6', 3), 'translate(-70px,26px) rotate(-14deg)', 'rotate(-4deg)', '180px 110px'),
  // Someone talks too fast: the first time it is only noise
  mouichido: R(-400, -700, 1190, 1600, '#CDE5F2') + R(-400, 150, 1190, 900, '#8FBBA3') + WHO + fi([[168, 54, 62], [238, 54, 26], [168, 74, 34], [210, 74, 60], [168, 94, 74]].map(([x, y, w]) => R(x, y, w, 9, '#7D9FB3', 4)).join('')) + `<text x="318" y="38" text-anchor="middle" font-family="var(--en)" font-size="40" font-weight="700" fill="${RED}">?</text>` + who('student', 318, 196, 150),
  // A question you cannot follow
  wakarimasen: R(-400, -700, 1190, 1600, '#E4DAF2') + R(-400, 150, 1190, 900, '#A996CF') + WHO + R(212, 14, 144, 96, W, 14) + P('M226 100L196 124L250 108Z', W) + L_('M232 40C240 30 248 50 256 40S272 30 280 40S296 50 304 40S320 30 332 40M232 64C240 54 248 74 256 64S272 54 280 64S296 74 306 64M232 88C240 78 248 98 256 88S272 78 282 88', '#9FB0C0', 6) + fi(C(330, 124, 34, RED) + `<text x="330" y="141" text-anchor="middle" font-family="var(--en)" font-size="48" font-weight="700" fill="${W}">?</text>`),
};
const TINY: Record<string, string> = { mouichido: L_('M14 34A22 22 0 1 1 36 56', '#3E7FD0', 7) + P('M2 28L14 46L28 30Z', '#3E7FD0'), wakarimasen: `<text x="36" y="54" text-anchor="middle" font-family="var(--en)" font-size="60" font-weight="700" fill="${RED}">?</text>`, ohayo: rays(36, 40, 22, 31, 7, 190, 180) + C(36, 42, 16, '#F9B53F') + R(0, 44, 72, 20, '#DCEFF8') + L_('M8 45H64', '#5FA877', 5), konnichiwa: rays(36, 32, 21, 30, 10) + C(36, 32, 15, '#F9B53F'), konbanwa: P('M38 8A24 24 0 1 0 60 44A26 26 0 0 1 38 8Z', '#5A6BB0'), arigato: R(14, 26, 44, 30, '#3E7FD0', 3) + R(10, 18, 52, 11, '#2F66AE', 3) + R(31, 18, 10, 38, YE) + P('M36 18C26 4 14 8 18 14C22 19 32 19 36 18ZM36 18C46 4 58 8 54 14C50 19 40 19 36 18Z', YE), sumimasen: P('M12 46C12 26 22 16 36 16C50 16 60 26 60 46Z', YE) + R(8, 46, 56, 7, '#5E4630', 3) + R(29, 6, 14, 7, RED, 3), hajimemashite: P('M4 24H34C34 42 28 48 19 48C10 48 4 42 4 24Z', '#3E7FD0') + P('M38 24H68C68 42 62 48 53 48C44 48 38 42 38 24Z', RED), yoroshiku: R(8, 14, 56, 36, W, 4) + R(8, 14, 6, 36, RED, 2) + L_('M22 27H52M22 38H44', '#8FC4E0', 4) };
export const moment = (id: string, met = false) => (MOMENT[id] ? people(raw(svg(MOMENT[id].replace(WHO, met && MEETS[id] ? someone(...MEETS[id]) : ''), 390, 186, '', ''), 'lk-art moment')) : null);
const roma = (id: string) => L[id].chunks.map((c) => c[1]).join(' ');

/* ---------- a wind chime: hear it first ---------- */
const leaf = (x: number, y: number, r: number, c = '#5FA877') => P('M0 0C14 -20 48 -22 66 0C48 18 14 18 0 0Z', c, '', 0, `transform="translate(${x} ${y}) rotate(${r})"`);
const strip = (id: string) => { const ks = [...L[id].ja], z = Math.min(40, 262 / ks.length), y0 = 170 + (300 - z * ks.length) / 2;
  const paper = (c: string) => R(159, 160, 72, 300, c, 4);
  return M(paper('#DCEFF8') + Array.from({ length: 5 }, (_, i) => L_(`M159 ${316 + i * 32}Q177 ${300 + i * 32} 195 ${316 + i * 32}T231 ${316 + i * 32}`, '#8FC4E0', 5)).join('') + G(TINY[id] ?? '', 'translate(159 196)'), 'none', 'scaleX(0)', '195px 300px', 'front')
    + M(paper(W) + ks.map((k, i) => `<text x="195" y="${(y0 + z * (i + .5)).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="var(--jp)" font-weight="700" font-size="${(z * .86).toFixed(1)}" fill="${knows(k) ? INK : '#8D8273'}">${k}</text>`).join(''), 'scaleX(0)', 'none', '195px 300px', 'back'); };
const DOME = `<path d="M195 -40V28" stroke="${DB}" stroke-width="4"/><path d="M195 112V164" stroke="${DB}" stroke-width="3"/><path d="M129 102C125 50 157 26 195 26C233 26 265 50 261 102C257 114 133 114 129 102Z" fill="#F4FCFF"/><path d="M129 102C131 94 259 94 261 102C257 114 133 114 129 102Z" fill="#9BD3EA"/><path d="M167 70C177 54 203 54 213 68L229 56V82L213 72C203 86 177 86 167 70Z" fill="${RED}"/><circle cx="179" cy="67" r="3" fill="${INK}"/><path d="M149 54C153 46 159 40 167 38" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><circle cx="195" cy="126" r="9" fill="${YE}"/>`;
const RING = '<g class="ringing" fill="none" stroke="#FFFCF6" stroke-width="6" stroke-linecap="round"><path d="M100 60C92 78 92 98 100 116M78 46C64 72 64 104 78 130M290 60C298 78 298 98 290 116M312 46C326 72 326 104 312 130"/></g>';
export const hear: Skins['hear'] = (run, body, id) => {
  if (!MOMENT[id]) return false;
  stage(body, 'chime');
  const p = phrase(id), chime = raw(svg(R(-1200, -20, 2790, 26, DB) + leaf(330, 40, 120) + leaf(372, 26, 150, '#7FC08C') + leaf(360, 84, 130) + leaf(14, 24, 40, '#7FC08C') + leaf(-8, 58, 20) + RING + `<g class="breeze">${DOME}${strip(id)}</g>`, 390, 470, '', 'preserveAspectRatio="xMidYMin meet"'), 'lk-art chime');
  const btns = h('div', { class: 'row c' }, sound(() => sayLine(id), 'l'), slow(() => sayLine(id, 'f', true), 'm'));
  const low = h('div', { class: 'low' }, t('lk-ey c', p.when), btns, t('lk-hint', 'Just listen. Play it as often as you like.'));
  body.append(chime, low);
  const show = () => {
    if (body.classList.contains('shown')) return;
    body.classList.add('shown'); chime.classList.add('go'); chime.onclick = null;
    low.replaceChildren(ja(id, 'line'), t('lk-h c', L[id].en), t('lk-ey c', p.when), btns, t('lk-hint', 'Now say it aloud.')); sayLine(id); run.footer('I said it', run.next);
  };
  chime.onclick = show; run.footer('Show me the words', show);
  sayLine(id);
  return true;
};

/* ---------- the right moment ---------- */
export const bubble = (...kids: (Node | null)[]) => h('div', { class: 'bubble' }, ...kids, raw(svg(P('M0 0H36L10 28Z', 'var(--raise)'), 36, 28), 'tail'));
const words = (id: string) => bubble(ja(id, 'line'), t('lk-b c', L[id].en));
function when(c: PickCtx, id: string) {
  const { body, spec } = c;
  stage(body, 'moment').classList.add('quiz');
  const bands = h('div', { class: 'opts bands' }, ...c.opts.map((o) => { const x = o.id!, p = phrase(x), b = h('button', { class: 'opt', onclick: () => {
    if (bands.classList.contains('done')) return;
    bands.classList.add('done'); const right = [...bands.children][c.opts.findIndex((y) => y.ok)]; right.classList.add('ok'); if (!o.ok) b.classList.add('no');
    top.replaceWith(words(id)); const m = moment(o.ok ? x : id, true); if (m) right.querySelector('.moment')?.replaceWith(m); later(() => m?.classList.add('go'), 350);
    c.answer(o, { title: o.ok ? 'Right. This is the moment.' : `This one is for: ${p2.when.toLowerCase()}.`, msg: o.ok ? `${roma(id)[0].toUpperCase() + roma(id).slice(1)}: ${L[id].en}.` : `That was ${roma(id)}.` });
  } }, moment(x) ?? ill(p.scene), h('span', { class: 'cap' }, p.when)); return b; }));
  const p2 = phrase(id), top = bubble(h('div', { class: 'row c' }, sound(() => spec.audio?.(), 'l'), slow(() => sayLine(id, 'f', true), 'm')));
  body.append(top, t('lk-q', 'When would you say this?'), bands); spec.audio?.();
}
function which(c: PickCtx, id: string) {
  const { body } = c, p = phrase(id), pic = moment(id, true); if (!pic) return false;
  stage(body, 'moment').classList.add('quiz', 'which');
  const grid = h('div', { class: 'opts one' }, ...c.opts.map((o) => { const b = h('button', { class: 'opt', onclick: () => {
    if (grid.classList.contains('done')) return;
    grid.classList.add('done'); b.classList.add(o.ok ? 'ok' : 'no'); body.prepend(words(id)); later(() => pic.classList.add('go'), 350); sayLine(id);
    c.answer(o, { title: o.ok ? 'Just the right thing to say.' : undefined, msg: o.ok ? `${roma(id)[0].toUpperCase() + roma(id).slice(1)}: ${L[id].en}.` : `Here you would say ${roma(id)}.` });
  } }, o.label ?? ''); return b; }));
  body.append(h('div', { class: 'view1' }, pic), h('div', { class: 'lk-ask' }, t('lk-h c', p.cue), grid));
}

/* ---------- gozaimasu is the ribbon ---------- */
const BOX = (ribbon: boolean, c = '#3E7FD0', d = '#2F66AE') => R(20, 62, 120, 78, c, 5) + R(12, 44, 136, 26, d, 5) + (ribbon ? `<g class="pop">${R(70, 44, 20, 96, YE)}${R(70, 44, 20, 26, '#D99A1C')}${P('M80 44C56 10 24 16 32 32C38 46 66 46 80 44ZM80 44C104 10 136 16 128 32C122 46 94 46 80 44Z', YE)}${C(80, 42, 8, '#D99A1C')}</g>` : '');
function polite(c: PickCtx) {
  const { run, body, spec } = c, gift = (r: boolean, big: string, who: string) => h('div', { class: 'gift' }, raw(svg(BOX(r), 160, 146), 'lk-art'), t('lk-h c', big), t('lk-sub c', who));
  stage(body, 'ribbon', 'rose');
  body.append(t('lk-h px c', 'Gozaimasu is the ribbon.'), h('div', { class: 'gifts' }, gift(false, 'Arigatō', 'to a friend'), gift(true, 'Arigatō gozaimasu', 'to anyone, always polite')), t('lk-hint', 'Ohayō works the same way: add gozaimasu when you want to be polite. When you are not sure, add it.'));
  run.footer('Try it', () => {
    stage(body, 'ribbon', 'rose').classList.add('quiz');
    const door = raw(svg(R(-60, 150, 420, 60, 'var(--ground)') + R(70, 6, 160, 146, '#FFF1D6') + R(82, 16, 136, 136, '#A9DCEF') + cloud(92, 30, .5) + M(R(82, 16, 136, 136, DB, 3) + R(98, 32, 104, 46, BR, 3) + R(98, 90, 104, 48, BR, 3) + C(204, 86, 6, YE), 'none', 'scaleX(.22)', '82px 80px') + El(150, 156, 90, 8, INK, 'opacity=".14"'), 300, 180), 'lk-art door');
    const grid = h('div', { class: 'opts one' }, ...c.opts.map((o) => { const b = h('button', { class: 'opt', onclick: () => {
      if (grid.classList.contains('done')) return;
      grid.classList.add('done'); b.classList.add(o.ok ? 'ok' : 'no');
      body.append(h('div', { class: 'gifts one' }, gift(true, 'Arigatō gozaimasu', 'Thank you, politely')));
      c.answer(o, { title: o.ok ? 'Right, with the ribbon.' : 'Add the ribbon here.', msg: o.ok ? 'With a stranger, use the polite form.' : 'With a stranger the polite form is safer: Arigatō gozaimasu.' });
    } }, o.label ?? ''); return b; }));
    body.append(door, h('div', { class: 'lk-ask' }, t('lk-h c', spec.prompt), grid)); later(() => door.classList.add('go'), 500);
  });
}
export const pickPhrases: Record<string, (c: PickCtx, k: string) => boolean | void> = { when, which, polite };
