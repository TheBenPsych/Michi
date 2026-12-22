// Course reader: writes out every card of a step as plain text, in the order a learner meets them.
Storage.prototype.setItem = function () {};
const realFetch = window.fetch.bind(window);
window.fetch = (async (u: RequestInfo | URL, init?: RequestInit) => (/voice\/|kana\/.*\.(mp3|ogg)/.test(String(u)) ? new Response(null, { status: 404 }) : realFetch(u, init))) as typeof fetch;
import '../src/styles.css';
const C = await import('../src/data/content');
const { stepCards } = await import('../src/lessons');
const st = await import('../src/store');
const { S, grade } = st;
const app = document.getElementById('app')!;
/** Visible text of a card: pictures become [alt], buttons (x), inputs [___]. */
function say(e: Node): string {
  if (e.nodeType === 3) return e.textContent ?? '';
  if (!(e instanceof Element)) return '';
  if (e.tagName === 'svg') return e.getAttribute('aria-label') ? `[pic ${e.getAttribute('aria-label')}]` : '';
  if (/^(INPUT|TEXTAREA)$/.test(e.tagName)) return '[____]';
  if (e.tagName === 'CANVAS') return '[pad]';
  if (e.tagName === 'RT') return `(${e.textContent})`;
  const t = [...e.childNodes].map(say).join(e.tagName === 'RUBY' ? '' : ' ').replace(/\s+/g, ' ').trim();
  const al = e.getAttribute('aria-label');
  if (e.tagName === 'BUTTON') return `<${t || al || 'btn'}>`;
  return t || (al && e.getAttribute('role') === 'img' ? `[pic ${al}]` : '');
}
(window as any).prime = (n: number) => { for (let k = 0; k < n; k++) for (const id of C.STEP_ITEMS[k]) { st.meet(id); grade(id, true); } S.kana = [...(C.STEP_KANA[n - 1] ?? '')]; };
(window as any).read = (from: number, to: number) => {
  let out = '';
  for (let n = from; n < Math.min(to, C.STEPS.length); n++) {
    const base = [...(C.STEP_KANA[n - 1] ?? '')], w = C.where(n), ch = C.CHAPTERS[w.ch] as any, s = C.STEPS[n] as any;
    S.kana = [...C.STEP_KANA[n]]; S.step = n; S.pos = 0;
    if (w.i === 0) out += `\n######## CH ${w.ch + 1} ${JSON.stringify({ ...ch, steps: undefined })}\n`;
    out += `\n=== step ${n} (ch${w.ch + 1}.${w.i + 1}/${w.count}) ${JSON.stringify(s)}\n    new: ${C.STEP_ITEMS[n].join(' ')}\n`;
    stepCards(n, base).forEach((c: any, i: number) => {
      const kind = c.item ? `TEST ${c.item}` : c.practice ? `prac ${c.learn ?? ''}` : c.learn ? `TEACH ${c.learn}` : 'card';
      app.innerHTML = ''; const body = document.createElement('div'); app.append(body);
      let foot = ''; const run: any = { next() {}, footer(l: string) { foot = l; }, enable() {}, answer() {}, mark() {}, redraw() {} };
      try { c.build(run, body); } catch (e) { body.textContent = 'CRASH ' + e; }
      out += `${i}. {${kind}${c.drill ? ' drill:' + c.drill : ''}${c.fill ? ' gap' + c.fill : ''}} ${say(body)}${foot ? ` →${foot}` : ''}\n`;
      if (c.item) grade(c.item, true);
    });
  }
  return out;
};
(window as any).ready = true;
