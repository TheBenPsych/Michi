/** The cozy versions of the longer exercises: a conversation between two people, a new pattern, building a sentence, the missing word,
 * speaking along, talking about a picture, and two sounds that are easy to mix up. */
import { h } from '../ui';
import { sfx, sayLine, sayKana } from '../audio';
import { L, grammar as point } from '../data/content';
import { voiceOf } from '../cards';
import { kanaOf } from '../data/kana';
import { look, type PickCtx, type Skins } from '../look/on';
import { stage, sound, slow, t, raw, glyphEl, waves, moves } from '../look/kit';
import { ja, topicOf } from '../look/words';
import { castOf } from '../look/who';
import { SHOW, bit, sent } from '../look/grammar';
import { later, mouthPair } from '../look/letters';
import { gift } from './art';
import { CAST, NAMES, fig } from './figs';
import { bubble, hostRow, lend, manly, stageOf } from './host';
import { page, pic, options } from './skins';
import { sayInstead } from '../sayit';

/* ---------- a conversation ---------- */
type Line = [string, 'f' | 'm', string];
/** The figure for a name in a conversation. Someone without a figure of their own gets one with the right voice. */
export const figOf = (name: string, male = false) => { const k = castOf(name); return CAST.includes(k) || k === 'student' ? k : male ? 'sato' : 'aya'; };
/** Two people who face each other (or one alone). say() plays the lines; whoever speaks moves their mouth and is lit. */
function pair(lines: Line[]) {
  const names = [...new Set(lines.map((l) => l[0]))], figs = names.map((n) => { const v = lines.find((l) => l[0] === n)![1], f = fig(figOf(n, v === 'm'), 'stand'); return { n, k: figOf(n, v === 'm'), f, el: h('div', { class: 'cz-one2' }, f, names.length > 1 ? h('small', null, n) : null) }; });
  const box = h('div', { class: `cz-duo n${names.length}` }, ...figs.map((x) => x.el)); let turn = 0;
  const say = async (ls = lines, slowly = false) => { const me = ++turn; for (const [n, v, id] of ls) { if (!box.isConnected || me !== turn) return; const x = figs.find((q) => q.n === n)!; figs.forEach((q) => q.el.classList.toggle('on', q === x)); lend(x.f, x.k); await sayLine(id, v, slowly); } if (me === turn) figs.forEach((q) => q.el.classList.remove('on')); };
  setTimeout(() => figs.forEach((x) => x.f.play('hello')), 300);
  return { box, say, side: (n: string) => (names.indexOf(n) % 2 ? 'b' : 'a') };
}
const chat = (p: ReturnType<typeof pair>, lines: Line[]) => h('div', { class: 'cz-chat' }, ...lines.map((l, i) => h('div', { class: `cz-line ${p.side(l[0])}`, style: `--i:${i}` }, h('div', { class: 'g' }, h('small', null, l[0]), ja(l[2], 'line'), h('span', null, L[l[2]].en)), sound(() => { p.say([l]); }, 's', 'play'))));
const dialogue: Skins['dialogue'] = (run, body, title, lines) => {
  stage(body, 'cozy').classList.add('cz-talk');
  const p = pair(lines), low = h('div', { class: 'cz-low' }, h('div', { class: 'cz-snds' }, sound(() => { p.say(); }, 'xl'), slow(() => { p.say(lines, true); }, 'm')), t('lk-hint', 'Listen once without any words.'));
  body.append(t('lk-h c', title), p.box, low); p.say();
  run.footer('Show me the words', () => { body.classList.add('read'); low.replaceWith(chat(p, lines), t('lk-hint', 'Tap a line to hear it again.')); p.say(); run.footer('Next', run.next); });
};
function listenq(c: PickCtx) {
  const lines = c.spec.talk?.lines as Line[] | undefined; if (!lines) return false;
  stage(c.body, 'cozy').classList.add('quiz', 'cz-talk');
  const p = pair(lines), mid = h('div', { class: 'cz-low' }, h('div', { class: 'cz-snds' }, sound(() => { p.say(); }, 'l'), waves(), slow(() => { p.say(lines, true); }, 'm')));
  c.body.append(p.box, mid, h('div', { class: 'lk-ask' }, t('lk-h c', c.spec.talk!.ask), options(c, 'one', (o) => [h('span', null, o.label ?? '')], (o) => o.label ?? '', () => { c.body.classList.add('read'); mid.replaceWith(chat(p, lines)); })));
  p.say();
}

/* ---------- pieces of a sentence ---------- */
/** A piece moves from where it was to where it is now. */
function fly(el: HTMLElement, from: DOMRect) { if (!moves()) return; const to = el.getBoundingClientRect(); el.animate([{ transform: `translate(${from.left - to.left}px,${from.top - to.top}px)` }, { transform: 'none' }], { duration: 190, easing: 'cubic-bezier(.3,1.2,.5,1)' }); }
const piece = (c: string[], cls = '') => h('span', { class: `cz-bit ${cls}`, lang: 'ja' }, h('div', { class: 'rl' }, bit(c)));
const bank = (tiles: string[][], tap: (c: string[], b: HTMLButtonElement) => void) => tiles.map((c) => { const b = h('button', { class: 'tile', lang: 'ja', 'data-k': c[0], onclick: () => tap(c, b) }, h('div', { class: 'rl' }, bit(c))); return b; });
const only = (...x: (HTMLElement | null)[]) => x.filter((e): e is HTMLElement => !!e);
/** What the finished sentence says. */
const whole = (id: string, hi: number[] = []) => [sent(L[id].chunks as string[][], hi), h('div', { class: 'cz-mean' }, t('lk-h c', L[id].en), sound(() => sayLine(id, voiceOf(id)), 's', 'play'))];
const about = (id: string) => { const w = topicOf(id); return w ? pic(w) : null; };

const build: Skins['build'] = (m) => {
  const { run, body, id, want } = m, n = want.length, built: { c: string[]; b: HTMLButtonElement }[] = []; let locked = false;
  const line = h('div', { class: 'cz-build', lang: 'ja', 'aria-live': 'polite' });
  const draw = () => { line.replaceChildren(...built.map((x, i) => { const el = h('button', { class: 'tile', lang: 'ja', 'aria-label': `Take back ${x.c[0]}`, onclick: () => back(i) }, h('div', { class: 'rl' }, bit(x.c))); return el; })); };
  const back = (i: number) => { if (locked) return; sfx('tap'); const from = line.children[i].getBoundingClientRect(), [x] = built.splice(i, 1); x.b.disabled = false; draw(); fly(x.b, from); };
  const tiles = h('div', { class: 'cz-bank' }, ...bank(m.tiles, (c, b) => {
    if (locked || b.disabled) return;
    sfx('tap'); const from = b.getBoundingClientRect(); b.disabled = true; built.push({ c, b }); draw(); fly(line.lastElementChild as HTMLElement, from); if (built.length < n) return;
    settle();
  }));
  const settle = () => { locked = true; away(); const ok = m.finish(built.map((x) => x.c)); line.classList.add(ok ? 'ok' : 'no'); later(() => p.mid.replaceChildren(...only(about(id), ...whole(id))), ok ? 450 : 1100); };
  // Said out loud: the right tiles go up by themselves, from where they lie.
  const away = sayInstead(id, tiles, () => { if (locked) return;
    const all = [...tiles.querySelectorAll<HTMLButtonElement>('.tile')], from = want.map((c) => all[m.tiles.indexOf(c)].getBoundingClientRect());
    all.forEach((b) => { b.disabled = false; }); built.splice(0, built.length, ...want.map((c) => ({ c, b: all[m.tiles.indexOf(c)] }))); built.forEach((x) => { x.b.disabled = true; });
    draw(); [...line.children].forEach((el, i) => fly(el as HTMLElement, from[i])); settle(); });
  const p = page(body, ['How would you say: ', h('b', null, L[id].en)], [m.tiles.length > 6 ? null : about(id), line], tiles); run.footer('Next', run.next, false);
};
const gap: Skins['gap'] = (m) => {
  const { run, body, id, at } = m, cs = L[id].chunks as string[][]; let done = false;
  const hole = h('span', { class: 'cz-hole' }), line = h('div', { class: 'cz-gap', lang: 'ja', style: `--n:${cs.reduce((q, c, i) => q + (i === at ? 0 : [...c[0]].length), 0)}` }, ...cs.map((c, i) => (i === at ? hole : piece(c))));
  const row = h('div', { class: 'cz-bank' }, ...bank(m.tiles, (c, b) => {
    if (done) return;
    done = true; sfx('tap'); const from = b.getBoundingClientRect(), ok = m.right(c), put = piece(c, ok ? 'ok' : 'no'); b.disabled = true; hole.replaceChildren(put); hole.classList.add('full'); fly(put, from); m.finish(c);
    later(() => p.mid.replaceChildren(...only(about(id), ...whole(id, [at]))), ok ? 500 : 1100);
  }));
  const p = page(body, ['One piece is missing: ', h('b', null, L[id].en)], [about(id), line], row); run.footer('Next', run.next, false);
};

/* ---------- a new pattern ---------- */
const LEAD: Record<string, [string, string, string]> = {
  desu: ['Here is one word. Let’s make it a whole sentence.', 'です is the polite “is”. It goes at the end.', 'kasa'], wa: ['Someone is a student. But who?', 'は comes after who or what you are talking about. Here it is said “wa”.', 'gakusei'],
  ka: ['This is a sentence. Now let’s make it a question.', 'Just か at the end. Nothing else moves!', 'neko'], nan: ['What could be in here? Let’s ask.', 'なん asks “what”. The answer goes in the same place.', 'momo'],
};
const grammar: Skins['grammar'] = (run, body, gid, examples, rest) => {
  const s = SHOW[gid], lead = LEAD[gid]; if (!s || !lead) return false;
  const g = point(gid), [id, hi, en] = s.to, all = L[id].chunks as string[][], boxed = gid === 'nan';
  stage(body, 'cozy');
  const host = hostRow(lead[0]), art = h('div', { class: 'cz-ask1' }, boxed ? raw(gift(true), 'cz-one') : pic(lead[2])), first = sent(s.from[0]), mid = h('div', { class: 'cz-mid' }, art, first, t('lk-h c', s.from[1]));
  body.append(host, mid); if (s.from[2]) sayLine(s.from[2]);
  run.footer(boxed ? 'Open the box' : { desu: 'Add です (desu)', wa: 'Add は (wa)' }[gid] ?? 'Add か (ka)', () => {
    sfx('good'); if (boxed) art.replaceChildren(pic(lead[2])!); if (gid === 'ka') art.append(h('span', { class: 'cz-q', 'aria-hidden': 'true' }, '?'));
    const now = sent(all, hi); now.classList.add('cz-new'); mid.replaceChildren(art, now, h('div', { class: 'cz-mean' }, t('lk-h c', en), sound(() => sayLine(id, voiceOf(id)), 's', 'play')));
    host.bub.replaceChildren(h('p', null, lead[1])); host.fig.play('yes'); sayLine(id, voiceOf(id)); run.footer('Show me more', note);
  });
  const row = (x: string) => h('div', { class: 'cz-ex' }, h('div', { class: 'g' }, ja(x, 'line'), h('span', null, L[x].en)), sound(() => sayLine(x, voiceOf(x)), 's', 'play'));
  const note = () => {
    stage(body, 'cozy'); const [name, does] = g.title.split(' · ');
    body.append(h('div', { class: 'cz-note' }, h('h2', { class: does ? 'jp' : '', lang: does ? 'ja' : 'en' }, name), does ? t('lk-h', `${does[0].toUpperCase()}${does.slice(1)}`) : null, t('lk-p', g.note)), ...examples.map(row), h('details', { class: 'cz-more' }, h('summary', null, 'More about this'), t('lk-p', g.more), ...rest.map(row)));
    run.footer('Got it', run.next);
  };
  return true;
};

/* ---------- speaking ---------- */
/** Someone with the right voice: whoever is with you, if they can say it. */
const voiced = (v: 'f' | 'm') => (manly(look.host) === (v === 'm') ? look.host : v === 'm' ? 'kato' : 'mika');
const shadow: Skins['shadow'] = (body, voice, p) => {
  stage(body, 'cozy').classList.add('cz-say', 'cz-echo');
  const st = stageOf(voiced(voice), 'day', 'hello'), her = voice === 'f' ? 'her' : 'him';
  p.along[0].textContent = `Speak with ${her}`; p.along[0].className = 'btn'; if (p.along[1]) { p.along[1].className = 'play lk-p slow m'; p.along[1].setAttribute('aria-label', 'Speak along slowly'); p.along[1].replaceChildren(h('b', null, '½')); }
  p.listen.classList.add('lk-p', 'm');
  body.append(bubble(p.text, p.reveal), st.box, t('lk-h c', `Say it together with ${her}`), h('div', { class: 'row c along' }, p.listen, ...p.along), p.count, h('div', { class: 'solo' }, t('lk-b c', 'Now without the voice:'), p.alone, p.result));
  p.along.forEach((b) => b.addEventListener('click', () => body.classList.add('tried')));
  return () => {};
};
const theatre: Skins['theatre'] = (body, words, line, chips, after) => {
  const p = page(body, ['Look! Tell me: ', h('b', null, line)], [pic(words.find((w) => w !== 'hai' && w !== 'iie') ?? words[0]), ...chips], ...after);
  body.classList.remove('quiz'); body.classList.add('cz-show');
  return () => p.host.fig.play('yes');
};

/* ---------- two sounds ---------- */
function mouths(c: PickCtx, key: string) {
  const [a, b, target] = [...key], two = mouthPair(a, b); if (!two) return false;
  stage(c.body, 'cozy');
  c.body.append(hostRow('These two sound alike. Watch the mouth, then say them with me.'), h('div', { class: 'cz-mid' }, ...two.map((x) => h('div', { class: 'cz-mouth', role: 'button', 'aria-label': `Play ${kanaOf(x.k).r}`, onclick: () => sayKana(x.k) }, h('div', { class: 'l' }, glyphEl(x.k, 8), h('b', null, kanaOf(x.k).r)), h('div', { class: 'g' }, x.pic(), h('span', null, x.tip))))), t('lk-hint', 'Tap one to hear it.'));
  c.run.footer('Test my ears', () => {
    const p = page(c.body, 'Which one do you hear?', [h('div', { class: 'cz-snds' }, sound(() => c.spec.audio?.(), 'xl'), slow(() => sayKana(target, true), 'm'))], options(c, 'letters', (o) => [glyphEl(o.jp ?? '', 8)], (o) => `${o.jp} (${kanaOf(o.jp!).r})`, () => p.mid.replaceChildren(two.find((x) => x.k === target)!.pic(), h('div', { class: 'cz-mean' }, t('lk-ro sm', kanaOf(target).r), sound(() => sayKana(target), 's', 'play')), t('lk-hint', two.find((x) => x.k === target)!.tip))));
    c.spec.audio?.();
  });
}
export const talkPicks = { listenq, mouths } as Record<string, (c: PickCtx, k: string) => boolean | void>;
export const talk: Partial<Skins> = { dialogue, build, gap, grammar, shadow, theatre };
