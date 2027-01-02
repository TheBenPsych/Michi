/** A story stone: a short scene on a chapter's path, played with words the chapter has just taught. It is extra: the course goes on
 * without it, and nothing in it is graded. Listen first without words, then read, then one question about what happened. */
import { choose, dialogue } from '../cards';
import type { Card } from '../engine';
import type { Part } from './path';

type Line = [string, 'f' | 'm', string];
interface Scene { /** Where we are, in English. */ at: string; lines: Line[]; ask: string; /** The right answer first. */ opts: [string, string, string]; /** What to say about it afterwards. */ why: string }
export interface Story { /** The step (0-based) after which it opens. */ after: number; part: Part; scenes: Scene[] }
/** By chapter (0-based). Use only lines its chapter has taught by then. */
export const STORIES: Record<number, Story> = {
  0: { after: 3, part: { title: 'Story: The lost breakfast', goal: 'follow a short story with your first greetings', icon: 'story', who: 'kenji', hi: 'I ran to the station this morning. Want to hear what happened?' }, scenes: [
    { at: 'Mika steps outside. Mr Sato is already in his garden.', lines: [['Mr Sato', 'm', 'ohayo'], ['Mika', 'f', 'ohayo']], ask: 'When does this happen?', opts: ['In the morning', 'In the afternoon', 'At night'], why: 'おはようございます is said in the morning.' },
    { at: 'Kenji races past and drops his toast. Mika calls out to him.', lines: [['Mika', 'f', 'sumimasen'], ['Kenji', 'm', 'arigato']], ask: 'Why does Mika say すみません?', opts: ['To get his attention', 'To thank him', 'To say good night'], why: 'すみません is “excuse me” as well as “sorry”.' },
    { at: 'It is dark. Someone knocks on Mika’s door, holding two slices of toast.', lines: [['Kenji', 'm', 'konbanwa'], ['Mika', 'f', 'konbanwa'], ['Kenji', 'm', 'arigato']], ask: 'Why has Kenji come?', opts: ['To say thank you', 'To say sorry', 'To say good morning'], why: 'He says こんばんは, good evening, and then thank you.' },
  ] },
  1: { after: 8, part: { title: 'Story: Who is the teacher?', goal: 'follow a story about people who meet', icon: 'story', who: 'lin', hi: 'My first evening of class was so embarrassing. Listen to this.' }, scenes: [
    { at: 'Lin is early. A tall man with a book stands by the window.', lines: [['Lin', 'f', 'hajimemashite'], ['Mr Katō', 'm', 's_kato']], ask: 'What does he tell her?', opts: ['His name', 'His age', 'The time'], why: 'かとうです means “I’m Katō”.' },
    { at: 'Lin smiles. Another student, she thinks.', lines: [['Lin', 'f', 's_wgaku'], ['Mr Katō', 'm', 's_wsensei']], ask: 'So who is the teacher?', opts: ['Mr Katō', 'Lin', 'Nobody yet'], why: 'わたしは せんせいです: “I’m a teacher”. Oh no.' },
    { at: 'Lin turns red. The woman in the next seat laughs and leans over.', lines: [['Mika', 'f', 's_wmika'], ['Lin', 'f', 'yoroshiku']], ask: 'Who has Lin just met?', opts: ['Mika', 'Mr Sato', 'Another teacher'], why: 'And she ends with よろしくおねがいします, as you do when you meet someone.' },
  ] },
  2: { after: 13, part: { title: 'Story: The box that moved', goal: 'follow a story full of questions', icon: 'story', who: 'tanaka', hi: 'Remember the box in my café? It moved. I was carrying three cups.' }, scenes: [
    { at: 'A box sits on the café counter. It wobbles, all by itself.', lines: [['Ms Tanaka', 'f', 's_nan'], ['Kenji', 'm', 's_inu_ka']], ask: 'What does Kenji think is in it?', opts: ['A dog', 'A cat', 'A crab'], why: 'いぬですか: “Is it a dog?”' },
    { at: 'Lin comes running in, and lifts the lid a little.', lines: [['Ms Tanaka', 'f', 's_neko_ka'], ['Lin', 'f', 's_hai_neko']], ask: 'Was Kenji right?', opts: ['No, it is a cat', 'Yes, it is a dog', 'No, it is empty'], why: 'はい、ねこです: “Yes, it’s a cat”.' },
    { at: 'Kenji bows to the cat, very politely.', lines: [['Kenji', 'm', 's_onamae'], ['Lin', 'f', 's_mochi']], ask: 'What is the cat called?', opts: ['Mochi', 'Momo', 'Kenji'], why: 'もちです. A mochi is a soft, round rice cake. So is she.' },
  ] },
};
/** The cards of a story: listen and read a scene, then say what happened. */
export const storyCards = (s: Story): Card[] => s.scenes.flatMap((x) => [
  { ...dialogue(x.at, x.lines), practice: true },
  { ...choose({ tag: 'listen', prompt: x.ask, cols: 1, look: ['listenq', x.lines[0][2]], talk: { lines: x.lines, ask: x.ask }, opts: x.opts.map((label, i) => ({ label, ok: i === 0 })), ok: x.why, no: x.why }), practice: true },
]);
/** Someone on the path has a minute: how they ask, and what they say at the end. */
export const MINUTE: Record<string, [string, string]> = {
  sato: ['The tea needs a minute. Shall we go over a few things while it draws?', 'And the tea is ready!'], kenji: ['My train is late, for once. Quick, test me? I mean, test you?', 'Train’s here. Thanks!'],
  kato: ['A minute of looking back is worth ten of looking ahead. Shall we?', 'Well remembered.'], haruka: ['Five questions. One minute. I bet you can.', 'Told you.'], tanaka: ['It’s quiet in the café. Keep me company with a few words?', 'That was lovely.'],
  mika: ['I’m still unpacking, and I need a break. Ask me a few words?', 'Back to the boxes. Thank you!'], aya: ['The ink has to dry. Shall we go over a few things?', 'Dry, and not one smudge.'], fumi: ['Sit with me while I finish this row. Tell me what you remember.', 'There. The row is done, and so are you.'],
  yuta: ['I’m collecting things people forgot. Can you find five?', 'Found them all!'], lin: ['Mochi is asleep on my book. Practise with me until she wakes up?', 'She’s up. Same time tomorrow?'], ryo: ['I need a scene partner. Five lines, no audience. Please?', 'And… curtain!'],
};
