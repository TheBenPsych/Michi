/** A cozy chapter's own pages: the winding path of stepping stones with everyone busy beside it, and the pages before and after each stone. */
import { h, ic } from '../ui';
import { show } from '../engine';
import { S } from '../store';
import { sfx, sayKana } from '../audio';
import { dress } from '../look/on';
import { t, raw, glyphEl, moves } from '../look/kit';
import { CAST, NAMES, fig } from './figs';
import { bubble } from './host';

/** One stone: a step of the course, or a part of a long one. Every card of the step is in one of its parts. */
export interface Part { title: string; goal: string; icon: string; who: string; hi: string }
interface Plan { /** How many cards the step has, and where its parts are cut. */ len: number; cuts: number[]; parts: Part[] }
const p = (title: string, goal: string, icon: string, who: string, hi: string): Part => ({ title, goal, icon, who, hi });
/** By step of the course (0-based). */
export const PLANS: Record<number, Plan> = {
  0: { len: 9, cuts: [], parts: [p('Say hello', 'greet someone at any time of day', 'talk', 'sato', 'You must be new here! I live next door. Let me teach you to say hello.')] },
  1: { len: 33, cuts: [17], parts: [p('First letters', 'read and write the five vowels', 'あ', 'aya', 'Five letters are on my list today. Ready?'), p('Make words', 'read and spell your first two words', 'お', 'lin', 'I’m learning too! Letters become words faster than you think.')] },
  2: { len: 11, cuts: [], parts: [p('Thank you', 'thank someone and get their attention', 'gift', 'kenji', 'You found my toast! I owe you two small words: thank you, and excuse me.')] },
  3: { len: 44, cuts: [11, 26], parts: [p('か and き', 'read two new letters and two words', 'か', 'nami', 'New letters roll in like waves. We catch them two at a time.'), p('く, け and こ', 'read and write the whole k row', 'け', 'tanaka', 'Three letters, two words. Take your time, I’ll keep the kettle on.'), p('Read and spell', 'read and spell six real words', 'こ', 'fumi', 'Sit down, sit down. Show me what you can read.')] },
  4: { len: 13, cuts: [], parts: [p('Put it together', 'use everything from this chapter', 'seal', 'mika', 'We know so much already. Let’s use all of it!')] },
  5: { len: 44, cuts: [18, 35], parts: [p('さ, し and す', 'read three new letters and four words', 'さ', 'aya', 'Umbrella: packed. Letters: three. Let’s tick them off.'), p('せ and そ', 'read and write the whole s row', 'そ', 'nami', 'Only two left in this row. Ride it to the end.'), p('Read and spell', 'read and spell morning, chair, umbrella and sushi', 'す', 'fumi', 'My eyes are tired. You read, I’ll listen.')] },
  6: { len: 20, cuts: [4], parts: [p('Nice to meet you', 'greet someone you have never met', 'talk', 'kato', 'Welcome to my evening class. First, we introduce ourselves.'), p('It’s sushi', 'say what something is, with です', 'blocks', 'lin', 'Today I made my first whole sentence! Now you.')] },
  7: { len: 45, cuts: [16, 36], parts: [p('た, ち and つ', 'read three new letters and two words', 'た', 'tanaka', 'Three letters today, freshly made.'), p('て and と', 'read and write the whole t row', 'て', 'yuta', 'Two more to capture! My beetle says we can do it.'), p('Read and spell', 'read and spell hand, mouth, desk and octopus', 'と', 'aya', 'Reading, then spelling. In that order, please.')] },
  8: { len: 24, cuts: [9], parts: [p('Student or teacher?', 'say I, student and teacher', 'me', 'mika', 'Everyone in class asks what I do. Let’s learn to answer.'), p('I’m a student', 'say what you and other people are', 'blocks', 'lin', 'I’m a student. You’re a student. Let’s say it!')] },
  9: { len: 19, cuts: [], parts: [p('Put it together', 'introduce yourself from start to finish', 'seal', 'mika', 'Say hello, say your name, say what you are. We can do all three!')] },
  10: { len: 43, cuts: [14, 34], parts: [p('な, に and ぬ', 'read three new letters and two words', 'な', 'lin', 'Mochi says this row is the best one. You’ll see why.'), p('ね and の', 'read and write the whole n row', 'ね', 'fumi', 'There’s a cat in this one. And a dog. Come, sit.'), p('Read and spell', 'read and spell meat, crab, dog and cat', 'に', 'yuta', 'Four words against us two. Charge!')] },
  11: { len: 48, cuts: [17, 39], parts: [p('は, ひ and ふ', 'read three new letters and two words', 'は', 'tanaka', 'These start with a little breath. Like blowing on hot tea.'), p('へ and ほ', 'read and write the whole h row', 'ほ', 'aya', 'One of these is the easiest letter of all. Guess which.'), p('Read and spell', 'read and spell flower, person, boat and star', 'ひ', 'lin', 'I read a whole sign yesterday! Let’s practise more.')] },
  12: { len: 21, cuts: [6], parts: [p('Yes and no', 'answer yes or no', 'yes', 'nami', 'Yes or no? You only need two tiny words.'), p('Is it a cat?', 'ask a question, with か', 'ask', 'mika', 'One tiny sound turns any sentence into a question.')] },
  13: { len: 54, cuts: [15, 35], parts: [p('ま, み and む', 'read three new letters and two words', 'ま', 'fumi', 'Hum with me: mmm. That is how they all begin.'), p('め and も', 'read and write the whole m row', 'も', 'lin', 'Peaches are in this lesson. I brought some.'), p('What is it?', 'ask what something is and what someone is called', 'box', 'tanaka', 'Someone left a box in my café. What could it be?')] },
  14: { len: 21, cuts: [], parts: [p('Put it together', 'ask someone’s name and what they do', 'seal', 'aya', 'There is a new student after class. Let’s find out who.')] },
};
/** Where the parts of a step are cut, for the number of cards it really has (a step opened again can be shorter). */
export const cutsOf = (n: number, total: number) => { const x = PLANS[n]; return x ? x.cuts.map((c) => Math.round((c / x.len) * total)) : []; };
export const partAt = (n: number, pos: number, total: number) => cutsOf(n, total).filter((c) => pos >= c).length;

/* ---------- the path ---------- */
export interface Stone extends Part { state: 'done' | 'now' | 'next' | /** Extra, and ready: a story. */ 'open'; story?: boolean; /** Started, but not finished. */ begun?: boolean; go: () => void }
const ICON: Record<string, string> = {
  blocks: '<rect x="7" y="16" width="17" height="18" rx="5" fill="currentColor"/><rect x="27" y="16" width="16" height="18" rx="5" fill="currentColor" opacity=".6"/>', me: '<circle cx="25" cy="16" r="8" fill="currentColor"/><path d="M10 40Q10 27 25 27T40 40Q40 42 38 42H12Q10 42 10 40Z" fill="currentColor"/>',
  yes: '<circle cx="25" cy="25" r="12" fill="none" stroke="currentColor" stroke-width="6"/>', ask: '<path d="M17 19Q17 10 25.500 10T34 18.500Q34 24 28.500 26T25 32" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/><circle cx="25" cy="41" r="3.600" fill="currentColor"/>',
  box: '<path d="M12 22L25 27L38 22V37Q38 39 36 40L25 44L14 40Q12 39 12 37ZM10 17L25 11L40 17L25 23Z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  story: '<path d="M25 15Q18 10 9 12V37Q18 35 25 40Z" fill="currentColor"/><path d="M25 15Q32 10 41 12V37Q32 35 25 40Z" fill="currentColor" opacity=".6"/>',
  talk: '<path d="M12 16Q12 10 18 10H32Q38 10 38 16V26Q38 32 32 32H24L15 40V32Q12 31 12 26Z" fill="currentColor"/>', gift: '<path d="M11 24H39V36Q39 40 35 40H15Q11 40 11 36ZM10 16H40Q42 16 42 18V21H8V18Q8 16 10 16Z" fill="currentColor"/><path d="M25 16Q14 16 15 10Q19 6 25 16Q31 6 35 10Q36 16 25 16Z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
};
const face = (icon: string) => (ICON[icon] ? raw(`<svg viewBox="0 0 50 50" aria-hidden="true">${ICON[icon]}</svg>`) : icon === 'seal' ? h('span', { class: 'cz-seal jp' }, '標') : h('span', { class: 'jp', lang: 'ja' }, icon));
/** One gentle wave: how far each stone stands from the middle. Every bend has room for one busy person. */
const X = [0, -46, -70, -46, 0, 46, 70, 46], GAP = 90, TOP = 30;
/** Who is busy in each bend, by chapter. */
const BENDS = [['mika', 'kenji'], ['aya', 'kato', 'fumi'], ['yuta', 'lin', 'ryo']];
export interface Chapter { ch: number; title: string; story: string; can: string; stones: Stone[]; back: (() => void) | null; next?: { title: string; go: () => void }; guide: () => void;
  /** Someone on the path has a minute for you: what they say, and the short practice. Nothing when there is too little to go over yet. */ friend?: (who: string) => { say: string; go: () => void } | null }
/** Every chapter's path has its own colour; the first keeps the app's own. */
const WAYS = ['', '#1C8AD0', '#8A5FE0', '#23935A', '#D8468A'];
/** Where the learner stood when the path was last shown, so that a stone finished since then can celebrate. */
const stood: Record<number, number> = {};
/** A few small paper bits that fly out once from behind something. */
const bits = (n: number, cls = '') => h('span', { class: `cz-bits ${cls}`, 'aria-hidden': 'true' }, ...Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 + .3; return h('i', { style: `--a:${Math.cos(a).toFixed(2)};--b:${Math.sin(a).toFixed(2)};--k:${i % 4}` }); }));
/** What drifts past the path at this time of year: petals, bubbles of light, leaves or snow. Only a few, slowly, behind everything. */
const season = () => { const m = new Date().getMonth(), k = m < 2 || m === 11 ? 'snow' : m < 5 ? 'petal' : m < 8 ? 'glow' : 'leaf'; return h('div', { class: `cz-air ${k}`, 'aria-hidden': 'true' }, ...Array.from({ length: 9 }, (_, i) => h('i', { style: `--l:${(i * 37 + 6) % 96}%;--d:${-(i * 2.3).toFixed(1)}s;--s:${(.7 + (i % 4) * .15).toFixed(2)}` }))); };
/** Nami stands on your next stone. After a lesson she comes from the last one, a hop for every stone on the way, and the stone gives a little where she lands. */
function hopper(now: number, from: number, at: (i: number) => [number, number], stones: HTMLElement[], tap: () => void): HTMLElement {
  const f = fig('nami', 'stand'), el = h('button', { class: 'cz-hop', tabindex: '-1', 'aria-hidden': 'true', onclick: () => { f.play('hello'); tap(); } }, f), put = (i: number) => { const [x, y] = at(i); el.style.setProperty('--x', `${x}px`); el.style.top = `${y}px`; };
  put(from); if (from === now || !moves()) { put(now); return el; }
  stones[now].classList.add('wait'); const many = now - from > 1;
  const go = (i: number) => {
    if (!el.isConnected) return; if (i > now) return;
    f.play('hop'); const [x0, y0] = at(i - 1), [x1, y1] = at(i), up = 46;
    setTimeout(() => {
      if (!el.isConnected) return; put(i);
      // up fast, a moment in the air, and down; the arc is drawn in a few points, since the two stones are not level
      const k = Array.from({ length: 13 }, (_, n) => { const u = n / 12; return { transform: `translate(calc(-50% + ${((x0 - x1) * (1 - u)).toFixed(1)}px), ${((y0 - y1) * (1 - u) - up * 4 * u * (1 - u)).toFixed(1)}px)` }; });
      el.animate(k, { duration: 420, easing: 'linear' });
      setTimeout(() => { const s = stones[i]; s.classList.remove('wait'); s.classList.add('land'); if (i === now) { sfx('tap'); if (many) f.play('yes'); } else go(i + 1); }, 410);
    }, 170);
  };
  setTimeout(() => go(from + 1), 650); return el;
}
export function pathView(o: Chapter): HTMLElement {
  const now = o.stones.findIndex((s) => s.state === 'now'), room = (i: number) => (now > 0 && i >= now ? 34 : 0) + (now >= 0 && i > now ? 32 : 0), top = (i: number) => TOP + (now === 0 ? 62 : 0) + i * GAP + room(i);
  const way = h('div', { class: 'cz-way', style: `height:${top(o.stones.length)}px` }); let open: HTMLElement | null = null;
  const was = stood[o.ch], fresh = was !== undefined && now > was ? o.stones.findLastIndex((s, i) => i < now && !s.story) : -1; stood[o.ch] = now;
  const at = (el: HTMLElement, x: number, y: number) => { el.style.setProperty('--x', `${x}px`); el.style.top = `${y}px`; return el; };
  const stoneEls: HTMLElement[] = [], stones = o.stones.flatMap((s, i) => {
    const x = X[i % X.length], y = top(i), tap = () => {
      const shown = open; open?.remove(); open = null; if (shown?.dataset.i === String(i)) return;
      const st = stoneEls[i]; if (s.state === 'next') { st.classList.remove('nope'); void st.offsetWidth; st.classList.add('nope'); }
      open = at(h('div', { class: `cz-pop${s.state === 'next' ? ' off' : ''}`, 'data-i': String(i) }, h('b', null, s.title), h('p', null, `${s.state === 'next' ? 'Here you will' : s.state === 'done' && !s.story ? 'You can' : s.story ? 'Extra, two minutes:' : 'Learn to'} ${s.goal}.`),
        s.state === 'next' ? h('small', null, 'Finish the lessons before this one first.') : h('button', { class: 'btn', onclick: s.go }, s.story ? (s.state === 'done' ? 'Hear it again' : 'Listen') : s.state === 'done' ? 'Practise again' : s.begun ? 'Carry on' : 'Start')), x, y + 80);
      way.append(open); open.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    };
    stoneEls[i] = at(h('button', { class: `cz-stone ${s.state}${s.story ? ' story' : ''}${i === fresh ? ' fresh' : ''}`, 'aria-label': `${s.title}. ${s.state === 'done' ? 'Finished' : s.state === 'open' ? 'A story, if you like' : s.state === 'now' ? 'Your next lesson' : 'Not open yet'}`, onclick: tap }, face(s.icon), i === fresh ? bits(8) : null), x, y); stoneEls[i].style.setProperty('--i', String(Math.abs(i - Math.max(0, now))));
    return [stoneEls[i],
      s.state === 'now' ? at(h('button', { class: 'cz-tag', onclick: tap }, s.begun ? 'Carry on' : 'Start'), x, y + 78) : null];
  });
  // Someone in the middle of each bend, on the open side.
  const meet = (k: string, f: ReturnType<typeof fig>, i: number, side: number) => {
    f.play('yes'); const shown = open; open?.remove(); open = null; if (shown?.dataset.i === k) return;
    const m = o.friend?.(k); if (!m) return;
    open = at(h('div', { class: 'cz-pop by', 'data-i': k }, h('b', null, NAMES[k]), h('p', null, m.say), h('button', { class: 'btn', onclick: m.go }, 'Sure, one minute')), side * 84, top(i) + 92);
    way.append(open); open.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };
  const people = (BENDS[o.ch] ?? BENDS[0]).flatMap((k, j) => { const i = 2 + j * 4; if (i >= o.stones.length) return []; const side = -Math.sign(X[i % X.length]), f = fig(k, 'do'); return [at(h('button', { class: 'cz-by', 'aria-label': NAMES[k], onclick: () => meet(k, f, i, side) }, f), side * 84, top(i) - 34)]; });
  const guide = now < 0 ? null : hopper(now, was !== undefined && was < now ? Math.max(0, was, now - 5) : now, (i) => [X[i % X.length], top(i)], stoneEls, () => stoneEls[now].click());
  way.append(...(S.settings.season === false ? [] : [season()]), ...people, ...stones.filter((s): s is HTMLElement => !!s), ...(guide ? [guide] : []));
  return h('div', { class: 'cz-home', style: WAYS[o.ch % WAYS.length] ? `--way:${WAYS[o.ch % WAYS.length]};--wayd:color-mix(in srgb,${WAYS[o.ch % WAYS.length]} 62%,#0C0A14)` : '' },
    h('header', { class: 'cz-chap' }, o.back ? h('button', { class: 'cz-back', 'aria-label': 'Contents', onclick: o.back }, ic('back', '')) : null, h('div', null, h('p', null, `Chapter ${o.ch + 1}`), h('h1', null, o.title)),
      h('button', { class: 'cz-guide', 'aria-label': 'Chapter guide', onclick: o.guide }, raw(GUIDE))),
    way, o.next ? h('button', { class: 'cz-cut', onclick: o.next.go }, h('span', null, `Chapter ${o.ch + 2}: ${o.next.title}`)) : null);
}
const GUIDE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3H18Q20 3 20 5V19Q20 21 18 21H7Q5 21 5 19V5Q5 3 7 3Z" fill="currentColor"/><path d="M3.500 7.500H6.500M3.500 12H6.500M3.500 16.500H6.500" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M10 8.500H16M10 12.500H16M10 16.500H13.500" stroke="var(--way)" stroke-width="2" stroke-linecap="round"/></svg>';
/** What the path page leaves out to stay calm: the story, what each lesson is for, and the chapter's own buttons. */
export function guidePage(o: Chapter, low: (Node | null)[], people: () => void, back: () => void) {
  show(h('div', { class: 'top' }, h('button', { class: 'link', 'aria-label': 'Back', onclick: back }, 'Back'), h('h2', null, 'Chapter guide'), h('span', { class: 'sp' })),
    h('div', { class: 'pg cz-book' }, h('h1', null, o.title), h('p', null, o.story), h('p', null, h('b', null, 'By the end you can '), `${o.can}.`),
      h('ol', null, ...o.stones.map((s) => h('li', { class: s.state }, h('i', null, face(s.icon)), h('div', null, h('b', null, s.title), h('span', null, `${s.goal[0].toUpperCase()}${s.goal.slice(1)}.`))))),
      ...low, h('button', { class: 'btn ghost', onclick: people }, 'Meet everyone')));
}

/* ---------- before, between and after ---------- */
const btn = (label: string, fn: () => void, cls = 'btn') => h('button', { class: cls, onclick: fn }, label);
function page(kids: (Node | null)[], foot: HTMLElement[], back?: () => void) {
  show(back ? h('div', { class: 'top' }, h('button', { class: 'x', 'aria-label': 'Close', onclick: back }, ic('close', ''))) : null, h('div', { class: 'pg stage lk-cozy cz-full' }, ...kids), h('div', { class: 'ft' }, ...foot)); dress('cozy');
}
/** Someone busy, who then turns to you: what this lesson is for. */
export function openPart(s: Part, go: () => void, back: () => void) {
  page([bubble(h('p', null, s.hi)), h('div', { class: 'cz-do' }, fig(s.who, 'do')), h('div', { class: 'cz-txt' }, h('h1', null, s.title), t('lk-sub c', `Your goal: ${s.goal}.`))], [btn('Let’s go', go)], back);
}
/** A result counts up from nothing once its box has appeared. The way on never waits for it. */
function countUp(el: HTMLElement, wait: number) {
  const text = el.textContent ?? '', end = parseInt(text, 10); if (!moves() || !(end > 1)) return;
  const at = (k: number) => { el.textContent = text.replace(/^\d+/, String(k)); }, long = Math.min(500, 120 + end * 25); at(0);
  setTimeout(() => { const t0 = performance.now(), step = (now: number) => { const q = Math.min(1, Math.max(0, now - t0) / long); at(Math.round(end * q)); if (q < 1 && el.isConnected) requestAnimationFrame(step); }; requestAnimationFrame(step); }, wait);
}
export interface Done { part: Part; head: string; stats: [string, string][]; next?: string; main: [string, () => void]; link?: [string, () => void] }
export function donePart(o: Done) {
  const f = fig(o.part.who, 'stand'); sfx('done'); setTimeout(() => f.play('yes'), 250);
  page([h('div', { class: 'cz-stage sky-plain' }, bits(12, 'big'), f), h('div', { class: 'cz-txt' }, h('h1', null, o.head), t('lk-sub c', `You can ${o.part.goal}.`)), o.stats.length ? h('div', { class: 'cz-three' }, ...o.stats.map(([a, b], i) => { const n = h('b', null, a); countUp(n, 950 + i * 450); return h('div', { style: `--i:${i}` }, n, h('span', null, b)); })) : null, o.next ? t('lk-hint', o.next) : null],
    [btn(...o.main), ...(o.link ? [btn(o.link[0], o.link[1], 'link c')] : [])]);
}
/** The whole chapter is finished: everyone comes. */
export function doneChapter(o: { ch: number; title: string; can: string; letters: string[]; extra: (Node | null)[]; go: () => void }) {
  const all = [['lin', 'aya', 'sato', 'mika', 'kato'], ['haruka', 'lin', 'kato', 'mika', 'tanaka'], ['yuta', 'fumi', 'student', 'mika', 'aya']][o.ch % 3].map((k, i) => { const f = fig(k, 'stand'); setTimeout(() => f.play('yes'), 500 + i * 130); return f; });
  page([h('div', { class: 'cz-crowd' }, bits(16, 'big'), ...all), h('div', { class: 'cz-txt' }, h('h1', null, `Chapter ${o.ch + 1} is done!`), t('lk-sub c', `You can now ${o.can}.`)),
    o.letters.length ? h('div', { class: 'cz-got' }, ...o.letters.map((k) => h('button', { 'aria-label': k, onclick: () => sayKana(k) }, glyphEl(k, 8)))) : null, ...o.extra], [btn('One more thing', o.go)]);
}
const ABOUT: Record<string, string> = { nami: 'Hops along the path with you. Cool as the sea.', mika: 'Just moved in. Has not unpacked. Is having lunch.', kenji: 'Always running late, always with breakfast.', aya: 'Paints letters taller than she is, until they are right.', sato: 'Lives next door. Pours tea for whoever turns up.', kato: 'Your teacher. Thinks best on one leg.', yuta: 'Mika’s little brother, ten. Brave samurai, with a beetle.', fumi: 'Mika’s grandma. Unhurried, and wins every argument.', lin: 'Learning Japanese too. Shares lunch with Mochi the cat.', ryo: 'Mika’s cousin. Wants to act. Rehearses at everyone.', haruka: 'Finished yesterday. Never sits on a normal chair.', tanaka: 'Runs the café. Already knows your order.', ishida: 'The manager. Exactly on time. You are not.' };
/** Everyone in the story, all busy. Tap one and they notice you. */
export function everyone(back: () => void) {
  show(h('div', { class: 'top' }, h('button', { class: 'link', 'aria-label': 'Back', onclick: back }, 'Back'), h('h2', null, 'Everyone'), h('span', { class: 'sp' })), h('div', { class: 'pg' }, h('div', { class: 'cz-all' }, ...CAST.map((k) => { const f = fig(k, 'do'); return h('button', { onclick: () => f.play('yes') }, f, h('b', null, NAMES[k]), h('span', null, ABOUT[k])); }))));
}
/** Someone who waits for you, for a small picture on another page. */
export const someone = (who: string) => fig(who, 'do');
