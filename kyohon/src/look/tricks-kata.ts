/** Memory pictures for katakana. Same rules as tricks.ts; where a letter is a straighter hiragana, the hiragana stands beside it. */
import { P, C, E, R, glyph } from './kit';
import type { Trick } from './tricks';

const INK = '#2B2520', W = '#FFFCF6', RED = '#D2462B', BR = '#7B3F26', GR = '#3F9268', BL = '#3E7FD0', YE = '#F2B632', ST = '#5F7482', SK = '#F5C9A0';
const L = (d: string, c: string, w = 4, ex = '') => P(d, 'none', c, w, ex);
/** The hiragana it comes from, small in the corner. */
const from = (k: string) => `<g transform="translate(88 -10) scale(.33)" color="${RED}">${glyph(k, 11, 'pop')}</g>`;
const snow = P('M-16 84C20 74 60 86 125 112V130H-16Z', W);

export const KATA: Record<string, Trick> = {
  ア: { tone: 'sand', b: R(-16, 104, 141, 26, 'var(--ground)') + E(38, 105, 34, 9, '#C98A4B') + E(38, 103, 27, 6, '#E9BE84') + P('M23 26L80 19C88 18 88 24 82 28L60 42C48 50 28 44 23 26Z', '#C3D0D6') + P('M23 26C28 44 48 50 60 42L52 36C44 40 32 36 23 26Z', W), c: [ST, BR], w: 8 },
  イ: { tone: 'sky', b: R(-16, 98, 141, 30, 'var(--ground)') + C(80, 9, 12, SK) + P('M68 7C68 -7 92 -7 92 7C84 3 76 3 68 7Z', BR), c: [RED, BR], w: 9, f: L('M52 38L58 50', RED, 6) },
  ウ: { tone: 'peach', b: P('M29 38L80 31C78 52 66 78 44 92L29 92Z', '#FFE3A6') + R(38, 56, 15, 15, BL, 2) + `<g class="pop">${L('M54 6C48 0 60 -4 54 -11', W, 6)}</g>`, c: [BR, INK, INK], w: 8 },
  エ: { tone: 'mint', b: R(24, 38, 28, 35, '#A9BCC6', 1) + R(55, 38, 28, 35, '#A9BCC6', 1) + L('M54 34V-14', ST, 3) + `<g class="pop">${P('M100 20L110 34H90Z', RED)}</g>` + P('M100 62L110 48H90Z', '#8D8273'), c: [ST, INK, ST], w: 8 },
  オ: { tone: 'rose', b: C(61, 6, 15, SK) + P('M45 4C45 -16 77 -16 77 4C70 -4 52 -4 45 4Z', BR) + E(61, 12, 4.5, 5.5, '#8E2718') + `<g class="pop">${L('M92 14V-6L104 -9V9', INK, 3.5)}${E(88, 14, 5, 4, INK)}${E(100, 9, 5, 4, INK)}</g>`, c: [INK, INK, INK] },
  カ: { tone: 'mint', b: from('か'), c: [INK, INK] },
  キ: { tone: 'lilac', b: C(64, 104, 14, 'none', `stroke="#E0A32E" stroke-width="8"`), c: ['#C48A12', '#C48A12', '#E0A32E'], w: 9 },
  ク: { tone: 'sea', b: P('M51 29L79 24C82 25 80 30 78 34C66 60 50 76 27 90C38 70 48 48 51 29Z', '#D9E4E9') + P('M27 90C38 70 48 48 51 29L58 28C55 50 44 72 27 90Z', W), c: [BR, INK], w: 8, f: `<g class="pop">${C(82, 92, 11, '#F2934B')}${C(82, 92, 5, '#F7B27A')}${C(102, 80, 9, '#F2934B')}${C(102, 80, 4, '#F7B27A')}</g>` },
  ケ: { tone: 'lilac', b: `<g transform="rotate(22 56 54)" opacity=".28"><text x="56" y="90" font-family="Fredoka,Nunito,sans-serif" font-size="104" font-weight="700" fill="#6B5BB5" text-anchor="middle">K</text></g>`, c: [INK, INK, INK] },
  コ: { tone: 'sky', b: P('M29 35L83 27L77 78L27 78Z', '#D9A85E') + P('M50 32L62 30V78H50Z', '#F1D3A0') + L('M36 66H44', '#A9784E', 4), c: [BR, BR], w: 8 },
  サ: { tone: 'sea', b: [[37, 18, 72], [70, 12, 94]].map(([x, y0, y1]) => E(x, (y0 + y1) / 2, 14, (y1 - y0) / 2, '#8FB3C4') + P(`M${x} ${y1 - 6}L${x - 12} ${y1 + 14}H${x + 12}Z`, '#8FB3C4') + C(x - 5, y0 + 10, 2.6, INK)).join(''), c: [BR, '#2F5D74', '#2F5D74'] },
  シ: { tone: 'sand', b: C(54, 54, 50, SK) + P('M3 50C-4 14 24 -6 56 -4C84 -4 104 16 104 40C94 28 84 16 70 9C46 12 18 22 3 50Z', BR), c: [INK, INK, RED], w: 7.5 },
  ス: { tone: 'sky', b: snow + C(50, 8, 12, SK) + P('M38 6C38 -8 62 -8 62 6Z', RED) + C(50, -6, 4, W) + L('M4 84L40 92M78 88L112 102', BL, 5), c: [RED, INK] , w: 8 },
  セ: { tone: 'rose', b: from('せ'), c: [INK, INK] },
  ソ: { tone: 'mint', b: L('M38 91C20 104 10 92 -2 104', RED, 3.5, 'stroke-dasharray="7 6"') + L('M86 18C96 2 106 14 98 -6', RED, 3.5), c: [RED, ST], w: 6.5, f: C(83, 27, 1.8, W) },
  ー: { tone: 'peach', b: R(-16, 82, 141, 46, 'var(--ground)') + P('M18 42H84C96 42 98 52 96 66H16C6 64 6 42 18 42Z', '#A65A35') + [20, 32, 72, 84].map((x) => R(x, 60, 8, 24, '#8C4A2A', 3)).join('') + P('M84 44C82 26 92 18 102 20C108 22 118 30 120 36C116 42 108 42 104 42C104 52 98 58 90 56Z', '#A65A35') + P('M90 22C82 24 80 38 86 44C92 42 94 30 90 22Z', '#7B3F26') + C(104, 28, 2.4, INK) + C(119, 35, 3, INK) + L('M12 46C2 42 -2 34 0 26', '#A65A35', 6), c: [W], w: 6 },
};
