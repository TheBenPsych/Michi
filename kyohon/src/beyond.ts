/** Two tools for the hours outside the course. Real talk (Practice): a kit for language-exchange calls and tutors, partner
 * cards with half the information each, and a tutor sheet to share. Beyond the app (Me): free readers and podcasts matched to
 * your chapter, today's outside plan, and an hours log drawn against the roughly 3,000-hour road to N1. No AI, no accounts. */
import { h, ic } from './ui';
import { show } from './engine';
import { S, save, today, weak } from './store';
import { CHAPTERS, STEPS, where, grammar, L, talkKnown } from './data/content';
import { ABOUTME, answerOf } from './aboutme';
import { corrections } from './extras';
import { practiceHub } from './gym';
import { Share } from '@capacitor/share';

const ja = (t: string, cls = '') => h('span', { class: `jp ${cls}`, lang: 'ja' }, t);
const top = (title: string, back: () => void) => h('div', { class: 'top' }, h('button', { class: 'x', 'aria-label': 'Back', onclick: back }, ic('back', '')), h('h2', null, title), h('span', { class: 'sp' }));
const link = (url: string, text: string) => h('a', { href: url, target: '_blank', rel: 'noopener', class: 'chip go' }, text);
/** The chapter the learner is in (1-based). */
const curCh = () => where(Math.min(Math.max(0, S.step - 1), STEPS.length - 1)).ch + 1;
type Kind = 'read' | 'listen' | 'talk' | 'write';
const addMins = (k: Kind, m: number) => { S.out[k] += m; save(); };

/* ---------- Real talk ---------- */
/** Phrases for a call with a partner, shown with romaji: everything here uses only kana taught by chapter 30. */
export const CALL: [string, string, string][] = [
  ['まちがいが あったら、おしえて ください。', 'machigai ga attara, oshiete kudasai', 'If I make a mistake, please tell me.'],
  ['ゆっくり はなして ください。', 'yukkuri hanashite kudasai', 'Please speak slowly.'],
  ['＿＿は にほんごで なんですか。', '__ wa nihongo de nan desu ka', 'How do you say __ in Japanese?'],
  ['もう いちど いって ください。', 'mō ichido itte kudasai', 'Please say it once more.'],
];
interface Gap { ch: number; title: string; how: string; key: string; a: string[]; b: string[] }
export const GAPCARDS: Gap[] = [
  { ch: 10, title: 'The price list', how: 'You each have half a café price list. Ask for the prices you are missing; fill them in.', key: '＿＿は いくらですか。', a: ['コーヒー　よんひゃくえん', 'ケーキ　？', 'ラーメン　はっぴゃくえん', 'メロン　？'], b: ['コーヒー　？', 'ケーキ　ろっぴゃくえん', 'ラーメン　？', 'メロン　せんえん'] },
  { ch: 21, title: 'Where is it?', how: 'You each know where half the things in a room are. Ask about the others.', key: '＿＿は どこに ありますか。', a: ['かぎ：つくえの うえ', 'かさ：？', 'ほん：いすの した', 'かばん：？'], b: ['かぎ：？', 'かさ：ドアの うしろ', 'ほん：？', 'かばん：ベッドの となり'] },
  { ch: 27, title: 'Find a free day', how: 'You each have a busy week. Ask about each day and find the one day you are both free.', key: '＿＿ようびは ひまですか。', a: ['げつようび：アルバイト', 'すいようび：テスト', 'きんようび：アルバイト', 'ほかの ひ：ひま'], b: ['かようび：テニス', 'もくようび：クラス', 'どようび：アルバイト', 'ほかの ひ：ひま'] },
  { ch: 28, title: 'Likes and dislikes', how: 'Ask your partner about each thing and note their answer; then swap. Find two things you both like.', key: '＿＿が すきですか。', a: ['すし', 'テニス', 'コーヒー', 'えいが', 'カラオケ'], b: ['ラーメン', 'サッカー', 'ワイン', 'ほん', 'ゲーム'] },
];
function patternsSince(ch: number, back = 2) {
  const out: string[] = [];
  for (let c = Math.max(0, ch - back); c < ch; c++) for (const it of CHAPTERS[c].steps.flatMap((s) => s.items)) if (it.startsWith('g:')) { const g = grammar(it.slice(2)); if (g && !out.includes(g.pattern)) out.push(g.pattern); }
  return out;
}
export function tutorSheet(): string {
  const ch = curCh(), c = CHAPTERS[ch - 1], pats = patternsSince(ch);
  const weakG = Object.keys(S.items).filter((id) => id.startsWith('g:') && weak(id)).map((id) => grammar(id.slice(2))?.pattern).filter(Boolean).slice(0, 5);
  const weakW = Object.keys(S.items).filter((id) => id.startsWith('w:') && weak(id)).map((id) => `${L[id.slice(2)]?.ja} (${L[id.slice(2)]?.en})`).slice(0, 6);
  const qs = ABOUTME.filter((t) => t.ch <= ch).map((t) => t.q[0]);
  return [`Shirube learner · chapter ${ch}: ${c.title}`, '',
    `Just learned: ${pats.length ? pats.join(' / ') : 'review of earlier chapters'}`,
    weakG.length ? `Grammar I keep getting wrong: ${weakG.join(' / ')}` : '', weakW.length ? `Words that keep slipping: ${weakW.join(', ')}` : '', '',
    'Please could we:', `1. Talk about me: ${qs.slice(-4).join(' ') || 'simple questions about myself'}`,
    `2. Role-play this situation: ${c.story}`, '3. Correct my mistakes as I go, and write the corrections in the chat so I can keep them.',
    '', 'Please speak a little slowly and use mostly the grammar above.'].filter((x, i, a) => x || a[i - 1]).join('\n');
}
export function realTalk() {
  const ch = curCh(), mine = ABOUTME.filter((t) => t.ch <= ch && answerOf(t)), asks = ABOUTME.filter((t) => t.ch <= ch).slice(-5), rescue = talkKnown(ch - 1);
  const msg = h('p', { class: 'hint', role: 'status' });
  const sheet = tutorSheet();
  const section = (title: string, ...kids: (Node | null)[]) => h('div', { class: 'card', style: { gap: '8px' } }, h('b', null, title), ...kids);
  show(top('Real talk', practiceHub), h('div', { class: 'pg' },
    h('p', { class: 'hint' }, 'For calls with a language partner (HelloTalk, Tandem) or a tutor. Prepare with this kit, keep the call in Japanese as long as you can, then save what you were corrected on.'),
    section('Before the call: questions to ask them', ...asks.map((t) => h('div', { class: 'pl' }, ja(t.q[0]), h('span', { class: 'hint' }, `${t.q[1]}`)))),
    section('Your ready answers', ...(mine.length ? mine.map((t) => h('div', null, ja(answerOf(t)!))) : [h('span', { class: 'hint' }, 'They fill in as the chapters ask about you.')])),
    section('Keep it going', ...rescue.map((id) => h('div', { class: 'pl' }, ja(L[id].ja), h('span', { class: 'hint' }, `${L[id].en}`))),
      ...CALL.map(([j, r, e]) => h('div', { class: 'pl' }, ja(j), h('span', { class: 'hint' }, `${r} · ${e}`)))),
    section('After the call', h('span', { class: 'hint' }, 'How long did you talk?'),
      h('div', { class: 'row' }, ...[15, 30, 45, 60].map((m) => h('button', { class: 'btn ghost', onclick: () => { addMins('talk', m); msg.textContent = `Added ${m} minutes of talking. Total: ${Math.round(S.out.talk / 6) / 10} h.`; } }, `${m} min`))),
      msg, h('button', { class: 'btn ghost', onclick: () => corrections(realTalk) }, 'Save what they corrected')),
    h('p', { class: 'ey' }, 'Partner cards'),
    h('p', { class: 'hint' }, 'Each of you has half the information, so you have to ask. Show your partner card B (or send a screenshot), keep card A yourself.'),
    ...GAPCARDS.filter((g) => g.ch <= ch).map((g) => {
      const b = h('div', { hidden: true }, h('p', { class: 'ey' }, 'Card B (for your partner)'), ...g.b.map((x) => h('div', null, ja(x))));
      return section(g.title, h('span', { class: 'hint' }, g.how), h('div', null, h('span', { class: 'hint' }, 'Ask: '), ja(g.key)), h('p', { class: 'ey' }, 'Card A (yours)'), ...g.a.map((x) => h('div', null, ja(x))),
        h('button', { class: 'link', onclick: () => { b.hidden = !b.hidden; } }, 'Show or hide card B'), b);
    }),
    GAPCARDS.some((g) => g.ch > ch) ? h('p', { class: 'hint' }, `More partner cards open as you go (next at chapter ${Math.min(...GAPCARDS.filter((g) => g.ch > ch).map((g) => g.ch))}).`) : null,
    h('p', { class: 'ey' }, 'Tutor sheet'),
    h('p', { class: 'hint' }, 'Send this to a tutor before a lesson, so even a short lesson works on what you need.'),
    h('pre', { class: 'card', style: { whiteSpace: 'pre-wrap', fontFamily: 'inherit', fontSize: '.9rem' } }, sheet),
    h('div', { class: 'row' }, h('button', { class: 'btn', onclick: async () => { try { await Share.share({ text: sheet }); } catch { try { await navigator.clipboard.writeText(sheet); msg.textContent = 'Copied.'; } catch { msg.textContent = 'Select the text above to copy it.'; } } } }, 'Share or copy'))));
}

/* ---------- Beyond the app ---------- */
interface Res { ch: number; kind: Kind; name: string; url: string; note: string }
const RES: Res[] = [
  { ch: 1, kind: 'listen', name: 'Comprehensible Japanese', url: 'https://cijapanese.com/', note: 'Videos told with pictures and gestures, from complete beginner.' },
  { ch: 7, kind: 'talk', name: 'HelloTalk or Tandem', url: 'https://www.hellotalk.com/', note: 'Free text and voice chat with Japanese people learning English. Use Real talk in Practice to prepare.' },
  { ch: 13, kind: 'read', name: 'Tadoku free books, level 0', url: 'https://tadoku.org/japanese/en/free-books-en/', note: 'Very easy picture books with audio. Read fast, skip what you don’t know.' },
  { ch: 20, kind: 'listen', name: 'NHK World Easy Japanese', url: 'https://www.nhk.or.jp/lesson/en/', note: 'A short radio drama course with transcripts.' },
  { ch: 30, kind: 'read', name: 'Tadoku free books, level 1', url: 'https://tadoku.org/japanese/en/free-books-en/', note: 'Longer stories, still with furigana.' },
  { ch: 40, kind: 'listen', name: 'Nihongo con Teppei for beginners', url: 'https://teppei.nihongoconteppei.com/', note: 'Four-minute episodes, all in Japanese. Listen to each one twice.' },
  { ch: 45, kind: 'talk', name: 'italki community tutors', url: 'https://www.italki.com/', note: 'Paid, but the cheapest real conversation practice. Send them your tutor sheet.' },
  { ch: 60, kind: 'read', name: 'Watanoc and Tadoku level 2', url: 'https://watanoc.com/', note: 'Short articles in easy Japanese about life in Japan.' },
  { ch: 90, kind: 'read', name: 'NHK Easy News', url: 'https://news.web.nhk/news/easy/', note: 'Real news rewritten in simple Japanese (NHKやさしいことばニュース). The first visit asks you to accept NHK’s terms. Open one in Read anything for the dictionary.' },
  { ch: 110, kind: 'listen', name: 'Nihongo con Teppei (regular)', url: 'https://teppei.nihongoconteppei.com/', note: 'Natural speed, everyday topics.' },
  { ch: 150, kind: 'read', name: 'Tadoku levels 3 to 5, then novels', url: 'https://tadoku.org/japanese/en/free-books-en/', note: 'Move to real books when level 4 feels easy.' },
  { ch: 200, kind: 'read', name: 'NHK News (regular)', url: 'https://news.web.nhk/newsweb', note: 'The real thing.' },
];
const KINDS: Record<Kind, string> = { read: 'Reading', listen: 'Listening', talk: 'Talking', write: 'Writing' };
/** About how many hours the finished steps took, from each step's planned minutes. */
export const courseHours = () => STEPS.slice(0, S.step).reduce((a, s) => a + s.mins, 0) / 60;
function todayPlan(ch: number): [string, Kind, number, string][] {
  const read = [...RES].reverse().find((r) => r.kind === 'read' && r.ch <= ch), listen = [...RES].reverse().find((r) => r.kind === 'listen' && r.ch <= ch);
  return [
    ...(read ? [[`Read: ${read.name}`, 'read', 10, read.url] as [string, Kind, number, string]] : []),
    ...(listen ? [[`Listen: ${listen.name}`, 'listen', 15, listen.url] as [string, Kind, number, string]] : []),
    ['Self-talk: say what you are doing, out loud, in Japanese', 'talk', 5, ''],
    ...(ch >= 7 ? [['Write three lines about your day', 'write', 5, ''] as [string, Kind, number, string]] : []),
  ];
}
export function beyond(back: () => void) {
  const ch = curCh(), t = today();
  if (S.outDay.day !== t) { S.outDay = { day: t, done: [] }; save(); }
  const inApp = courseHours(), outH = (Object.values(S.out) as number[]).reduce((a, b) => a + b, 0) / 60, total = inApp + outH, goal = 3000;
  const bar = (name: string, hrs: number, cls: string) => h('div', { class: 'rbar' }, h('div', { class: 'row', style: { justifyContent: 'space-between' } }, h('span', null, name), h('b', null, `${hrs.toFixed(1)} h`)),
    h('div', { class: 'prog' }, h('i', { class: cls, style: { width: `${Math.min(100, (hrs / Math.max(1, total)) * 100)}%` } })));
  show(top('Beyond the app', back), h('div', { class: 'pg' },
    h('p', { class: 'hint' }, 'People without a kanji background report roughly 3,000 to 4,800 hours of study to reach N1. The course is a few hundred of them. The rest is reading, listening and talking: this page keeps track and points you to free material that fits where you are.'),
    h('div', { class: 'card', style: { gap: '8px' } }, h('b', null, `${total.toFixed(1)} of about ${goal.toLocaleString()} hours`),
      h('div', { class: 'prog' }, h('i', { style: { width: `${Math.max(0.5, (total / goal) * 100)}%` } })),
      bar('In Shirube (finished steps)', inApp, ''), ...(Object.keys(KINDS) as Kind[]).map((k) => bar(`${KINDS[k]} outside`, S.out[k] / 60, ''))),
    h('p', { class: 'ey' }, 'Today, outside the app'),
    ...todayPlan(ch).map(([label, kind, m, url]) => {
      const id = `${kind}:${label}`, done = S.outDay.done.includes(id);
      return h('label', { class: 'rowcard', style: { gap: '10px', alignItems: 'center' } },
        h('input', { type: 'checkbox', checked: done, onchange: (e: Event) => { const on = (e.target as HTMLInputElement).checked; if (on) { S.outDay.done.push(id); addMins(kind, m); } else { S.outDay.done = S.outDay.done.filter((x) => x !== id); addMins(kind, -m); } } }),
        h('span', { class: 'tx' }, h('b', null, label), h('span', { class: 'hint' }, `${m} minutes`)), url ? link(url, 'Open') : null);
    }),
    h('p', { class: 'ey' }, 'Add time you spent'),
    h('div', { class: 'row', style: { flexWrap: 'wrap' } }, ...(Object.keys(KINDS) as Kind[]).map((k) => h('button', { class: 'btn ghost', style: { flex: '1 1 40%' }, onclick: () => { addMins(k, 15); beyond(back); } }, `+15 min ${KINDS[k].toLowerCase()}`))),
    h('p', { class: 'ey' }, 'Free material for your level'),
    h('div', { class: 'list2 plist' }, ...RES.map((r) => h('div', { class: 'li', style: { alignItems: 'flex-start', opacity: r.ch <= ch ? '1' : '.55' } },
      h('span', { class: 'shw wide' }, h('b', null, r.name), h('span', { class: 'hint' }, `${KINDS[r.kind]} · ${r.ch <= ch ? r.note : `ready at chapter ${r.ch}`}`)), r.ch <= ch ? link(r.url, 'Open') : null))),
    h('p', { class: 'hint' }, 'These are free outside sites (italki is paid). Their content and free options can change.')));
}
export const beyondSub = () => `${(courseHours() + (Object.values(S.out) as number[]).reduce((a, b) => a + b, 0) / 60).toFixed(1)} hours so far · free readers and podcasts for your level`;
