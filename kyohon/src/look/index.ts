/** Connects the looks to the cards. Loaded once from main.ts. */
import './look.css';
import { skins, PickCtx } from './on';
import { meetKana, writeKana, typeSound, rowDone, pickLetters } from './letters';
import { meetWord, spell, recall, pickWords } from './words';
import { hear, pickPhrases } from './phrases';
import { grammar, build, gap } from './grammar';
import { dialogue, pickListen } from './listen';
import { say, shadow, theatre, tune } from './speak';
import { scene, pickScenes } from './scenes';
import { number, redpen, note, small, ask } from './counter';

const picks: Record<string, (c: PickCtx, key: string) => boolean | void> = { ...pickLetters, ...pickWords, ...pickPhrases, ...pickListen, ...pickScenes };
Object.assign(skins, { meetKana, writeKana, typeSound, rowDone, meetWord, spell, recall, hear, grammar, build, gap, dialogue, say, shadow, theatre, tune, number, redpen, note, small, ask, scene, pick: (kind: string, c: PickCtx) => { const f = picks[kind]; return f ? f(c, c.spec.look![1]) !== false : false; } });
