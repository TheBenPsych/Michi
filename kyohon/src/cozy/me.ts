/** The Me page's cozy half: your own character, awards, monthly badges and the look back at a year. */
import { h, ic, moreSheet } from '../ui';
import { show } from '../engine';
import { S, save, today } from '../store';
import { sfx } from '../audio';
import { dress } from '../look/on';
import { t, moves } from '../look/kit';
import { fig } from './figs';
import { bubble } from './host';
import { BEARDS, GLASSES, HAIR, HATS, SKIN, STYLES, TOPS, YOU, type You } from './heads';
import { AWARDS, MONTH, MONTHS, daysIn, daysStudied, isNew, levelsOf, monthGoal, monthKey, monthsWon, records, tally, totals, yearOf, yearToSee, type Award, type Won } from './awards';
import { awardPic, monthPic } from './badges';

const num = (n: number) => n.toLocaleString('en-US'), few = (n: number) => (n >= 10000 ? `${Math.floor(n / 1000)}k` : num(n));
const back1 = (title: string, back: () => void) => h('div', { class: 'top' }, h('button', { class: 'x', 'aria-label': 'Back', onclick: back }, ic('back', '')), h('h2', null, title), h('span', { class: 'sp' }));
const DEF: You = [1, 0, 0, 0, 0, 0, 0];
const mine = () => { YOU.v = (S.you.length === DEF.length ? [...S.you] : [...DEF]) as You; return fig('you', 'bust'); };

/* ---------- your character ---------- */
const PARTS: [string, readonly string[], boolean][] = [['Skin', SKIN, true], ['Hair', STYLES, false], ['Hair colour', HAIR, true], ['Beard', BEARDS, false], ['Glasses', GLASSES, false], ['Hat', HATS, false], ['Jumper', TOPS, true]];
const COLS = [['Peach', 'Light', 'Tan', 'Bronze', 'Brown', 'Dark brown'], [], ['Brown', 'Black', 'Red', 'Blond', 'Pink', 'Blue', 'Grey', 'White'], [], [], [], ['Teal', 'Red', 'Blue', 'Yellow', 'Purple', 'Green', 'Pink', 'Slate']];
export function makeYou(back: () => void) {
  const v = (S.you.length === DEF.length ? [...S.you] : [...DEF]) as You, was = [...v], stage = h('div', { class: 'cz-stage sky-plain cz-youst' });
  const draw = (mood: 'yes' | 'hello' | '' = '') => { YOU.v = [...v] as You; const f = fig('you', 'bust'); stage.replaceChildren(f); if (mood) f.play(mood); };
  const rows = PARTS.map(([name, list, col], i) => { const box = h('div', { class: `cz-pick${col ? ' col' : ''}`, role: 'group', 'aria-label': name });
    list.forEach((x, k) => box.append(h('button', { 'aria-pressed': String(v[i] === k), 'aria-label': col ? COLS[i][k] : x, style: col ? `--c:${x}` : '', onclick: () => { v[i] = k; [...box.children].forEach((b, j) => b.setAttribute('aria-pressed', String(j === k))); draw(); sfx('tap'); } }, col ? '' : x)));
    return h('div', { class: 'cz-prow' }, h('b', null, name), box); });
  draw('hello');
  const mix = h('button', { class: 'link c', onclick: () => { PARTS.forEach(([, list], i) => { v[i] = Math.floor(Math.random() * list.length); [...rows[i].querySelectorAll('button')].forEach((b, j) => b.setAttribute('aria-pressed', String(j === v[i]))); }); if (Math.random() < .6) { v[3] = 0; [...rows[3].querySelectorAll('button')].forEach((b, j) => b.setAttribute('aria-pressed', String(!j))); } draw('yes'); } }, 'Surprise me');
  show(back1('Your character', () => { YOU.v = [...was] as You; back(); }), h('div', { class: 'pg cz-make' }, stage, ...rows, mix), h('div', { class: 'ft' }, h('button', { class: 'btn', onclick: () => { S.you = [...v]; save(); sfx('done'); back(); } }, 'That’s me')));
}

/* ---------- awards ---------- */
/** The award with the number of its best level, or of the first one while it is still ahead. */
const badge = (a: Award) => { const n = levelsOf(a); return awardPic(a.who, a.tint, n ? few(a.levels[n - 1]) : '', n > 0); };
const newTag = (key: string) => (isNew(key) ? h('em', { class: 'cz-new' }, 'New') : null);
const track = (x: number) => h('span', { class: 'cz-track', 'aria-hidden': 'true' }, h('i', { style: `width:${Math.round(100 * Math.min(1, x))}%` }));
function awardSheet(a: Award) {
  const n = levelsOf(a), now = a.count(), next = a.levels[n];
  moreSheet(a.name, [h('div', { class: 'cz-asheet' }, badge(a), h('p', { class: 'big' }, `${num(now)} ${a.what}`), next ? track(now / next) : null,
    h('p', { class: 'hint' }, next ? `${num(Math.max(0, next - now))} more for the ${n ? 'next' : 'first'} level, at ${num(next)}.` : 'That was the last level. Wonderful.'), h('p', { class: 'hint' }, a.how))]);
}
const cell = (a: Award) => { const n = levelsOf(a), next = a.levels[n]; return h('button', { class: 'cz-aw', onclick: () => awardSheet(a) }, newTag(a.id), badge(a), h('b', null, a.name), n ? h('small', null, `Level ${n} of ${a.levels.length}`) : h('small', null, `${num(a.count())} of ${num(next)}`)); };
/** Won ones first, then the ones that are closest. */
const inOrder = () => [...AWARDS].sort((a, b) => Number(levelsOf(b) > 0) - Number(levelsOf(a) > 0) || (levelsOf(a) ? 0 : b.count() / b.levels[0] - a.count() / a.levels[0]));
export function awardsPage(back: () => void) {
  tally(); const rec = records();
  show(back1('Awards', back), h('div', { class: 'pg cz-awards' },
    rec.length ? h('h3', null, 'Personal records') : null,
    rec.length ? h('div', { class: 'cz-recs' }, ...rec.map((r) => h('div', { class: 'cz-rec', style: `--t:${r.tint}` }, awardPic(r.who, r.tint, few(r.n)), h('b', null, r.name), h('small', null, r.sub)))) : null,
    h('h3', null, 'Awards'), h('div', { class: 'cz-awgrid' }, ...inOrder().map(cell)),
    h('p', { class: 'hint c' }, 'Awards are for what you have learned. They are never taken away.')));
}

/* ---------- monthly badges ---------- */
const nice = (key: string) => `${MONTHS[+key.slice(5) - 1]} ${key.slice(0, 4)}`;
function thisMonth() {
  const key = monthKey(today()), m = +key.slice(5) - 1, d = daysIn(key), goal = monthGoal(), won = !!S.won[`m:${key}`];
  return { key, m, d, goal, won };
}
export function monthsPage(back: () => void) {
  tally(); const { key, m, d, goal, won } = thisMonth(), old = monthsWon().filter((k) => k !== key);
  show(back1('Monthly badges', back), h('div', { class: 'pg cz-awards' },
    h('div', { class: 'cz-mnow' }, monthPic(m, won), h('b', null, nice(key)), h('p', null, MONTH[m].what), track(d / goal),
      h('p', { class: 'hint' }, won ? `You have it. You studied on ${d} days this month.` : `${d} of ${goal} study days. Any days will do.`)),
    old.length ? h('h3', null, 'Your collection') : null,
    old.length ? h('div', { class: 'cz-awgrid' }, ...old.map((k) => h('div', { class: 'cz-aw' }, monthPic(+k.slice(5) - 1), h('b', null, MONTHS[+k.slice(5) - 1]), h('small', null, k.slice(0, 4))))) : null,
    h('p', { class: 'hint c' }, 'A new picture comes every month. A month you miss is simply left out.')));
}

/* ---------- a year, page by page ---------- */
export function yearPage(y: number, back: () => void) {
  const d = yearOf(y), pages: { who: string; sky: string; say: string; n: number; what: string; sub: string }[] = [
    { who: 'sato', sky: '#3E8FB8', say: 'Sit down, have some tea. Let’s look at your year.', n: d.days, what: d.days === 1 ? 'day with Japanese' : 'days with Japanese', sub: d.top ? `${d.top.name} was your busiest month, with ${d.top.days} ${d.top.days === 1 ? 'day' : 'days'}.` : '' },
    { who: 'haruka', sky: '#D9572B', say: 'You did not just sit there. I counted.', n: d.answers, what: d.answers === 1 ? 'question answered' : 'questions answered', sub: 'Each one made something stay a little longer.' },
    { who: 'mika', sky: '#E8569A', say: 'I ran out of boxes for these!', n: d.words, what: d.words === 1 ? 'new word' : 'new words', sub: '' },
    { who: 'aya', sky: '#2EA86B', say: 'All of them written neatly, I hope.', n: d.letters + d.kanji, what: 'letters and kanji', sub: d.kanji ? `${num(d.letters)} letters and ${num(d.kanji)} kanji.` : 'You could not read these a year ago.' },
  ].filter((p) => p.n > 0);
  const step = (i: number) => {
    const p = pages[i]; if (!p) return last();
    const f = fig(p.who, 'stand'), n = h('b', null, num(p.n)); setTimeout(() => f.play('yes'), 300); roll(n, p.n);
    show(h('div', { class: 'top' }, h('button', { class: 'x', 'aria-label': 'Close', onclick: back }, ic('close', '')), h('div', { class: 'cz-dots', 'aria-hidden': 'true' }, ...Array.from({ length: pages.length + 1 }, (_, k) => h('i', { class: k <= i ? 'on' : '' }))), h('span', { class: 'sp' })),
      h('div', { class: 'pg stage lk-cozy cz-full cz-year', style: `--sky:${p.sky}` }, bubble(h('p', null, p.say)), h('div', { class: 'cz-stage' }, f), h('div', { class: 'cz-txt' }, h('h1', null, n, h('span', null, p.what)), t('lk-sub c', p.sub))),
      h('div', { class: 'ft' }, h('button', { class: 'btn', onclick: () => step(i + 1) }, 'Next'))); dress('cozy');
  };
  const last = () => {
    const f = mine(), side = ['mika', 'kato'].map((k) => fig(k, 'bust')); setTimeout(() => [f, ...side].forEach((x) => x.play('yes')), 300);
    const box = (n: number, w: string) => h('div', null, h('b', null, num(n)), h('span', null, w));
    show(h('div', { class: 'top' }, h('button', { class: 'x', 'aria-label': 'Close', onclick: back }, ic('close', '')), h('div', { class: 'cz-dots', 'aria-hidden': 'true' }, ...Array.from({ length: pages.length + 1 }, () => h('i', { class: 'on' }))), h('span', { class: 'sp' })),
      h('div', { class: 'pg stage lk-cozy cz-full cz-year', style: '--sky:#8A63E0' }, h('div', { class: 'cz-crowd three' }, side[0], f, side[1]), h('div', { class: 'cz-txt' }, h('h1', null, `Your ${y}`), t('lk-sub c', 'All of this is yours now.')),
        h('div', { class: 'cz-three four' }, box(d.days, d.days === 1 ? 'day' : 'days'), box(d.words, 'words'), box(d.letters + d.kanji, 'letters and kanji'), box(d.steps, d.steps === 1 ? 'step' : 'steps'))),
      h('div', { class: 'ft' }, h('button', { class: 'btn', onclick: back }, 'On to the next one'))); dress('cozy');
  };
  step(0);
}
/** Counts up to n while the page is already usable. */
function roll(el: HTMLElement, n: number) {
  if (!moves() || n < 2) return; el.textContent = '0'; const t0 = performance.now() + 350;
  const f = (now: number) => { const q = Math.min(1, Math.max(0, (now - t0) / 700)); el.textContent = num(Math.round(n * (1 - (1 - q) ** 3))); if (q < 1 && el.isConnected) requestAnimationFrame(f); }; setTimeout(() => requestAnimationFrame(f), 0);
}

/* ---------- after a lesson ---------- */
/** A new award or badge gets its own page, once, before the lesson lets you go. Nothing new: straight on. */
export function thenAwards(go: () => void) {
  const { awards, month } = tally(); if (!awards.length && !month) return go();
  const top: Won | undefined = awards.sort((a, b) => b.level - a.level)[0], m = +monthKey(today()).slice(5) - 1, pic = top ? badge(top.award) : monthPic(m), rest = [...awards.slice(1).map((a) => a.award.name), ...(top && month ? [`the ${MONTHS[m]} badge`] : [])];
  sfx('done');
  show(null, h('div', { class: 'pg stage lk-cozy cz-full cz-got1' }, h('div', { class: 'cz-big' }, pic), h('div', { class: 'cz-txt' }, h('h1', null, top ? top.award.name : `${MONTHS[m]} badge`),
    t('lk-sub c', top ? `${num(top.award.levels[top.level - 1])} ${top.award.what}. ${top.level === 1 ? 'Your first level.' : `Level ${top.level}.`}` : `${daysIn(monthKey(today()))} study days this month. ${MONTH[m].what} is yours.`)), rest.length ? t('lk-hint', `Also new: ${rest.join(', ')}.`) : null),
  h('div', { class: 'ft' }, h('button', { class: 'btn', onclick: go }, 'Lovely'))); dress('cozy');
}

/* ---------- the top of the Me page ---------- */
const head = (name: string, go: () => void) => h('button', { class: 'cz-shead', onclick: go }, h('b', null, name), ic('chev', ''));
export function profile(me: () => void, cog: HTMLElement | null): Node[] {
  tally(); const f = mine(), [words, kanji, letters] = totals(), y = yearToSee(), had = y && yearOf(y).days > 2 ? y : null, mo = thisMonth(), old = monthsWon().filter((k) => k !== mo.key);
  const stat = (icon: string, n: number, w: string, tint: string) => h('div', { class: 'cz-st', style: `--t:${tint}` }, h('i', { class: 'jp', lang: 'ja', 'aria-hidden': 'true' }, icon), h('span', null, h('b', null, num(n)), h('small', null, w))), days = daysStudied();
  const top = AWARDS.some((a) => levelsOf(a)) ? inOrder().slice(0, 4) : inOrder().slice(0, 3);
  const all: (Node | null)[] = [
    h('div', { class: 'cz-me' }, cog, h('button', { class: 'cz-mefig', 'aria-label': 'Your character', onclick: () => f.play('yes') }, f), h('button', { class: 'cz-edit', onclick: () => makeYou(me) }, S.you.length ? 'Change' : 'Make it you')),
    had ? h('button', { class: 'cz-ycard', onclick: () => yearPage(had, me) }, h('span', null, h('b', null, `Look back on ${had}`), h('small', null, 'Your year in Japanese')), fig('sato', 'bust')) : null,
    h('div', { class: 'cz-stats' }, stat('日', days, days === 1 ? 'day studied' : 'days studied', '#4C9BFF'), stat('あ', letters, 'letters', '#A98BFF'), stat('語', words, 'words', '#FF7A5C'), stat('字', kanji, 'kanji', '#4FCB8B')),
    head('Monthly badges', () => monthsPage(me)),
    h('button', { class: 'cz-mrow', onclick: () => monthsPage(me) }, h('span', { class: 'cz-mcur' }, monthPic(mo.m, mo.won), h('small', null, mo.won ? MONTHS[mo.m] : `${mo.d} of ${mo.goal} days`)), ...old.slice(0, 3).map((k) => h('span', { class: 'cz-mcur' }, monthPic(+k.slice(5) - 1), h('small', null, MONTHS[+k.slice(5) - 1]))),
      old.length ? null : h('span', { class: 'cz-mtx' }, h('b', null, `${MONTHS[mo.m]}: ${MONTH[mo.m].what}`), track(mo.d / mo.goal), h('small', null, mo.won ? 'It’s yours.' : `Study on any ${mo.goal} days to collect it.`))),
    head('Awards', () => awardsPage(me)), h('div', { class: `cz-awrow n${top.length}` }, ...top.map(cell)),
  ];
  return all.filter((x): x is Node => !!x);
}
