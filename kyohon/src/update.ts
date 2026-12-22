/** Updates: find the newest Shirube release on GitHub, show what is new, and install it over this copy.
 *  Phone: downloads Shirube.apk and opens Android's installer (Updater plugin in MainActivity.java).
 *  Computer: downloads Shirube-Setup.exe, runs it quietly and reopens Shirube (install_update in main.rs).
 *  Progress is kept either way: same app id and signing key on the phone, same install folder on Windows. */
import { Capacitor, registerPlugin, PluginListenerHandle } from '@capacitor/core';
import { h, bar } from './ui';
import { desktop, invoke } from './desk';

const REPO = 'TheBenPsych/Michi';
const API = `https://api.github.com/repos/${REPO}/releases?per_page=40`;
const KEY = 'kyohon.update';
const HOURS = 3600_000;

interface UpdaterPlugin {
  canInstall(): Promise<{ allowed: boolean }>;
  openSetting(): Promise<void>;
  install(o: { url: string }): Promise<void>;
  addListener(e: 'progress', cb: (p: { done: number; total: number }) => void): Promise<PluginListenerHandle>;
}
const Updater = registerPlugin<UpdaterPlugin>('Updater');

export type Kind = 'android' | 'windows' | null;
/** Which installer this copy of Shirube uses; null in a plain browser, which never updates itself. */
export const kind: Kind = desktop ? 'windows' : Capacitor.getPlatform() === 'android' ? 'android' : null;
const ASSET = { android: 'Shirube.apk', windows: 'Shirube-Setup.exe' };

/** The build number in a version like 0.1.17 (0 for a dev build). */
export const buildOf = (v: string) => { const m = /^\d+\.\d+\.(\d+)$/.exec(v.trim()); return m ? +m[1] : 0; };
export const current = buildOf(__APP_VERSION__);
export const versionName = (n: number) => `0.1.${n}`;

export interface Release { n: number; notes: string[]; url?: string; size?: number }
export interface GhRelease { tag_name: string; body?: string | null; draft?: boolean; prerelease?: boolean; assets?: { name: string; browser_download_url: string; size?: number }[] }

/** The lines under "## What's new" in a release description. */
export function whatsNew(body?: string | null): string[] {
  const out: string[] = [];
  let on = false;
  for (const raw of (body ?? '').split(/\r?\n/)) {
    const line = raw.trim();
    if (/^#+\s/.test(line)) { on = /^#+\s*what.s new/i.test(line); continue; }
    if (on && line) out.push(line.replace(/^[-*•]\s*/, ''));
  }
  return out;
}

/** Shirube releases, newest first. Michi and old Kyōhon releases in the same repository are skipped. */
export function parse(list: GhRelease[], k: Kind): Release[] {
  return list
    .filter((r) => !r.draft && !r.prerelease && /^shirube-\d+$/.test(r.tag_name))
    .map((r) => { const a = k ? r.assets?.find((x) => x.name === ASSET[k]) : undefined; return { n: +r.tag_name.slice(8), notes: whatsNew(r.body), url: a?.browser_download_url, size: a?.size }; })
    .sort((a, b) => b.n - a.n);
}

export interface Found { n: number; url?: string; size?: number; notes: string[] }
/** The newest release above `cur` that has an installer for this device, with what changed since `cur`. */
export function newer(rels: Release[], cur: number, needUrl = true): Found | null {
  const up = rels.filter((r) => r.n > cur);
  const latest = up.find((r) => r.url || !needUrl);
  if (!latest) return null;
  const notes = [...new Set(up.filter((r) => r.n <= latest.n).flatMap((r) => r.notes))].slice(0, 8);
  return { n: latest.n, url: latest.url, size: latest.size, notes: notes.length ? notes : ['Small fixes and improvements.'] };
}

export async function check(): Promise<Found | null> {
  const r = await fetch(API, { headers: { Accept: 'application/vnd.github+json' }, cache: 'no-store' });
  if (!r.ok) throw new Error(`GitHub answered ${r.status}`);
  return newer(parse(await r.json(), kind), current, !!kind);
}

/* ---------- settings: check on opening (on by default), and "Not now" ---------- */
interface Prefs { auto: boolean; last: number; later: number; laterAt: number }
export function prefs(): Prefs {
  const d: Prefs = { auto: true, last: 0, later: 0, laterAt: 0 };
  try { return { ...d, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return d; }
}
export function setPrefs(p: Partial<Prefs>) { try { localStorage.setItem(KEY, JSON.stringify({ ...prefs(), ...p })); } catch { /* fine */ } }

/** On opening: at most every 6 hours, look for a new version and offer it. "Not now" hides that version for a day. */
export async function autoCheck() {
  const p = prefs(), now = Date.now();
  if (!kind || !current || !p.auto || now - p.last < 6 * HOURS) return;
  setPrefs({ last: now });
  try {
    const f = await check();
    if (f && !(f.n === p.later && now - p.laterAt < 24 * HOURS)) offer(f);
  } catch { /* offline: try again next time */ }
}

/* ---------- the update sheet ---------- */
export function offer(f: Found) {
  document.querySelector('.upd')?.remove();
  const msg = h('p', { class: 'hint', role: 'status' }, `Your progress stays exactly as it is.${f.size ? ` The download is about ${Math.max(1, Math.round(f.size / 1e6)).toLocaleString()} MB.` : ''}`);
  const prog = bar(0, 'upd-bar'); const showEl = (el: HTMLElement, on: boolean) => { el.style.display = on ? '' : 'none'; };
  showEl(prog, false);
  const close = () => { wrap.remove(); };
  const later = h('button', { class: 'link c', onclick: () => { setPrefs({ later: f.n, laterAt: Date.now() }); close(); } }, 'Not now');
  let needSetting = false;
  const go = h('button', { class: 'btn', onclick: async () => {
    if (!f.url) return;
    if (kind === 'android') {
      if (needSetting) { needSetting = false; go.textContent = 'Update now'; msg.textContent = 'When “Allow from this source” is on, come back and tap Update now.'; return Updater.openSetting().catch(() => {}); }
      const ok = await Updater.canInstall().then((r) => r.allowed).catch(() => true);
      if (!ok) {
        needSetting = true; go.textContent = 'Open the setting';
        msg.textContent = 'One time only: Android needs your OK before Shirube can install its own updates. Tap Open the setting, switch on “Allow from this source”, then come back here.';
        return;
      }
    }
    go.disabled = true; showEl(later, false); showEl(prog, true); go.textContent = 'Downloading…';
    const fill = prog.firstElementChild as HTMLElement;
    const step = (done: number, total: number) => { if (total > 0) fill.style.width = `${Math.min(100, (100 * done) / total)}%`; };
    let stop: (() => void) | undefined;
    try {
      if (kind === 'android') {
        const l = await Updater.addListener('progress', (p) => step(p.done, p.total));
        stop = () => l.remove();
        await Updater.install({ url: f.url });
        msg.textContent = 'Android is asking to update Shirube. Tap Update there. When it is done, open Shirube again.';
        go.textContent = 'Downloaded';
      } else {
        const ev = (window as unknown as { __TAURI__?: { event?: { listen: (n: string, cb: (e: { payload: [number, number] }) => void) => Promise<() => void> } } }).__TAURI__?.event;
        stop = ev ? await ev.listen('update-progress', (e) => step(e.payload[0], e.payload[1])) : undefined;
        msg.textContent = 'Shirube will close, install the new version and open again by itself.';
        await invoke('install_update', { url: f.url });
      }
    } catch {
      go.disabled = false; showEl(later, true); showEl(prog, false); go.textContent = 'Try again';
      msg.textContent = 'The download did not work. Check the internet connection and try again.';
    } finally { stop?.(); }
  } }, 'Update now');
  const wrap = h('div', { class: 'upd', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Update Shirube', onclick: (e: Event) => { if (e.target === wrap && !go.disabled) close(); } },
    h('div', { class: 'upd-card' },
      h('p', { class: 'ey' }, 'New version'),
      h('h2', null, `Shirube ${versionName(f.n)}`),
      h('span', { class: 'hint' }, current ? `You have ${versionName(current)}.` : 'This is a test copy.'),
      h('div', { class: 'res' }, h('span', { class: 'ey' }, 'What’s new'), h('ul', null, ...f.notes.map((t) => h('li', null, t)))),
      prog, msg,
      f.url ? go : h('p', { class: 'hint' }, 'Updates install by themselves in the phone and Windows apps.'),
      later));
  document.body.append(wrap);
  (f.url ? go : later).focus();
}

/** The "Updates" rows on the Me page. */
export function updateRows(): HTMLElement {
  const p = prefs();
  const msg = h('span', { class: 'hint', role: 'status' }, kind ? 'Shirube looks for a new version when it opens.' : 'Updates install by themselves in the phone and Windows apps.');
  const btn = h('button', { class: 'btn ghost', onclick: async () => {
    btn.disabled = true; msg.textContent = 'Looking…';
    try {
      setPrefs({ last: Date.now() });
      const f = await check();
      msg.textContent = f ? `Shirube ${versionName(f.n)} is ready.` : 'You have the newest version.';
      if (f) offer(f);
    } catch { msg.textContent = 'Could not reach GitHub. Check the internet connection and try again.'; }
    btn.disabled = false;
  } }, 'Check for updates');
  const auto = (on: boolean) => h('button', { 'aria-pressed': String(p.auto === on), onclick: () => { setPrefs({ auto: on }); box.replaceWith(updateRows()); } }, on ? 'On' : 'Off');
  const box = h('div', { class: 'list2' },
    h('div', { class: 'li', style: { flexDirection: 'column', alignItems: 'stretch', gap: '10px' } }, btn, msg),
    kind ? h('div', { class: 'li' }, h('span', null, 'Check when Shirube opens'), h('div', { class: 'seg', role: 'group' }, auto(true), auto(false))) : null);
  return box;
}
