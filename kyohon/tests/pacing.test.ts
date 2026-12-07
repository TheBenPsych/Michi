import { describe, it, expect } from 'vitest';
import { L, WORDS, PHRASES, STEP_KANA, STEPS, STEP_ITEMS, GRAMMAR, CHAPTERS, where } from '../src/data/content';
import { ALL, ROWS, KALL, KMARKED, KSMALL, KSMALLV, LONG, KANJI, SOUNDALIKE, soundAlike, kanaOf, kata, hira, isKanji, EVERYKANA } from '../src/data/kana';
import strokes from '../src/data/strokes.json';
import manifest from '../public/kana/manifest.json';
import { romajiOk } from '../src/cards';
import { judge } from '../src/pad';
import { grade, dueItems, S, today, recall, applyFadeCheck, fadeSample, strength, needsRescue, confuse, away } from '../src/store';

const CLIPS = import.meta.glob('../public/voice/*.ogg', { query: '?url' });
const KCLIPS = Object.keys(import.meta.glob('../public/kana/*.mp3', { query: '?url' }));
const FIX = ' is missing. Record it: cd kyohon && python3 scripts/voice.py';

describe('pacing: nothing is shown before it is taught', () => {
  it('every word uses only kana taught by the step that introduces it', () => {
    for (const w of WORDS) if (!w.mixed) for (const k of L[w.id].ja) expect(STEP_KANA[w.step - 1], `${L[w.id].ja} in step ${w.step}`).toContain(k);
  });
  it('words with letters not yet taught are marked, so they show romaji and are never spelled', () => {
    for (const w of WORDS) if ([...L[w.id].ja].some((k) => !STEP_KANA[w.step - 1].includes(k))) expect(w.mixed, w.id).toBe(true);
  });
  it('kana only ever grow from step to step, and every new kana is listed as taught in its step', () => {
    for (let n = 1; n < STEPS.length; n++) {
      for (const k of STEP_KANA[n - 1]) expect(STEP_KANA[n]).toContain(k);
      for (const k of STEP_KANA[n]) if (!STEP_KANA[n - 1].includes(k)) expect(STEP_ITEMS[n], `${k} in step ${n + 1}`).toContain(`k:${k}`);
    }
  });
  it('every word is introduced in the step that lists it', () => {
    for (const w of WORDS) expect(STEP_ITEMS[w.step - 1], w.id).toContain(`w:${w.id}`);
  });
  it('Chapter 1 teaches ten kana in two rows of five', () => {
    expect([...STEP_KANA[CHAPTERS[0].steps.length - 1]]).toHaveLength(10);
    expect(STEP_KANA[1]).toBe(ROWS[0].map((k) => k.k).join(''));
  });
});
describe('content is complete', () => {
  it('every line has a normal and a real slow recording', () => {
    const have = new Set(Object.keys(CLIPS)), missing: string[] = [];
    for (const [id, l] of Object.entries(L)) for (const v of l.voices) for (const s of ['', '-s']) if (!have.has(`../public/voice/${id}-${v}${s}.ogg`)) missing.push(`voice/${id}-${v}${s}.ogg`);
    expect(missing, `missing recordings${FIX}`).toEqual([]);
  });
  it('every kana has a normal and a real slow recording, and every kanji a recorded line', () => {
    for (const { k, line } of EVERYKANA) {
      if (isKanji(k)) { expect(L[line!], `${k} has no line`).toBeTruthy(); continue; }
      if (['っ', 'ッ', 'ー'].includes(k)) continue;
      const n = [...hira(k)].map((c) => c.codePointAt(0)!.toString(16)).join('-');
      for (const s of ['', '-s']) expect(KCLIPS, `kana/${n}${s}.mp3 (${k})${FIX}`).toContain(`../public/kana/${n}${s}.mp3`);
    }
  });
  it('each sound-alike pair is two different, taught letters', () => {
    for (const [a, b] of SOUNDALIKE) { expect(a).not.toBe(b); expect(kanaOf(a), a).toBeTruthy(); expect(kanaOf(b), b).toBeTruthy(); expect(soundAlike(kata(a))[0].other).toBe(kata(b)); }
  });
  it('every phrase and word has a line, and romaji chunks cover the Japanese', () => {
    for (const x of [...WORDS, ...PHRASES, ...GRAMMAR.flatMap((g) => g.examples.map((id) => ({ id })))]) { expect(L[x.id], x.id).toBeTruthy(); expect(L[x.id].chunks.map((c) => c[0]).join('')).toBe(L[x.id].ja); }
  });
  it('every word, phrase, step and chapter has its drawing', async () => {
    const { SCENES } = await import('../src/art');
    const used = [...WORDS.flatMap((w) => (w.scene ? [w.scene] : [])), ...PHRASES.map((p) => p.scene), ...STEPS.map((s) => s.scene), ...CHAPTERS.flatMap((c) => [c.cover, ...(c.sign ? [c.sign.scene] : [])])];
    for (const sc of used) expect(SCENES[sc], sc).toMatch(/^<svg/);
  });
  it('chapters map onto steps', () => {
    expect(STEPS.length).toBe(CHAPTERS.reduce((a, c) => a + c.steps.length, 0));
    expect(where(5)).toMatchObject({ ch: 1, i: 0, first: 5 });
    expect(where(STEPS.length - 1).i).toBe(CHAPTERS.at(-1)!.steps.length - 1);
  });
  it('all 46 hiragana have stroke data, a sound and a hook', () => {
    expect(ALL).toHaveLength(46);
    for (const k of ALL) { expect((strokes as Record<string, string[]>)[k.k]?.length, k.k).toBeGreaterThan(0); expect(k.hook.length).toBeGreaterThan(8); }
    for (const k of ALL) if (k.like) expect(ALL.some((x) => x.k === k.like)).toBe(true);
  });
  it('all 46 katakana, ー and the marked and small ones have strokes, a sound and a hook, with lookalikes in the same script', () => {
    expect(KALL).toHaveLength(46);
    for (const k of [...KALL, ...KMARKED.flat(), ...KSMALL, ...KSMALLV, LONG]) { expect((strokes as Record<string, string[]>)[k.k]?.length, k.k).toBeGreaterThan(0); expect(k.hook.length).toBeGreaterThan(8); expect(k.r).toBeTruthy(); }
    for (const k of KALL) if (k.like) expect(KALL.some((x) => x.k === k.like), k.k).toBe(true);
  });
});
describe('answer checking', () => {
  it('accepts common romaji spellings', () => {
    expect(romajiOk('いこ', 'i ko')).toBe(true); expect(romajiOk('いこ', 'IKO')).toBe(true); expect(romajiOk('し', 'si')).toBe(true);
    expect(romajiOk('つ', 'tsu')).toBe(true);
    expect(romajiOk('ケーキ', 'keeki')).toBe(true); expect(romajiOk('ケーキ', 'kēki')).toBe(true); expect(romajiOk('ケーキ', 'keki')).toBe(true); expect(romajiOk('ベッド', 'beddo')).toBe(true);
    expect(romajiOk('メニュー', 'menyuu')).toBe(true); expect(romajiOk('シャツ', 'shatsu')).toBe(true); expect(romajiOk('ケーキ', 'kaki')).toBe(false); expect(romajiOk('いこ', 'ko i')).toBe(false); expect(romajiOk('あ', 'o')).toBe(false);
  });
  it('judges handwriting by count, direction and shape', () => {
    const line = (x0: number, y0: number, x1: number, y1: number) => Array.from({ length: 16 }, (_, i) => [x0 + ((x1 - x0) * i) / 15, y0 + ((y1 - y0) * i) / 15] as [number, number]);
    const model = [line(20, 20, 20, 90), line(70, 30, 80, 70)];
    expect(judge([line(22, 22, 21, 88), line(68, 32, 79, 72)], model).ok).toBe(true);
    expect(judge([line(22, 22, 21, 88)], model).msg).toMatch(/2 strokes/);
    expect(judge([line(20, 90, 20, 20), line(70, 30, 80, 70)], model).msg).toMatch(/other way/);
    expect(judge([line(60, 20, 60, 90), line(70, 30, 80, 70)], model).ok).toBe(false);
    // Written half size in a corner, or bigger and shifted: same letter, so it passes.
    const scaled = (k: number, dx: number, dy: number) => model.map((s) => s.map(([x, y]) => [x * k + dx, y * k + dy] as [number, number]));
    expect(judge(scaled(0.5, 50, 50), model).ok).toBe(true);
    expect(judge(scaled(1.2, -10, -12), model).ok).toBe(true);
    // A mouse gets a little more room, but a wrong shape still fails.
    expect(judge([line(26, 26, 18, 86), line(64, 36, 84, 70)], model, false, true).ok).toBe(true);
    expect(judge(scaled(0.5, 50, 50).reverse(), model, false, true).ok).toBe(false);
  });
});
describe('review schedule', () => {
  const t = today();
  const mk = (o: object = {}) => ({ s: 1, last: t - 10, box: 0, due: t - 9, seen: 1, wrong: 0, ...o });
  it('brings the most faded items back first and never more than the cap', () => {
    S.items = {};
    for (let i = 0; i < 30; i++) S.items[`k:x${i}`] = mk({ s: 5 });
    S.items['k:x7'] = mk({ s: 1 });
    const due = dueItems(12, t);
    expect(due).toHaveLength(12); expect(due[0]).toBe('k:x7');
  });
  it('easy items space out, and a slip after a long gap keeps part of the strength', () => {
    S.items = { 'k:a': mk({ s: 4, last: t - 4 }), 'k:b': mk({ s: 20, last: t - 60 }) };
    grade('k:a', true, t); expect(S.items['k:a'].s).toBeGreaterThan(6);
    grade('k:b', false, t); expect(S.items['k:b'].s).toBe(10); expect(S.items['k:b'].due).toBe(t + 1);
    expect(recall(S.items['k:a'], t)).toBe(1);
  });
  it('after a break, a good fade check spreads the overdue pile over the week instead of today', () => {
    S.items = {}; S.lastDay = t - 30;
    for (let i = 0; i < 40; i++) S.items[`k:y${i}`] = mk({ s: 30, last: t - 30 });
    expect(away(t)).toBe(30);
    const sample = fadeSample(8, t); expect(sample).toHaveLength(8);
    sample.forEach((id) => grade(id, true, t));
    applyFadeCheck(Object.fromEntries(sample.map((id) => [id, true])), t);
    expect(dueItems(99, t)).toHaveLength(0);
    expect(dueItems(99, t + 3).length).toBeLessThan(25);
  });
  it('a bad fade check brings the faded items back a few per day', () => {
    S.items = {};
    for (let i = 0; i < 20; i++) S.items[`k:z${i}`] = mk({ s: 2, last: t - 30 });
    const sample = fadeSample(8, t);
    sample.forEach((id) => grade(id, false, t));
    applyFadeCheck(Object.fromEntries(sample.map((id) => [id, false])), t);
    expect(dueItems(99, t + 1).filter((id) => !sample.includes(id))).toHaveLength(5);
  });
  it('memory map and lookalike rescue', () => {
    S.items = { 'k:ぬ': mk({ s: 30, last: t }), 'k:め': mk({ s: 1, last: t - 5, wrong: 3 }) };
    S.kana = ['ぬ', 'め'];
    expect(strength('k:ぬ', t)).toBe('solid'); expect(strength('k:め', t)).toBe('fading');
    confuse('k:め', 'ぬ');
    expect(needsRescue()).toEqual(['め', 'ぬ']);
  });
});

describe('pacing: everything new is studied and practised before it is tested', () => {
  it('in every step of every chapter, each new item has a study card and practice before its first graded card', async () => {
    const { stepCards } = await import('../src/lessons');
    for (let n = 0; n < STEPS.length; n++) {
      S.kana = [...STEP_KANA[n]];
      const base = [...(STEP_KANA[n - 1] ?? '')];
      const cards = stepCards(n, base), seen: Record<string, { study: number; practice: number }> = {}, isNew = new Set(STEP_ITEMS[n]), tested = new Set<string>();
      for (const c of cards) {
        if (c.learn) { const s = (seen[c.learn] ||= { study: 0, practice: 0 }); if (c.practice) s.practice++; else s.study++; }
        if (c.item && isNew.has(c.item)) {
          expect(seen[c.item]?.study ?? 0, `${c.item} studied before it is tested in step ${n + 1}`).toBeGreaterThan(0);
          tested.add(c.item);
          expect(seen[c.item]?.practice ?? 0, `${c.item} practised before it is tested in step ${n + 1}`).toBeGreaterThanOrEqual(c.item.startsWith('w:') ? 2 : 1);
        }
      }
      for (const id of isNew) expect(seen[id]?.study ?? 0, `${id} is taught in step ${n + 1}`).toBeGreaterThan(0);
    }
  });
});

describe('dev tools', () => {
  const mem: Record<string, string> = {};
  globalThis.localStorage ??= { getItem: (k: string) => mem[k] ?? null, setItem: (k: string, v: string) => { mem[k] = v; }, removeItem: (k: string) => { delete mem[k]; } } as Storage;
  it('work in a sandbox, and switching off returns the real progress untouched', async () => {
    const { devOn, devOff, devJump, dev, save } = await import('../src/store');
    S.step = 3; S.kana = ['あ']; save();
    devOn(); expect(dev.on).toBe(true);
    devJump(7, 'あいうえおかきくけこさしすせそ');
    expect(S.step).toBe(7); expect(S.kana.length).toBe(15);
    devOff(); expect(dev.on).toBe(false);
    expect(S.step).toBe(3); expect(S.kana).toEqual(['あ']);
    devJump(9); expect(S.step).toBe(3);
  });
});

describe('desktop: progress file and kana recordings', () => {
  it('a saved progress file loads back, and other files are refused', async () => {
    const { exportState, importState } = await import('../src/store');
    S.kana = ['あ', 'い']; S.step = 2; S.hooks['k:あ'] = 'mine';
    const file = exportState();
    S.kana = []; S.step = 0; S.hooks = {};
    expect(importState(file)).toBe(true);
    expect(S.kana).toEqual(['あ', 'い']); expect(S.step).toBe(2); expect(S.hooks['k:あ']).toBe('mine');
    expect(importState('{"hello":1}')).toBe(false);
    expect(importState('not json')).toBe(false);
  });
  it('every kana has a normal and a slow recording for the computer', () => {
    const clips = Object.keys(import.meta.glob('../public/kana/*.mp3', { query: '?url' }));
    for (const k of ALL) for (const end of ['', '-s']) expect(clips).toContain(`../public/kana/${k.k.codePointAt(0)!.toString(16)}${end}.mp3`);
  });
  it('every kana and kanji has a clip that is there and not silent (katakana share the hiragana clips)', () => {
    const man = manifest as Record<string, { peak: number; sha1: string }>, clips = Object.keys(import.meta.glob('../public/kana/*.mp3', { query: '?url' }));
    for (const k of [...ALL, ...KALL]) {
      if (['っ', 'ッ', 'ー'].includes(k.k)) continue;
      for (const end of ['', '-s']) {
        const f = `${[...hira(k.k)].map((c) => c.codePointAt(0)!.toString(16)).join('-')}${end}.mp3`;
        expect(man[f], `${k.k}: ${f} measured (run scripts/kana_check.py)`).toBeTruthy();
        expect(man[f].peak, `${k.k}: ${f} is silent`).toBeGreaterThan(-30);
        expect(clips, `${k.k}: ${f}`).toContain(`../public/kana/${f}`);
      }
    }
    for (const k of KANJI) { expect(L[k.line!], `${k.k} has a voice line`).toBeTruthy(); expect(Object.keys(CLIPS)).toContain(`../public/voice/${k.line}-${L[k.line!].voices.includes('f') ? 'f' : L[k.line!].voices[0]}.ogg`); }
  });
});
