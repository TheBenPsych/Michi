/** Talk phrases: rescue phrases (ask again, slower, I don't understand, um…) and aizuchi (the small reactions that keep a
 * conversation going), taught two at a time at the end of chapters 8 to 12, just before the chapter conversation.
 * Study, then practice, then a graded check, then say it, like every other new item. */
import { look, skins } from './look/on';
import { Card } from './engine';
import { hear, whenPhrase, whichPhrase, sayIt, practise } from './cards';
import { h } from './ui';
import { phrase, TALK_TEACH, RESCUE, talkKnown } from './data/content';

const BASE = ['sumimasen', 'arigato', 'konnichiwa'];
const INTRO: Record<string, [string, string]> = {
  rescue: ['Rescue phrases', 'Real people talk fast and use words you haven’t met. Fluent learners aren’t the ones who catch everything; they ask. These phrases keep a conversation alive when you get lost, and from now on the people you talk to will sometimes speak too fast on purpose.'],
  aizuchi: ['Aizuchi: showing you’re listening', 'Japanese listeners make small sounds while the other person talks: へえ, そうですか, なるほど. Staying silent can feel cold. In the chapter conversations you can now tap or say a reaction after each reply.'],
};
const note = (k: 'rescue' | 'aizuchi'): Card => ({
  tag: 'speak',
  build(run, body) {
    if (look.on && k === 'rescue') skins.scene?.(body, 'buoy');
    body.append(h('div', { class: 'note' }, h('b', null, INTRO[k][0]), h('p', null, INTRO[k][1])));
    run.footer('Next', run.next);
  },
});

/** The talk lesson for a chapter (0-based), or nothing. */
export function talkLesson(ch: number): Card[] {
  const ids = TALK_TEACH[ch];
  if (!ids) return [];
  const pool = [...BASE, ...talkKnown(ch)], first = Object.keys(TALK_TEACH).map(Number);
  const cards: Card[] = [];
  if (ch === first[0]) cards.push(note('rescue'));
  if (ids.some((id) => !RESCUE.includes(id)) && !talkKnown(ch - 1).some((id) => !RESCUE.includes(id))) cards.push(note('aizuchi'));
  cards.push(...ids.map((id) => hear(id)), ...ids.map((id) => practise(whenPhrase(id, pool))));
  cards.push(...ids.map((id) => whichPhrase(id, pool)));
  cards.push(...ids.map((id) => sayIt({ id, cue: phrase(id).cue, scene: phrase(id).scene, item: `p:${id}` })));
  return cards;
}
