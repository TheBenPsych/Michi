/** Screens at a desk or a counter: a till for numbers heard, a red pen for a mistake, a postcard about life in Japan,
 * the small ゃ ゅ ょ beside every letter, and someone who asks about you. */
import { h } from '../ui';
import { sayKana, sayLine, stopAudio } from '../audio';
import { kanaOf } from '../data/kana';
import { spot, fill } from '../cast';
import type { CastEl } from '../cast';
import type { Skins } from './on';
import { stage, sound, slow, t, raw, svg, P, C, R, E as El, G, cloud, glyphEl, cell, waves } from './kit';
import { ja } from './words';
import { bubble } from './phrases';
import { who, people } from './who';

const W = '#FFFCF6', INK = '#2B2520', RED = '#E5533C', GR = '#3F9268';

/* ---------- a number you hear: ring it up on the till ---------- */
export const number: Skins['number'] = ({ run, body, id, want, finish }) => {
  stage(body, 'till').classList.add('quiz');
  const led = h('input', { class: 'led', type: 'text', inputmode: 'none', autocomplete: 'off', maxlength: '3', placeholder: '0', 'aria-label': 'The number in digits' }) as HTMLInputElement;
  const ring = () => {
    const got = led.value.replace(/\D/g, ''); if (!got || led.disabled) return;
    led.disabled = true; const ok = finish(got); led.classList.add(ok ? 'ok' : 'no');
    pad.replaceWith(h('div', { class: 'slip' }, t('lk-ey', 'You heard'), ja(id, 'line'), h('b', { class: 'sum' }, want)));
  };
  const put = (v: string) => { if (led.disabled) return; led.value = v.slice(0, 3); go.disabled = !led.value; };
  const key = (x: string) => h('button', { class: 'dkey', onclick: () => put(led.value + x) }, x);
  const go = h('button', { class: 'dkey go', disabled: true, onclick: ring }, 'Check') as HTMLButtonElement;
  const pad = h('div', { class: 'pad10' }, ...'123456789'.split('').map(key), h('button', { class: 'dkey del', 'aria-label': 'Delete', onclick: () => put(led.value.slice(0, -1)) }, 'Undo'), key('0'), go);
  led.addEventListener('input', () => put(led.value.replace(/\D/g, '')));
  led.addEventListener('keydown', (e) => { if ((e as KeyboardEvent).key === 'Enter') { e.preventDefault(); e.stopPropagation(); ring(); } });
  body.append(h('div', { class: 'lk-top' }, sound(() => sayLine(id), 'l'), slow(() => sayLine(id, 'f', true), 'm'), h('div', { class: 'g' }, t('lk-h', 'Which number is it?'), waves())),
    h('div', { class: 'till' }, h('div', { class: 'screen' }, led), pad));
  // A computer can type straight away; a phone keeps its own keyboard away because the till has keys.
  if (typeof matchMedia !== 'undefined' && matchMedia('(hover: hover)').matches) led.focus({ preventScroll: true });
};

/* ---------- find the mistake: the red pen ---------- */
export const redpen: Skins['redpen'] = (body, box, ask) => {
  stage(body, 'redpen').classList.add('quiz');
  const host = h('div', { class: 'lk-ask' }, t('lk-q', ask));
  body.append(h('div', { class: 'sheet1' }, box), host);
  return {
    host,
    next(...kids) { host.replaceChildren(...kids); },
    fix(slot, wrong, right) { slot.classList.add('fixed'); slot.replaceChildren(h('s', null, wrong), h('span', { class: 'red1' }, right)); },
  };
};

/* ---------- a postcard about life in Japan ---------- */
/** Scenes by title; a note without one is a plain postcard. */
const CARDS: Record<string, () => HTMLElement> = {
  Bowing: () => {
    const pic = raw(svg(R(-400, -300, 1190, 900, '#CFE9F2') + C(316, 44, 24, '#F9C846') + cloud(36, 24, .8) + P('M-400 160C-60 110 80 116 190 146C300 112 420 116 790 160V600H-400Z', '#8FCB88') + R(-400, 178, 1190, 500, '#E9D9A8') + spot('mika', 116, 212, 158, { pose: 'bow' }) + spot('kato', 276, 212, 178, { pose: 'bow' }), 390, 226, '', 'preserveAspectRatio="xMidYMax meet"'), 'lk-art');
    fill(pic); return pic;
  },
};
export const note: Skins['note'] = (run, body, title, text) => {
  stage(body, 'postcard');
  const pic = CARDS[title]?.();
  body.append(h('div', { class: `pcard${pic ? '' : ' plain'}` }, pic ? h('div', { class: 'ppic' }, pic) : null, h('div', { class: 'ptext' }, t('lk-ey', 'Life in Japan'), t('lk-h', title), t('lk-p', text))));
  run.footer('Got it', run.next);
};

/* ---------- the small ゃ ゅ ょ beside every letter ---------- */
export const small: Skins['small'] = (run, body, letters, tails) => {
  stage(body, 'tuck');
  const top = h('div', { class: 'sumrow' }), three = h('div', { class: 'three3' }), tip = t('lk-hint', '');
  const chips = letters.map((k) => h('button', { class: 'chip1 jp', lang: 'ja', onclick: () => { choose(k); stopAudio(); sayKana(k + tails[0]); } }, k));
  const choose = (k: string) => {
    chips.forEach((c, i) => c.classList.toggle('on', letters[i] === k));
    const one = (x: string, ro: string, cls = '') => h('div', { class: `sq ${cls}` }, cell('', glyphEl(x, 7)), h('small', null, ro));
    top.replaceChildren(one(k, kanaOf(k).r), h('b', null, '+'), one(tails[0], 'small ya', 'sm'), h('b', null, '='), one(k + tails[0], kanaOf(k + tails[0]).r, 'red'));
    three.replaceChildren(...tails.map((y) => h('button', { class: 'big3', 'aria-label': `Hear ${kanaOf(k + y).r}`, onclick: () => { stopAudio(); sayKana(k + y); } }, glyphEl(k + y, 7), h('small', null, kanaOf(k + y).r))));
    tip.textContent = 'じジ'.includes(k) ? 'The odd one out: this is ja, not jya.' : 'Say it as one quick sound, not two.';
  };
  body.append(t('lk-h c px', 'Every letter that ends in i can do this.'), top, tip, three, h('div', { class: 'chips1' }, t('lk-b c', 'Try another letter'), h('div', { class: 'row1' }, ...chips)));
  choose(letters[0]); run.footer('Got it', run.next);
};

/* ---------- about you ---------- */
export const ask: Skins['ask'] = (body, q, play) => {
  stage(body, 'you');
  const pic = people(raw(svg(R(-400, -300, 1190, 900, '#F6DDB4') + R(-400, 150, 1190, 500, '#C98B57') + R(28, 10, 92, 96, W, 4) + R(35, 17, 78, 82, '#A9DCEF', 2) + P('M35 99V72C54 58 90 60 113 74V99Z', '#7FC08C') + P('M74 17V99M35 56H113', 'none', W, 5)
    + G(R(-15, 0, 30, 30, RED, 4) + P('M0 0C-22 -8 -26 -34 -18 -44C-6 -36 0 -20 0 0ZM0 0C22 -10 28 -34 20 -48C6 -38 0 -22 0 0Z', GR), 'translate(334 118)') + El(200, 196, 60, 7, INK, 'opacity=".16"') + who('kato', 200, 198, 206), 390, 176, '', 'preserveAspectRatio="xMidYMax meet"'), 'lk-art'));
  const talk = () => { pic.querySelector<CastEl>('.cast')?.play('talk'); play(); };
  body.append(bubble(h('div', { class: 'they' }, h('div', { class: 'g' }, h('p', { class: 'jp yq', lang: 'ja' }, q[0]), t('lk-sub', q[1])), sound(talk, 's', 'play'))), h('div', { class: 'view1' }, pic));
  setTimeout(() => pic.querySelector<CastEl>('.cast')?.play('talk'), 250);
};
