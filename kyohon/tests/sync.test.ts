import { describe, it, expect } from 'vitest';
import { fresh, State, Item } from '../src/store';
import { merge, canon } from '../src/merge';
import { pack, unpack } from '../src/sync';

const it0 = (last: number, seen = 1): Item => ({ s: 5, last, due: last + 5, seen, wrong: 0, box: 1 });
const make = (o: Partial<State>): State => ({ ...structuredClone(fresh()), started: true, ...structuredClone(o) });

describe('sync', () => {
  const base = make({ step: 5, lastDay: 100, kana: ['あ'], items: { 'k:あ': it0(100), 'w:a': it0(100), 'd:x|x': it0(100) }, saved: { 'x|x': { w: 'x', r: 'x', en: 'x', day: 1 } }, log: { 100: 10 }, stepDays: [99, 100], fixes: [{ id: 1, said: 'a', fix: 'b', note: '', day: 1 }] });
  it('keeps the work of both devices', () => {
    const phone = make({ ...base, step: 7, pos: 2, kana: ['あ', 'い'], items: { ...base.items, 'w:a': it0(102, 4), 'w:b': it0(102) }, log: { 100: 10, 102: 20 }, stepDays: [99, 100, 102, 102] });
    const pc = make({ ...base, step: 6, pos: 9, items: { ...base.items, 'w:a': it0(101, 3), 'w:c': it0(101) }, log: { 100: 14, 101: 5 }, stepDays: [99, 100, 101] });
    for (const m of [merge(base, phone, pc), merge(base, pc, phone)]) {
      expect([m.step, m.pos]).toEqual([7, 2]); expect(m.items['w:a'].seen).toBe(4);
      expect(Object.keys(m.items).sort()).toEqual(['d:x|x', 'k:あ', 'w:a', 'w:b', 'w:c'].sort());
      expect(m.log).toEqual({ 100: 14, 101: 5, 102: 20 }); expect(m.stepDays).toEqual([99, 100, 101, 102, 102]); expect(m.kana).toEqual(['あ', 'い']);
    }
  });
  it('keeps a deletion, and settles once both have it', () => {
    const phone = make({ ...base, saved: {}, fixes: [] }); delete phone.items['d:x|x'];
    const pc = make({ ...base, step: 6 }), m = merge(base, pc, phone);
    expect(m.saved).toEqual({}); expect(m.fixes).toEqual([]); expect(m.items['d:x|x']).toBeUndefined(); expect(m.step).toBe(6);
    expect(canon(merge(phone, phone, m))).toBe(canon(m));
  });
  it('starting over on one device starts over on both, and a new device never wipes the old one', () => {
    const over = make({ born: 5 });
    expect(merge(base, over, make({ ...base, step: 6 })).step).toBe(0); expect(merge(base, make({ ...base, step: 6 }), over).step).toBe(0);
    const linked = merge(null, make({ started: false }), base);
    expect(linked.step).toBe(5); expect(Object.keys(linked.items).length).toBe(3);
  });
  it('packs and unpacks', async () => {
    const t = await pack(base); expect(canon((await unpack(t))!)).toBe(canon(base)); expect(await unpack('hello')).toBeNull(); expect(await unpack('shirube1 zzzz')).toBeNull();
  });
});
