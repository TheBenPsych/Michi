/** "Act it out": every choice is a real sentence, and the stage plays exactly what it says. A wrong little word makes a wrong picture,
 * so the learner sees what it means. Nothing is graded; the way on opens with the right one. */
import { h } from '../ui';
import { sfx } from '../audio';
import type { Card } from '../engine';
import { chunkEl } from '../cards';
import { Actor, Thing, again, actor, bag, cakeOn, crab, playPage, plate, scene, spoken, umbrella, wait, type Stage } from './kit';

interface Take { /** What goes into the empty places. */ fill: string[][]; line: string; ok?: boolean; title: string; msg: string;
  /** Plays it. still() is false once something else was tapped. */ run(still: () => boolean): Promise<unknown> }
interface Show { /** Everything back in its place. */ rest(): void; takes: Take[] }
export interface Act { /** What the learner should say, in English. */ goal: string; /** The sentence; null = an empty place. */ say: (string[] | null)[]; stage(st: Stage): Show }

const C = { no: ['の', 'no'], desu: ['です', 'desu'], keeki: ['ケーキ', 'kēki'], tomo: ['ともだち', 'tomodachi', '友達'], kasa: ['かさ', 'kasa', '傘'], watashi: ['わたし', 'watashi', '私'] };
export const ACTS: Record<string, Act> = {
  /** A の B (chapter 6). */
  umbrella: { goal: 'It’s your friend’s umbrella.', say: [null, C.no, null, C.desu], stage(st) {
    const k = actor(st, 'kenji', 30, 26), you = actor(st, 'you', 28, 82), two = st.put(umbrella('#FFC94D', '#E5A92B'), 17, 112, 3), one = st.put(umbrella('#9B7BEA', '#7A57C9'), 20, 54, 3);
    return { rest() { for (const u of [one, two]) u.el.classList.remove('up'); one.to(54, 3); two.to(112, 3); }, takes: [
      { fill: [C.tomo, C.kasa], line: 's_tomodachi_kasa', ok: true, title: 'Back to your friend', msg: 'The owner comes first: ともだちの かさ, a friend’s umbrella.', async run(on) { one.to(34, 22, { r: 8 }); await wait(520); if (!on()) return; one.el.classList.add('up'); one.to(35, 27, { s: 1.75 }); sfx('tap'); await wait(260); k.fig.play('yes'); } },
      { fill: [C.kasa, C.tomo], line: 'play_kasa_tomo', title: 'You said: the umbrella’s friend', msg: 'Now the umbrella is the owner, and it has a friend. Put the person first.', async run(on) { two.to(66, 3); await wait(620); if (!on()) return; for (const r of [-10, 10, -10, 10, 0]) { one.to(50, 3, { r, ms: 260 }); two.to(66, 3, { r: -r, ms: 260 }); await wait(260); if (!on()) return; } k.fig.play('no'); } },
      { fill: [C.watashi, C.kasa], line: 'play_watashi_kasa', title: 'You said: my umbrella', msg: 'わたしの means mine. Your friend gets wet.', async run(on) { one.to(76, 22, { r: -8 }); await wait(520); if (!on()) return; one.el.classList.add('up'); one.to(76, 26, { s: 1.75 }); sfx('tap'); await wait(260); k.fig.play('no'); you.fig.play('yes'); } },
    ] };
  } },
  cakeThere: cakes('You want the cake next to Mika.', 1), cakeFar: cakes('You want the cake far away from both of you.', 2),
  /** … じゃないです (chapter 12). */
  notmine: { goal: 'The bag isn’t yours. Say so.', say: [C.watashi, C.no, null], stage(st) {
    const you = actor(st, 'you', 30, 20), m = actor(st, 'mika', 31, 82), b = st.put(bag(), 20, 51, 3);
    return { rest() { b.to(51, 3); }, takes: [
      { fill: [['じゃないです', 'ja nai desu']], line: 'play_notmine', ok: true, title: 'And off it goes, to Mika', msg: 'じゃないです turns “is” into “is not”.', async run(on) { b.to(58, 12, { r: 12 }); await wait(380); if (!on()) return; b.to(67, 7, { r: 0 }); await wait(420); if (on()) { m.fig.play('yes'); you.fig.play('hello'); } } },
      { fill: [C.desu], line: 'play_mine', title: 'You said: it’s mine', msg: 'Mika watches her bag leave. Add “not”.', async run(on) { b.to(34, 8, { r: -10 }); await wait(520); if (on()) m.fig.play('no'); } },
      { fill: [['ですか', 'desu ka']], line: 'play_mineq', title: 'You said: is it mine?', msg: 'か at the end makes it a question. Nobody knows, so the bag stays.', async run(on) { for (const r of [-9, 9, -6, 6, 0]) { b.to(51, 3, { r, ms: 200 }); await wait(200); if (!on()) return; } m.fig.play('think'); you.fig.play('think'); } },
    ] };
  } },
  /** は and を (chapter 14). */
  crab: { goal: 'Mika eats the crab.', say: [['みか', 'mika'], ['さん', 'san'], null, ['かに', 'kani'], null, ['たべます', 'tabemasu', '食べます']], stage(st) {
    const k = actor(st, 'kenji', 31, 128), m = actor(st, 'mika', 32, 30), p = st.put(plate(), 24, 76, 2), c = st.put(crab(), 24, 76, 6);
    return { rest() { c.el.classList.remove('big'); c.to(76, 6); p.to(76, 2); m.to(30, 3); k.to(128, 3); }, takes: [
      { fill: [['は', 'wa'], ['を', 'o']], line: 'play_mika_kani', ok: true, title: 'Lunch is served', msg: 'は: Mika is the one who eats. を: it happens to the crab.', async run(on) { await wait(300); if (!on()) return; c.to(44, 26, { s: 0.8 }); await wait(620); if (!on()) return; m.fig.play('eat'); await wait(560); if (!on()) return; sfx('tap'); c.to(41, 29, { s: 0, hide: true }); await wait(900); if (on()) m.fig.play('yes'); } },
      { fill: [['を', 'o'], ['は', 'wa']], line: 'play_kani_mika', title: 'You said: the crab eats Mika', msg: 'を landed on Mika, so now she is the lunch. Swap them.', async run(on) { c.el.classList.add('big'); c.to(70, 3, { s: 2.2 }); await wait(620); if (!on()) return; m.fig.play('no'); m.to(20, 3); for (const r of [-7, 7, -7]) { c.to(48, 3, { s: 2.6, r, ms: 240 }); await wait(240); if (!on()) return; } m.to(-30, 3); c.to(-8, 3, { s: 2.6 }); } },
      { fill: [['も', 'mo'], ['を', 'o']], line: 'play_mo_kani', title: 'You said: Mika eats crab too', msg: 'も means “too”, so somebody else must be eating crab as well.', async run(on) { k.run(108, 0); await wait(40); m.to(20, 3); void k.run(80, 620); c.to(50, 6); p.to(50, 2); await wait(660); if (!on()) return; k.fig.play('hello'); m.fig.play('think'); } },
    ] };
  } },
};
/** この, その and あの (chapter 9): one cake by you, one by Mika, one on the far hill. */
function cakes(goal: string, want: number): Act {
  return { goal, say: [null, C.keeki, C.desu], stage(st) {
    const hill = h('i', { class: 'pl-hill' }); st.el.prepend(hill);
    const you = actor(st, 'you', 30, 15), m = actor(st, 'mika', 31, 67), at: [number, number, number][] = [[35, 3, 1], [88, 3, 1], [50, 38, 0.55]], c = ['#FF8FB3', '#6FD08C', '#FFB938'].map((x, i) => st.put(cakeOn(x), 17, at[i][0], at[i][1]).to(...at[i].slice(0, 2) as [number, number], { s: at[i][2] }));
    const T: [string[], string, string, string][] = [[['この', 'kono'], 'play_kono_keeki', 'You said: this cake, by me', 'この is for what is close to you.'], [['その', 'sono'], 'play_sono_keeki', 'You said: that cake, by you', 'その is for what is close to the person you talk to.'], [['あの', 'ano'], 'play_ano_keeki', 'You said: that cake, over there', 'あの is for what is far from both of you.']];
    return { rest() { c.forEach((x, i) => x.to(at[i][0], at[i][1], { s: at[i][2] })); }, takes: T.map(([f, line, title, msg], i) => ({ fill: [f], line, ok: i === want, title: i === want ? 'That’s the one' : title, msg, async run(on: () => boolean) {
      for (const up of [14, 0, 8, 0]) { c[i].to(at[i][0], at[i][1] + up * at[i][2], { s: at[i][2] * (up ? 1.1 : 1), ms: 190 }); await wait(190); if (!on()) return; }
      c[i].to(...(i ? [33, 24] : [30, 24]) as [number, number], { s: 1.05, ms: 650 }); await wait(650); if (!on()) return; (i === want ? you : m).fig.play(i === want ? 'yes' : 'think'); } })) };
  } };
}

export const actCard = (key: string): Card => ({ practice: true, tag: 'read', play: 'act', build(run, body) {
  const a = ACTS[key]; playPage(body, 'act', a.goal);
  const st = scene(), show = a.stage(st), order = [...show.takes.keys()].sort(() => Math.random() - 0.5), slots: HTMLElement[] = [];
  const line = h('div', { class: 'pl-say', lang: 'ja' }, ...a.say.map((c) => { if (c) return chunkEl(c); const s = h('span', { class: 'pl-slot' }, '？'); slots.push(s); return s; }));
  let turn = 0, done = false;
  const picks = h('div', { class: `pl-picks${show.takes.some((x) => x.fill.length > 1 && x.fill.flatMap((c) => [...c[0]]).length > 4) ? ' long' : ''}` }, ...order.map((i) => { const x = show.takes[i], b = h('button', { class: 'opt', lang: 'ja', onclick: () => void go(i, b) }, ...x.fill.flatMap((c, j) => [...(j ? [h('span', { class: 'pl-dot' }, '…')] : []), chunkEl(c)])); return b; }));
  const ready = () => run.footer('Next', run.next, done);
  const go = async (i: number, b: HTMLElement) => {
    const me = ++turn, on = () => me === turn && st.el.isConnected, x = show.takes[i]; picks.querySelectorAll('.opt').forEach((o) => o.classList.remove('ok', 'no')); slots.forEach((s, j) => s.replaceChildren(chunkEl(x.fill[j]))); ready(); show.rest();
    await wait(60); void spoken(x.line, 'f').say(); await x.run(on); if (!on()) return;
    b.classList.add(x.ok ? 'ok' : 'no');
    if (x.ok) { done = true; run.tell(true, x.msg, x.title, ['Next', run.next]); } else again(run, x.title, x.msg, 'Try another', () => { b.classList.remove('no'); slots.forEach((s) => s.replaceChildren('？')); show.rest(); ready(); });
  };
  body.append(st.el, line, h('p', { class: 'hint c' }, 'Tap any of them. The picture does what you say.'), picks); show.rest(); ready();
} });
export type { Actor, Thing };
