/** Desktop pieces: the Windows shell (Tauri), the wide layout and keyboard shortcuts. The phone ignores all of this. */
import { Capacitor } from '@capacitor/core';

type Invoke = <T>(cmd: string, args?: Record<string, unknown>) => Promise<T>;
const TAURI = typeof window === 'undefined' ? undefined : (window as unknown as { __TAURI__?: { core: { invoke: Invoke }; event: { listen: <T>(name: string, cb: (e: { payload: T }) => void) => Promise<() => void> } } }).__TAURI__;
/** True inside the Windows app. */
export const desktop = !!TAURI;
export const invoke: Invoke = (cmd, args) => (TAURI ? TAURI.core.invoke(cmd, args) : Promise.reject(new Error('not desktop')));
/** Hears a message from the Windows side. Resolves with a function that stops it. */
export const onDesk = <T>(name: string, cb: (v: T) => void): Promise<() => void> => (TAURI ? TAURI.event.listen<T>(name, (e) => cb(e.payload)).catch(() => () => {}) : Promise.resolve(() => {}));
/** What to call the device in messages. */
export const DEVICE = desktop ? 'computer' : Capacitor.isNativePlatform() ? 'phone' : 'device';

const WIDE = '(min-width: 960px)';
/** True when the window is wide enough for the side menu and notes panel. */
export const wide = () => typeof matchMedia !== 'undefined' && matchMedia(WIDE).matches;

/** Handlers the current screen can set; cleared on every screen change. */
export const keys: { arrow?: (dx: number, dy: number) => void; undo?: () => void; clear?: () => void } = {};
export const resetKeys = () => { keys.arrow = keys.undo = keys.clear = undefined; };

const NOTES = 'kyohon.notes';
export function notesHidden() { try { return localStorage.getItem(NOTES) === 'off'; } catch { return false; } }
export function toggleNotes() {
  const off = !notesHidden();
  document.documentElement.classList.toggle('nonotes', off);
  try { localStorage.setItem(NOTES, off ? 'off' : 'on'); } catch { /* fine */ }
}

const click = (el: Element | null | undefined) => { if (el instanceof HTMLElement && !(el as HTMLButtonElement).disabled) { el.click(); return true; } return false; };
const visible = (el: Element) => (el as HTMLElement).offsetParent !== null && getComputedStyle(el).visibility !== 'hidden';

/** Keyboard shortcuts. 1 to 5 switch sections; in a lesson 1 to 9 pick an answer, Space plays the sound, Enter goes on, Esc closes. */
export function startKeys() {
  document.documentElement.classList.toggle('nonotes', notesHidden());
  // Links to websites open in the computer's own browser.
  if (desktop) document.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[target="_blank"]');
    if (a) { e.preventDefault(); invoke('open_link', { url: a.href }).catch(() => {}); }
  });
  document.addEventListener('keydown', (e) => {
    const t = e.target as HTMLElement, view = document.querySelector('#app .view');
    if (!view || e.altKey) return;
    const typing = t.matches('input, textarea, [contenteditable]');
    if (e.ctrlKey || e.metaKey) {
      if (e.key.toLowerCase() === 'z' && !typing && keys.undo) { e.preventDefault(); keys.undo(); }
      return;
    }
    if (typing) { if (e.key === 'Escape') t.blur(); return; }
    // A focused ordinary button keeps its own Enter and Space.
    const ownKeys = t.matches('button, a') && !t.matches('.opt, .tile, .play') && !t.closest('.ft');
    const k = e.key;
    if (k === 'Enter') { if (ownKeys) return; if (click(view.querySelector('.ft .btn'))) e.preventDefault(); return; }
    if (k === ' ') { if (ownKeys) return; if (click(view.querySelector('.pg .play'))) e.preventDefault(); return; }
    if (k === 'Escape') { click(view.querySelector('.top .x')); return; }
    if (k === 'n' || k === 'N') { if (view.classList.contains('has-notes')) toggleNotes(); return; }
    if (k === 'Delete' || k === 'Backspace') { if (keys.clear) { e.preventDefault(); keys.clear(); } return; }
    if (k.startsWith('Arrow') && keys.arrow) {
      e.preventDefault();
      keys.arrow(k === 'ArrowLeft' ? -1 : k === 'ArrowRight' ? 1 : 0, k === 'ArrowUp' ? -1 : k === 'ArrowDown' ? 1 : 0);
      return;
    }
    if (/^[1-9]$/.test(k)) {
      const n = Number(k) - 1, tabs = view.querySelectorAll('.tabs button');
      if (tabs.length && ![...view.querySelectorAll('.pg .opt')].some(visible)) { if (click(tabs[n])) e.preventDefault(); return; }
      const opts = [...view.querySelectorAll('.pg .opt, .pg .tile')].filter(visible);
      if (click(opts[n])) e.preventDefault();
    }
  });
}
