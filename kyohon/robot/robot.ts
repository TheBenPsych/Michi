// Course robot: builds every card of every step in order, checks each screen, and answers it.
Storage.prototype.setItem = function () {}; // keep the sandbox in memory, no 10 MB saves
const heard: string[] = [];
const realFetch = window.fetch.bind(window);
window.fetch = (async (u: RequestInfo | URL, init?: RequestInit) => {
  const s = String(u);
  if (/voice\/|kana\/.*\.(mp3|ogg)/.test(s)) { heard.push(s); return new Response(null, { status: 404 }); }
  return realFetch(u, init);
}) as typeof fetch;
(window as any).AudioContext = class { currentTime = 0; resume() { return Promise.resolve(); } decodeAudioData() { return Promise.reject(); } createGain() { return { gain: { value: 1, setValueAtTime() {}, linearRampToValueAtTime() {} }, connect() {} }; } createBufferSource() { return { connect() {}, start() {}, stop() {} }; } get destination() { return {}; } get state() { return 'running'; } };
import '../src/styles.css';
const C = await import('../src/data/content');
const { stepCards } = await import('../src/lessons');
const st = await import('../src/store');
const { S, grade } = st;
const app = document.getElementById('app')!;
type Issue = { n: number; ch: number; i: number; kind: string; what: string };
const issues: Issue[] = [];
const sigs: Record<string, { count: number; ex: string }> = {};
let cardsTotal = 0, answered = 0;
const BAD = /\bundefined\b|\bNaN\b|\[object |\bnull\b|\$\{/;
function mk() { app.innerHTML = ''; const body = document.createElement('div'); body.className = 'pg'; const ft = document.createElement('div'); app.append(body, ft); return body; }
function fakeRun(log: { ans: boolean[]; foot?: [string, () => void, boolean]; next: number }) {
  const run: any = {
    next() { log.next++; }, footer(l: string, f: () => void, e = true) { log.foot = [l, f, e]; }, enable(on: boolean) { if (log.foot) log.foot[2] = on; },
    answer(ok: boolean) { log.ans.push(ok); log.foot = ['Next', run.next, true]; }, mark(ok: boolean) { log.ans.push(ok); log.next++; }, redraw() {},
  };
  return run;
}
/** Two pictures are told apart by the length of their drawing, without the running ids polish.ts gives its gradients (p99, then p100) and without the people, who move all the time (their data-cast note still tells them apart). */
const label = (b: Element) => (b.textContent ?? '').trim() + '|' + drawing(b.querySelector('svg'));
function drawing(svg: Element | null) {
  if (!svg) return 0;
  const c = svg.cloneNode(true) as Element; for (const g of c.querySelectorAll('.toon,.cast')) g.replaceChildren();
  return c.outerHTML.replace(/\bp\d+-/g, 'p-').length;
}
function build(c: any) { const body = mk(); const log = { ans: [] as boolean[], next: 0 } as any; c.build(fakeRun(log), body); return { body, log }; }
const sig = (body: Element) => [...body.querySelectorAll('input,textarea,canvas,button,[contenteditable]')].map((e) => e.tagName.toLowerCase() + (e.className ? '.' + String(e.className).split(' ')[0] : '')).filter((x, i, a) => a.indexOf(x) === i).sort().join(' ');
(window as any).prime = (n: number) => { for (let k = 0; k < n; k++) { for (const id of C.STEP_ITEMS[k]) { st.meet(id); grade(id, true); } } S.kana = [...(C.STEP_KANA[n - 1] ?? '')]; };
(window as any).robot = async (from: number, to: number) => {
  for (let n = from; n < Math.min(to, C.STEPS.length); n++) {
    S.kana = [...(C.STEP_KANA[n - 1] ?? '')]; S.step = n; S.pos = 0;
    const base = [...S.kana]; S.kana = [...C.STEP_KANA[n]];
    const w = C.where(n);
    let cards: any[];
    try { cards = stepCards(n, base); } catch (e) { issues.push({ n, ch: w.ch, i: -1, kind: 'step-crash', what: String(e) }); continue; }
    if (!cards.length) issues.push({ n, ch: w.ch, i: -1, kind: 'empty-step', what: '' });
    for (let i = 0; i < cards.length; i++) {
      const c = cards[i]; cardsTotal++;
      const add = (kind: string, what: string) => issues.push({ n, ch: w.ch, i, kind, what: `${c.drill ?? ''}${c.fill ? 'gap' : ''} ${c.item ?? c.learn ?? ''}: ${what}`.slice(0, 300) });
      heard.length = 0;
      let r;
      try { r = build(c); } catch (e: any) { add('crash', String(e?.stack ?? e).slice(0, 250)); continue; }
      await new Promise((res) => setTimeout(res, 0));
      const { body, log } = r, txt = body.textContent ?? '';
      if (BAD.test(txt)) add('bad-text', txt.match(new RegExp('.{0,40}(' + BAD.source + ').{0,40}'))?.[0] ?? txt.slice(0, 80));
      if (txt.trim().length < 3 && !body.querySelector('svg,canvas,img')) add('empty', body.innerHTML.slice(0, 100));
      { let wide = ''; for (const e of body.querySelectorAll('*')) { if (e instanceof SVGElement) continue; const r = (e as HTMLElement).getBoundingClientRect(); if (r.width && r.right > 392) { wide = `${e.tagName}.${e.className} ${Math.round(r.right)}px: ${(e.textContent ?? '').slice(0, 60)}`; break; } } if (wide) add('too-wide', wide); }
      for (const svg of body.querySelectorAll('svg')) if (!svg.children.length) add('empty-pic', svg.outerHTML.slice(0, 80));
      for (const u of heard) (window as any).heardAll.add(u);
      const opts = [...body.querySelectorAll('.opt')] as HTMLButtonElement[];
      const s = sig(body); sigs[s] ??= { count: 0, ex: `${n}:${i}` }; sigs[s].count++;
      if (opts.length) {
        const labels = opts.map(label);
        const dup = labels.filter((l, k) => labels.indexOf(l) !== k);
        if (dup.length) add('dup-choice', dup.join(' / '));
        let right = 0; const tries: (boolean | undefined)[] = [];
        for (const l of labels) {
          let rr; try { rr = build(c); } catch { break; }
          const b = [...rr.body.querySelectorAll('.opt')].find((x) => label(x) === l) as HTMLButtonElement | undefined;
          if (!b) { tries.push(undefined); continue; }
          b.click(); tries.push(rr.log.ans[0]); if (rr.log.ans[0] === true) right++;
        }
        const said = tries.filter((x) => x !== undefined).length;
        if (!said) { sigs['(open or multi-tap choices)'] ??= { count: 0, ex: `${n}:${i}` }; sigs['(open or multi-tap choices)'].count++; }
        else if (right !== 1) add(right ? 'many-right' : 'no-right', `${right} of ${labels.length} right: ${labels.map((l) => l.split('|')[0]).join(' / ')} | Q: ${txt.slice(0, 120)}`);
        else answered++;
      } else if (log.foot && log.foot[2]) { try { log.foot[1](); answered++; } catch (e) { add('crash-next', String(e)); } }
      if (c.item) grade(c.item, true);
    }
    for (const k of C.STEP_KANA[n]) if (!S.items[`k:${k}`]) st.learnKana([k]);
  }
  return { issues: issues.splice(0), cardsTotal, answered };
};
(window as any).heardAll = new Set<string>();
(window as any).sigs = () => sigs;
(window as any).ready = true;
