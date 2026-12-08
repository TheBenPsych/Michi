/** Real Japan: real-looking documents to read (menus, receipts, timetables, forms…), the camera reader for text around you,
 * and the seasons calendar. All offline; the camera reader uses the phone's own text recognition (Android). */
import { registerPlugin, Capacitor } from '@capacitor/core';
import { h, ic, clear } from './ui';
import { show, runSession, Card } from './engine';
import { S } from './store';
import { STEP_ITEMS, where } from './data/content';
import { playClip } from './audio';
import { shuffle } from './cards';
import { practiceHub } from './gym';
import { withDict, tapper, openText } from './shelf';
import R from './data/realia.json';

const ja = (t: string, cls = '') => h('span', { class: `jp ${cls}`, lang: 'ja' }, t);
const top = (title: string, back: () => void) => h('div', { class: 'top' }, h('button', { class: 'x', 'aria-label': 'Back', onclick: back }, ic('back', '')), h('h2', null, title), h('span', { class: 'sp' }));
const chOf = (step: number) => where(Math.min(step, STEP_ITEMS.length - 1)).ch + 1;
const open = (step: number) => S.step >= step;

/* ---------- real documents ---------- */
interface Doc { id: string; step: number; kind: string; title: string; en: string; head?: string; rows?: [string, string][]; lines?: string[]; foot?: string; note: string; q: [string, string[], number][] }
const DOCS = R.docs as Doc[];
export function realDocs() {
  show(top('Real documents', practiceHub), h('div', { class: 'pg' },
    h('p', { class: 'p' }, 'Menus, forms, emails, letters, bills, notices, labels and contracts, laid out the way you will meet them in Japan, from your first café to legal Japanese. Find the one thing you need: tap any word for the dictionary, then answer three questions.'),
    h('div', { class: 'list2 plist' }, ...DOCS.map((d) => h('button', { class: 'li', disabled: !open(d.step), onclick: () => open(d.step) && docPage(d) },
      h('span', { class: 'shw wide' }, open(d.step) ? ja(d.title) : h('span', null, d.en), h('span', { class: 'hint' }, open(d.step) ? d.en : `Opens at chapter ${chOf(d.step)}`)), open(d.step) ? ic('chev', 'ico') : h('span', { class: 'hint' }, 'Later'))))));
}
export function docPage(d: Doc) {
  const body = h('div', { class: 'pg rdpg' }), v = show(top(d.en, realDocs), body);
  withDict(body, () => {
    clear(body);
    const { sheet, line } = tapper(v, () => docPage(d));
    const t = (s: string) => h('span', { lang: 'ja', class: 'jp' }, ...line(s));
    const paper = h('div', { class: `doc doc-${d.kind}`, lang: 'ja' },
      d.head ? h('div', { class: 'dhead' }, t(d.head)) : null,
      d.kind === 'chat'
        ? h('div', { class: 'dchat' }, ...(d.lines ?? []).map((l) => { const [who, msg] = l.split('：'); const me = who === 'わたし'; return h('div', { class: `bub ${me ? 'r' : 'l'}` }, me ? null : h('small', null, who), t(msg)); }))
        : null,
      d.kind !== 'chat' && d.lines ? h('ul', { class: 'dlines' }, ...d.lines.map((l) => h('li', null, t(l)))) : null,
      d.rows ? h('div', { class: 'drows' }, ...d.rows.map(([a, b]) => h('div', { class: 'drow' }, h('span', null, t(a)), h('span', { class: 'dval' }, t(b))))) : null,
      d.foot ? h('div', { class: 'dfoot' }, t(d.foot)) : null);
    body.append(paper, h('p', { class: 'hint' }, 'Tap any word. Dotted words are new to you.'),
      h('div', { class: 'note' }, h('h4', null, 'How to read it'), h('p', null, d.note)),
      h('button', { class: 'btn', onclick: () => docQs(d) }, 'Find the answers'));
    v.append(sheet);
  });
}
function docQs(d: Doc) {
  const cards: Card[] = d.q.map(([q, opts, ok]) => ({
    tag: 'read', practice: true,
    build(run, body) {
      const grid = h('div', { class: 'opts one' });
      body.append(h('p', { class: 'p' }, q), grid);
      shuffle(opts.map((o, i) => [o, i] as [string, number])).forEach(([o, i]) => {
        const b = h('button', { class: 'opt gopt', onclick: () => { grid.classList.add('done'); b.classList.add(i === ok ? 'ok' : 'no'); run.answer(i === ok, i === ok ? 'Correct.' : `It was: ${opts[ok]}.`, { undo: true }); } }, o);
        grid.append(b);
      });
      run.footer('Next', run.next, false);
    },
  }));
  runSession({ cards, onExit: () => docPage(d), onDone: realDocs });
}

/* ---------- camera reader ---------- */
const Ocr = registerPlugin<{ read(o: { image: string }): Promise<{ text: string }> }>('Ocr');
export const canCamera = () => Capacitor.getPlatform() === 'android';
/** A photo, made smaller so recognition is quick, as a JPEG data URL. createImageBitmap applies the photo's own rotation. */
async function shrink(f: File): Promise<string> {
  const bmp = await createImageBitmap(f, { imageOrientation: 'from-image' } as ImageBitmapOptions);
  const k = Math.min(1, 1800 / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas');
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.9);
}
/** Photograph a sign, menu or page; the phone reads the Japanese and opens it in the reader with the dictionary. */
export function cameraButtons(status: HTMLElement) {
  if (!canCamera()) return null;
  const pickPhoto = (capture: boolean) => {
    const inp = h('input', { type: 'file', accept: 'image/*', hidden: true }) as HTMLInputElement;
    if (capture) inp.setAttribute('capture', 'environment');
    inp.onchange = async () => {
      const f = inp.files?.[0]; if (!f) return;
      status.textContent = 'Reading the photo…';
      try {
        const { text } = await Ocr.read({ image: await shrink(f) });
        if (text.trim()) openText(text);
        else status.textContent = 'No Japanese found. Try again closer, with the text straight and well lit.';
      } catch { status.textContent = 'The photo could not be read. Try again with the text straight and well lit.'; }
    };
    document.body.append(inp); inp.click(); setTimeout(() => inp.remove(), 60000);
  };
  return h('div', { class: 'row' }, h('button', { class: 'btn ghost', onclick: () => pickPhoto(true) }, '📷 Take a photo'), h('button', { class: 'btn ghost', onclick: () => pickPhoto(false) }, 'Choose a picture'));
}

/* ---------- seasons calendar ---------- */
interface Season { m: number; id: string; jp: string; r: string; en: string; when: string; what: string; say: string; sayEn: string }
const SEASONS = R.seasons as Season[];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/** What is happening in Japan this month and the next, then the whole year. Each event has a line to say, read by Nanami. */
export function seasons() {
  const now = new Date().getMonth() + 1;
  const ordered = [...SEASONS.slice(now - 1), ...SEASONS.slice(0, now - 1)];
  const card = (s: Season, big: boolean) => h('div', { class: `card season${big ? ' now' : ''}` },
    h('span', { class: 'ey' }, `${MONTHS[s.m - 1]} · ${s.when}`),
    h('div', { class: 'row', style: { justifyContent: 'space-between', alignItems: 'baseline' } }, h('span', null, ja(s.jp, 'stitle'), ' ', h('span', { class: 'hint jp', lang: 'ja' }, s.r)), h('b', null, s.en)),
    h('p', { class: 'p' }, s.what),
    h('button', { class: 'rowcard', onclick: () => playClip(`ss_${s.id}`, 'f') }, h('span', { class: 'ib listen' }, ic('sound')), h('span', { class: 'tx' }, ja(s.say), h('span', { class: 'hint' }, s.sayEn))));
  show(top('Seasons in Japan', practiceHub), h('div', { class: 'pg' },
    h('p', { class: 'p' }, 'What people in Japan are doing right now, and what they say. It changes as the year goes round.'),
    h('p', { class: 'ey' }, 'This month'), card(ordered[0], true),
    h('p', { class: 'ey' }, 'Coming next'), card(ordered[1], false),
    h('p', { class: 'ey' }, 'The rest of the year'), ...ordered.slice(2).map((s) => card(s, false))));
}
