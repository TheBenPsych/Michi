/** "The story that grows": one short story for each review chapter, told line by line. The words light up with the voice, questions sit
 * inside the story, and the last line is the joke. Later stories get longer and lean less on English. Nothing is graded. */
import { h } from '../ui';
import { stopAudio } from '../audio';
import type { Card } from '../engine';
import { fig, NAMES } from '../cozy/figs';
import { again, choices, playPage, spoken } from './kit';
import { L } from '../data/content';

type Beat = ['n', string] | ['s', string, 'f' | 'm', string] | ['q', string, [string, string, string], string];
export interface Tale { title: string; who: string; beats: Beat[] }
/** By chapter (0-based). Only lines the chapter has taught by then; the right answer comes first. */
export const TALES: Record<number, Tale> = {
  6: { title: 'The wrong umbrella', who: 'kenji', beats: [
    ['n', 'It is raining. Kenji runs onto the platform under a very small umbrella.'], ['s', 'mika', 'f', 'ohayo'], ['s', 'kenji', 'm', 's_nanji'], ['s', 'mika', 'f', 's_9jihan'], ['q', 'What does Mika tell him?', ['It’s half past nine', 'It’s nine o’clock', 'It’s half past ten'], 'くじ is nine o’clock, and はん makes it half past.'],
    ['n', 'Mika looks up. The umbrella has beetles on it.'], ['s', 'mika', 'f', 's_dareno'], ['s', 'kenji', 'm', 'play_kaasan_kasa'], ['q', 'Whose umbrella does Kenji think it is?', ['His mother’s', 'Mika’s', 'His teacher’s'], 'おかあさんの かさ: the owner comes first.'],
    ['n', 'Mika turns the handle around. There is a name on it.'], ['s', 'mika', 'f', 'play_yuta_kasa'], ['n', 'Across the street, a small boy stands in the rain. He waves a paper sword.'], ['s', 'kenji', 'm', 'sumimasen'],
  ] },
  12: { title: 'One coin', who: 'yuta', beats: [
    ['n', 'Grandma Fumi gives Yuta one coin. “Buy yourself something nice,” she says.'], ['s', 'sato', 'm', 'irasshaimase'], ['s', 'yuta', 'f', 'play_cake_please'], ['n', 'Yuta looks along the counter. His eyes get very big.'], ['s', 'yuta', 'f', 's_kore_mo'], ['s', 'yuta', 'f', 's_juusu_mo'], ['q', 'What is Yuta doing?', ['Asking for more and more', 'Giving the cake back', 'Asking where the juice is'], 'も means “too”. This too, and juice too.'],
    ['s', 'yuta', 'f', 's_ikura'], ['s', 'sato', 'm', 's_3000en'], ['s', 'yuta', 'f', 'play_takaine'], ['n', 'Very slowly, Yuta puts his coin down.'], ['s', 'sato', 'm', 'play_not500'], ['q', 'What is the trouble?', ['It costs more than he has', 'The shop is closed', 'He took the wrong cake'], 'じゃないですよ: “it is not, you know”. He needs 3,000 yen and has 500.'],
    ['n', 'A long silence. Yuta puts the cake back. And the juice.'], ['s', 'yuta', 'f', 'play_gum'],
  ] },
  18: { title: 'The new Kenji', who: 'kenji', beats: [
    ['n', 'Sunday evening. Kenji has a plan. From tomorrow, everything changes.'], ['s', 'kenji', 'm', 'play_daily7_m'], ['n', 'Monday. Aya finds him running down the street.'], ['s', 'aya', 'f', 's_nanji'], ['s', 'kenji', 'm', 'play_9jihan_m'], ['q', 'Did Kenji get up at seven?', ['It doesn’t look like it', 'Yes, as planned', 'He got up even earlier'], 'しちじ was the plan. くじはん is what it is now.'],
    ['s', 'aya', 'f', 'play_breakfastq'], ['s', 'kenji', 'm', 'play_justcoffee'], ['n', 'Wednesday. Mr Sato stands at the door with two rackets.'], ['s', 'sato', 'm', 's_tenisu_shimasenka'], ['s', 'kenji', 'm', 'play_tonight_bit'], ['q', 'What does Kenji mean?', ['No, but politely', 'Yes, but only tonight', 'He doesn’t understand'], 'ちょっと… with nothing after it is a kind way to say no.'],
    ['n', 'Saturday. Kenji sleeps until noon. Then it is Sunday evening again.'], ['s', 'kenji', 'm', 'play_tomorrow7'],
  ] },
};
export const taleCard = (ch: number): Card => ({ practice: true, tag: 'listen', play: 'tale', build(run, body) {
  const t = TALES[ch], list = h('div', { class: 'pl-tale' }); playPage(body, 'tale', t.title); let i = 0, me = 0;
  const cover = h('div', { class: 'cover1' }, fig(t.who, 'stand')), down = () => requestAnimationFrame(() => body.scrollTo({ top: body.scrollHeight, behavior: document.querySelector('.motion') ? 'smooth' : 'auto' }));
  const ready = () => { const last = i >= t.beats.length; run.footer(last ? 'The end' : 'Continue', last ? () => run.next() : next); };
  const next = () => { cover.remove(); stopAudio(); me++; const b = t.beats[i++], now = me;
    if (b[0] === 'n') { list.append(h('p', { class: 'tn' }, b[1])); ready(); return down(); }
    if (b[0] === 'q') { const [, ask, opts, why] = b, box = h('div', { class: 'tq' }, h('b', null, ask), choices(opts, (ok) => { if (ok) { run.tell(true, why, 'That’s it', ['Continue', next]); if (i >= t.beats.length) ready(); } else again(run, 'Not quite', 'Tap the last line to hear it once more.', 'Try again', () => run.footer('Continue', next, false)); down(); })); list.append(box); run.footer('Continue', next, false); return down(); }
    const [, who, v, id] = b, f = fig(who, 'bust'), sp = spoken(id, v), en = h('small', { class: 'en', lang: 'en' }, L[id].en), say = () => sp.say(false, f, who).then(() => en.classList.add('on'));
    // the words can be tapped for the dictionary, so the sound is on the face
    list.append(h('div', { class: 'ts' }, h('button', { class: 'face', 'aria-label': `${NAMES[who]}: hear it again`, onclick: () => void say() }, f), h('div', { class: 'cz-bub' }, sp.el, en))); ready(); down(); void say(); if (!document.querySelector('.motion')) en.classList.add('on'); if (now) setTimeout(() => en.classList.add('on'), 2500);
  };
  body.append(cover, list); run.footer('Start the story', next);
} });
