/** Connects the looks to the cards. Loaded once from main.ts. */
import './look.css';
import '../cozy/cozy.css';
import { skins, look, PickCtx } from './on';
import { meetKana, writeKana, typeSound, rowDone, pickLetters } from './letters';
import { meetWord, spell, recall, pickWords } from './words';
import { hear, pickPhrases } from './phrases';
import { grammar, build, gap } from './grammar';
import { dialogue, pickListen } from './listen';
import { say, shadow, theatre, tune } from './speak';
import { scene, pickScenes } from './scenes';
import { number, redpen, note, small, ask } from './counter';
import { cozy, cozyPicks } from '../cozy/skins';
import { talk, talkPicks } from '../cozy/talk';

const picks: Record<string, (c: PickCtx, key: string) => boolean | void> = { ...pickLetters, ...pickWords, ...pickPhrases, ...pickListen, ...pickScenes };
Object.assign(skins, { meetKana, writeKana, typeSound, rowDone, meetWord, spell, recall, hear, grammar, build, gap, dialogue, say, shadow, theatre, tune, number, redpen, note, small, ask, scene, pick: (kind: string, c: PickCtx) => { const f = picks[kind]; return f ? f(c, c.spec.look![1]) !== false : false; } });

// Cozy chapters: the same cards with the same rules, asked by the person who is with you.
type Any = (...a: unknown[]) => unknown;
const plain = { ...skins } as Record<string, Any>;
for (const [k, f] of Object.entries({ ...cozy, ...talk }) as [string, Any][]) (skins as Record<string, Any>)[k] = (...a) => (look.host ? f(...a) : plain[k](...a));
skins.pick = (kind, c) => { const f = look.host ? (cozyPicks[kind] ?? talkPicks[kind]) : undefined; return f && f(c, c.spec.look![1]) !== false ? true : (plain.pick(kind, c) as boolean); };
