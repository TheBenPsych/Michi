/** Automatic sync and backup: progress is kept in one unlisted file (a secret gist) on the learner's own free GitHub account.
 * Each device gets a key once (Settings > Phone and computer) that can only touch gists. Shirube then fetches when it opens and
 * sends a little after each change; when both devices moved on, merge.ts joins them. GitHub keeps every earlier version. */
import { h } from './ui';
import { S, State, dev, fresh, normalise, save, saved } from './store';
import { merge, canon } from './merge';
import { nav } from './engine';
import { DEVICE } from './desk';

const API = 'https://api.github.com', KEY = 'kyohon.sync', FILE = 'shirube-progress.txt';
const NEW_KEY = 'https://github.com/settings/tokens/new?scopes=gist&description=Shirube%20sync';
/** `last` is the packed copy both sides had after the last sync. */
interface Link { token: string; gist: string; at: number; last: string; dirty: boolean }
const read = (): Link | null => { try { return JSON.parse(localStorage.getItem(KEY) ?? 'null'); } catch { return null; } };
let link = typeof localStorage === 'undefined' ? null : read(), busy = false, again = false, err = '', timer = 0;
const write = () => { try { if (link) localStorage.setItem(KEY, JSON.stringify(link)); else localStorage.removeItem(KEY); } catch { /* storage full: sync still works, it only compares less well */ } };

/* ---------- packing: gzip as text, about a tenth of the size ---------- */
async function through(b: Uint8Array<ArrayBuffer>, t: CompressionStream | DecompressionStream) { return new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(t)).arrayBuffer()); }
export async function pack(s: State): Promise<string> {
  const z = await through(new TextEncoder().encode(JSON.stringify(s)), new CompressionStream('gzip'));
  let out = ''; for (let i = 0; i < z.length; i += 8192) out += String.fromCharCode(...z.subarray(i, i + 8192));
  return `shirube1 ${btoa(out)}`;
}
export async function unpack(t: string): Promise<State | null> {
  if (!t.startsWith('shirube1 ')) return null;
  try {
    const raw = Uint8Array.from(atob(t.slice(9).trim()), (c) => c.charCodeAt(0));
    const s = JSON.parse(new TextDecoder().decode(await through(raw, new DecompressionStream('gzip')))) as State;
    return s && typeof s.items === 'object' && Array.isArray(s.kana) ? normalise(s) : null;
  } catch { return null; }
}

/* ---------- GitHub ---------- */
class Refused extends Error {}
interface Gist { id: string; files: Record<string, { content?: string; truncated?: boolean; raw_url: string } | undefined> }
async function gh<T>(path: string, token: string, o: RequestInit = {}): Promise<T> {
  const r = await fetch(API + path, { ...o, cache: 'no-store', headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(20000) });
  if (r.status === 401 || (r.status === 404 && o.method === 'POST')) throw new Refused();
  if (!r.ok) throw Object.assign(new Error(`GitHub answered ${r.status}`), { status: r.status });
  return r.json();
}
async function content(g: Gist) { const f = g.files[FILE]; return !f ? '' : f.truncated ? (await fetch(f.raw_url, { cache: 'no-store' })).text() : f.content ?? ''; }
const files = (text: string) => ({ files: { [FILE]: { content: text }, 'README.md': { content: 'Shirube saves your Japanese progress here so your phone and computer match. You do not need to open or change anything. Deleting this deletes the backup, not the progress on your devices.' } } });
/** The progress file already on this account, if another device made one. */
async function find(token: string): Promise<string> {
  for (let page = 1; page <= 10; page++) {
    const l = await gh<Gist[]>(`/gists?per_page=100&page=${page}`, token), g = l.find((x) => x.files[FILE]);
    if (g) return g.id; if (l.length < 100) break;
  }
  return '';
}

/* ---------- syncing ---------- */
const views = new Set<() => void>(), changed = () => views.forEach((f) => f());
/** Never swap progress under a lesson: its cards were built from the old one. */
const inLesson = () => !!document.querySelector('#app .lesson');
let redraw: () => void = () => {};
function take(s: State) {
  Object.assign(S, fresh(), s); quiet = true; save(); quiet = false;
  if (nav.home) redraw();
}
let quiet = false;
export async function sync(): Promise<void> {
  if (!link || dev.on) return;
  if (busy) { again = true; return; }
  busy = true; err = ''; clearTimeout(timer); changed();
  try {
    let g: Gist | null = null;
    if (!link.gist) link.gist = await find(link.token);
    if (link.gist) try { g = await gh<Gist>(`/gists/${link.gist}`, link.token); } catch (e) { if ((e as { status?: number }).status !== 404) throw e; link.gist = ''; link.last = ''; }
    const cloud = g ? await content(g) : '', theirs = cloud && cloud !== link.last ? await unpack(cloud) : null;
    if (cloud && cloud !== link.last && !theirs) throw new Error('unreadable');
    if (theirs) {
      if (inLesson()) { timer = window.setTimeout(sync, 60000); return; }
      const base = link.last ? await unpack(link.last) : null;
      const both = merge(base, JSON.parse(JSON.stringify(S)) as State, theirs);
      take(both); link.last = cloud; link.dirty = canon(both) !== canon(theirs); // nothing new here: nothing to send back
    }
    if (link.dirty || !cloud) {
      link.dirty = false;
      const text = await pack(S);
      if (text !== cloud) {
        if (g) await gh(`/gists/${link.gist}`, link.token, { method: 'PATCH', body: JSON.stringify(files(text)) });
        else link.gist = (await gh<Gist>('/gists', link.token, { method: 'POST', body: JSON.stringify({ description: 'Shirube progress', public: false, ...files(text) }) })).id;
      }
      if (link) link.last = text;
    }
    if (link) link.at = Date.now();
  } catch (e) {
    if (link) link.dirty = true;
    err = e instanceof Refused ? 'GitHub did not accept the key. It may have run out: make a new one and paste it here.'
      : String(e).includes('unreadable') ? 'The saved copy could not be read. Update Shirube on both devices, then try again.' : 'No connection just now. Shirube tries again by itself.';
  } finally {
    write(); busy = false; changed();
    if (again) { again = false; timer = window.setTimeout(sync, 1000); }
  }
}
export function startSync(home: () => void) {
  redraw = home;
  saved.hook = () => { if (!link || quiet || dev.on) return; link.dirty = true; clearTimeout(timer); timer = window.setTimeout(sync, 20000); };
  if (link) sync();
  // Leaving the app sends what is new at once; coming back looks for changes from the other device.
  document.addEventListener('visibilitychange', () => { if (link && (!document.hidden || link.dirty)) sync(); });
  addEventListener('online', () => sync());
}
async function connect(token: string) {
  link = { token, gist: '', at: 0, last: '', dirty: true };
  await sync();
  if (err && !link?.at) { link = null; write(); }
}

/* ---------- settings ---------- */
const ago = (t: number) => { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'just now' : m < 60 ? `${m} minute${m === 1 ? '' : 's'} ago` : m < 1440 ? `${Math.round(m / 60)} hour${Math.round(m / 60) === 1 ? '' : 's'} ago` : `${Math.round(m / 1440)} day${Math.round(m / 1440) === 1 ? '' : 's'} ago`; };
export function syncRow(): HTMLElement {
  const box = h('div', { class: 'li', style: { flexDirection: 'column', alignItems: 'stretch', gap: '10px' } });
  let shown = '', seen = false;
  const draw = () => {
    if (box.isConnected) seen = true; else if (seen) { views.delete(draw); return; }
    const key = `${!!link?.at}`, msg = err || (busy ? 'Syncing…' : link?.at ? `On. Last synced ${ago(link.at)}.` : '');
    if (key === shown) { box.querySelector('.syncmsg')!.textContent = msg; return; }
    shown = key;
    const status = h('span', { class: 'hint syncmsg', role: 'status' }, msg);
    if (link?.at) {
      box.replaceChildren(h('b', null, 'Automatic sync and backup'), status,
        h('span', { class: 'hint' }, 'Do the same on your other device with a key made there, and both stay the same. Study on either one, even without internet: they join up later.'),
        h('div', { class: 'row' }, h('button', { class: 'btn ghost', onclick: () => sync() }, 'Sync now'),
          h('button', { class: 'btn ghost', onclick: () => { link = null; err = ''; write(); changed(); } }, 'Turn off')));
      return;
    }
    const input = h('input', { class: 'in', type: 'password', placeholder: 'Paste the key here (ghp_…)', 'aria-label': 'GitHub key', autocomplete: 'off', autocapitalize: 'none', spellcheck: 'false' }) as HTMLInputElement;
    const go = h('button', { class: 'btn', onclick: async () => { const t = input.value.trim(); if (!t) { input.focus(); return; } go.disabled = true; await connect(t); go.disabled = false; } }, 'Turn on sync');
    box.replaceChildren(h('b', null, 'Automatic sync and backup'),
      h('span', { class: 'hint' }, 'Keeps your phone and computer the same, with a backup, using your own free GitHub account. You set it up once on each device.'),
      h('ol', { class: 'hint', style: { margin: '0', paddingLeft: '1.2em', display: 'grid', gap: '6px' } },
        h('li', null, 'Open GitHub with the button below and sign in.'),
        h('li', null, 'Under Expiration choose “No expiration”. Leave everything else, scroll down and tap “Generate token”.'),
        h('li', null, 'Copy the key that starts with ghp_ and paste it here.')),
      h('a', { class: 'btn ghost', style: { textAlign: 'center', textDecoration: 'none' }, href: NEW_KEY, target: '_blank', rel: 'noopener' }, 'Open GitHub'), input, go, status,
      h('span', { class: 'hint' }, `The key stays on this ${DEVICE} and can only reach your gists, small files on GitHub. The progress file is unlisted: nobody can find it by searching, but anyone with its exact link could open it.`));
  };
  views.add(draw); draw();
  return box;
}
