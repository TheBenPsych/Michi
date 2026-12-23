import { describe, expect, it } from 'vitest';
import { typeKana, sound, mark, suggest } from '../src/answer';
import { metLine } from '../src/cards';
import { L, GRAMMAR, STEP_ITEMS } from '../src/data/content';
import { S } from '../src/store';

const LESSONS = Object.values(import.meta.glob('../src/lessons.ts', { query: '?raw', import: 'default', eager: true }))[0] as string;
/** Every line the course asks the learner to say. */
const said = [...new Set([...LESSONS.matchAll(/sayIt\(\{ id: '(\w+)'/g)].map((m) => m[1]))];

describe('typing in English letters', () => {
  it('turns finished syllables into kana and waits for the rest', () => {
    for (const [a, b] of [['ka', 'か'], ['k', 'k'], ['kon', 'こn'], ['konn', 'こnn'], ['konnichiwa', 'こんにちわ'], ['shashin', 'しゃしn'], ['kitte', 'きって'], ['matcha', 'まっちゃ'], ['ko-hi-', 'こーひー'],
      ['kinyoubi', 'きにょうび'], ["kin'youbi", 'きんようび'], ['kinnyoubi', 'きんにょうび'], ['ryokou', 'りょこう'], ['jisho', 'じしょ'], ['zutto', 'ずっと'], ['えきde', 'えきで'], ['えき', 'えき'], ['KA', 'か']]) expect(typeKana(a), a).toBe(b);
    expect(typeKana('hon', true)).toBe('ほん'); expect(typeKana('konn', true)).toBe('こん'); expect(typeKana('kōhī', true)).toBe('こーひー');
  });
  it('typing letter by letter gives the same as pasting the whole word', () => {
    for (const w of ['konnichiwa', 'kinnen', 'shinbun', 'zenzen', 'gakkou', 'ryokan', 'onna', 'annai', 'minna', 'senpai', 'chotto', 'ippai']) {
      let v = ''; for (const c of w) v = typeKana(v + c);
      expect(typeKana(v, true), w).toBe(typeKana(w, true));
    }
  });
  it('one spelling for what sounds the same', () => {
    expect(sound('コーヒー')).toBe(sound('こおひい')); expect(sound('とうきょう')).toBe(sound('とおきょお')); expect(sound('おばさん')).not.toBe(sound('おばあさん'));
  });
});

describe('marking an answer', () => {
  it('accepts every line the course asks for, in kana, in romaji and in kanji', () => {
    const bad: string[] = [];
    for (const id of said) {
      const ch = L[id].chunks, plain = (s: string) => s.replace(/[。、？！]/g, '');
      for (const [how, t] of [['kana', ch.map((c) => c[0]).join('')], ['romaji', ch.map((c) => c[1].replace(/[.,?!]/g, '')).join(' ')], ['kanji', ch.map((c) => c[2] ?? c[0]).join(' ')]])
        if (!mark(id, [plain(t)], false).ok) bad.push(`${id} ${how}: ${t} | ${ch.map((c) => c[0]).join(' ')} | ${mark(id, [plain(t)], false).hits}`);
    }
    expect(bad).toEqual([]);
  });
  it('never accepts a line with a part left out, and says which', () => {
    const bad: string[] = [];
    for (const id of said) { const ch = L[id].chunks; if (ch.length < 2) continue;
      ch.forEach((c, i) => { const m = mark(id, [ch.filter((_, k) => k !== i).map((x) => x[0]).join('')], false); if (m.ok && !(i === 0 && /^わたし/.test(c[0]))) bad.push(`${id} without ${c[0]}`); }); }
    // Lines that say a part twice, or start with わたしは, still count without it only when the rest is the same sentence.
    expect(bad).toEqual([]);
  });
  it('knows a wrong particle, an extra ending, a swapped order and a dropped "I"', () => {
    const m = mark('s_toshokan_de', ['toshokan ni hon wo yomimasu'], false);
    expect(m.ok).toBe(false); expect(m.hits).toEqual([true, false, true, true, true]);
    expect(mark('s_toshokan_de', ['toshokan de hon wo yomimasuka'], false)).toMatchObject({ ok: false, extra: true });
    expect(mark('s_toshokan_de', ['ほんを としょかんで よみます'], false).ok).toBe(true);
    expect(mark('s_toshokan_de', ['としょかんで よみます ほんを'], false).ok).toBe(false);
    expect(mark('s_toshokan_de', ['わたしは としょかんで ほんを よみます'], false).ok).toBe(true);
    expect(mark('s_toshokan_de', ['図書館で本を読みます'], true).ok).toBe(true);
    expect(mark('s_toshokan_de', ['えっと 図書館で本を読みます'], true).ok).toBe(true);
    expect(mark('s_toshokan_de', ['図書館で新聞を読みます'], true).ok).toBe(false);
    expect(mark('s_toshokan_de', [], true).ok).toBe(false);
  });
});

describe('help while answering', () => {
  it('offers only kanji the learner knows', () => {
    const keep = S.kana; S.kana = [];
    expect(suggest('えいが')).toEqual([]);
    S.kana = ['映', '画', '見']; expect(suggest('えいが').map((x) => x.word)).toContain('映画'); expect(suggest('きのう えいが')[0].from).toBe(4);
    S.kana = keep;
  });
  it('shows a line in full before covering it, unless its grammar point was reached', () => {
    const g = GRAMMAR.find((x) => x.examples.length)!, at = STEP_ITEMS.findIndex((i) => i.includes(`g:${g.id}`)), keep = S.step;
    S.step = at; expect(metLine(g.examples[0])).toBe(true); S.step = at - 1; expect(metLine(g.examples[0])).toBe(false); S.step = keep;
  });
});
