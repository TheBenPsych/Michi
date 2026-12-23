/** Speaking tools on the Practice tab: the pitch mirror (your voice's rise and fall drawn over the native speaker's),
 * Situations (scripted branching conversations answered aloud) and the typing trainer (real Japanese keyboards). */
import { h, ic, clear, svgEl } from './ui';
import { show, runSession, Card } from './engine';
import { S, knows, slip } from './store';
import { L, GRAMMAR, STEP_ITEMS, where } from './data/content';
import { hira, KANJI } from './data/kana';
import { load, tokenize, ruby, wordsWith, word, reading, gloss, Entry } from './dict';
import { playClip, stopAudio, clipBytes } from './audio';
import { canListen, listenJa } from './speech';
import { pick, shuffle } from './cards';
import { practiceHub } from './gym';
import { withDict } from './shelf';
import SIT from './data/situations.json';

const ja = (t: string, cls = '') => h('span', { class: `jp ${cls}`, lang: 'ja' }, t);
const top = (title: string, back: () => void) => h('div', { class: 'top' }, h('button', { class: 'x', 'aria-label': 'Back', onclick: back }, ic('back', '')), h('h2', null, title), h('span', { class: 'sp' }));
const chOf = (step: number) => where(Math.min(step, STEP_ITEMS.length - 1)).ch + 1;

/* ---------- pitch mirror ---------- */
/** Pitch track of a recording, one value per 10 ms (semitones, or NaN when there is no voice). Autocorrelation, done on the phone. */
function pitchTrack(buf: AudioBuffer): number[] {
  const x = buf.getChannelData(0), sr = buf.sampleRate, hop = Math.floor(sr / 100), win = Math.floor(sr * 0.04), out: number[] = [];
  const minLag = Math.floor(sr / 400), maxLag = Math.floor(sr / 70);
  let peak = 0; for (let i = 0; i < x.length; i++) peak = Math.max(peak, Math.abs(x[i]));
  for (let s = 0; s + win + maxLag < x.length; s += hop) {
    let e = 0; for (let i = 0; i < win; i++) e += x[s + i] * x[s + i];
    if (Math.sqrt(e / win) < peak * 0.06) { out.push(NaN); continue; }
    let best = 0, lag = 0;
    for (let l = minLag; l <= maxLag; l++) { let c = 0, n1 = 0, n2 = 0; for (let i = 0; i < win; i += 2) { const a = x[s + i], b = x[s + i + l]; c += a * b; n1 += a * a; n2 += b * b; } const r = c / Math.sqrt(n1 * n2 + 1e-9); if (r > best) { best = r; lag = l; } }
    out.push(best > 0.55 ? 12 * Math.log2(sr / lag / 100) : NaN);
  }
  // Trim silence and smooth single-frame jumps.
  let a = out.findIndex((v) => !isNaN(v)), b = out.length - 1 - [...out].reverse().findIndex((v) => !isNaN(v));
  if (a < 0) return [];
  const t = out.slice(a, b + 1);
  for (let i = 1; i < t.length - 1; i++) if (!isNaN(t[i - 1]) && !isNaN(t[i + 1]) && Math.abs(t[i] - (t[i - 1] + t[i + 1]) / 2) > 4) t[i] = (t[i - 1] + t[i + 1]) / 2;
  const med = [...t.filter((v) => !isNaN(v))].sort((p, q) => p - q), m = med[Math.floor(med.length / 2)] ?? 0;
  return t.map((v) => v - m);
}
const decode = async (data: ArrayBuffer) => new OfflineAudioContext(1, 1, 44100).decodeAudioData(data);
/** Lines short enough to mirror: words and phrases the learner has met. */
function mirrorLines(): string[] {
  const ids = GRAMMAR.filter((g) => S.items[`g:${g.id}`]).flatMap((g) => g.examples).filter((id) => L[id] && L[id].ja.length <= 14);
  for (const k of Object.keys(S.items)) if (k.startsWith('p:') && L[k.slice(2)]) ids.push(k.slice(2));
  return [...new Set(ids)];
}
export function pitchMirror(id?: string) {
  const pool = mirrorLines();
  if (!pool.length) { show(top('Pitch mirror', practiceHub), h('div', { class: 'pg' }, h('p', { class: 'p' }, 'The pitch mirror uses phrases you have met. It opens after the first chapter.'))); return; }
  const lid = id ?? pick(pool, 1)[0], voice = L[lid].voices.includes('f') ? 'f' : L[lid].voices[0];
  const fig = h('div', { class: 'pmfig' }), msg = h('p', { class: 'hint', 'aria-live': 'polite' }, 'Listen, then press the microphone and say it the same way.');
  let native: number[] = [], mine: number[] = [], myUrl = '';
  const draw = () => {
    clear(fig);
    const W = fig.clientWidth || 340, H = 170, svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H });
    const all = [...native, ...mine].filter((v) => !isNaN(v)), lo = Math.min(-6, ...all), hi = Math.max(6, ...all);
    const line = (t: number[], color: string, dash = '') => {
      if (!t.length) return;
      let d = '', pen = false;
      t.forEach((v, i) => { if (isNaN(v)) { pen = false; return; } const x = 10 + (i / Math.max(1, t.length - 1)) * (W - 20), y = 10 + (1 - (v - lo) / (hi - lo)) * (H - 20); d += `${pen ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)} `; pen = true; });
      svg.append(svgEl('path', { d, fill: 'none', stroke: color, 'stroke-width': dash ? 3 : 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-dasharray': dash }));
    };
    svg.append(svgEl('line', { x1: 10, x2: W - 10, y1: H / 2, y2: H / 2, stroke: 'var(--hair)' }));
    line(native, 'var(--listen)'); line(mine, 'var(--accent)', '7 5');
    fig.append(svg);
  };
  const compare = () => {
    if (!mine.length) return;
    // Resample both to 40 points and correlate the shapes.
    const rs = (t: number[]) => Array.from({ length: 40 }, (_, i) => t[Math.floor((i / 40) * t.length)]);
    const a = rs(native), b = rs(mine), ok = a.map((v, i) => [v, b[i]]).filter(([p, q]) => !isNaN(p) && !isNaN(q));
    const ma = ok.reduce((s, [p]) => s + p, 0) / ok.length, mb = ok.reduce((s, [, q]) => s + q, 0) / ok.length;
    const r = ok.reduce((s, [p, q]) => s + (p - ma) * (q - mb), 0) / Math.sqrt(ok.reduce((s, [p]) => s + (p - ma) ** 2, 0) * ok.reduce((s, [, q]) => s + (q - mb) ** 2, 0) + 1e-9);
    msg.textContent = ok.length < 8 ? 'That was very short or quiet. Try again a little louder.' : r > 0.6 ? 'Your rise and fall follows the native line closely.' : r > 0.25 ? 'Close in places. Compare where the lines go up and down, then try again.' : 'The shape is different. Listen for where the voice goes high and where it drops.';
  };
  clipBytes(`voice/${lid}-${voice}.ogg`).then(decode).then((b) => { native = pitchTrack(b); draw(); }).catch(() => { msg.textContent = 'Could not read the recording.'; });
  const mic = h('button', { class: 'mic', 'aria-label': 'Record' }, ic('mic', ''));
  mic.onclick = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true }), rec = new MediaRecorder(stream), parts: Blob[] = [];
      rec.ondataavailable = (e) => parts.push(e.data);
      rec.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop()); mic.classList.remove('on');
        const blob = new Blob(parts, { type: rec.mimeType }); myUrl = URL.createObjectURL(blob);
        try { mine = pitchTrack(await decode(await blob.arrayBuffer())); draw(); compare(); } catch { msg.textContent = 'Could not read your recording. Try again.'; }
      };
      mic.classList.add('on'); msg.textContent = 'Recording… say it now.'; rec.start();
      setTimeout(() => rec.state === 'recording' && rec.stop(), Math.max(2200, L[lid].ja.length * 260));
    } catch { msg.textContent = 'Shirube needs the microphone for this. Allow it in the phone’s settings, then try again.'; }
  };
  show(top('Pitch mirror', practiceHub), h('div', { class: 'pg' },
    h('div', { class: 'card', style: { alignItems: 'center', textAlign: 'center' } }, ja(L[lid].ja, 'kgs'), h('span', { class: 'hint' }, L[lid].en)),
    h('div', { class: 'card' }, fig, h('div', { class: 'row', style: { gap: '14px', fontSize: '.8rem' } }, h('span', { class: 'pmkey nat' }, 'Native voice'), h('span', { class: 'pmkey me' }, 'You'))),
    msg,
    h('div', { class: 'row c', style: { gap: '14px' } }, h('button', { class: 'play', 'aria-label': 'Play', onclick: () => playClip(lid, voice) }, '▶'), mic,
      h('button', { class: 'play', 'aria-label': 'Hear yourself', onclick: () => { if (myUrl) { stopAudio(); new Audio(myUrl).play().catch(() => {}); } } }, '↺')),
    h('p', { class: 'hint c' }, 'Nothing is graded. Pitch is hard for a phone to judge, so the picture is for you to compare.'),
    h('button', { class: 'btn ghost', onclick: () => pitchMirror() }, 'Another phrase')));
  requestAnimationFrame(draw);
}

/* ---------- situations ---------- */
interface Turn { p: [string, string]; o: [string, string, string, string][] }
interface Sit { id: string; title: string; scene: string; step: number; who: string; voice: string; open: [string, string]; close: [string, string]; turns: Turn[] }
const SITS = SIT as Sit[];
const kanaOf = (s: string) => hira(tokenize(s).map((t) => (t.hit ? ruby(t.t, t.hit).map(([a, r]) => r || a).join('') : t.t)).join('')).replace(/[\s。、！？!?.,]/g, '');
const bigrams = (s: string) => { const out = new Set<string>(); for (let i = 0; i < s.length - 1; i++) out.add(s.slice(i, i + 2)); return out; };
const sim = (a: string, b: string) => { const A = bigrams(a), B = bigrams(b); let n = 0; A.forEach((x) => { if (B.has(x)) n++; }); return (2 * n) / (A.size + B.size || 1); };
export function situations() {
  show(top('Situations', practiceHub), h('div', { class: 'pg' },
    h('p', { class: 'p' }, 'Real exchanges, start to finish. Listen, then answer out loud. What you say decides how the other person replies. You can tap an answer instead.'),
    h('div', { class: 'list2 plist' }, ...SITS.map((s) => h('button', { class: 'li', disabled: S.step < s.step, onclick: () => S.step >= s.step && withDict(h('div'), () => runSit(s)) },
      h('span', { class: 'shw wide' }, h('span', null, s.title), h('span', { class: 'hint' }, S.step >= s.step ? s.scene : `Opens at chapter ${chOf(s.step)}`)), S.step >= s.step ? ic('chev', 'ico') : ic('lock', 'ico lk0'))))));
}
export function runSit(s: Sit) {
  const me = s.voice === 'f' ? 'm' : 'f', log: [string, string, string][] = [];
  const bubble = (ja2: string, en: string, mine: boolean) => h('div', { class: `bub ${mine ? 'r' : 'l'}` }, ja(ja2), h('small', null, en));
  const cards: Card[] = s.turns.map((t, i) => ({
    tag: 'speak', practice: true,
    build(run, body) {
      const chat = h('div', { class: 'chat' }), status = h('p', { class: 'hint c', 'aria-live': 'polite' });
      if (i === 0) chat.append(h('div', { class: 'note' }, h('p', null, s.scene)), bubble(...s.open, false));
      chat.append(bubble(...t.p, false));
      const opts = h('div', { class: 'opts one' });
      const choose = (j: number, said?: string) => {
        opts.classList.add('done'); [...opts.children][j]?.classList.add('ok');
        const [mj, me2, rj, re] = t.o[j];
        log.push([`st_${s.id}_${i}_${j}_me`, mj, me2]);
        chat.append(bubble(mj, said ? `You said: ${said}` : me2, true));
        (async () => { await playClip(`st_${s.id}_${i}_${j}_re`, s.voice); })();
        chat.append(bubble(rj, re, false));
        run.footer('Next', run.next);
      };
      t.o.forEach(([mj, me2], j) => opts.append(h('button', { class: 'opt gopt', onclick: () => choose(j) }, ja(mj), h('small', null, me2))));
      const mic = h('button', { class: 'mic', 'aria-label': 'Answer aloud' }, ic('mic', ''));
      mic.onclick = async () => {
        mic.classList.add('on'); status.textContent = 'Listening…';
        try {
          const [heard] = await Promise.all([listenJa(t.o.map((o) => o[0])), load()]); mic.classList.remove('on');
          if (!heard.length) { status.textContent = 'Nothing heard. Try again, or tap an answer.'; return; }
          const scores = t.o.map((o) => Math.max(...heard.map((x) => sim(kanaOf(x), kanaOf(o[0])))));
          const best = scores.indexOf(Math.max(...scores));
          if (scores[best] < 0.35) { status.textContent = `Heard: ${heard[0]}. That doesn’t match an answer here. Try again, or tap one.`; slip('speak:situation'); return; }
          status.textContent = ''; choose(best, heard[0]);
        } catch { mic.classList.remove('on'); status.textContent = 'The microphone is not available. Tap an answer instead.'; }
      };
      body.append(chat, h('p', { class: 'p' }, 'Answer out loud, or tap one.'), opts);
      canListen().then((ok) => { if (ok) body.append(h('div', { class: 'row c' }, mic), status); });
      (async () => { if (i === 0) await playClip(`st_${s.id}_open`, s.voice); await playClip(`st_${s.id}_${i}_p`, s.voice); })();
      run.footer('Next', run.next, false);
    },
  }));
  runSession({ cards, onExit: situations, onDone: () => {
    playClip(`st_${s.id}_close`, s.voice);
    show(top(s.title, situations), h('div', { class: 'pg' }, h('div', { class: 'chat' }, bubble(...s.close, false)),
      h('p', { class: 'ey' }, 'Your side, said by a native speaker'),
      ...log.map(([id, j, e]) => h('button', { class: 'rowcard', onclick: () => playClip(id, me) }, h('span', { class: 'ib speak' }, ic('sound')), h('span', { class: 'tx' }, ja(j), h('span', { class: 'hint' }, e)))),
      h('p', { class: 'hint' }, 'Play each line and say it along with the speaker. Then run the situation again and take the other answers.'),
      h('div', { class: 'ft' }, h('button', { class: 'btn', onclick: () => runSit(s) }, 'Again, with other answers'))));
  } });
}

/* ---------- typing trainer ---------- */
let ctext = '';
/** All Japanese the course uses, so the trainer only asks for words the learner has met. */
const course = () => (ctext ||= Object.values(L).map((l) => l.ja).join('|'));
/** Common words whose kanji are all learned: what the learner should be able to type and convert. */
export function typable(): Entry[] {
  const known = KANJI.filter((k) => knows(k.k)).map((k) => k.k), seen = new Set<string>(), out: Entry[] = [];
  for (const k of known) for (const e of wordsWith(k, 80)) { const w = word(e); if (w.length > 1 && !/[0-9０-９]|一二/.test(w) && e.f <= 20 && (course().includes(w) || (reading(e).length > 2 && course().includes(reading(e)))) && !seen.has(w) && [...w].every((c) => !/[一-鿿]/.test(c) || known.includes(c))) { seen.add(w); out.push(e); } }
  return out;
}
export function typing() {
  show(top('Typing trainer', practiceHub), h('div', { class: 'pg' },
    h('p', { class: 'p' }, 'This is how Japanese is really written on a phone or computer: type the sound, then pick the right kanji from the keyboard’s suggestions. Picking 駅 and not 益 shows you know the word.'),
    h('div', { class: 'note' }, h('h4', null, 'Set up a Japanese keyboard first'),
      h('p', null, 'Android (Gboard): Settings › System › Keyboard › Gboard › Languages › Add keyboard › 日本語. Choose 12-key (flick) or QWERTY.'),
      h('p', null, 'Windows: Settings › Time & language › Language & region › Add a language › 日本語. Switch keyboards with Windows key + Space; Alt + ` toggles kana.')),
    h('button', { class: 'btn', onclick: () => withDict(h('div'), typingDrill) }, 'Start · 10 words')));
}
function typingDrill() {
  const pool = typable();
  if (pool.length < 5) { show(top('Typing trainer', typing), h('div', { class: 'pg' }, h('p', { class: 'p' }, 'Learn a few more kanji in the course first: the trainer uses words made only of kanji you know.'))); return; }
  const cards: Card[] = shuffle(pool).slice(0, 10).map((e) => ({
    tag: 'read', practice: true,
    build(run, body) {
      const want = e.k.filter((k) => [...k].some((c) => /[一-鿿]/.test(c)));
      const input = h('input', { class: 'in jp', type: 'text', lang: 'ja', autocomplete: 'off', spellcheck: 'false', placeholder: 'Type it with the Japanese keyboard', 'aria-label': 'Your answer' }) as HTMLInputElement;
      const check = () => {
        const got = input.value.trim(); if (!got) return;
        const ok = want.includes(got);
        if (!ok && hira(got) === hira(reading(e))) { run.answer(false, `Nearly: now pick the kanji from the keyboard’s suggestions. It is ${want[0]}.`, { undo: true }); slip('type:convert'); return; }
        if (!ok) slip('type:kanji');
        input.disabled = true;
        run.answer(ok, ok ? `Correct. ${want[0]} (${reading(e)})` : `It is ${want[0]} (${reading(e)}).`, { undo: true });
      };
      input.addEventListener('input', () => run.enable(!!input.value.trim()));
      input.addEventListener('keydown', (ev) => { if ((ev as KeyboardEvent).key === 'Enter' && !(ev as KeyboardEvent).isComposing && !input.disabled) check(); });
      body.append(h('p', { class: 'p' }, 'Type this word in kanji.'), h('div', { class: 'gbig jp' }, reading(e)), h('p', { class: 'hint c' }, gloss(e).split('; ').slice(0, 2).join('; ')), h('div', { class: 'row' }, input));
      run.footer('Check', check, false);
      setTimeout(() => input.focus(), 50);
    },
  }));
  runSession({ cards, onExit: typing, onDone: typing });
}
