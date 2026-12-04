/** Moving progress between the phone and the computer as a small file (through Google Drive, OneDrive, email…). */
import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { exportState, importState } from './store';
import { desktop, invoke } from './desk';

const fileName = () => `shirube-progress-${new Date().toISOString().slice(0, 10)}.json`;

/** Save the progress file. On the phone this opens the share sheet (pick Drive, email…); on the computer, a Save dialog. */
export async function saveProgress(): Promise<'saved' | 'cancelled' | 'failed'> {
  const json = exportState(), name = fileName();
  try {
    if (desktop) return (await invoke<boolean>('save_progress', { json, name })) ? 'saved' : 'cancelled';
    if (Capacitor.isNativePlatform()) {
      const f = await Filesystem.writeFile({ path: name, data: json, directory: Directory.Cache, encoding: Encoding.UTF8 });
      await Share.share({ title: 'Shirube progress', files: [f.uri] });
      return 'saved';
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' })); a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    return 'saved';
  } catch (e) {
    return String(e).toLowerCase().includes('cancel') ? 'cancelled' : 'failed';
  }
}

/** Ask for a progress file and load it. Resolves true when progress was replaced. */
export function openProgress(): Promise<boolean | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file'; input.accept = '.json,application/json';
    input.onchange = async () => {
      const f = input.files?.[0];
      if (!f) return resolve(null);
      resolve(importState(await f.text()));
    };
    input.click();
  });
}

/** Save a text file (an Anki word list): the share sheet on the phone, a Save dialog on the computer, a download in a browser. */
export async function saveText(text: string, name: string, ext: string): Promise<'saved' | 'cancelled' | 'failed'> {
  try {
    if (desktop) return (await invoke<boolean>('save_text', { text, name, ext })) ? 'saved' : 'cancelled';
    if (Capacitor.isNativePlatform()) {
      const f = await Filesystem.writeFile({ path: name, data: text, directory: Directory.Cache, encoding: Encoding.UTF8 });
      await Share.share({ title: name, files: [f.uri] });
      return 'saved';
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' })); a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    return 'saved';
  } catch (e) {
    return String(e).toLowerCase().includes('cancel') ? 'cancelled' : 'failed';
  }
}
