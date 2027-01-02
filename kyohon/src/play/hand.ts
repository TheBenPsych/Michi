/** "Do it by hand": listen, then do what was said with real things: set a clock, fill a tray, pay with coins, send someone somewhere.
 * Nothing is graded. After two tries the words are shown, and it stays open until it is right. */
import { h } from '../ui';
import { sfx } from '../audio';
import type { Card } from '../engine';
import { L } from '../data/content';
import { shuffle } from '../cards';
import { pic } from '../cozy/skins';
import { raw } from '../look/kit';
import { PLACE, actor, again, caller, playPage, scene, spoken, wait } from './kit';

/** What the learner works with. check() gives null when it is right, or a hint. */
interface Tool { el: HTMLElement; check(): string | null; /** When it was right. */ done?(): void }
interface Job { who: string; line: string; voice: 'f' | 'm'; ask: string; title: string; why?: string; tool(touch: () => void): Tool }

const money = (v: number) => (v >= 1000 ? h('span', null, v.toLocaleString('en')) : h('span', null, String(v)));
function pay(want: number, purse: number[]) { return (touch: () => void): Tool => {
  let sum = 0; const tray = h('div', { class: 'pl-tray', 'aria-label': 'Tray' }), from = h('div', { class: 'pl-purse' });
  purse.forEach((v) => { const b = h('button', { class: `coin c${v}`, 'aria-label': `${v} yen`, onclick: () => { const was = b.getBoundingClientRect(), into = b.parentNode !== tray; (into ? tray : from).append(b); sum += into ? v : -v; sfx('tap'); glide(b, was); touch(); } }, money(v)); from.append(b); });
  return { el: h('div', { class: 'pl-pay' }, tray, from), check: () => (sum === want ? null : sum < want ? `You put down ${sum.toLocaleString('en')} yen. That’s a little short.` : `You put down ${sum.toLocaleString('en')} yen. That’s too much.`), done() { tray.classList.add('ok'); } };
}; }
/** From where it was to where it is now, in a small arc. */
function glide(el: HTMLElement, was: DOMRect) { if (!document.querySelector('.motion')) return; const now = el.getBoundingClientRect(), x = was.x - now.x, y = was.y - now.y; el.animate([{ transform: `translate(${x}px,${y}px)` }, { transform: `translate(${x * 0.45}px,${y * 0.45 - 30}px) scale(1.12)`, offset: 0.5 }, { transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.3,.7,.3,1)' }); }
function serve(want: Record<string, number>, menu: string[]) { return (touch: () => void): Tool => {
  const tray = h('div', { class: 'pl-tray food', 'aria-label': 'Tray' }), have = (id: string) => tray.querySelectorAll(`[data-id="${id}"]`).length;
  const shelf = h('div', { class: 'pl-shelf' }, ...menu.map((id) => { const b = h('button', { 'aria-label': L[id].en, onclick: () => { if (tray.children.length >= 6) return; const was = b.getBoundingClientRect(), one = h('button', { 'data-id': id, 'aria-label': `Take back: ${L[id].en}`, onclick: () => { one.remove(); sfx('tap'); touch(); } }, pic(id, false)); tray.append(one); sfx('tap'); glide(one, was); touch(); } }, pic(id, false)); return b; }));
  return { el: h('div', { class: 'pl-pay' }, tray, shelf), check() { const miss = Object.keys(want).find((id) => have(id) < want[id]), more = menu.find((id) => have(id) > (want[id] ?? 0)); return miss ? 'Something is still missing. Listen once more.' : more ? 'There is something extra on the tray. Tap it to take it back.' : null; }, done() { tray.classList.add('ok'); } };
}; }
/** A birthday cake: tall candles are ten years, small ones are one. */
function candles(want: number) { return (touch: () => void): Tool => {
  const row = h('div', { class: 'pl-wicks' }), one = (v: number) => raw(`<svg viewBox="0 0 24 ${v > 1 ? 84 : 52}" aria-hidden="true"><path class="flame" d="M12 1Q20 11 12 19Q4 11 12 1Z" fill="#FFB938"/><path d="M12 17V24" stroke="#263745" stroke-width="2.5"/><rect x="5" y="22" width="14" height="${v > 1 ? 62 : 30}" rx="4" fill="${v > 1 ? '#9B7BEA' : '#FF8FB1'}"/>${v > 1 ? '<path d="M5 40L19 32M5 56L19 48M5 72L19 64" stroke="#E4DAFF" stroke-width="5"/>' : ''}</svg>`, `wick w${v}`), sum = () => [...row.children].reduce((n, c) => n + Number((c as HTMLElement).dataset.v), 0);
  const add = (v: number) => h('button', { class: 'btn ghost', 'aria-label': v > 1 ? 'Add a candle for ten years' : 'Add a candle for one year', onclick: (e: Event) => {
    if (row.querySelectorAll(`[data-v="${v}"]`).length >= 9) return; const was = (e.currentTarget as HTMLElement).getBoundingClientRect(), c = h('button', { 'data-v': String(v), 'aria-label': `Take away: ${v}`, onclick: () => { c.remove(); sfx('tap'); touch(); } }, one(v)); if (v > 1) row.prepend(c); else row.append(c); sfx('tap'); glide(c, was); touch(); } }, one(v), h('b', null, v > 1 ? '10 years' : '1 year'));
  const cake = raw('<svg viewBox="0 0 300 120" aria-hidden="true"><ellipse cx="150" cy="108" rx="146" ry="12" fill="#C9DAE4"/><rect x="18" y="8" width="264" height="98" rx="16" fill="#F6D9A8"/><path d="M18 62H282" stroke="#FF8FB1" stroke-width="10"/><path d="M18 24Q18 6 36 6H264Q282 6 282 24V34Q271 50 260 34Q249 54 238 34Q227 48 216 34Q205 56 194 34Q183 50 172 34Q161 52 150 34Q139 48 128 34Q117 56 106 34Q95 50 84 34Q73 54 62 34Q51 48 40 34Q29 50 18 34Z" fill="#FFF7F0"/></svg>', 'pl-bday');
  const el = h('div', { class: 'pl-pay' }, h('div', { class: 'pl-cake' }, row, cake), h('div', { class: 'pl-purse' }, add(10), add(1)));
  return { el, check: () => (sum() === want ? null : `That makes ${sum()}. Listen to the number once more.`), done() { el.classList.add('glow'); } };
}; }
/** A clock in steps of half an hour: drag the hands, or use the two buttons. want = minutes after twelve. */
function clock(want: number) { return (touch: () => void): Tool => {
  let m = 0; const ticks = [...Array(12)].map((_, i) => { const a = ((i + 1) * Math.PI) / 6; return `<text x="${(100 + Math.sin(a) * 72).toFixed(1)}" y="${(107 - Math.cos(a) * 72).toFixed(1)}" text-anchor="middle" font-size="19" font-weight="700" fill="#263745" font-family="Fredoka,Nunito,sans-serif">${i + 1}</text>`; }).join('');
  const face = raw(`<svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="97" fill="#1FA38F"/><circle cx="100" cy="100" r="87" fill="#F7FBFD"/>${ticks}<path class="hh" d="M100 108V58" stroke="#263745" stroke-width="11" stroke-linecap="round"/><path class="mm" d="M100 112V36" stroke="#1FA38F" stroke-width="7" stroke-linecap="round"/><circle cx="100" cy="100" r="8" fill="#FFB938"/></svg>`, 'pl-clock');
  const name = () => `${Math.floor(m / 60) || 12}:${m % 60 ? '30' : '00'}`, out = h('b', { class: 'pl-time' }, '12:00'), set = (n: number, feel = true) => { n = ((n % 720) + 720) % 720; if (n === m) return; m = n; draw(); if (feel) sfx('tap'); touch(); };
  const draw = () => { face.querySelector<SVGElement>('.hh')!.style.transform = `rotate(${m / 2}deg)`; face.querySelector<SVGElement>('.mm')!.style.transform = `rotate(${(m % 60) * 6}deg)`; out.textContent = name(); face.setAttribute('aria-valuetext', name()); face.setAttribute('aria-valuenow', String(m)); };
  for (const [k, v] of Object.entries({ role: 'slider', tabindex: '0', 'aria-label': 'Clock', 'aria-valuemin': '0', 'aria-valuemax': '690' })) face.setAttribute(k, v);
  const drag = (e: PointerEvent) => { const r = face.getBoundingClientRect(), a = Math.atan2(e.clientX - r.x - r.width / 2, -(e.clientY - r.y - r.height / 2)); set(Math.round(((a + Math.PI * 2) % (Math.PI * 2)) / (Math.PI / 12)) * 30); };
  face.onpointerdown = (e) => { face.setPointerCapture(e.pointerId); drag(e); face.onpointermove = drag; }; face.onpointerup = face.onpointercancel = () => { face.onpointermove = null; };
  face.onkeydown = (e) => { const d = ({ ArrowRight: 30, ArrowUp: 30, ArrowLeft: -30, ArrowDown: -30 } as Record<string, number>)[e.key]; if (d) { e.preventDefault(); e.stopPropagation(); set(m + d); } };
  const b = (t: string, d: number) => h('button', { class: 'btn ghost', onclick: () => set(m + d) }, t); draw();
  return { el: h('div', { class: 'pl-clockbox' }, face, h('div', { class: 'row c' }, b('− 30 min', -30), out, b('+ 30 min', 30))), check: () => (m === want ? null : (m % 60) !== (want % 60) ? (want % 60 ? 'You set a full hour. Did you hear はん, half past?' : 'You set half past. There is no はん in this one.') : `You set ${name()}. Listen to the number once more.`), done() { face.classList.add('ok'); } };
}; }
export const JOBS: Record<string, Job> = {
  age25: { who: 'aya', line: 's_25sai', voice: 'f', ask: 'How old? Put the candles on', title: 'Happy birthday', why: 'にじゅう is two tens, and ご is five more.', tool: candles(25) },
  age26: { who: 'nami', line: 's_mika_sai', voice: 'f', ask: 'How old is Mika? Put the candles on', title: 'Make a wish', why: 'The number comes right before さい.', tool: candles(26) },
  clock3: { who: 'aya', line: 's_3ji', voice: 'f', ask: 'Set the clock to the time you hear', title: 'Right on time', tool: clock(180) },
  clock9: { who: 'aya', line: 's_9jihan', voice: 'f', ask: 'Set the clock to the time you hear', title: 'Right on time', why: 'はん adds half an hour.', tool: clock(570) },
  clock4: { who: 'aya', line: 's_4ji', voice: 'f', ask: 'Set the clock to the time you hear', title: 'Right on time', why: 'Four o’clock is よじ, never よんじ.', tool: clock(240) },
  order2: { who: 'mika', line: 'play_order2', voice: 'f', ask: 'You are the waiter. Fill the tray', title: 'Just what she wanted', tool: serve({ keeki: 1, kokoa: 1 }, ['aisu', 'keeki', 'kiwi', 'kokoa']) },
  order3: { who: 'fumi', line: 'play_order3', voice: 'f', ask: 'You are the waiter. Fill the tray', title: 'Just what she wanted', tool: serve({ aisu: 1, kiwi: 1, kokoa: 1 }, ['kokoa', 'kiwi', 'keeki', 'aisu']) },
  two: { who: 'nami', line: 's_koohii_futatsu', voice: 'f', ask: 'How many? Fill the tray', title: 'Coming right up', why: 'ふたつ is two.', tool: serve({ koohii: 2 }, ['keeki', 'koohii', 'aisu', 'pan']) },
  three: { who: 'kenji', line: 's_pan_mittsu', voice: 'm', ask: 'How many? Fill the tray', title: 'Coming right up', why: 'みっつ is three. Kenji is hungry.', tool: serve({ pan: 3 }, ['pan', 'koohii', 'keeki', 'aisu']) },
  pay500: { who: 'sato', line: 's_500en', voice: 'm', ask: 'Pay the exact price', title: 'Exact change', why: 'ごひゃく is 500.', tool: pay(500, [1000, 100, 100, 100, 50, 50, 100, 10]) },
  pay800: { who: 'sato', line: 's_raamen_800', voice: 'm', ask: 'Pay the exact price', title: 'Exact change', why: '800 is はっぴゃく. The sound gets tighter.', tool: pay(800, [1000, 500, 100, 100, 50, 50, 50, 100]) },
  pay1500: { who: 'sato', line: 's_1500en', voice: 'm', ask: 'Pay the exact price', title: 'Exact change', why: 'せん is 1,000, and ごひゃく is 500 more.', tool: pay(1500, [1000, 1000, 500, 100, 100, 50]) },
};
export const handCard = (key: string): Card => ({ practice: true, tag: 'listen', play: 'hand', build(run, body) {
  const j = JOBS[key]; playPage(body, 'hand', j.ask); let touched = false, tries = 0, over = false;
  const c = caller(j.who, j.line, j.voice), check = () => run.footer('Check', look, touched), tool = j.tool(() => { touched = true; if (!over) check(); });
  const look = () => { const no = tool.check(); if (no) { c.fig.play('no'); if (++tries > 1) c.text(); return again(run, 'Not quite yet', no, 'Try again', () => { check(); c.say(); }); }
    over = true; tool.el.classList.add('pl-over'); tool.done?.(); c.text(); c.fig.play('yes'); requestAnimationFrame(() => tool.el.scrollIntoView({ block: 'nearest' })); run.tell(true, [L[j.line].en, j.why].filter(Boolean).join(' '), j.title, ['Next', run.next]); };
  body.append(c.el, tool.el); check(); setTimeout(() => { if (c.el.isConnected) c.say(); }, 250);
} });

/** Send Kenji where the sentence says (X に, chapter 15). Two trips on one page. */
const TRIPS: [string, string, 'f' | 'm', string][] = [['s_gakkou_iki', 'gakkou', 'f', 'school'], ['s_uchi_kaeri', 'uchi', 'f', 'home'], ['s_toshokan_iki', 'toshokan', 'm', 'the library'], ['s_depaato_iki', 'depaato', 'f', 'the department store']];
export const sendCard = (): Card => ({ practice: true, tag: 'listen', play: 'hand', build(run, body) {
  playPage(body, 'hand', 'Where does he go? Send Kenji there'); const st = scene(), trips = shuffle(TRIPS).slice(0, 2), at: Record<string, [number, number]> = { gakkou: [15, 37], uchi: [85, 37], toshokan: [14, 4], depaato: [86, 4] };
  const spots = TRIPS.map(([, p, , en]) => { const b = h('button', { class: 'pl-spot', 'aria-label': en, onclick: () => void go(p, b) }, PLACE[p]()); st.put(b, 27, ...at[p]); return b; }), k = actor(st, 'kenji', 24, 50, 3), box = h('div', { class: 'pl-hear' });
  let i = 0, turn = 0, sp = spoken(trips[0][0], trips[0][2]), free = true; k.el.classList.add('pl-front');
  const ear = h('button', { class: 'btn ghost', onclick: () => void sp.say(false) }, 'Hear it again'), begin = () => { sp = spoken(trips[i][0], trips[i][2]); box.replaceChildren(ear); spots.forEach((s) => s.classList.remove('ok', 'no')); k.to(50, 3); free = true; run.footer('Next', run.next, false); void sp.say(false); };
  const go = async (p: string, b: HTMLElement) => { if (!free) return; free = false; const me = ++turn, ok = p === trips[i][1], [x, y] = at[p]; sfx('tap'); void k.run(x < 50 ? x + 15 : x - 15, 560); k.el.style.transform = `translate(calc(${x < 50 ? x + 15 : x - 15}cqw - 50%),${-Math.min(y, 30)}cqw) scale(${y > 20 ? 0.72 : 1})`; await wait(580); if (me !== turn || !st.el.isConnected) return;
    b.classList.add(ok ? 'ok' : 'no'); k.fig.play(ok ? 'yes' : 'no');
    if (!ok) return again(run, `That’s ${TRIPS.find((t) => t[1] === p)![3]}`, 'The place comes right before に. Listen for it.', 'Try again', begin);
    sp.show(); box.replaceChildren(sp.el); const last = i === 1; i++; run.tell(true, `${L[trips[i - 1][0]].en} に points to where you are going.`, last ? 'He made it' : 'There he is', last ? ['Next', run.next] : ['One more', begin]); };
  body.append(st.el, box); setTimeout(() => { if (st.el.isConnected) begin(); }, 200);
} });
