import LINES from './lines.json';
import type { Tag } from '../engine';
export interface Line { ja: string; tts: string; en: string; chunks: string[][]; heard: string[]; voices: string[] }
export const L = LINES as Record<string, Line>;
export type Scene = 'morning' | 'day' | 'evening' | 'gift' | 'excuse' | 'house' | 'blue' | 'station' | 'face' | 'red' | 'pond' | 'sign'
  | 'sushi' | 'umbrella' | 'chair' | 'meet' | 'octopus' | 'mouth' | 'hand' | 'desk' | 'me' | 'student' | 'teacher' | 'noren';

export interface Phrase { id: string; scene: Scene; when: string; cue: string }
export const PHRASES: Phrase[] = [
  { id: 'ohayo', scene: 'morning', when: 'In the morning', cue: 'It is morning. Greet someone.' },
  { id: 'konnichiwa', scene: 'day', when: 'During the day', cue: 'It is the middle of the day. Greet someone.' },
  { id: 'konbanwa', scene: 'evening', when: 'In the evening', cue: 'It is evening. Greet someone.' },
  { id: 'arigato', scene: 'gift', when: 'Someone gives you something', cue: 'Someone hands you a gift. Thank them.' },
  { id: 'sumimasen', scene: 'excuse', when: 'To get attention or apologise', cue: 'You need to get past someone. What do you say?' },
  { id: 'hajimemashite', scene: 'meet', when: 'Meeting someone for the first time', cue: 'You meet someone for the first time. What do you say first?' },
  { id: 'yoroshiku', scene: 'meet', when: 'After you introduce yourself', cue: 'You have just said your name to someone new. How do you finish?' },
];
export const phrase = (id: string) => PHRASES.find((p) => p.id === id)!;

/** step is the course-wide step number (1-based) that introduces the word. mixed: has letters not taught yet, so it is always shown with romaji and never spelled. */
export interface Word { id: string; scene: Scene; step: number; mixed?: boolean }
export const WORDS: Word[] = [
  { id: 'ie', scene: 'house', step: 2 }, { id: 'ao', scene: 'blue', step: 2 },
  { id: 'eki', scene: 'station', step: 4 }, { id: 'kao', scene: 'face', step: 4 }, { id: 'aka', scene: 'red', step: 4 }, { id: 'ike', scene: 'pond', step: 4 },
  { id: 'sushi', scene: 'sushi', step: 6 }, { id: 'kasa', scene: 'umbrella', step: 6 }, { id: 'isu', scene: 'chair', step: 6 }, { id: 'asa', scene: 'morning', step: 6 },
  { id: 'tako', scene: 'octopus', step: 8 }, { id: 'kuchi', scene: 'mouth', step: 8 }, { id: 'te', scene: 'hand', step: 8 }, { id: 'tsukue', scene: 'desk', step: 8 },
  { id: 'watashi', scene: 'me', step: 9, mixed: true }, { id: 'gakusei', scene: 'student', step: 9, mixed: true }, { id: 'sensei', scene: 'teacher', step: 9, mixed: true },
];
export const word = (id: string) => WORDS.find((w) => w.id === id)!;

/** A grammar point: a short note, and example sentences (line ids) used for study, practice and tests. */
export interface Grammar { id: string; title: string; pattern: string; note: string; more: string; examples: string[] }
export const GRAMMAR: Grammar[] = [
  { id: 'desu', title: 'X です · it is X, I am X', pattern: '[thing or name] です',
    note: 'Put です (desu) after a word to say “it is” or “I am”. Japanese often leaves out who or what, because it is clear from the situation.',
    more: 'The u at the end of desu is very soft, so it sounds like “dess”. です does not change for I, you, he or it, or for one or many.',
    examples: ['s_sushi', 's_kasa', 's_isu', 's_tako', 's_tsukue', 's_kato', 's_mika'] },
  { id: 'wa', title: 'X は Y です · X is Y', pattern: '[topic] は [description] です',
    note: 'は marks what you are talking about, the topic. In this job it is read wa, not ha. わたしは がくせいです means “I am a student”.',
    more: 'The letter は is ha in every other word, for example in はじめまして. Only the topic marker is read wa. Once the topic is clear, Japanese speakers drop it: just がくせいです.',
    examples: ['s_wgaku', 's_wsensei', 's_wmika', 's_katosensei'] },
];
export const grammar = (id: string) => GRAMMAR.find((g) => g.id === id)!;

export interface Step {
  title: string; sub: string; mins: number; can: string; story: string; next: string;
  /** Every kana the learner is expected to know once the step is finished. */
  kana: string;
  /** Items introduced in this step (k: kana, w: word, p: phrase, g: grammar), for the pacing check and the "last time" look-back. */
  items: string[];
  scene: Scene; tags: Tag[];
}
export interface Chapter { title: string; can: string; story: string; cover: Scene; sign?: { scene: Scene; title: string; text: string }; steps: Step[] }

const K1 = 'あいうえおかきくけこ', K2 = K1 + 'さしすせそ', K3 = K2 + 'たちつてと';
const ks = (s: string) => [...s].map((k) => `k:${k}`);
export const CHAPTERS: Chapter[] = [
  { title: 'First words', can: 'greet people, say thank you and excuse me, and read ten letters', cover: 'morning',
    story: 'Mika has just moved to a small street in Tokyo. On her first morning she meets Mr Sato from next door, and has no idea what to say.',
    sign: { scene: 'sign', title: 'You can read this sign', text: 'Station signs in Japan show the name in hiragana. Every letter on this one is yours: あ · お · き. It says Aoki.' },
    steps: [
      { title: 'Hello', sub: 'Three greetings by ear', mins: 5, can: 'You can greet someone at any time of day', story: 'Mika met Mr Sato from next door on her first morning, and managed a polite Ohayō gozaimasu.', next: 'Next: the five vowel sounds, and your first Japanese letters.',
        kana: '', items: ['p:ohayo', 'p:konnichiwa', 'p:konbanwa'], scene: 'morning', tags: ['listen'] },
      { title: 'The five vowels', sub: 'あ い う え お and two words', mins: 8, can: 'You can read and write the five vowels', story: 'Back home, she started on the letters she kept seeing on signs: the five vowels.', next: 'Next: the greetings come back, plus thank you and excuse me.',
        kana: 'あいうえお', items: [...ks('あいうえお'), 'w:ie', 'w:ao'], scene: 'house', tags: ['read'] },
      { title: 'Thank you', sub: 'Greetings again, and two new phrases', mins: 6, can: 'You can thank someone and get their attention', story: 'Mr Sato brought round a small welcome gift. She thanked him properly.', next: 'Next: five more letters, the k row.',
        kana: 'あいうえお', items: ['p:arigato', 'p:sumimasen'], scene: 'gift', tags: ['speak', 'listen'] },
      { title: 'The k row', sub: 'か き く け こ and four words', mins: 10, can: 'You can read and write ten letters', story: 'On the walk to the station, she read her first real words on the signs.', next: 'Next: short exchanges aloud, then the chapter check.',
        kana: K1, items: [...ks('かきくけこ'), 'w:eki', 'w:kao', 'w:aka', 'w:ike'], scene: 'face', tags: ['read'] },
      { title: 'Put it together', sub: 'Speaking and the chapter check', mins: 7, can: '', next: '', story: 'By the end of the week she could greet the whole street, and say thank you and excuse me without thinking.',
        kana: K1, items: [], scene: 'excuse', tags: ['speak', 'read'] },
    ] },
  { title: 'Nice to meet you', can: 'introduce yourself, say what you are, and read twenty letters', cover: 'meet',
    story: 'Mika has signed up for an evening Japanese class near the station. On the first night everyone has to introduce themselves, in Japanese.',
    sign: { scene: 'noren', title: 'You can read this curtain', text: 'Restaurants hang a short cloth curtain over the door, called a noren, with the name or the food on it. This one says すし: sushi is served here.' },
    steps: [
      { title: 'The s row', sub: 'さ し す せ そ and four words', mins: 10, can: 'You can read and write the s row', story: 'Before class she ate at a small sushi bar by the station, and could read the curtain over its door.', next: 'Next: how to say “I am” and “it is”, and meeting someone new.',
        kana: K2, items: [...ks('さしすせそ'), 'w:sushi', 'w:kasa', 'w:isu', 'w:asa'], scene: 'sushi', tags: ['read'] },
      { title: 'Nice to meet you', sub: 'はじめまして, よろしく and です', mins: 9, can: 'You can greet someone new and say who you are', story: 'At the door of the class, the teacher bowed and said Hajimemashite. Katō desu. Mika answered the same way.', next: 'Next: the t row, and four more words.',
        kana: K2, items: ['p:hajimemashite', 'p:yoroshiku', 'g:desu'], scene: 'meet', tags: ['listen', 'speak'] },
      { title: 'The t row', sub: 'た ち つ て と and four words', mins: 10, can: 'You can read and write twenty letters', story: 'The classroom had rows of small desks. Mr Katō wrote the t row on the board.', next: 'Next: わたしは and the words for student and teacher.',
        kana: K3, items: [...ks('たちつてと'), 'w:tako', 'w:kuchi', 'w:te', 'w:tsukue'], scene: 'desk', tags: ['read'] },
      { title: 'I am a student', sub: 'わたしは … です', mins: 9, can: 'You can say what you are, and what someone else is', story: 'Then it was her turn. She stood up, and the words came: わたしは がくせいです.', next: 'Next: the whole introduction aloud, then the chapter check.',
        kana: K3, items: ['w:watashi', 'w:gakusei', 'w:sensei', 'g:wa'], scene: 'student', tags: ['listen', 'speak'] },
      { title: 'Put it together', sub: 'Your introduction and the chapter check', mins: 8, can: '', next: '', story: 'At the station, Mr Sato from next door asked how class went. She told him, in Japanese.',
        kana: K3, items: [], scene: 'teacher', tags: ['speak', 'read'] },
    ] },
];

/** All steps of the course in order. S.step counts finished steps across chapters. */
export const STEPS: Step[] = CHAPTERS.flatMap((c) => c.steps);
export const STEP_KANA = STEPS.map((s) => s.kana);
export const STEP_ITEMS = STEPS.map((s) => s.items);
/** Which chapter a course-wide step belongs to, its place in that chapter, and the chapter's first step. */
export function where(step: number) {
  let first = 0;
  for (let c = 0; c < CHAPTERS.length; c++) {
    const n = CHAPTERS[c].steps.length;
    if (step < first + n || c === CHAPTERS.length - 1) return { ch: c, chapter: CHAPTERS[c], i: step - first, first, count: n };
    first += n;
  }
  throw new Error('no chapters');
}

/** The story so far after a number of finished steps: the last three lines, so it still makes sense after a break. */
export const storySoFar = (done: number) => STEPS.slice(0, done).map((s) => s.story).slice(-3);
