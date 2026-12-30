/** Kanji by their parts. Most kanji are built from a few dozen smaller pieces: one tells you roughly what the kanji is about (氵, water,
 * in 海 and 泳), another often tells you how it is read (交, こう, in 校 and 効). A part is taught once a couple of kanji with it are
 * known, just before a new kanji that has it, so the learner can work the new one out before being told. It then comes back, further
 * and further apart, when later kanji have it. Nothing here is graded. src/data/partlist.json says what is taught (written by hand);
 * parts.json says which strokes each part is (scripts/parts.py). src/cozy/parts.ts draws the cards. */
import LIST from './data/partlist.json';
import DATA from './data/parts.json';
import { STEP_ITEMS } from './data/content';
import { isKanji, kanaOf } from './data/kana';
import { S, knows } from './store';

export interface Part {
  id: string;
  /** What it means, or null for a part that carries a reading. */
  name: string | null;
  /** The reading it carries, in hiragana. */
  kana?: string;
  note: string;
  /** Kanji where the promise holds: the meaning really fits, or the taught reading is the part's. */
  fits: string[];
  /** Kanji whose meaning is too close to be a fair wrong answer. */
  near: string;
  /** A sound part: how many of the course's kanji with it can be read that way, and how many there are. */
  odds?: [number, number];
}
const IN = DATA.in as Record<string, Record<string, number[]>>, SOUND = DATA.sound as unknown as Record<string, [string, number, number]>;
export const MODEL = DATA.model as unknown as Record<string, [string, [number, number, number]]>;
export const PARTS: Part[] = [
  ...(LIST.parts as string[][]).map(([id, name, note, fits, near]) => ({ id, name, note, fits: [...fits], near })),
  ...(LIST.sounds as string[][]).map(([id, kana]) => ({ id, name: null, kana, note: '', fits: [...SOUND[id][0]], near: '', odds: [SOUND[id][1], SOUND[id][2]] as [number, number] })),
];
const BY = new Map(PARTS.map((p) => [p.id, p]));
export const partOf = (id: string) => BY.get(id)!;
/** Which strokes of a kanji are this part (0-based), or undefined when it has no such part. */
export const strokesIn = (k: string, id: string): number[] | undefined => IN[k]?.[id];

/** The kanji a part is squeezed from, when it is one. */
const FULL: Record<string, string> = { 亻: '人', 氵: '水', 扌: '手', 忄: '心', 灬: '火', 刂: '刀', 飠: '食', 礻: '示', 衤: '衣', 冫: '氷', '⺨': '犬', 艹: '草', 竹: '竹' };
export const fullOf = (id: string) => FULL[id] ?? id;
/** The step (0-based) each kanji is taught in. */
const taught = new Map<string, number>();
STEP_ITEMS.forEach((items, n) => { for (const x of items) if (x.startsWith('k:') && isKanji(x.slice(2)) && !taught.has(x.slice(2))) taught.set(x.slice(2), n); });
export const kanjiWith = (id: string) => [...taught.keys()].filter((k) => IN[k]?.[id]);

export interface Plan { id: string; /** The new kanji to work out. */ k: string; /** Known kanji to show it in. */ ex: string[] }
/** The part each step teaches, and the part it asks about again. One of the two at most. */
export const NEW_PART = new Map<number, Plan>(), PART_AGAIN = new Map<number, Plan>(), partStep = new Map<string, number>();
/** Steps to wait before a part is asked about again. */
const WAIT = [8, 40, 200, 700];
{
  const byStep = new Map<number, string[]>(), known = new Set<string>(), asked = new Map<string, [number, number]>();
  for (const [k, n] of taught) byStep.set(n, [...(byStep.get(n) ?? []), k]);
  for (const [n, fresh] of [...byStep].sort((a, b) => a[0] - b[0])) {
    const own = (id: string) => (partOf(id).name && known.has(fullOf(id)) ? 1 : 0);
    const plan = (p: Part): Plan | null => { const k = p.fits.find((x) => fresh.includes(x)); return k ? { id: p.id, k, ex: p.fits.filter((x) => known.has(x)) } : null; };
    const left = (p: Part) => p.fits.filter((x) => taught.get(x)! > n).length;
    const ready = PARTS.filter((p) => !partStep.has(p.id)).map(plan).filter((x): x is Plan => !!x && x.ex.length > 0 && x.ex.length + own(x.id) >= 2).sort((a, b) => left(partOf(a.id)) - left(partOf(b.id)));
    if (ready[0]) { NEW_PART.set(n, ready[0]); partStep.set(ready[0].id, n); asked.set(ready[0].id, [n, 0]); }
    else {
      const due = [...asked].filter(([, [at, i]]) => i < WAIT.length && n - at >= WAIT[i]).map(([id]) => plan(partOf(id))).find((x) => !!x);
      if (due) { PART_AGAIN.set(n, due); asked.set(due.id, [n, asked.get(due.id)![1] + 1]); }
    }
    for (const k of fresh) known.add(k);
  }
}
/** Has the learner been taught this part? Its own step is behind them. */
export const knowsPart = (id: string) => (partStep.get(id) ?? Infinity) < S.step;
/** The parts of a kanji the learner has been taught: what it is about first, then how it sounds. A sound is only shown when it is true of this kanji. */
export const builtFrom = (k: string, n = S.step): Part[] => PARTS.filter((p) => IN[k]?.[p.id] && (partStep.get(p.id) ?? Infinity) <= n && p.fits.includes(k));

/** A shuffle that comes out the same every time for the same question. */
const hash = (s: string) => { let a = 2166136261; for (const c of s) a = Math.imul(a ^ c.codePointAt(0)!, 16777619); a ^= a >>> 15; a = Math.imul(a, 2246822507); return (a ^ (a >>> 13)) >>> 0; };
const spread = <T>(a: T[], seed: string, key: (x: T) => string) => a.map((x) => [x, hash(key(x) + seed)] as const).sort((x, y) => x[1] - y[1]).map(([x]) => x);
const plain = (k: string) => kanaOf(k).mean!.split(/[,;](?![^(]*\))/)[0].trim();
/** Kanji the learner can read that do not have this part, for the ones to leave out. */
export const without = (id: string, n: number): string[] => spread([...taught.keys()].filter((k) => k !== id && knows(k) && !IN[k]?.[id]), id, (x) => x).slice(0, n);
/** Wrong meanings for "what could this be": things the part would not point to. */
export function wrongMeans(p: Plan, n = 2): string[] {
  const part = partOf(p.id), out: string[] = [], right = plain(p.k), own = new Set(right.replace(/^to /, '').split(' '));
  const pool = spread([...taught.keys()].filter((k) => k !== p.id && !IN[k]?.[p.id] && !part.near.includes(k) && Math.abs(taught.get(k)! - taught.get(p.k)!) < 300), p.k, (x) => x);
  // Answers of the same shape: a "to do something" stands among others like it, so its form gives nothing away.
  const verb = (s: string) => s.startsWith('to ');
  for (const same of [true, false]) for (const k of pool) {
    const m = plain(k); if (out.length === n) return out;
    if (same && verb(m) !== verb(right)) continue;
    if (m !== part.name && !out.includes(m) && !m.split(' ').some((w) => w !== 'to' && own.has(w))) out.push(m);
  }
  return out;
}
export const meansOf = plain;
/** Wrong readings for a sound part: other parts' readings of the same length. */
export const wrongSounds = (p: Plan, n = 2): string[] => { const kana = partOf(p.id).kana!; return [...new Set(spread(PARTS.filter((x) => x.kana && x.kana !== kana && Math.abs(x.kana.length - kana.length) < 2), p.k, (x) => x.id).map((x) => x.kana!))].slice(0, n); };
/** Two other parts, for "what does this part tell you". */
export const wrongParts = (p: Plan, n = 2): Part[] => { const me = partOf(p.id), at = partStep.get(p.id)!; return spread(PARTS.filter((x) => x.name && x.name !== me.name && !IN[p.k]?.[x.id] && Math.abs((partStep.get(x.id) ?? 9e3) - at) < 900), p.k, (x) => x.id).filter((x, i, a) => a.findIndex((y) => y.name === x.name) === i).slice(0, n); };
