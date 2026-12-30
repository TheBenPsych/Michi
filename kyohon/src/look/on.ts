/** The custom lesson looks: every kind of lesson card has its own picture, colours and movement (station signs, lanterns, a train…).
 * Chapters listed in LOOK_CHAPTERS use them; everywhere else the plain cards in cards.ts are drawn as before.
 * cards.ts keeps all the rules (what is right, what is graded); a skin only draws and calls back. */
import type { Run } from './../engine';
import type { Opt, PickSpec, Tier1, SpellModel, BuildModel, SaySpec } from '../cards';

/** How many chapters, from the first, have the new looks. */
export const LOOK_CHAPTERS = 8;
export const look: { on: boolean; /** The person who is with you in this lesson (src/cozy), or nobody. */ host: string; /** What that person does when an answer is in. */ react?: (ok: boolean, row?: number) => void } = { on: false, host: '' };
/** The chapters in the cozy style: one person asks, listens and reacts (src/cozy). */
export const cozyFor = (ch: number) => ch < 3;
export const lookFor = (ch: number) => ch < LOOK_CHAPTERS;

export interface PickCtx { run: Run; body: HTMLElement; spec: PickSpec; opts: Opt[]; practice: boolean;
  /** Record the answer. The skin then shows it in its own picture. */
  answer(o: Opt, say?: { title?: string; msg?: string | Node }): boolean }
/** What a scene needs to know: the chapter (0-based) and who is in it. */
export interface SceneInfo { ch?: number; who?: string }
export interface Skins {
  meetKana(run: Run, body: HTMLElement, k: string, then: string): void;
  writeKana(run: Run, body: HTMLElement, k: string, mode: 'trace' | 'free', name: string): void;
  pick(kind: string, c: PickCtx): boolean;
  typeSound(run: Run, body: HTMLElement, kana: string, want: string, done: (typed: string, say: (ok: boolean) => { title?: string; msg?: string }) => boolean): void;
  meetWord(run: Run, body: HTMLElement, id: string, n?: [number, number]): boolean;
  spell(m: SpellModel): void;
  hear(run: Run, body: HTMLElement, id: string): boolean;
  grammar(run: Run, body: HTMLElement, gid: string, examples: string[], rest: string[]): boolean;
  build(m: BuildModel): void;
  gap(m: Tier1): void;
  dialogue(run: Run, body: HTMLElement, title: string, lines: [string, 'f' | 'm', string][]): void;
  recall(run: Run, body: HTMLElement, item: string): boolean;
  rowDone(run: Run, body: HTMLElement, letters: string[]): void;
  tune(run: Run, body: HTMLElement, words: string[]): void;
  /** The scene and the task of a speaking card. Gives back what happens when it went well. */
  say(body: HTMLElement, s: SaySpec): () => void;
  /** Speaking along. Gives back what to do each time the voice starts. */
  shadow(body: HTMLElement, voice: 'f' | 'm', parts: { text: HTMLElement; reveal: HTMLElement | null; listen: HTMLElement; along: HTMLElement[]; count: HTMLElement; alone: HTMLElement; result: HTMLElement }): () => void;
  theatre(body: HTMLElement, words: string[], ask: string, chips: HTMLElement[], after: HTMLElement[]): () => void;
  /** Type the number you hear. finish() records the answer. */
  number(m: { run: Run; body: HTMLElement; id: string; want: string; finish: (typed: string) => boolean }): void;
  /** Find the mistake: the text on paper, a place for the next question, and how a word is put right. */
  redpen(body: HTMLElement, box: HTMLElement, ask: string): { host: HTMLElement; next(...kids: Node[]): void; fix(slot: HTMLElement, wrong: Node, right: Node): void };
  /** A note about life in Japan. */
  note(run: Run, body: HTMLElement, title: string, text: string): void;
  /** Every letter that can take a small ゃ ゅ ょ. */
  small(run: Run, body: HTMLElement, letters: string[], tails: string[]): void;
  /** The picture and colours for a card that adds its own parts below. */
  scene(body: HTMLElement, kind: string, info?: SceneInfo): boolean;
  /** Someone asks about you. The card adds the answer below. */
  ask(body: HTMLElement, q: [string, string], play: () => void): void;
}
/** Filled in by look/index.ts. Empty in tests that have no page to draw on. */
export const skins: Partial<Skins> = {};

/** Put a look on the whole screen: its colours come from look.css. Cleared by show() when the screen changes. */
export const dress = (name: string, tone = '') => {
  const a = document.getElementById('app'); if (!a) return;
  a.dataset.look = name; if (tone) a.dataset.tone = tone; else delete a.dataset.tone;
};
export const undress = () => { const a = document.getElementById('app'); if (a) { delete a.dataset.look; delete a.dataset.tone; } };
