import { describe, it, expect } from 'vitest';
import { sameMeaning } from '../src/cards';

const ok = (a: string, b: string) => sameMeaning(a.split(' '), b.split(' '));
describe('tile order', () => {
  it('accepts another order that says the same', () => {
    expect(ok('としょかんで ほんを よみます', 'ほんを としょかんで よみます')).toBe(true);
    expect(ok('わたしは きのう えいがを みました', 'きのう わたしは えいがを みました')).toBe(true);
  });
  it('still marks a wrong order wrong', () => {
    expect(ok('としょかんで ほんを よみます', 'よみます ほんを としょかんで')).toBe(false);
    expect(ok('ケンジは ともだちが かいた ほんを よみました', 'ともだちが ケンジは かいた ほんを よみました')).toBe(false);
    expect(ok('わたしは ほんを よみます', 'ほんを わたしは よみます')).toBe(false);
    expect(ok('ねこが いぬを みました', 'いぬが ねこを みました')).toBe(false);
  });
});
