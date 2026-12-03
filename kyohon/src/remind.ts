/** One quiet daily reminder. Skipped on days already studied; after a few days off it offers a 2-minute catch-up instead. */
import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { S, today } from './store';

export const REMIND_TIMES: [number, string][] = [[-1, 'Off'], [8, '8 am'], [12, '12 pm'], [18, '6 pm'], [21, '9 pm']];
const IDS = [1, 2, 3, 4, 5, 6, 7];

/** Ask for permission (only when the learner turns the reminder on). */
export async function allowReminders(): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) return true;
  try { const p = await LocalNotifications.requestPermissions(); return p.display === 'granted'; } catch { return false; }
}
/** Re-plan the next seven days. Called on start-up and after every session, so a studied day never gets a reminder. */
export async function planReminders() {
  if (!Capacitor.isNativePlatform()) return;
  try {
    await LocalNotifications.cancel({ notifications: IDS.map((id) => ({ id })) });
    const hr = S.settings.remind;
    if (hr < 0 || !S.started) return;
    const now = new Date(), t0 = today(), studiedToday = S.lastDay === t0;
    const list = IDS.map((id, i) => {
      const at = new Date(now); at.setDate(now.getDate() + i); at.setHours(hr, 0, 0, 0);
      const day = t0 + i, off = day - (S.lastDay || t0);
      return { id, at, skip: at.getTime() <= now.getTime() + 60000 || (i === 0 && studiedToday),
        body: off >= 3 ? 'A 2-minute catch-up is ready whenever you are.' : `Your ${S.settings.size}-minute session is ready.` };
    }).filter((n) => !n.skip);
    if (list.length) await LocalNotifications.schedule({ notifications: list.map((n) => ({ id: n.id, title: 'Shirube', body: n.body, schedule: { at: n.at, allowWhileIdle: true } })) });
  } catch { /* notifications unavailable */ }
}
