/** The Practice tab and its tools: Form gym (typed drills for forms, counters, dates, times, prices), the Confusables clinic and the Keigo ladder.
 * All of it is practice: nothing here changes memory strength, but mistakes are noted for Mistake patterns. */
import { flashDeck } from './flash';
import { h, ic, picEl } from './ui';
import { show, runSession, Card, Run } from './engine';
import { S, slip, save, dev } from './store';
import { STEP_ITEMS, STEP_KANA, STEPS, CHAPTERS, where } from './data/content';
import { hira, isKanji } from './data/kana';
import { toKana } from './dict';
import { sayText, sayLine } from './audio';
import { shuffle, pick } from './cards';
import { tabs, kanaChart } from './screens';
import { shiru } from './shiru';
import { VERBS, VFORMS, VForm, conj, vclassNote, ADJS, AFORMS, AForm, aconj, COUNTERS, Counter, numKana, DAYS, MONTHS, minKana, hourKana } from './conj';
import CLINIC from './data/clinic.json';
import { library, realSpeed, dictation, soundLab, readStory, talk, dictogloss } from './listen';
import LIB from './data/library.json';
import REALIA from './data/realia.json';
import SIT from './data/situations.json';
import { realDocs, seasons, docPage } from './realia';
import { pitchMirror, situations, typing, runSit } from './speak';
import { walkTalk } from './extras';
import { realTalk } from './beyond';
import { speakUp, SPEAKUP_CH } from './speakup';
import { jlptHub, testOpenAt } from './jlpt';
import { pitchTool } from './pitch';

const ja = (t: string, cls = '') => h('span', { class: `jp ${cls}`, lang: 'ja' }, t);
const top = (title: string, back: () => void) => h('div', { class: 'top' }, h('button', { class: 'x', 'aria-label': 'Back', onclick: back }, ic('back', '')), h('h2', null, title), h('span', { class: 'sp' }));
const met = (g: string) => !!S.items[`g:${g}`];
const chapterOf = (g: string) => { const n = STEP_ITEMS.findIndex((it) => it.includes(`g:${g}`)); return n < 0 ? 0 : where(n).ch + 1; };
const status = (gs: string[]) => (gs.every(met) ? `Taught in chapter ${Math.max(...gs.map(chapterOf))}` : gs.some((g) => chapterOf(g)) ? `Comes in chapter ${Math.max(...gs.map(chapterOf))} · try it now if you like` : 'Not in the course yet · a preview');

/* ---------- the Practice tab ---------- */
/** Where each tool and each piece of practice opens: the step that first teaches what it needs. Everything is tied to the course. */
const gStep = (g: string) => { const n = STEP_ITEMS.findIndex((it) => it.includes(`g:${g}`)); return n < 0 ? Infinity : n; };
const kanaStep = (k: string) => { const n = STEP_KANA.findIndex((x) => x.includes(k)); return n < 0 ? Infinity : n; };
const kanjiStep = (count: number) => { const n = STEP_KANA.findIndex((x) => [...x].filter(isKanji).length >= count); return n < 0 ? Infinity : n; };
/** A step is reached once the learner has finished it (dev tools open everything). */
export const reached = (step: number) => dev.on || S.step > step;
const chOfStep = (step: number) => (step === Infinity ? 0 : where(Math.min(step, STEP_ITEMS.length - 1)).ch + 1);
const opensLine = (step: number) => (step === Infinity ? 'Comes in a later chapter' : `Opens at chapter ${chOfStep(step)}`);
const setStep = (x: GymSet) => (x.g.length ? Math.max(...x.g.map(gStep)) : x.id.startsWith('c:') ? gStep('nin') : x.id === 'n:date' ? gStep('youbi') : 0);
const pairStep = (p: Pair) => Math.max(...p.g.map(gStep));
const minStep = (xs: { step: number }[]) => Math.min(...xs.map((x) => x.step));

interface Tool { id: string; k: string; name: string; sub: string; at: number; go: () => void }
function toolList(): Tool[] {
  const all = sets();
  return [
    { id: 'flash', k: '札', name: 'Flashcards', sub: 'Your saved words, Anki-style: recall, show the answer, rate how well you knew it', at: -1, go: () => flashDeck(practiceHub) },
    { id: 'kana', k: 'あ', name: 'Kana and kanji', sub: 'Charts, letter pages, writing practice', at: -1, go: () => kanaChart() },
    { id: 'pitch', k: '高', name: 'Pitch mirror', sub: 'Say a phrase and see your voice’s rise and fall over the native line', at: 0, go: () => pitchMirror() },
    { id: 'accent', k: '調', name: 'Pitch accent', sub: 'The melody of words: four patterns, the line on word cards, and pairs only pitch tells apart', at: kanaStep('っ'), go: () => pitchTool(practiceHub) },
    { id: 'gym', k: '活', name: 'Form gym', sub: 'Typed drills: forms, counters, dates, times and prices, as the course teaches them', at: Math.min(...all.map(setStep)), go: () => gym() },
    { id: 'clinic', k: '違', name: 'Confusables clinic', sub: 'は or が, に or で, もう or まだ… side by side, then a short drill', at: Math.min(...PAIRS.map(pairStep)), go: () => clinic() },
    { id: 'docs', k: '票', name: 'Real documents', sub: 'Menus, forms, emails, letters, bills, labels and contracts as you will meet them in Japan', at: minStep(REALIA.docs), go: realDocs },
    { id: 'library', k: '読', name: 'Library', sub: 'Short stories about Mika’s street, read aloud, with the dictionary under your finger', at: minStep(LIB.texts), go: library },
    { id: 'dictation', k: '書', name: 'Dictation', sub: 'Hear a sentence you have met and type it; see exactly what you missed', at: minStep(LIB.texts), go: dictation },
    { id: 'gloss', k: '聴', name: 'Dictogloss', sub: 'Hear a short passage twice, write it from memory, compare with the original', at: minStep(LIB.texts), go: dictogloss },
    { id: 'sound', k: '音', name: 'Sound lab', sub: 'おばさん or おばあさん? きて or きって? Train your ear for the small differences', at: kanaStep('っ'), go: soundLab },
    { id: 'seasons', k: '季', name: 'Seasons in Japan', sub: 'What people are doing this month, and what they say', at: kanaStep('っ'), go: seasons },
    { id: 'situations', k: '話', name: 'Situations', sub: 'Konbini, restaurant, station, clinic: answer out loud and the conversation follows you', at: minStep(SIT as { step: number }[]), go: situations },
    { id: 'speed', k: '速', name: 'Real-speed listening', sub: 'Conversations at textbook speed, natural speed, in a café and on the phone; one story told four ways', at: minStep(LIB.listen), go: realSpeed },
    { id: 'typing', k: '入', name: 'Typing trainer', sub: 'Type Japanese the real way and pick the right kanji', at: kanjiStep(15), go: typing },
    { id: 'walk', k: '歩', name: 'Walk and talk', sub: 'Hands-free: a question, a pause to answer out loud, then an answer. For walks and chores', at: STEPS.indexOf(CHAPTERS[6].steps.at(-1)!), go: walkTalk },
    { id: 'speakup', k: '語', name: 'Speak up', sub: 'Longer talking: rapid answers, open topics, retell a story, describe what you can’t name', at: STEPS.indexOf(CHAPTERS[SPEAKUP_CH - 1].steps.at(-1)!), go: speakUp },
    { id: 'realtalk', k: '会', name: 'Real talk', sub: 'Prepare for a language-exchange call or tutor: questions, your answers, partner cards, tutor sheet', at: STEPS.indexOf(CHAPTERS[29].steps.at(-1)!), go: realTalk },
    { id: 'jlpt', k: '試', name: 'JLPT practice tests', sub: 'N5 to N1 in the real test’s sections, with a pass mark; a new set every time', at: testOpenAt('N5'), go: () => jlptHub(practiceHub) },
    { id: 'keigo', k: '敬', name: 'Keigo ladder', sub: 'One sentence from casual to respectful and humble', at: gStep('keigo'), go: () => keigo() },
  ];
}
/** Tools that are open but not yet looked at: shown as "New" in Practice and after a chapter. */
export const newTools = () => toolList().filter((t) => t.at >= 0 && reached(t.at) && !S.tools.includes(t.id));
const openTool = (t: Tool) => { if (!S.tools.includes(t.id)) { S.tools.push(t.id); save(); } t.go(); };

/** Practice tied to one chapter: what it opened in each tool (a gym set, a clinic pair, a story, a document, a situation…). */
export function chapterPractice(ch: number): { k: string; name: string; sub: string; go: () => void }[] {
  const a = where(STEPS.indexOf(CHAPTERS[ch].steps[0])).first, b = a + CHAPTERS[ch].steps.length;
  const inCh = (step: number) => step >= a && step < b && reached(step);
  const inChOpen = (step: number) => step > a && step <= b && S.step >= step; // stories and documents open at a step start
  const out: { k: string; name: string; sub: string; go: () => void }[] = [];
  for (const x of sets()) if (x.g.length && inCh(setStep(x))) out.push({ k: '活', name: x.name, sub: 'Form gym · 12 typed questions', go: () => gymSet(x) });
  for (const p of PAIRS) if (inCh(pairStep(p))) out.push({ k: '違', name: p.title, sub: 'Confusables clinic', go: () => pairPage(p) });
  for (const t of LIB.texts) if (inChOpen(t.step)) out.push({ k: '読', name: t.title, sub: `Library · ${t.en}`, go: () => readStory(t as Parameters<typeof readStory>[0]) });
  for (const t of LIB.listen) if (inChOpen(t.step)) out.push({ k: '速', name: t.title, sub: 'Real-speed listening', go: () => talk(t as Parameters<typeof talk>[0], 't') });
  for (const d of REALIA.docs) if (inChOpen(d.step)) out.push({ k: '票', name: d.en, sub: 'Real documents', go: () => docPage(d as Parameters<typeof docPage>[0]) });
  for (const x of SIT as { step: number; title: string }[]) if (inChOpen(x.step)) out.push({ k: '話', name: x.title, sub: 'Situations · answer out loud', go: () => runSit(x as Parameters<typeof runSit>[0]) });
  return out;
}
/** The picture of each practice tool, by its old one-letter mark. */
const TOOLPIC: Record<string, string> = { 札: 'words', あ: 'letters', 高: 'mic', 調: 'note', 活: 'blocks', 違: 'tip', 票: 'mail', 読: 'story', 書: 'practice', 聴: 'listen', 音: 'sound', 季: 'season', 話: 'talk', 速: 'time', 入: 'keys', 歩: 'walk', 語: 'mega', 会: 'phone', 試: 'test', 敬: 'ladder' };
/** The tile in front of a practice tool: its picture, or the letter itself when there is no picture. */
export const toolTile = (k: string, tone = 'read') => TOOLPIC[k] ? h('span', { class: `ib ${tone}` }, picEl(TOOLPIC[k])) : h('span', { class: `ib ${tone} jp`, style: { fontSize: '1.3rem' } }, k);
const rowOf = (k: string, name: string, sub: string, go: () => void, isNew = false, tone = 'read') => h('button', { class: 'rowcard', onclick: go },
  toolTile(k, tone), h('span', { class: 'tx' }, h('b', null, name, isNew ? h('span', { class: 'chip ok newchip' }, 'New') : null), h('span', { class: 'hint' }, sub)), ic('chev', 'ico'));

/** Practice tools grouped by skill, in the order a learner usually reaches for them. */
const GROUPS: [string, string, string[]][] = [
  ['Letters and words', 'read', ['kana', 'flash', 'typing']],
  ['Grammar and forms', 'read', ['gym', 'clinic', 'keigo', 'jlpt']],
  ['Listening', 'listen', ['sound', 'dictation', 'gloss', 'speed']],
  ['Speaking', 'speak', ['situations', 'speakup', 'accent', 'pitch', 'walk', 'realtalk']],
  ['Reading', 'good', ['library', 'docs', 'seasons']],
];
export function practiceHub() {
  const tools = toolList(), isOpen = (t: Tool) => t.at < 0 || reached(t.at);
  const ch = where(Math.min(Math.max(0, S.step - 1), STEP_ITEMS.length - 1)).ch;
  const forCh = [...chapterPractice(ch), ...(ch > 0 ? chapterPractice(ch - 1) : [])].slice(0, 6);
  const grouped = GROUPS.map(([name, tone, ids]) => [name, tone, ids.map((id) => tools.find((t) => t.id === id)).filter((t): t is Tool => !!t)] as const);
  const loose = tools.filter((t) => !GROUPS.some((g) => g[2].includes(t.id)));
  if (loose.length) grouped[grouped.length - 1][2].push(...loose);
  const closed = tools.filter((t) => !isOpen(t)).sort((a, b) => a.at - b.at);
  show(h('div', { class: 'pg phub' }, h('div', { class: 'hello' }, h('h1', null, 'Practice'), h('span', { class: 'hint' }, 'Beside the course, any time')),
    forCh.length ? h('div', { class: 'forch' }, h('p', { class: 'ey' }, `For chapter ${ch + 1} · ${CHAPTERS[ch].title}`),
      h('div', { class: 'strip' }, ...forCh.map((x) => h('button', { class: 'fchip', onclick: x.go }, h('span', { class: 'jp', lang: 'ja' }, x.k), h('span', { class: 'tx' }, h('b', null, x.name), h('small', null, x.sub)))))) : null,
    h('div', { class: 'pgroups' }, ...grouped.map(([name, tone, list]) => [name, tone, list.filter(isOpen)] as const).filter(([, , list]) => list.length).map(([name, tone, list]) => h('section', { class: 'pgroup' }, h('p', { class: 'ey' }, name),
      ...list.map((t) => rowOf(t.k, t.name, t.sub, () => openTool(t), t.at >= 0 && !S.tools.includes(t.id), tone))))),
    // What is still closed waits in one fold, soonest first, so the page shows only what can be used today.
    closed.length ? h('details', { class: 'plater' }, h('summary', null, `Opens later (${closed.length})`), h('div', { class: 'list2 plist' }, ...closed.map((t) => h('div', { class: 'li' }, h('span', { class: 'shw wide' }, h('span', null, t.name), h('span', { class: 'hint' }, opensLine(t.at))), ic('lock', 'ico lk0'))))) : null,
    h('p', { class: 'hint' }, 'Nothing here is graded. Each tool opens when the course has taught what it needs, and fills up as you go.')),
  tabs('kana'));
}

/* ---------- typed answers ---------- */
/** Typed answer to kana: romaji is converted, katakana folded to hiragana, spaces and punctuation ignored. */
const norm = (s: string) => { const t = s.trim().replace(/[\s。、.,!?！？]/g, ''); return hira(/[a-z]/i.test(t) ? toKana(t) : t); };
interface Ask { prompt: Node[]; want: string[]; show: string; why: string; say: string; kind: string }
/** One typed question. Right answers in kana, romaji or kanji all count. */
const typed = (q: Ask): Card => ({
  tag: 'read', practice: true,
  build(run: Run, body: HTMLElement) {
    const input = h('input', { class: 'in jp', type: 'text', lang: 'ja', autocapitalize: 'none', autocomplete: 'off', autocorrect: 'off', spellcheck: 'false', placeholder: 'Type in kana or romaji', 'aria-label': 'Your answer' }) as HTMLInputElement;
    const preview = h('p', { class: 'hint c jp', 'aria-live': 'polite' });
    const check = () => {
      if (!input.value.trim()) return;
      const got = norm(input.value), ok = q.want.some((w) => norm(w) === got || w === input.value.trim());
      input.disabled = true;
      if (!ok) slip(q.kind);
      sayText(q.say);
      run.answer(ok, ok ? `Correct. ${q.show}` : h('span', null, h('b', { class: 'jp' }, q.show), h('br'), q.why), { undo: true });
    };
    input.addEventListener('input', () => { run.enable(!!input.value.trim()); preview.textContent = /[a-z]/i.test(input.value) ? norm(input.value) : ''; });
    input.addEventListener('keydown', (e) => { if ((e as KeyboardEvent).key === 'Enter' && !input.disabled) check(); });
    body.append(...q.prompt, h('div', { class: 'row' }, input), preview);
    run.footer('Check', check, false);
    setTimeout(() => input.focus(), 50);
  },
});
const big = (t: string) => h('div', { class: 'gbig jp', lang: 'ja' }, t);

/* ---------- Form gym ---------- */
type SetId = `v:${VForm}` | `a:${AForm}` | `c:${string}` | 'n:price' | 'n:time' | 'n:date';
interface GymSet { id: SetId; name: string; g: string[]; study: () => Node[]; ask: () => Ask }
const verbAsk = (f: VForm): Ask => {
  const v = pick(VERBS, 1)[0], a = conj(v, f);
  return { prompt: [h('p', { class: 'p' }, `Make it: ${VFORMS[f].name}`), big(v.k), h('p', { class: 'hint c' }, `${v.r} · ${v.en}`)], want: [a.r, a.k], show: a.k === a.r ? a.r : `${a.k} (${a.r})`,
    why: `${vclassNote(v)} ${VFORMS[f].rule}`, say: a.r, kind: `form:${f}` };
};
const adjAsk = (f: AForm): Ask => {
  const x = pick(ADJS, 1)[0], a = aconj(x, f);
  return { prompt: [h('p', { class: 'p' }, `Make it: ${AFORMS[f].name}`), big(x.k), h('p', { class: 'hint c' }, `${x.r} · ${x.en} · ${x.c === 'na' ? 'な-adjective' : 'い-adjective'}`)], want: [a.r, a.k, a.r.replace(/です$/, ''), a.k.replace(/です$/, '')],
    show: a.k === a.r ? a.r : `${a.k} (${a.r})`, why: AFORMS[f].rule, say: a.r, kind: `form:adj-${f}` };
};
const counterAsk = (c: Counter): Ask => {
  const n = 1 + Math.floor(Math.random() * 10), r = c.n[n - 1].split('/'), thing = c.things.length ? pick(c.things, 1)[0] : '';
  const odd = !r[0].startsWith(numKana(n));
  return { prompt: [h('p', { class: 'p' }, thing ? `Count them: how do you say ${n} with ${c.c}?` : `Say it with ${c.c} (${c.what}).`), big(thing ? `${thing} × ${n}` : `${n}${c.c}`), h('p', { class: 'hint c' }, `${c.c}: ${c.what}`)],
    want: r, show: r.join(' or '), why: odd ? `${n} with ${c.c} changes its sound. The pattern: ${c.n.slice(0, 10).map((x) => x.split('/')[0]).join('・')}` : `${c.c} counts ${c.what}. The pattern: ${c.n.slice(0, 10).map((x) => x.split('/')[0]).join('・')}`,
    say: r[0], kind: `count:${c.c}` };
};
const priceAsk = (): Ask => {
  const n = pick([120, 300, 350, 600, 800, 980, 1500, 3000, 3800, 8000, 6400, 12000, 25800], 1)[0] + (Math.random() < 0.3 ? Math.floor(Math.random() * 9) * 10 : 0);
  const r = numKana(n) + 'えん';
  return { prompt: [h('p', { class: 'p' }, 'Say the price.'), big(`${n.toLocaleString('en')}円`)], want: [r], show: r, why: 'Watch the sound changes: さんびゃく, ろっぴゃく, はっぴゃく, さんぜん, はっせん. 10,000 is いちまん.', say: r, kind: 'num:price' };
};
const timeAsk = (): Ask => {
  const hr = 1 + Math.floor(Math.random() * 12), m = pick([0, 5, 10, 15, 20, 30, 40, 45, 50, 1, 3, 6, 8], 1)[0], ms = minKana(m);
  const want = ms.map((x) => hourKana(hr) + x).concat(m === 30 ? [hourKana(hr) + 'はん'] : []);
  return { prompt: [h('p', { class: 'p' }, 'Say the time.'), big(`${hr}:${String(m).padStart(2, '0')}`)], want, show: want.join(' or '), why: 'Hours: よじ, しちじ, くじ are the odd ones. Minutes: いっぷん, さんぷん, ろっぷん, はっぷん, じゅっぷん; :30 can be はん.', say: want[0], kind: 'num:time' };
};
const dateAsk = (): Ask => {
  const mo = 1 + Math.floor(Math.random() * 12), d = pick([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 14, 20, 24, 11, 17, 19, 29], 1)[0], r = MONTHS[mo] + DAYS[d];
  return { prompt: [h('p', { class: 'p' }, 'Say the date.'), big(`${mo}月${d}日`)], want: [r, r.replace('しちにち', 'ななにち'), r.replace('くにち', 'きゅうにち')], show: r, why: 'Days 1 to 10, 14, 20 and 24 have their own words: ついたち, ふつか… とおか, じゅうよっか, はつか, にじゅうよっか. April, July and September are しがつ, しちがつ, くがつ.', say: r, kind: 'num:date' };
};
const table = (rows: [string, string][]) => h('div', { class: 'list2 plist' }, ...rows.map(([a, b]) => h('div', { class: 'li' }, ja(a), ja(b, 'hint'))));
function sets(): GymSet[] {
  const v = (f: VForm): GymSet => ({ id: `v:${f}`, name: VFORMS[f].name, g: [VFORMS[f].g], ask: () => verbAsk(f),
    study: () => [h('p', { class: 'p' }, VFORMS[f].rule), table(['食べる', '飲む', '行く', '来る', 'する'].map((k) => { const x = VERBS.find((y) => y.k === k)!; return [x.k, conj(x, f).k] as [string, string]; }))] });
  const a = (f: AForm): GymSet => ({ id: `a:${f}`, name: AFORMS[f].name, g: [AFORMS[f].g], ask: () => adjAsk(f),
    study: () => [h('p', { class: 'p' }, AFORMS[f].rule), table(['高い', 'いい', '静か'].map((k) => { const x = ADJS.find((y) => y.k === k)!; return [x.k, aconj(x, f).k] as [string, string]; }))] });
  const c = (x: Counter): GymSet => ({ id: `c:${x.c}`, name: `${x.c} · ${x.what}`, g: x.g ? [x.g] : [], ask: () => counterAsk(x),
    study: () => [h('p', { class: 'p' }, `${x.c} counts ${x.what}. “How many?” is ${x.q}. Learn the odd ones: the sound changes after 1, 3, 6, 8 and 10 are the usual traps.`), table(x.n.map((r, i) => [`${i + 1}${x.c}`, r.replace('/', ' or ')] as [string, string]))] });
  return [
    ...(Object.keys(VFORMS) as VForm[]).map(v), ...(Object.keys(AFORMS) as AForm[]).map(a), ...COUNTERS.map(c),
    { id: 'n:price', name: 'Prices', g: ['sen'], ask: priceAsk, study: () => [h('p', { class: 'p' }, 'Big numbers go in groups of 10,000 (まん), not 1,000.'), table([[ '300', 'さんびゃく'], ['600', 'ろっぴゃく'], ['800', 'はっぴゃく'], ['3,000', 'さんぜん'], ['8,000', 'はっせん'], ['10,000', 'いちまん']])] },
    { id: 'n:time', name: 'Times', g: ['ji'], ask: timeAsk, study: () => [table([['4時', 'よじ'], ['7時', 'しちじ'], ['9時', 'くじ'], ['1分', 'いっぷん'], ['3分', 'さんぷん'], ['10分', 'じゅっぷん'], ['7:30', 'しちじはん']])] },
    { id: 'n:date', name: 'Dates', g: [], ask: dateAsk, study: () => [table(DAYS.slice(1, 11).map((d, i) => [`${i + 1}日`, d] as [string, string]).concat([['14日', 'じゅうよっか'], ['20日', 'はつか'], ['24日', 'にじゅうよっか']]))] },
  ];
}
export function gym() {
  const all = sets(), ready = all.filter((s) => s.g.length && reached(setStep(s)));
  const grp = (title: string, pre: string) => { const every = all.filter((s) => s.id.startsWith(pre)), ss = every.filter((s) => reached(setStep(s))), more = every.length - ss.length; if (!ss.length) return []; return [h('p', { class: 'ey' }, title), h('div', { class: 'list2 plist' }, ...ss.map((s) => { const ok = reached(setStep(s)); return h('button', { class: 'li', disabled: !ok, onclick: () => ok && gymSet(s) },
    h('span', { class: 'shw wide' }, h('span', { class: 'jp' }, s.name), h('span', { class: 'hint' }, !ok ? opensLine(setStep(s)) : s.g.length ? status(s.g) : 'Practise any time')), ok ? ic('chev', 'ico') : ic('lock', 'ico lk0')); }), ...(more ? [h('div', { class: 'li' }, h('span', { class: 'hint' }, `${more} more open as the course goes on`))] : []))]; };
  show(top('Form gym', practiceHub), h('div', { class: 'pg' },
    h('p', { class: 'p' }, 'Type the answer in kana or romaji. Each set starts with a short table to study, then 12 questions.'),
    ready.length >= 2 ? h('button', { class: 'btn', onclick: () => drill(ready, gym) }, `Mixed drill · everything taught so far (${ready.length} sets)`) : null,
    ...grp('Verbs', 'v:'), ...grp('Adjectives', 'a:'), ...grp('Counters', 'c:'), ...grp('Numbers, times and dates', 'n:')));
}
function gymSet(s: GymSet) {
  show(top(s.id.startsWith('c:') ? `Counting with ${s.id.slice(2)}` : s.name, gym), h('div', { class: 'pg' }, h('span', { class: 'hint' }, s.g.length ? status(s.g) : ''), ...s.study(), h('div', { class: 'ft' }, h('button', { class: 'btn', onclick: () => drill([s], () => gymSet(s)) }, 'Start · 12 questions'))));
}
function drill(ss: GymSet[], back: () => void) {
  const cards = Array.from({ length: 12 }, (_, i) => typed(ss[i % ss.length].ask()));
  runSession({ cards: shuffle(cards), onExit: back, onDone: (st) => doneScreen(`${cards.length} questions`, st.missed.length, back) });
}
function doneScreen(what: string, _missed: number, back: () => void) {
  show(h('div', { class: 'pg' }, h('div', { class: 'mid' }, shiru('hold', 150), h('p', { class: 'ey' }, 'Practice finished'), h('h2', { class: 'lt' }, what),
    h('p', { class: 'p muted' }, 'Anything you missed came back in the drill. Mistakes are noted for Mistake patterns on the Me page.'))),
  h('div', { class: 'ft' }, h('button', { class: 'btn', onclick: back }, 'Done')));
}

/* ---------- Confusables clinic ---------- */
interface Pair { id: string; title: string; g: string[]; opts: string[]; rule: [string, string][]; ex: [string, string, string][]; drill: [string, string, string, string][] }
const PAIRS = CLINIC.pairs as Pair[];
export function clinic() {
  show(top('Confusables clinic', practiceHub), h('div', { class: 'pg' },
    h('p', { class: 'p' }, 'The classic mix-ups, side by side. Read the two rules and the examples, then six “which one fits?” questions. New pairs appear as the course teaches both sides.'),
    h('div', { class: 'list2 plist' }, ...PAIRS.filter((p) => reached(pairStep(p))).map((p) => { const ok = reached(pairStep(p)); return h('button', { class: 'li', disabled: !ok, onclick: () => ok && pairPage(p) }, h('span', { class: 'shw wide' }, h('span', { class: 'jp' }, p.title), h('span', { class: 'hint' }, ok ? status(p.g) : opensLine(pairStep(p)))), ok ? ic('chev', 'ico') : ic('lock', 'ico lk0')); }))));
}
function pairPage(p: Pair) {
  show(top(p.title, clinic), h('div', { class: 'pg' },
    h('div', { class: 'pairrule' }, ...p.rule.map(([k, t]) => h('div', { class: 'card' }, ja(k, 'shpat'), h('span', null, t)))),
    h('p', { class: 'ey' }, 'Examples'),
    ...p.ex.map(([s, en, k], i) => h('button', { class: 'rowcard', onclick: () => sayLine(`cf_${p.id}_e${i}`) }, h('span', { class: 'ib listen' }, ic('sound')), h('span', { class: 'tx' }, ja(s), h('span', { class: 'hint' }, `${en} · ${k}`)))),
    h('div', { class: 'ft' }, h('button', { class: 'btn', onclick: () => pairDrill(p) }, 'Which one fits? · 6 questions'))));
}
function pairDrill(p: Pair) {
  const cards: Card[] = p.drill.map(([s, ans, en, why], i) => ({
    tag: 'read', practice: true,
    build(run, body) {
      const grid = h('div', { class: 'opts two' });
      body.append(h('p', { class: 'p' }, p.id === 'teiru' ? 'Is this happening now, or a state?' : 'Which one fits?'), h('div', { class: 'gsen jp', lang: 'ja' }, s.replace('＿', '＿＿')), h('p', { class: 'hint c' }, en), grid);
      for (const o of p.opts) {
        const b = h('button', { class: `opt gopt${p.id === 'teiru' ? '' : ' jp'}`, lang: p.id === 'teiru' ? null : 'ja', onclick: () => {
          grid.classList.add('done'); const ok = o === ans; b.classList.add(ok ? 'ok' : 'no');
          if (!ok) { [...grid.children].find((x) => x.textContent === ans)?.classList.add('ok'); slip(`pair:${p.id}`); }
          sayLine(`cf_${p.id}_d${i}`);
          run.answer(ok, `${ok ? 'Correct. ' : `It’s ${ans}. `}${why}`, { undo: true });
        } }, o);
        grid.append(b);
      }
      run.footer('Next', run.next, false);
    },
  }));
  runSession({ cards: shuffle(cards), onExit: () => pairPage(p), onDone: () => doneScreen(p.title, 0, () => pairPage(p)) });
}

/* ---------- Keigo ladder ---------- */
interface KVerb { id: string; en: string; f: string[]; s: string[]; e: string[] }
const KG = CLINIC.keigo as { levels: [string, string][]; verbs: KVerb[]; drill: [string, string, number][] };
export function keigo(sel = 0, lvl = 1) {
  const v = KG.verbs[sel];
  const body = h('div', { class: 'pg' },
    h('p', { class: 'p' }, 'Japanese changes the verb itself to show respect. Slide one sentence up and down the ladder.'),
    h('p', { class: 'hint' }, `${status(['keigo'])}. Genki teaches this in lessons 19 and 20.`),
    h('div', { class: 'chips' }, ...KG.verbs.map((x, i) => h('button', { class: `chip kgchip${i === sel ? ' on' : ''}`, onclick: () => keigo(i, lvl) }, x.en))),
    h('div', { class: 'kglad' }, ...KG.levels.map(([name, who], i) => h('button', { class: `kgstep${i === lvl ? ' on' : ''}`, onclick: () => { keigo(sel, i); sayLine(`kg_${v.id}_${i}`); } },
      h('span', { class: 'kgl' }, h('b', null, name), h('span', { class: 'hint' }, who)), ja(v.f[i], 'kgf')))),
    h('div', { class: 'card' }, h('span', { class: 'ey' }, KG.levels[lvl][0]), ja(v.s[lvl], 'kgs'), h('span', { class: 'hint' }, v.e[lvl]),
      h('button', { class: 'play', 'aria-label': 'Play', onclick: () => sayLine(`kg_${v.id}_${lvl}`) }, '▶')),
    h('div', { class: 'ft' }, h('button', { class: 'btn', onclick: keigoDrill }, 'Pick the right level · 8 questions')));
  show(top('Keigo ladder', practiceHub), body);
}
function keigoDrill() {
  const cards: Card[] = KG.drill.map(([scene, vid, lvl]) => ({
    tag: 'read', practice: true,
    build(run, body) {
      const v = KG.verbs.find((x) => x.id === vid)!, grid = h('div', { class: 'opts one' });
      body.append(h('p', { class: 'p' }, 'Who are you talking to? Pick the sentence that fits.'), h('div', { class: 'note' }, h('p', null, scene)), grid);
      for (const i of shuffle([0, 1, 2, 3])) {
        const b = h('button', { class: 'opt gopt jp', lang: 'ja', onclick: () => {
          grid.classList.add('done'); const ok = i === lvl; b.classList.add(ok ? 'ok' : 'no');
          if (!ok) { [...grid.children].find((x) => x.textContent === v.s[lvl])?.classList.add('ok'); slip('pair:keigo'); }
          sayLine(`kg_${v.id}_${lvl}`);
          run.answer(ok, `${ok ? 'Correct. ' : ''}${KG.levels[lvl][0]}: ${v.s[lvl]} · ${KG.levels[lvl][1]}.`, { undo: true });
        } }, v.s[i]);
        grid.append(b);
      }
      run.footer('Next', run.next, false);
    },
  }));
  runSession({ cards: shuffle(cards), onExit: () => keigo(), onDone: () => doneScreen('Keigo ladder', 0, () => keigo()) });
}

/** Open the practice for a kind of mistake logged with slip(): the right gym set or confusable pair. Returns its name, or null. */
export function slipTarget(kind: string): [string, () => void] | null {
  const [k, v] = [kind.slice(0, kind.indexOf(':')), kind.slice(kind.indexOf(':') + 1)];
  const setId = k === 'form' ? (v.startsWith('adj-') ? `a:${v.slice(4)}` : `v:${v}`) : k === 'count' ? `c:${v}` : k === 'num' ? `n:${v}` : '';
  const s = setId ? sets().find((x) => x.id === setId) : undefined;
  if (s) return [s.id.startsWith('c:') ? `Counting with ${s.id.slice(2)}` : s.name, () => gymSet(s)];
  if (k === 'pair' && v === 'keigo') return ['Keigo ladder', () => keigo()];
  const p = k === 'pair' ? PAIRS.find((x) => x.id === v) : undefined;
  return p ? [p.title, () => pairPage(p)] : null;
}
