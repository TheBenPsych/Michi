/** Speaking: someone of the cast stands there and waits for you. A greeting scene or the classroom for saying things, a wall
 * with a shadow for speaking along, a paper theatre for talking about a picture, and two little stairs for the tune of a word. */
import { h, ic } from '../ui';
import { sayLine } from '../audio';
import { L } from '../data/content';
import { PITCH, highs } from '../pitch';
import type { Skins } from './on';
import type { CastEl } from '../cast';
import { stage, sound, t, raw, svg, P, C, R, E as El, G, cloud } from './kit';
import { ja, picOf } from './words';
import { ART } from './art';
import { bubble, moment } from './phrases';
import { who, castOf, people } from './who';

const W = '#FFFCF6', DB = '#7B3F26', YE = '#F2B632', RED = '#E5533C';
const cast = (el: Element, sel = '') => el.querySelector<CastEl>(`${sel} .cast`);

/* ---------- say it ---------- */
const CLASS = R(-400, -700, 1190, 900, '#F7DCA6') + R(-400, 148, 1190, 900, '#C98B57') + R(-400, 142, 1190, 8, '#A65A35') + R(20, -4, 134, 92, DB, 5) + R(28, 4, 118, 76, '#2F6B4F', 3) + R(40, 86, 40, 6, W, 2)
  + C(66, 40, 14, 'none', `stroke="${W}" stroke-width="4"`) + P('M66 18V12M66 68V62M44 40H38M94 40H88M50 24L46 20M82 24L86 20M50 56L46 60M82 56L86 60', 'none', W, 4) + P('M108 60C108 40 128 40 128 60M118 60V44', 'none', W, 4)
  + R(290, -4, 96, 96, W, 4) + R(297, 3, 82, 82, '#A9DCEF', 2) + cloud(302, 18, .5) + P('M338 3V85M297 44H379', 'none', W, 5);
/** The classroom with someone of the cast in it. */
export const classroom = (key: string) => CLASS + El(206, 200, 52, 7, '#2B2520', 'opacity=".16"') + who(key, 206, 202, key === 'kato' ? 196 : 182);
/** Who listens when a sentence has no partner of its own. */
const LISTENS: Record<string, string> = { s_onamae: 'student', s_gaku_ka: 'student' };
export const say: Skins['say'] = (body, s) => {
  stage(body, 'say');
  const name = s.partner?.who ?? '', key = castOf(name) || LISTENS[s.id] || 'kato';
  const pic = moment(s.id, true) ?? people(raw(svg(classroom(key), 390, 186, '', ''), 'lk-art moment'));
  if (s.partner) body.append(bubble(h('div', { class: 'they' }, h('div', { class: 'g' }, h('small', null, name), ja(s.partner.id, 'line'), t('lk-sub', L[s.partner.id].en)), sound(() => { cast(pic)?.play('talk'); sayLine(s.partner!.id, key === 'tanaka' || key === 'mika' ? 'f' : name === 'Neighbour' ? 'f' : 'm'); }, 's', 'play'))));
  body.append(h('div', { class: 'view1' }, pic), t('lk-h c cue', s.cue));
  if (s.partner) setTimeout(() => cast(pic)?.play('talk'), 200);
  return () => pic.classList.add('go');
};

/* ---------- speak along: be the shadow ---------- */
export const shadow: Skins['shadow'] = (body, voice, p) => {
  stage(body, 'shadow');
  const key = voice === 'f' ? 'mika' : 'kato', her = voice === 'f' ? 'her' : 'him';
  const bricks = [[230, 4], [320, 80], [40, 110], [-60, 60], [420, 30]].map(([x, y]) => R(x, y, 74, 32, '#FADBB4', 3)).join('');
  const pic = people(raw(svg(R(-600, -500, 1590, 1100, '#F8CF9E') + bricks + C(48, 40, 34, '#FFE3A1') + R(-600, 214, 1590, 400, '#C98B57') + `<g class="shade">${who(key, 252, 224, 206)}</g>` + El(150, 232, 48, 7, '#2B1810', 'opacity=".25"') + `<g class="real">${who(key, 150, 234, 190)}</g>`, 390, 260, '', ''), 'lk-art alley'));
  p.along[0].textContent = `Speak with ${her}`; p.along[0].className = 'btn'; if (p.along[1]) { p.along[1].className = 'play lk-p slow m'; p.along[1].setAttribute('aria-label', 'Speak along slowly'); p.along[1].replaceChildren(h('b', null, '½')); }
  body.append(h('div', { class: 'view1' }, pic), h('div', { class: 'along1' }, t('lk-h c', `Be ${voice === 'f' ? 'her' : 'his'} shadow.`), t('lk-sub c', 'Listen, then speak at the same time.'), p.text, ...(p.reveal ? [p.reveal] : []),
    h('div', { class: 'row c along' }, p.listen, ...p.along), p.count, h('div', { class: 'solo' }, t('lk-b c', 'Now without the voice:'), p.alone, p.result)));
  // One thing at a time: your own try appears after the first round together.
  p.along.forEach((b) => b.addEventListener('click', () => body.classList.add('tried')));
  return () => { cast(pic, '.real')?.play('talk'); setTimeout(() => cast(pic, '.shade')?.play('talk'), 350); };
};

/* ---------- talk about a picture: the paper theatre ---------- */
export const theatre: Skins['theatre'] = (body, words, line, chips, after) => {
  stage(body, 'theatre');
  const id = words[0], pic = people(raw(svg(R(-600, 214, 1590, 600, '#9CBF92') + R(222, 176, 24, 70, DB) + R(174, 240, 120, 12, '#5E2E1B', 6) + P('M116 40L78 24V196L116 182Z', '#A65A35') + P('M352 40L390 24V196L352 182Z', '#A65A35') + R(112, 34, 244, 154, DB, 7) + P('M108 36L234 -8L360 36Z', '#C8412D') + C(234, 16, 9, YE)
    + who('yuta', 52, 252, 136) + who('mochi', 338, 254, 64), 390, 262, '', 'preserveAspectRatio="xMidYMid meet"'), 'lk-art play1'));
  const inside = h('div', { class: 'scr', 'data-tone': ART[id]?.tone ?? 'sand' }, picOf(id, true));
  body.append(h('div', { class: 'view1' }, h('div', { class: 'th' }, pic, inside)), t('lk-h c', `Tell Yuta: ${line}`), ...chips, ...after);
  return () => pic.classList.add('go');
};

/* ---------- the tune of a word ---------- */
/** Two steps with a letter on each: high where the voice is high. Someone walks over them while the word plays. */
function stairs(id: string, key: string) {
  const ks = [...L[id].ja], hi = highs(PITCH[id], ks.length), top = (i: number) => (hi[i] ? 116 : 158), x = (i: number) => 22 + i * 108;
  const line = ks.map((_, i) => `${i ? 'V' : `M${x(0)} `}${top(i)}H${x(i) + 108}`).join('');
  const blocks = ks.map((k, i) => R(x(i), top(i), 108, 216 - top(i), hi[i] ? '#3F9268' : '#6FB48C', 0) + `<text x="${x(i) + 54}" y="${top(i) + 45}" text-anchor="middle" font-family="var(--jp)" font-weight="700" font-size="40" fill="${W}">${k}</text>`).join('');
  return people(raw(svg(`<g class="walk" style="--dx:108px;--dy:${top(1) - top(0)}px">${who(key, x(0) + 54, top(0) + 4, 112)}</g>` + blocks + P(line, 'none', RED, 7, 'class="tunel" pathLength="100"'), 262, 216), 'lk-art steps'));
}
export const tune: Skins['tune'] = (run, body, words) => {
  stage(body, 'tune', 'sky');
  const rows = words.map((id, i) => {
    const pic = stairs(id, i ? 'yuta' : 'mika'), up = highs(PITCH[id], 2)[1];
    const play = () => { pic.classList.remove('walks'); void pic.offsetWidth; pic.classList.add('walks'); cast(pic)?.play('talk'); return sayLine(id); };
    return { play, el: h('div', { class: 'trow', onclick: () => { play(); } }, pic, h('div', { class: 'g' }, h('button', { class: 'play lk-p s', 'aria-label': `Play: ${L[id].en}` }, ic('play', '')), t('lk-b', up ? 'Low, then up' : 'High, then down'), t('lk-sub', L[id].en))) };
  });
  body.append(t('lk-h c px', 'The red line is your voice.'), t('lk-hint', 'Every word has a small tune. Go high where you see the red line.'), ...rows.map((r) => r.el), t('lk-hint last', 'Tap a word and copy its tune. Close is fine: people will understand you.'));
  setTimeout(async () => { for (const r of rows) { if (!r.el.isConnected) return; await r.play(); } }, 500);
  run.footer('Next', run.next);
};
