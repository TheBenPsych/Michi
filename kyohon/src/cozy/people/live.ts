/** Puts a Person on the page and keeps the picture up to date. From frame to frame most of a drawing stays the same, so only the
 * parts that changed are set again; the drawing is built anew only when a part comes or goes. */
import { Person, viewOf, type Pose } from './index';
import { still, start, lively, type Fig, type Mouths } from '../rig';

const TAG = /<([a-zA-Z]+)((?:\s[^<>]*?)?)\/?>/g, NAME = /^<\w+/, ATTR = /([\w:-]+)="([^"]*)"/g;
let made = 0;
export function alive(k: string, pose: Pose, name: string): Fig {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg') as Fig, id = `p${made++}`, who = new Person(k, pose, (made * 1.37) % 5);
  s.setAttribute('viewBox', viewOf(k, pose)); s.setAttribute('class', `fig ${pose} is-${k}`); s.setAttribute('role', 'img'); s.setAttribute('aria-label', name);
  let tags: string[] = [], kids: Element[] = [], odd = 0;
  const paint = () => {
    const html = who.draw(id), now = html.match(TAG) ?? [], same = now.length === tags.length && now.length === kids.length;
    if (same) for (let i = 0; i < now.length; i++) {
      if (now[i] === tags[i]) continue;
      const el = kids[i], a = now[i], b = tags[i]; if (NAME.exec(a)![0] !== NAME.exec(b)![0]) { kids = []; break; }
      const was = new Map([...b.matchAll(ATTR)].map((m) => [m[1], m[2]])); for (const m of a.matchAll(ATTR)) { if (was.get(m[1]) !== m[2]) el.setAttribute(m[1], m[2]); was.delete(m[1]); } for (const x of was.keys()) el.removeAttribute(x);
    }
    if (!same || !kids.length) { s.innerHTML = html; kids = [...s.querySelectorAll('*')]; }
    tags = now;
  };
  paint();
  let lips: { list: Mouths; clock: () => number; at: number } | null = null, t = 0;
  const quiet = () => still() || (s.isConnected && !s.closest('.motion'));
  s.play = (m) => { if (!quiet()) who.play(m === 'sig' ? 'hello' : m); };
  s.say = (list, clock) => { if (!quiet()) { const t0 = t; lips = { list, clock: clock ?? (() => t - t0), at: t }; } };
  s.rig = { svg: s, step(dt) {
    t += dt;
    if (lips) { const at = lips.clock(), l = lips.list; if (t - lips.at > 8 || at > l[l.length - 1][0] + 0.15) { lips = null; who.mouth = undefined; } else { let v = ''; for (const [x, c] of l) if (x <= at) v = c; who.mouth = v === 'n' ? '' : v; } }
    // with a whole crowd on the page, every second picture is enough
    if (who.step(dt) && (lively() < 4 || ++odd % 2)) paint();
  } };
  if (!still()) start(s.rig); return s;
}
