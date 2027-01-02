/** The mistakes round: before a lesson ends, whoever is with you brings back what went wrong the first time, all together.
 * Nothing is graded again (the first try already was). It can be skipped. */
import { h, ic } from '../ui';
import { show } from '../engine';
import { sfx } from '../audio';
import { dress } from '../look/on';
import { fig } from './figs';
import { bubble } from './host';

const SAY: Record<string, [string, string]> = {
  nami: ['A few slipped past.', 'They always roll back in. Once more.'],
  aya: ['I kept a list.', 'Of course I did. One more go at each.'], kenji: ['Wait, wait!', 'I got these wrong too. Again, together?'], mika: ['Found these at the bottom of the box.', 'Shall we have another go?'],
  sato: ['Sit, sit. More tea.', 'These ones only need a second pour.'], kato: ['One moment.', 'A second look is how things stay.'], yuta: ['Found some!', 'These ones were hiding. Let’s catch them.'], fumi: ['I dropped a stitch or two.', 'So did you. We pick them up and go on.'],
  lin: ['I mix these up too!', 'Let’s do them once more.'], ryo: ['Take two!', 'Same lines, more feeling.'], haruka: ['Quick fix.', 'Two minutes and these are done.'], tanaka: ['One more round?', 'On the house.'], ishida: ['There is time.', 'Let us go over these again, slowly.'],
};
/** Who asks, how many there are, and where to go next. */
export function roundPage(who: string, n: number, go: () => void, skip: () => void) {
  const k = SAY[who] ? who : 'aya', [a, b] = SAY[k], f = fig(k, 'do'); sfx('tap');
  show(h('div', { class: 'top' }, h('button', { class: 'x', 'aria-label': 'Skip', onclick: skip }, ic('close', ''))),
    h('div', { class: 'pg stage lk-cozy cz-full' }, bubble(h('p', null, h('b', null, a), ' ', b)), h('div', { class: 'cz-do' }, f), h('div', { class: 'cz-txt' }, h('h1', null, n === 1 ? 'One to go over' : `${n} to go over`), h('p', { class: 'lk-sub c' }, 'This does not count against you.'))),
    h('div', { class: 'ft' }, h('button', { class: 'btn', onclick: go }, 'Once more'), h('button', { class: 'link c', onclick: skip }, 'Skip')));
  dress('cozy');
}
