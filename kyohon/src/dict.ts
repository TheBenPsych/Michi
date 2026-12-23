/** The offline dictionary: JMdict words and KANJIDIC2 kanji (EDRDG, CC BY-SA 4.0), built by scripts/dict.py into public/dict.
 * Loaded on first use and kept in memory. Also: romaji to kana, un-conjugating ("deinflecting") words, and splitting text into words. */
import { hira, EVERYKANA, isKanji } from './data/kana';

export interface Sense { pos: string[]; g: string }
export interface Entry { i: number; k: string[]; r: string[]; f: number; s: Sense[] }
export interface KanjiInfo { c: string; strokes: number; grade: number; jlpt: number; freq: number; on: string[]; kun: string[]; mean: string }
export interface Hit { e: Entry; base: string; why: string[] }

let lines: string[] = [];
const head = new Map<string, number[]>();
const kanji = new Map<string, KanjiInfo>();
let loading: Promise<void> | null = null;
export const ready = () => lines.length > 0;

/** Read a gzip file (or plain text, if something on the way already unzipped it). */
async function text(url: string): Promise<string> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  const buf = new Uint8Array(await res.arrayBuffer());
  if (buf[0] !== 0x1f || buf[1] !== 0x8b) return new TextDecoder().decode(buf);
  const ds = new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Response(ds).text();
}
const add = (key: string, i: number) => { const a = head.get(key); if (a) { if (a[a.length - 1] !== i) a.push(i); } else head.set(key, [i]); };
/** Load both files and index every written form. Safe to call many times. */
export function load(): Promise<void> {
  return (loading ||= (async () => {
    const [w, k] = await Promise.all([text('dict/words.dat'), text('dict/kanji.dat')]);
    const ls = w.split('\n'); if (!ls[ls.length - 1]) ls.pop();
    for (let i = 0; i < ls.length; i++) {
      const l = ls[i], t1 = l.indexOf('\t'), t2 = l.indexOf('\t', t1 + 1);
      for (const f of l.slice(0, t1).split(';')) if (f) add(f, i);
      for (const f of l.slice(t1 + 1, t2).split(';')) { add(f, i); const hf = hira(f); if (hf !== f) add(hf, i); }
      if (i % 20000 === 0) await new Promise((r) => setTimeout(r));
    }
    for (const l of k.split('\n')) {
      if (!l) continue;
      const [c, sc, gr, jl, fr, on, kun, mean] = l.split('\t');
      kanji.set(c, { c, strokes: +sc || 0, grade: +gr || 0, jlpt: +jl || 0, freq: +fr || 0, on: on ? on.split(' ') : [], kun: kun ? kun.split(' ') : [], mean });
    }
    lines = ls;
  })().catch((e) => { loading = null; throw e; }));
}

export function entry(i: number): Entry {
  const [k, r, f, s] = lines[i].split('\t');
  return { i, k: k ? k.split(';') : [], r: r.split(';'), f: +f, s: s.split('|').map((x) => { const [p, g] = x.split('~'); return { pos: p ? p.split(',') : [], g }; }) };
}
export const kanjiInfo = (c: string) => kanji.get(c);
export const count = () => lines.length;
/** Common words (in the frequency lists) rank 1 to 49; everything else 99. */
export const common = (e: Entry) => e.f < 99;
export const word = (e: Entry) => e.k[0] ?? e.r[0];
export const reading = (e: Entry) => e.r[0];
export const gloss = (e: Entry) => e.s[0]?.g ?? '';

/* ---------- romaji to kana ---------- */
const RK: Record<string, string> = {};
'a,i,u,e,o:あいうえお|ka,ki,ku,ke,ko:かきくけこ|sa,shi,su,se,so:さしすせそ|ta,chi,tsu,te,to:たちつてと|na,ni,nu,ne,no:なにぬねの|ha,hi,fu,he,ho:はひふへほ|ma,mi,mu,me,mo:まみむめも|ya,yu,yo:やゆよ|ra,ri,ru,re,ro:らりるれろ|wa,wo:わを|ga,gi,gu,ge,go:がぎぐげご|za,ji,zu,ze,zo:ざじずぜぞ|da,di,du,de,do:だぢづでど|ba,bi,bu,be,bo:ばびぶべぼ|pa,pi,pu,pe,po:ぱぴぷぺぽ|si,ti,tu,hu,zi:しちつふじ|la,li,lu,le,lo:ぁぃぅぇぉ'
  .split('|').forEach((g) => { const [rs, ks] = g.split(':'); rs.split(',').forEach((r, i) => { RK[r] = ks[i]; }); });
const Y: [string, string][] = [['ky', 'き'], ['gy', 'ぎ'], ['sh', 'し'], ['sy', 'し'], ['j', 'じ'], ['jy', 'じ'], ['ch', 'ち'], ['cy', 'ち'], ['ty', 'ち'], ['ny', 'に'], ['hy', 'ひ'], ['by', 'び'], ['py', 'ぴ'], ['my', 'み'], ['ry', 'り'], ['dy', 'ぢ']];
for (const [c, k] of Y) { RK[`${c}a`] = `${k}ゃ`; RK[`${c}u`] = `${k}ゅ`; RK[`${c}o`] = `${k}ょ`; }
RK.she = 'しぇ'; RK.che = 'ちぇ'; RK.je = 'じぇ'; RK.fa = 'ふぁ'; RK.fi = 'ふぃ'; RK.fe = 'ふぇ'; RK.fo = 'ふぉ'; RK['-'] = 'ー';
/** Typed romaji to hiragana: "taberu" → たべる, "kitte" → きって, "konnichiha" → こんにちは, "n'a" → んあ. */
export function toKana(s: string): string {
  let out = '', i = 0; s = s.toLowerCase();
  while (i < s.length) {
    const c = s[i];
    if (c === 'n' && (s[i + 1] === "'" || (s[i + 1] && !'aiueoy'.includes(s[i + 1])) || i + 1 === s.length)) { out += 'ん'; i += s[i + 1] === "'" ? 2 : 1; if (s[i] === 'n' && s[i - 1] === 'n' && !'aiueoy'.includes(s[i + 1] ?? '')) i++; continue; }
    if (c === s[i + 1] && /[bcdfghjkmpqrstvwxz]/.test(c)) { out += 'っ'; i++; continue; }
    let hit = false;
    for (const n of [3, 2, 1]) { const k = RK[s.slice(i, i + n)]; if (k) { out += k; i += n; hit = true; break; } }
    if (!hit) { out += c; i++; }
  }
  return out;
}
export const isJa = (s: string) => /[぀-ヿ一-鿿]/.test(s);
const looksRomaji = (s: string) => /^[a-z' -]+$/i.test(s) && !/[^aiueo]{4}/i.test(s.replace(/[ny']/g, '')) && /[aiueo]$|n$/i.test(s);

/* ---------- un-conjugating ---------- */
type T = 'v1' | 'v5' | 'vk' | 'vs' | 'adj-i' | 'any';
/** [conjugated ending, dictionary ending, what the word is, what the conjugated form acts like, what it means] */
const RULES: [string, string, T, T, string][] = [];
const r = (from: string, to: string, type: T, acts: T, why: string) => RULES.push([from, to, type, acts, why]);
// Endings shared by every verb, written for the polite/plain stems.
const V5: [string, string, string, string, string, string, string][] = [
  ['う', 'い', 'わ', 'え', 'お', 'って', 'った'], ['く', 'き', 'か', 'け', 'こ', 'いて', 'いた'], ['ぐ', 'ぎ', 'が', 'げ', 'ご', 'いで', 'いだ'],
  ['す', 'し', 'さ', 'せ', 'そ', 'して', 'した'], ['つ', 'ち', 'た', 'て', 'と', 'って', 'った'], ['ぬ', 'に', 'な', 'ね', 'の', 'んで', 'んだ'],
  ['ぶ', 'び', 'ば', 'べ', 'ぼ', 'んで', 'んだ'], ['む', 'み', 'ま', 'め', 'も', 'んで', 'んだ'], ['る', 'り', 'ら', 'れ', 'ろ', 'って', 'った'],
];
/** One verb's forms from its stems: i (ます stem), a (ない stem), e, o, te and ta. */
function verb(base: string, i: string, a: string, e: string, o: string, te: string, ta: string, type: T, pot = e + 'る', pass = a + 'れる', caus = a + 'せる', cmd = e) {
  const R = (f: string, acts: T, why: string) => r(f, base, type, acts, why);
  R(i + 'ます', 'any', 'polite'); R(i + 'ました', 'any', 'polite past'); R(i + 'ません', 'any', 'polite negative'); R(i + 'ませんでした', 'any', 'polite past negative');
  R(i + 'ましょう', 'any', 'let’s'); R(i + 'ましょうか', 'any', 'shall we'); R(i + 'たい', 'adj-i', 'want to'); R(i + 'たがる', 'v5', 'seems to want to');
  R(i + 'ながら', 'any', 'while'); R(i + 'すぎる', 'v1', 'too much'); R(i + 'そう', 'any', 'looks like'); R(i + 'に', 'any', 'to (purpose)'); R(i + 'なさい', 'any', 'do (command)');
  R(a + 'ない', 'adj-i', 'negative'); R(a + 'ず', 'any', 'without'); R(a + 'ずに', 'any', 'without'); R(a + 'なければ', 'any', 'must'); R(a + 'なきゃ', 'any', 'must (casual)'); R(a + 'なくて', 'any', 'not, and');
  R(a + 'ないで', 'any', 'without / please don’t');
  R(pass, 'v1', 'passive'); R(caus, 'v1', 'make or let'); R(a + 'せられる', 'v1', 'made to'); R(pot, 'v1', 'can');
  R(e + 'ば', 'any', 'if'); R(cmd, 'any', 'command'); R(o + 'う', 'any', 'let’s (casual)');
  R(te, 'any', 'te-form'); R(ta, 'any', 'past'); R(ta + 'ら', 'any', 'if / when'); R(ta + 'り', 'any', 'things like'); R(ta + 'ろう', 'any', 'probably did');
  R(te + 'いる', 'v1', 'is doing / has done'); R(te + 'る', 'v1', 'is doing (casual)'); R(te + 'いく', 'v5', 'goes on'); R(te + 'くる', 'vk', 'comes to');
  R(te + 'ある', 'v5', 'has been done'); R(te + 'おく', 'v5', 'in advance'); R(te + 'とく', 'v5', 'in advance (casual)'); R(te + 'しまう', 'v5', 'finished / ended up');
  R(te + 'みる', 'v1', 'try'); R(te + 'ください', 'any', 'please'); R(te + 'あげる', 'v1', 'for someone'); R(te + 'くれる', 'v1', 'for me'); R(te + 'もらう', 'v5', 'have done for me');
  R(te + 'も', 'any', 'even if'); R(te + 'は', 'any', 'te-form + は');
  const chau = te.endsWith('で') ? te.slice(0, -1) + 'じゃう' : te.slice(0, -1) + 'ちゃう'; R(chau, 'v5', 'ended up (casual)');
}
verb('る', '', '', 'れ', 'よ', 'て', 'た', 'v1', 'られる', 'られる', 'させる', 'ろ');
r('れる', 'る', 'v1', 'v1', 'can (casual)');
for (const [u, i, a, e, o, te, ta] of V5) verb(u, i, a, e, o, te, ta, 'v5');
verb('いく', 'いき', 'いか', 'いけ', 'いこ', 'いって', 'いった', 'v5'); verb('行く', '行き', '行か', '行け', '行こ', '行って', '行った', 'v5');
verb('くる', 'き', 'こ', 'くれ', 'こよ', 'きて', 'きた', 'vk', 'こられる', 'こられる', 'こさせる', 'こい');
verb('来る', '来', '来', '来れ', '来よ', '来て', '来た', 'vk', '来られる', '来られる', '来させる', '来い');
verb('する', 'し', 'し', 'すれ', 'しよ', 'して', 'した', 'vs', 'できる', 'される', 'させる', 'しろ');
// Nouns that take する (勉強した → 勉強).
for (const f of ['する', 'します', 'しました', 'しません', 'しない', 'した', 'して', 'している', 'してる', 'したい', 'しよう', 'すれば', 'しなかった', 'できる', 'できます', 'させる', 'される']) r(f, '', 'vs', 'any', f === 'する' ? '+ する' : `+ ${f}`);
// い-adjectives (and anything that ends like one: ない, たい).
const adj = (from: string, acts: T, why: string) => r(from, 'い', 'adj-i', acts, why);
adj('く', 'any', 'adverb'); adj('くない', 'adj-i', 'negative'); adj('かった', 'any', 'past'); adj('くて', 'any', 'te-form'); adj('ければ', 'any', 'if');
adj('かったら', 'any', 'if / when'); adj('さ', 'any', '-ness'); adj('そう', 'any', 'looks'); adj('すぎる', 'v1', 'too'); adj('くなる', 'v5', 'becomes'); adj('くする', 'vs', 'makes');
adj('かったり', 'any', 'things like'); adj('くありません', 'any', 'polite negative'); adj('かろう', 'any', 'probably');
r('よくない', 'いい', 'adj-i', 'adj-i', 'negative'); r('よかった', 'いい', 'adj-i', 'any', 'past'); r('よくて', 'いい', 'adj-i', 'any', 'te-form'); r('よければ', 'いい', 'adj-i', 'any', 'if');
const BY_END = new Map<string, (typeof RULES)[number][]>();
for (const x of RULES) if (x[0]) { const c = x[0].slice(-1); BY_END.set(c, [...(BY_END.get(c) ?? []), x]); }

/** ある, くれる, いらっしゃる and other slightly irregular verbs are marked only vi/vt, with no verb group: their forms follow the usual rules. */
const fits = (e: Entry, t: T) => t === 'any' || ((t === 'v5' || t === 'v1') && e.s.every((s) => !s.pos.some((p) => /^v(1|5|k|s)/.test(p))) && e.s.some((s) => s.pos.some((p) => p === 'vi' || p === 'vt')) && /る$/.test(e.r[0])) || e.s.some((s) => s.pos.some((p) => (t === 'v5' ? p.startsWith('v5') : t === 'vs' ? p.startsWith('vs') : t === 'adj-i' ? p.startsWith('adj-i') : p === t)));
/** Every dictionary form a word could come from, with the steps taken ("past", "negative"…), closest first. */
export function deinflect(w: string): { base: string; type: T; why: string[] }[] {
  const out = [{ base: w, type: 'any' as T, why: [] as string[] }], seen = new Set([w + '|any']);
  for (let q = 0; q < out.length && out.length < 60; q++) {
    const cur = out[q];
    if (cur.why.length >= 4) continue;
    for (const [from, to, type, acts] of BY_END.get(cur.base.slice(-1)) ?? []) {
      if (!cur.base.endsWith(from) || cur.base.length - from.length + to.length < 1) continue;
      if (cur.type !== 'any' && cur.type !== acts) continue;
      const base = cur.base.slice(0, cur.base.length - from.length) + to, k = `${base}|${type}`;
      if (!base || seen.has(k)) continue;
      seen.add(k);
      const why = RULES.find((x) => x[0] === from && x[1] === to && x[2] === type && x[3] === acts)![4];
      out.push({ base, type, why: [why, ...cur.why] });
    }
  }
  return out;
}
/** Kana that is far more often one word than the others that sound the same: [kana, how that word is written]. The course's
 * own words are added when the app starts (lookup.ts), so ふるい is 古い (old) and not a sieve. */
export const prefer = new Map<string, string>(('いる居る ある有る なる成る くる来る する為る いく行く いう言う みる見る でる出る かく書く とる取る もつ持つ くれる呉れる つく着く ねる寝る きる着る ' +
  'かれ彼 かのじょ彼女 つぎ次 かわ川 あと後 はなし話 ふく服 いま今 き木 ひ日 とき時 かた方 ほか他 ところ所 むら村 かぜ風 うそ嘘 かさ傘 もの物 ひと人 こと事 わかい若い きょう今日 だれ誰 ふくろ袋 けんか喧嘩 ほう方 ほうほう方法 きく聞く なく泣く とち土地 もんく文句 たび旅 まま儘').split(' ').map((x) => { const i = x.search(/[一-鿿]/); return [x.slice(0, i), x.slice(i)] as [string, string]; }));
/** Short verb forms that look like another word: した is nearly always する, not 舌 (tongue). */
const FORMS: Record<string, string> = {};
for (const [k, fs] of Object.entries({ 為る: 'した して しない しても しながら します しよう したい', 居る: 'いた いて いない います', 有る: 'あり あった あって', 来る: 'きた きて きました きます こない', 成る: 'なった なって なり', 行く: 'いった いって いきます いきました', 書く: 'かいた かいて', 取る: 'とって とった', 持つ: 'もって もった', 出る: 'でた でて でました でます', 呉れる: 'くれました くれた くれて', 聞く: 'きいて きいた ききました ききます' })) for (const f of fs.split(' ')) FORMS[f] = k;
/** Dictionary entries for a written word, plain or conjugated. Best first. */
export function lookup(w: string, max = 8): Hit[] {
  const hits: Hit[] = [], got = new Set<number>(), form = FORMS[w], isForm = (x: Hit) => !!form && x.e.k.includes(form);
  for (const d of deinflect(w)) {
    for (const i of head.get(d.base) ?? head.get(hira(d.base)) ?? []) {
      if (got.has(i)) continue;
      const e = entry(i);
      if (d.why.length && !fits(e, d.type)) continue;
      got.add(i); hits.push({ e, base: d.base, why: d.why });
    }
    if (hits.length >= max && (!form || hits.some(isForm))) break;
  }
  // 行って is far more often 行く than 行う.
  // Written in kana only? Then prefer words normally written in kana (particles like で, not 出).
  const kanaOnly = !/[\u4e00-\u9fff々]/.test(w);
  const kanaWord = (e: Entry) => !e.k.length || e.s.some((x) => x.pos.includes('uk') || x.pos.includes('prt'));
  const rank = (x: Hit) => x.e.f - (x.base === '行く' || x.base === 'いく' ? 60 : 0) + (kanaOnly && x.e.k.includes(prefer.get(x.base) ?? '-') ? -200 : 0) + (kanaOnly && !kanaWord(x.e) ? 150 : 0);
  return hits.sort((a, b) => Number(isForm(b)) - Number(isForm(a)) || a.why.length - b.why.length || rank(a) - rank(b)).slice(0, max);
}

/** Search box: Japanese, romaji or English. Exact matches first, then words that start with it, then conjugated forms. */
export function search(q: string, max = 40): Hit[] {
  q = q.trim(); if (!q) return [];
  const ja = isJa(q) ? q : looksRomaji(q) ? toKana(q.replace(/\s+/g, '')) : '';
  const hits: Hit[] = [], got = new Set<number>();
  const push = (i: number, base: string, why: string[] = []) => { if (!got.has(i) && hits.length < max) { got.add(i); hits.push({ e: entry(i), base, why }); } };
  if (ja) {
    const hq = hira(ja);
    for (const k of [ja, hq]) for (const i of head.get(k) ?? []) push(i, k);
    for (const h of lookup(ja)) push(h.e.i, h.base, h.why);
  }
  // Words that only start with what was typed.
  const longer = () => {
    if (!ja || hits.length >= max) return;
    const pre: number[] = [], hq = hira(ja);
    for (const [k, is] of head) if (k.length > ja.length && (k.startsWith(ja) || k.startsWith(hq))) pre.push(...is);
    [...new Set(pre)].sort((a, b) => a - b).slice(0, max).forEach((i) => push(i, ja));
  };
  if (isJa(q)) longer();
  else if (hits.length < max) {
    const ql = q.toLowerCase(), rx = new RegExp(`(^|[^a-z])${ql.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^a-z]|$)`, 'i'), scored: [number, number][] = [];
    for (let i = 0; i < lines.length; i++) {
      const l = lines[i], sp = l.lastIndexOf('\t'), s = l.slice(sp + 1);
      if (!s.toLowerCase().includes(ql) || !rx.test(s)) continue;
      const first = s.split('|')[0].split('~')[1]?.toLowerCase() ?? '', g1 = first.split('; ');
      // Best: the word's whole first meaning is the search ("to eat"); then its first gloss; then anywhere in the first meaning; then later meanings.
      const exact = (raw: string) => { const g = raw.replace(/\s*\([^)]*\)/g, '').trim(); return g === ql || g === `to ${ql}` || g === `a ${ql}` || g === `the ${ql}`; };
      const score = g1.length === 1 && exact(g1[0]) ? 0 : exact(g1[0]) ? 1 : g1.some(exact) ? 2 : first.includes(ql) ? 3 : 4;
      scored.push([score * 1000 + +l.split('\t')[2] + i / 1e6, i]);
    }
    scored.sort((a, b) => a[0] - b[0]);
    // Many English words also read as romaji (take, home, same), so the words that mean exactly that come before longer Japanese ones.
    const mean = scored.filter(([s]) => s < 3000);
    mean.slice(0, max).forEach(([, i]) => push(i, q));
    longer();
    scored.slice(mean.length, mean.length + max).forEach(([, i]) => push(i, q));
  }
  return hits;
}

/** Common words that use a kanji, most frequent first. */
export function wordsWith(c: string, max = 8): Entry[] {
  const out: Entry[] = [];
  for (let i = 0; i < lines.length && out.length < max; i++) { const l = lines[i]; const t = l.indexOf('\t'); if (l.slice(0, t).split(';')[0].includes(c) && +l.split('\t')[2] < 99) out.push(entry(i)); }
  return out;
}

/* ---------- splitting text into words ---------- */
export interface Token { t: string; hit?: Hit; name?: boolean }
const PUNCT = /[\s、。！？「」『』（）・…ー〜～!?.,()"'\-:;0-9０-９a-zA-Zａ-ｚＡ-Ｚ]/;
/** Longest-match split, the way pop-up dictionaries do it: at each point take the longest stretch that is a word or a conjugated word. */
export function tokenize(text: string): Token[] {
  const out: Token[] = [];
  let i = 0;
  while (i < text.length) {
    const c = text[i];
    if (!isJa(c) || PUNCT.test(c) && c !== 'ー') { const last = out[out.length - 1]; if (last && !last.hit && !isJa(last.t)) last.t += c; else out.push({ t: c }); i++; continue; }
    let best: Token | null = null;
    for (let n = Math.min(12, text.length - i); n >= 1; n--) {
      const s = text.slice(i, i + n);
      if (!isJa(s[s.length - 1])) continue;
      const h = lookup(s, 1)[0];
      if (h) { best = { t: s, hit: h }; break; }
    }
    best ||= { t: c };
    out.push(best); i += best.t.length;
  }
  return out;
}
/** Reading for a word as written: 食べた (base 食べる, たべる) → [["食","た"],["べた",""]]. Kana-only parts get no reading. */
export function ruby(surface: string, h: Hit): [string, string][] {
  if (!/[一-鿿々]/.test(surface)) return [[surface, '']];
  const base = h.e.k.find((k) => k === h.base) ?? h.e.k[0] ?? h.base, rd = h.e.r[0];
  // Strip the kana tail shared by the written form and its reading (食べる / たべる → 食 / た).
  let b = base, rr = rd;
  while (b && rr && !/[一-鿿々]/.test(b.slice(-1)) && hira(b.slice(-1)) === hira(rr.slice(-1))) { b = b.slice(0, -1); rr = rr.slice(0, -1); }
  if (surface.startsWith(b)) return [[b, rr], [surface.slice(b.length), '']].filter((x) => x[0]) as [string, string][];
  return [[surface, rd]];
}

/* ---------- kana to romaji ---------- */
const RO = new Map<string, string>();
for (const k of EVERYKANA) if (!isKanji(k.k) && k.k !== 'ー' && !k.r.startsWith('(')) RO.set(hira(k.k), k.r);
/** "たべる" → "taberu", "きって" → "kitte", "コーヒー" → "kōhī". Particles は/へ/を alone read wa/e/o. */
export function romaji(kana: string): string {
  const s = hira(kana);
  if (s === 'は') return 'wa'; if (s === 'へ') return 'e'; if (s === 'を') return 'o';
  let out = '', dbl = false;
  for (let i = 0; i < s.length;) {
    const c = s[i];
    if (c === 'っ') { dbl = true; i++; continue; }
    if (c === 'ー') { const v = out.slice(-1); out = out.slice(0, -1) + ({ a: 'ā', i: 'ī', u: 'ū', e: 'ē', o: 'ō' }[v] ?? v); i++; continue; }
    const two = RO.get(s.slice(i, i + 2)), r = two ?? RO.get(c) ?? c;
    out += dbl && /^[bcdfghjkmpqrstvwxz]/.test(r) ? (r.startsWith('ch') ? 't' : r[0]) + r : r;
    dbl = false; i += two ? 2 : 1;
  }
  return out;
}

/** The word at position at in text: the sentence around it is split the way pop-up dictionaries do, and the token that covers it is returned. */
export function wordAt(text: string, at: number): Token | null {
  if (at < 0 || at >= text.length) return null;
  const stop = /[。！？!?\n]/;
  let a = at, b = at;
  while (a > 0 && !stop.test(text[a - 1])) a--;
  while (b < text.length && !stop.test(text[b])) b++;
  let pos = a;
  for (const t of tokenize(text.slice(a, b))) { if (at < pos + t.t.length) return t.hit ? t : null; pos += t.t.length; }
  return null;
}
/** People in the story: their names are not dictionary words. */
const NAMES = new Set('アヤ ミカ ケンジ ユウ ユウタ リン ハルカ フミ ミンジ サトウ エマ リナ リョウ キヨ シゲル オノ ヨウコ リエ ソウタ タカシ モリ フジタ さくら あや みか けんじ さとう'.split(' '));
/** The word at a place in a course sentence. The course already knows where each word starts and ends (its chunks), so a
 * word is never made from the end of one and the start of the next (がっこう|の|せんせい is not のせ). A set phrase of whole
 * chunks still counts (ほう|が|いい). chunks: [kana, romaji, kanji spelling?]; i: which chunk; at: the letter in what is
 * shown; inKanji: whether the kanji spelling is what is shown. */
export function wordInChunk(chunks: string[][], i: number, at: number, inKanji = false): Token | null {
  const shown = (j: number) => (j === i && inKanji ? chunks[j][2] : chunks[j][0]);
  if (chunks.length > 1) for (let n = Math.min(chunks.length, 6); n > 1; n--) for (let a = Math.max(0, i - n + 1); a <= i && a + n <= chunks.length; a++) {
    const js = Array.from({ length: n }, (_, k) => a + k), kana = js.map((j) => chunks[j][0]).join('');
    if ([...kana].length < 4 || [...kana].length > 12 || PUNCT.test(kana)) continue;
    const kj = js.map((j) => chunks[j][2] ?? chunks[j][0]).join(''), hit = lookup(kj, 1)[0];
    if (hit && !hit.why.length) return { t: js.map(shown).join(''), hit };
  }
  const [ja, , kj] = chunks[i];
  // A name or a course word with a particle (リョウは, かれは): the word and the particle, never 両派 or 枯葉.
  const tail = !kj && /^(.+?)(さんは|さんの|さんが|さんに|さんと|さんを|さんも|さん|には|では|から|まで|は|が|を|に|で|と|も|の|へ|や)?[、。]?$/.exec(ja);
  if (tail && (NAMES.has(tail[1]) || (tail[2] && prefer.has(tail[1])))) {
    const [, w, p = ''] = tail;
    if (at < w.length) return NAMES.has(w) ? { t: w, name: true } : { t: w, hit: lookup(w, 1)[0] };
    return wordAt(p, Math.min(at - w.length, p.length - 1));
  }
  if (inKanji) return wordAt(kj, at);
  if (!kj) return wordAt(ja, at);
  // The kana is shown, but the kanji spelling says which of the words that sound alike it is (はし: 橋, not 箸), as long as it
  // is read the way the course reads it (今日は here is きょう + は, not こんにちは).
  let k = 0, pos = 0;
  while (k < kj.length && pos < ja.length) {
    let step: { n: number; kana: string; hit?: Hit } | null = null;
    for (let n = Math.min(12, kj.length - k); n >= 1 && !step; n--) {
      const s = kj.slice(k, k + n);
      if (PUNCT.test(s) && n > 1) continue;
      for (const hit of lookup(s)) for (const r of hit.e.r) {
        if (step) break;
        const kana = ruby(s, { ...hit, e: { ...hit.e, r: [r] } }).map(([x, y]) => y || x).join('');
        if (hira(ja).startsWith(hira(kana), pos)) step = { n, kana, hit };
      }
    }
    if (!step) { if (kj[k] !== ja[pos]) return wordAt(ja, at); step = { n: 1, kana: kj[k] }; }
    if (at < pos + step.kana.length) return step.hit ? { t: ja.slice(pos, pos + step.kana.length), hit: step.hit } : null;
    k += step.n; pos += step.kana.length;
  }
  return null;
}
