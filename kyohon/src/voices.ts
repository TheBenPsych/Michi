/** The recorded voices (1.4 GB) are not part of the app, so an app update is small. They come in bundles from one GitHub release
 * (scripts/voice-bundles.mjs). Each bundle is downloaded once and unpacked on the device; an update only brings new bundles.
 * Until a line is here, audio.ts plays it from the internet instead, so lessons work from the first minute. */
import { Capacitor, registerPlugin, PluginListenerHandle } from '@capacitor/core';
import { h } from './ui';
import { desktop, invoke, DEVICE } from './desk';

const FROM = 'https://github.com/TheBenPsych/Michi/releases/download/shirube-voices/', PAUSED = 'kyohon.voices';
const android = Capacitor.getPlatform() === 'android';
/** True in the installed apps, where voices are downloaded. The dev server has every clip as a file. */
export const packaged = desktop || android;
type Bundle = [name: string, size: number];
interface VoicesPlugin {
  status(): Promise<{ dir: string; done: string[]; free: number }>;
  get(o: { url: string; name: string; size: number }): Promise<void>;
  stop(): Promise<void>;
  addListener(e: 'progress', cb: (p: { done: number }) => void): Promise<PluginListenerHandle>;
}
const Voices = registerPlugin<VoicesPlugin>('Voices');

let dir = '';
/** One line's recordings from this device, or null when they are not here yet. */
export async function localPack(id: string): Promise<ArrayBuffer | null> {
  try {
    if (desktop) return await invoke<ArrayBuffer>('read_voice', { id });
    if (!android) return null;
    dir ||= Capacitor.convertFileSrc((await Voices.status()).dir);
    const r = await fetch(`${dir}/${id}.pack`);
    return r.ok ? await r.arrayBuffer() : null;
  } catch { return null; }
}

/* ---------- the download ---------- */
const st = { ready: false, total: 0, have: 0, now: 0, left: [] as Bundle[], running: false, error: '' };
const views = new Set<() => void>();
const changed = () => views.forEach((f) => f());
/** Bundles still to download, in course order. */
export const missing = (all: Bundle[], done: string[]) => all.filter(([n]) => !done.includes(n));
const mb = (n: number) => (n >= 1e9 ? `${(n / 1e9).toFixed(1)} GB` : `${Math.max(1, Math.round(n / 1e6))} MB`);
const paused = () => { try { return localStorage.getItem(PAUSED) === 'paused'; } catch { return false; } };
const setPaused = (on: boolean) => { try { if (on) localStorage.setItem(PAUSED, 'paused'); else localStorage.removeItem(PAUSED); } catch { /* fine */ } };
/** On a phone, only Wi-Fi counts as free to use without asking. */
const freeNet = () => desktop || (navigator as unknown as { connection?: { type?: string } }).connection?.type === 'wifi';

async function look() {
  const all = (await (await fetch('voices.json')).json()) as Bundle[];
  const here = desktop ? { done: await invoke<string[]>('voices_done'), free: Infinity } : await Voices.status();
  st.left = missing(all, here.done); st.total = all.reduce((n, b) => n + b[1], 0);
  st.have = st.total - st.left.reduce((n, b) => n + b[1], 0); st.ready = true;
  return here.free;
}
/** On opening: see what is missing and, on Wi-Fi or a computer, fetch it. On mobile data the card on Today asks first. */
export async function startVoices() {
  if (!packaged) return;
  try { await look(); } catch { return; }
  changed();
  if (st.left.length && !paused() && freeNet()) download();
}
async function download() {
  if (st.running) return;
  st.running = true; st.error = ''; setPaused(false); changed();
  let off: (() => void) | undefined;
  try {
    const step = (n: number) => { st.now = n; changed(); };
    if (desktop) off = await (window as unknown as { __TAURI__: { event: { listen: (n: string, cb: (e: { payload: number }) => void) => Promise<() => void> } } }).__TAURI__.event.listen('voices-progress', (e) => step(e.payload));
    else { const l = await Voices.addListener('progress', (p) => step(p.done)); off = () => l.remove(); }
    if ((await look()) < st.total - st.have + 2e8) throw new Error('full');
    while (st.left.length && !paused()) {
      const [name, size] = st.left[0], o = { url: FROM + name, name, size };
      await (desktop ? invoke('get_voices', o) : Voices.get(o));
      st.left.shift(); st.have += size; st.now = 0; changed();
    }
  } catch (e) {
    if (!paused()) st.error = String(e).includes('full') ? `There is not enough free space on this ${DEVICE}. The voices need ${mb(st.total - st.have)}.` : 'The download stopped. Check the internet connection and try again.';
  } finally { off?.(); st.running = false; st.now = 0; changed(); }
}
const pause = () => { setPaused(true); (desktop ? invoke('stop_voices') : Voices.stop()).catch(() => {}); changed(); };

/** Progress and buttons for the voice download. On Today it disappears once everything is here; in Settings it stays. */
export function voicesCard(always = false): HTMLElement | null {
  if (!packaged) return null;
  const box = h('div', { class: always ? 'li' : 'card', style: { flexDirection: 'column', alignItems: 'stretch', gap: '10px' } });
  const text = h('span', { class: 'hint', role: 'status' }), prog = h('div', { class: 'prog', style: { flex: 'none' } }, h('i')), btn = h('button', { class: 'btn ghost', onclick: () => (st.running ? pause() : download()) });
  box.append(h('b', null, 'Voices'), text, prog, btn);
  const draw = () => {
    if (box.isConnected) seen = true; else if (seen) { views.delete(draw); return; }
    const all = st.ready && !st.left.length, n = st.have + st.now;
    box.style.display = always || (st.ready && !all) ? 'flex' : 'none';
    prog.style.display = all || !st.ready ? 'none' : ''; btn.style.display = all || !st.ready ? 'none' : '';
    (prog.firstElementChild as HTMLElement).style.width = `${(100 * n) / Math.max(1, st.total)}%`;
    text.textContent = !st.ready ? 'Looking for voices…' : all ? `Every recording is on this ${DEVICE}, so lessons work without internet.`
      : st.error || `${st.running ? `Downloading: ${mb(n)} of ${mb(st.total)}. Keep Shirube open; you can study meanwhile.` : `${mb(st.total - st.have)} to download, once. After that, updates are small and lessons work without internet. Until then, voices play over the internet.`}`;
    btn.textContent = st.running ? 'Pause' : st.error ? 'Try again' : st.have ? 'Go on downloading' : 'Download the voices';
  };
  let seen = false;
  views.add(draw); draw();
  return box;
}
