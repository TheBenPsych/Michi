/** The memory picture for each letter, drawn around the letter's own strokes (same 109 × 109 grid as strokes.json).
 * "b" goes behind the letter and "f" in front. "c" colours each stroke, so the letter itself becomes part of the picture. */
import { P, C, E, R, svg, glyph } from './kit';
import { kanaOf } from '../data/kana';
import { KATA } from './tricks-kata';
import { strokesOf } from '../strokes';

export type Tone = 'sky' | 'peach' | 'mint' | 'lilac' | 'sand' | 'rose' | 'sea' | 'night';
export interface Trick { tone: Tone; b?: string; f?: string; c?: string[]; w?: number; /** A second, wider line under each stroke. */ o?: string[] }
const INK = '#2B2520', W = '#FFFCF6', RED = '#D2462B', BR = '#7B3F26', GR = '#3F9268', BL = '#3E7FD0', YE = '#F2B632', ST = '#5F7482';
const L = (d: string, c: string, w = 4, ex = '') => P(d, 'none', c, w, ex);
const T = (s: string, x: number, y: number, z: number, c: string, ex = '') => `<text x="${x}" y="${y}" font-family="Fredoka,Nunito,sans-serif" font-size="${z}" font-weight="700" fill="${c}" text-anchor="middle" ${ex}>${s}</text>`;
const dash = 'stroke-dasharray="4 5"';
const sea = (y: number, c = '#6DB3D8', d = '#4E97C4') => P(`M-16 ${y}Q-6 ${y - 7} 4 ${y}T24 ${y}T44 ${y}T64 ${y}T84 ${y}T104 ${y}T125 ${y}V128H-16Z`, c) + P(`M-16 ${y + 13}Q-2 ${y + 7} 12 ${y + 13}T40 ${y + 13}T68 ${y + 13}T96 ${y + 13}T125 ${y + 13}V128H-16Z`, d);
const fish = (x: number, y: number, r: number, c: string, s = 1, belly = W) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${P('M0 0C8 -11 28 -11 38 0L50 -8V9L38 1C28 12 8 12 0 0Z', c)}${P('M5 3C12 10 26 10 35 2C26 5 14 6 5 3Z', belly)}${C(8, -2, 1.8, INK)}</g>`;

export const TRICKS: Record<string, Trick> = {
  あ: { tone: 'peach', c: ['#CBB9A6', '#CBB9A6', '#CBB9A6'], f: L('M58 40L30 90M58 40L84 90M40 73H75', RED, 7.5, 'class="draw1"') },
  い: { tone: 'sky', b: C(92, 6, 13, '#F9C846') + sea(98), c: [INK, INK], f: C(23, 15, 5.5, RED, 'class="pop"') + C(73, 22, 5.5, RED, 'class="pop"') },
  う: { tone: 'sand', b: P('M36 43C52 42 63 32 69 45C76 62 62 84 46 97C36 92 28 82 27 70C26 58 29 48 36 43Z', '#5E8FA8') + E(32, 70, 7, 27, '#C5DCE6', 'transform="rotate(-8 32 70)"') + P('M30 88C18 88 8 96 2 108C16 112 30 108 38 98Z', '#E6A24E', '', 0, 'class="pop"'), c: ['#C8412D', '#2F5D74'], f: C(52, 8, 4, '#C8412D') },
  え: { tone: 'mint', b: C(54, 1, 9, '#F0B98D') + L('M-6 34H14M-10 50H8M-6 66H4', '#6FAF93', 4, 'class="dash"'), c: ['#C8412D', INK], f: P('M12 84C16 80 26 84 28 92C22 98 12 98 8 94Z', '#C8412D') + P('M80 84H92C98 86 100 92 98 96H78Z', '#C8412D') },
  お: { tone: 'rose', c: [INK, INK, RED], b: `<g class="pop">${P('M60 -11H100C105 -11 108 -8 108 -3V5C108 10 105 13 100 13H90L82 20L80 13H60C55 13 52 10 52 5V-3C52 -8 55 -11 60 -11Z', W)}${T('oh!', 80, 7, 15, INK)}</g>` + L('M96 40L104 36M94 48L104 50', RED, 3) },
  か: { tone: 'mint', b: R(-6, 92, 120, 14, '#B98250', 4) + E(74, 88, 34, 9, '#7DBB58') + E(74, 86, 29, 6, '#CDE8A0') + P('M50 17L20 87L34 84C48 66 56 42 58 20Z', '#D5DEE2') + P('M46 20L52 -8C54 -13 64 -11 63 -5L57 22Z', BR), c: [INK, ST, '#7DBB58'], f: L('M98 28L106 20M102 42L112 40', GR, 3.5) },
  き: { tone: 'lilac', b: C(54, 82, 19, '#E0A32E') + C(54, 82, 9, 'var(--bg)') + L('M54 101C54 110 62 114 70 110', BR, 3) + P('M68 102L94 96L100 114L74 120Z', '#C8412D', '', 0, 'class="pop"') + C(75, 109, 2.6, W), c: ['#E0A32E', '#E0A32E', '#C48A12', '#C48A12'], w: 8 },
  く: { tone: 'sky', b: C(18, 50, 31, '#4F8FC4') + P('M-12 60C-16 84 0 108 -16 128H26C30 100 40 88 40 74Z', '#4F8FC4') + P('M37 51L62 14C50 6 32 14 22 34Z', '#F2A93B') + P('M37 51L64 95C50 96 30 84 22 68Z', '#D98A1F') + C(17, 38, 6.5, W) + C(19, 38, 3.4, INK), c: [INK], w: 5, f: `<g class="pop">${L('M86 60V38L104 33V54', INK, 3.6)}${E(82, 60, 5, 4, INK)}${E(100, 55, 5, 4, INK)}</g>` },
  け: { tone: 'sand', b: P('M20 20H48C56 40 56 64 48 86H20C12 64 12 40 20 20Z', '#B9753F') + L('M16 34H52M16 72H52', '#6E6257', 4) + L('M34 21V85', '#8F5529', 2) + R(69, 0, 13, 108, BR, 3) + R(48, 30, 52, 14, '#D9A85E', 3) + R(-16, 104, 141, 24, 'var(--ground)'), c: [INK, INK, INK] },
  こ: { tone: 'sea', b: fish(20, 28, 0, '#E9764F', 1.55) + fish(22, 82, 0, '#F2B04B', 1.6) + L('M-6 54H14M88 56H112M2 108H26M84 112H104', '#9ED3DE', 3), c: [INK, INK], w: 5 },
  さ: { tone: 'sea', b: sea(90) + `<g transform="translate(38 4) rotate(58)">${P('M0 0C14 -15 48 -15 64 -1L82 -14V13L64 2C48 15 14 15 0 0Z', '#EE8266')}${P('M6 4C18 13 46 13 60 3C44 8 22 8 6 4Z', '#F9CDBB')}${C(12, -2, 2.4, INK)}</g>` + C(20, 74, 3, W) + C(12, 60, 2.4, W) + C(96, 76, 3, W), c: [INK, INK, '#1F5F8A'], w: 5.5 },
  し: { tone: 'sea', b: L('M39 19V-14', W, 2) + C(39, 15, 5, ST) + fish(116, 60, 180, '#F2B04B', 1), c: [ST], w: 8, f: P('M88 80L72 74L78 88Z', ST) },
  す: { tone: 'peach', b: L('M62 26H98M62 40H98', '#93A3AC', 4.5) + P('M61 24V42', 'none', '#93A3AC', 5) + P('M0 92H110C108 116 86 128 55 128C24 128 2 116 0 92Z', '#B5432B') + E(55, 92, 55, 9, '#E6A24E'), c: ['#93A3AC', '#F8DE8E'], o: ['#6E7F89', '#C98A22'], w: 6 },
  せ: { tone: 'rose', b: P('M24 50C40 40 76 38 94 44C98 72 86 100 60 100C38 100 24 80 24 50Z', '#7A2B25') + P('M36 84C46 74 72 74 82 82C76 94 66 98 58 98C48 98 40 92 36 84Z', '#EE8F87') + P('M57 46H79V64C79 72 57 72 57 64Z', W, '', 0, 'class="pop"'), c: ['#C4574A', INK, '#C4574A'] },
  そ: { tone: 'lilac', b: R(-4, -2, 117, 112, '#F2D9A8', 6) + L('M4 6H105V102H4Z', '#D9B877', 2, dash) + C(18, 88, 8, '#3F9268') + C(15.5, 88, 1.4, W) + C(20.5, 88, 1.4, W), c: [RED], w: 5.5, f: `<g transform="translate(78 91) rotate(-24)">${P('M0 -3L34 0L0 3C-3 2 -3 -2 0 -3Z', ST)}</g>` },
  た: { tone: 'sky', c: [BL, BL, RED, RED], b: T('t', 38, 100, 104, BL, 'opacity=".28"') + T('a', 72, 98, 62, RED, 'opacity=".28"') },
  ち: { tone: 'peach', b: P('M35 71C30 40 92 34 92 70C92 96 66 100 50 96C36 92 30 84 28 78C22 78 20 74 24 70Z', '#F0B98D') + C(50, 72, 3.8, INK) + L('M45 64C48 62 52 62 55 64', INK, 2.6) + E(72, 78, 9, 6, '#E98A72') + P('M32 86C26 84 20 88 20 94C26 96 34 94 38 90Z', RED, '', 0, 'class="pop"'), c: [INK, INK], w: 6 },
  つ: { tone: 'sky', b: P('M-16 128V56C0 44 20 46 34 40C62 28 96 36 92 62C90 80 66 88 46 88C70 100 100 96 125 88V128Z', '#4E97C4') + P('M-16 128V84C10 70 34 92 60 104C86 114 108 110 125 106V128Z', '#2F78A8') + C(92, 54, 7, W) + C(86, 43, 6, W) + C(74, 37, 6, W) + `<g class="pop">${P('M-8 34H18L13 43H-3Z', '#C8412D')}${P('M4 32V14L16 30Z', W)}</g>`, c: [W], o: ['#1F5F8A'], w: 6 },
  て: { tone: 'peach', b: P('M74 78C86 72 108 80 110 92C106 104 86 104 74 100C66 96 66 84 74 78Z', '#D97B3A') + P('M94 78C104 80 110 86 110 92C108 98 102 101 96 102C100 94 100 86 94 78Z', W), c: ['#D97B3A'], w: 9, f: L('M21 26L87 19M60 23C54 34 49 46 48 60', INK, 5.5, 'class="draw1"') },
  と: { tone: 'mint', b: P('M78 26C60 38 32 58 31 76C30 92 56 90 125 90V6C104 8 88 18 78 26Z', '#F0B98D') + P('M40 66C50 62 58 66 57 76C52 82 40 82 35 79Z', '#FBE0CC'), c: [GR, INK], w: 6, f: P('M36 14L46 24L38 28Z', GR) + L('M50 46L58 38M36 54L28 50M54 54L62 54', RED, 3.4, 'class="pop"') },
  な: { tone: 'sand', c: [BR, BR, BR, '#E0A32E'], o: ['', '', '', '#A8701A'], w: 7, f: L('M40 84C40 74 62 72 82 86', '#FFF1BF', 1.8, 'stroke-dasharray="3 5"') },
  に: { tone: 'sky', b: L('M44 6C30 22 16 34 14 50C16 66 22 78 22 92', BL, 22) + C(15, 50, 8, '#F2B632') + P('M10 92H34C44 96 46 100 46 106H10Z', '#C8412D'), c: [W, INK, INK], f: L('M0 36L-8 32M-2 50H-12M0 64L-8 68', RED, 3.4, 'class="pop"') },
  ぬ: { tone: 'peach', b: L('M118 -8L46 22M120 6L50 30', '#7A4326', 4.4) + E(55, 96, 60, 14, '#8E2F1E') + E(55, 96, 54, 11, '#E6A24E') + E(16, 95, 10, 5, W) + E(16, 95, 4.6, 2.6, YE), c: ['#F8DE8E', '#F8DE8E'], o: ['#C98A22', '#C98A22'], w: 7, f: P('M-5 97C-2 118 24 130 55 130C86 130 112 118 115 97C104 110 82 113 55 113C28 113 6 110 -5 97Z', '#B5432B') },
  ね: { tone: 'rose', b: P('M22 72C40 44 60 26 76 27C96 30 92 60 90 84C80 96 40 98 30 90Z', '#E9A85B') + P('M54 42L58 11L78 30ZM78 30L97 12L93 46Z', '#E9A85B') + P('M61 30L62 20L69 27ZM84 28L92 20L92 33Z', '#C97F35') + L('M62 44C65 48 69 48 71 44M81 45C83 49 87 49 89 45', INK, 2.4) + P('M74 50H79L76.5 53Z', '#C4574A'), c: [BR, INK], w: 6 },
  の: { tone: 'sand', b: R(49, 96, 12, 32, ST) + C(55, 56, 50, RED) + C(55, 56, 39, W), c: [RED], w: 9 },
  は: { tone: 'lilac', c: [BL, BL, BL], b: L('M22 40H48', BL, 6, dash), f: `<path d="${strokesOf('は')[2] ?? ''}" fill="none" stroke="${RED}" stroke-width="7.4" stroke-linecap="round" pathLength="100" stroke-dasharray="0 52 48 100"/>` + `<g class="pop">${T('H', 98, 24, 26, BL)}${T('a', 98, 104, 26, RED)}</g>` },
  ひ: { tone: 'sand', b: C(55, 58, 57, '#F9C846') + P('M25 58C28 96 44 92 50 92C66 90 78 72 78 54C62 62 42 62 25 58Z', '#7A2B25') + P('M25 58C42 62 62 62 78 54L76 66C62 72 42 72 27 68Z', W) + C(48, 38, 4.6, INK) + C(66, 38, 4.6, INK), c: [INK], w: 6 },
  ふ: { tone: 'sky', b: P('M55 26C61 26 64 32 68 40L116 112H-6L42 40C46 32 49 26 55 26Z', '#5B7FB5') + P('M55 26C61 26 64 32 68 40L80 58L68 52L58 62L48 52L32 58L42 40C46 32 49 26 55 26Z', W) + R(-16, 108, 141, 20, 'var(--ground)') + `<g class="pop">${P('M30 14C30 4 44 0 52 6C62 0 80 4 80 14C80 22 70 24 62 22H40C34 24 30 20 30 14Z', W)}</g>`, c: [INK, INK, INK, INK], w: 6 },
  へ: { tone: 'sky', b: C(92, 8, 12, '#F9C846') + P('M-16 60C4 54 24 34 40 34C54 40 80 62 125 92V128H-16Z', '#6DB58A') + P('M30 128C44 108 30 92 40 78C46 66 40 52 41 36L45 38C50 54 56 66 52 82C46 98 66 110 62 128Z', '#E9D9A8') + `<g class="pop">${L('M41 34V12', BR, 3)}${P('M42 12H60L55 18L60 24H42Z', RED)}</g>`, c: [INK] },
  ほ: { tone: 'mint', c: [INK, RED, INK, INK], f: `<g class="pop">${C(104, 12, 13, RED)}${T('+1', 104, 18, 16, W)}</g>` },
  ま: { tone: 'sky', b: P('M53 28C34 28 24 44 22 58H53ZM62 26C84 28 94 44 96 58H62Z', W) + sea(104) + P('M8 78H104L92 110H22Z', BR) + R(8, 76, 96, 6, '#5E2E1B'), c: [INK, INK, INK], w: 6 },
  み: { tone: 'rose', c: [BL, RED], b: L('M-16 2C10 16 40 14 55 4C76 14 104 14 125 0', BR, 2) + P('M-2 9L12 10L4 24ZM28 11L42 9L36 24ZM70 9L84 11L78 25ZM98 9L112 6L106 21Z', YE) + `<g class="pop">${C(100, 100, 16, W)}${T('21', 100, 107, 18, INK)}</g>` },
  む: { tone: 'mint', b: R(-16, 106, 141, 22, 'var(--ground)') + R(28, 76, 10, 32, '#F4EFE4') + R(62, 76, 10, 32, '#E4DCCB') + P('M20 46C20 38 26 36 34 36H74C84 38 84 82 74 84H30C22 84 20 78 20 70Z', W) + P('M48 36H70C72 50 58 58 50 50Z', BR) + P('M24 66C32 62 38 72 32 82H26C22 80 21 72 24 66Z', BR) + P('M74 40C82 30 100 32 104 44C108 60 104 74 94 74C84 74 76 62 74 52Z', W) + E(97, 66, 11, 8, '#F0A9A0') + C(87, 57, 2.6, INK) + C(93, 66, 1.6, BR) + C(101, 66, 1.6, BR) + L('M82 36C78 30 80 25 84 23M99 37C103 31 101 26 97 24', '#C9A06A', 4), c: [INK, INK, INK], w: 5.5 },
  め: { tone: 'sand', b: P('M2 66C20 36 88 34 108 64C90 98 22 98 2 66Z', W) + C(58, 64, 20, '#8A5A2A') + C(58, 64, 10, INK) + C(64, 57, 4, W), c: [INK, INK], w: 5.5, f: L('M8 46L0 36M100 44L110 34', INK, 4.5, 'class="pop"') },
  も: { tone: 'sea', b: L('M48 14V-14', W, 2) + C(48, 11, 5, ST) + fish(-10, 78, 0, '#F2B04B', .9), c: [ST, '#E98A9A', '#E98A9A'], w: 7.5, f: P('M85 56L74 64L88 68Z', ST) + C(68, 31.5, 1.6, INK) + C(63, 57, 1.6, INK) },
  や: { tone: 'sand', b: P('M36 52C36 40 74 40 78 52C86 84 78 114 60 116C42 114 30 84 36 52Z', '#8A5A2A') + P('M34 60C26 54 18 58 16 66C24 70 32 70 38 66ZM78 60C86 54 94 58 96 66C88 70 80 70 74 66Z', '#8A5A2A') + E(58, 102, 15, 12, '#D9A85E') + C(53, 101, 2.4, INK) + C(64, 101, 2.4, INK) + C(41, 82, 4, INK) + C(74, 82, 4, INK), c: ['#F4EFE4', '#5E2E1B', '#5E2E1B'], o: ['#8D8273', '', ''], w: 7.5 },
  ゆ: { tone: 'sea', b: P('M24 58C34 28 88 22 98 54C88 88 38 92 24 58Z', '#F2B04B') + P('M28 58L-8 34C-2 50 -2 66 -8 84Z', '#E98A2F') + C(90, 48, 3.6, INK) + L('M-8 108H22M92 112H118', '#9ED3DE', 4), c: [INK, INK], w: 6 },
  よ: { tone: 'peach', b: P('M125 18H72C56 18 52 28 52 34C52 42 58 46 68 46H125Z', '#F0B98D') + L('M57 40C58 34 56 28 58 24', '#D99A70', 2.5) + C(36, 82, 27, RED) + C(36, 82, 18, '#F58A72') + C(36, 82, 5, W), c: [INK, INK], w: 6 },
  ら: { tone: 'mint', b: E(62, 84, 40, 31, W) + C(98, 98, 10, W) + C(38, 44, 20, W) + P('M30 32C22 14 28 -4 36 -4C44 -2 42 16 42 28Z', W) + P('M44 30C48 14 62 6 70 12C70 22 58 32 50 36Z', W) + C(33, 44, 3.2, INK) + C(23, 50, 2.6, '#EC7F9A') + R(-16, 113, 141, 18, 'var(--ground)'), c: [INK, INK], w: 6 },
  り: { tone: 'sky', b: sea(94) + L('M39 28V-2M71 22V-8', BR, 3) + E(39, 4, 6, 15, BR) + E(71, -2, 6, 15, BR) + P('M39 90C22 76 14 54 12 36C28 48 40 66 39 90ZM66 92C84 80 98 62 100 42C84 52 68 70 66 92Z', '#7FC08C'), c: ['#2F7D4F', '#2F7D4F'], w: 8 },
  る: { tone: 'lilac', c: ['#E0A32E'], w: 8, f: `<g class="pop">${P('M30 78L38 68H58L66 78L48 98Z', '#D2355A') + L('M38 68L42 78L48 98M58 68L54 78L48 98M30 78H66', '#F58AA5', 2.4)}</g>` },
  れ: { tone: 'mint', b: R(-16, 102, 141, 26, 'var(--ground)'), c: [BR, INK], f: P('M84 76L99 74C101 83 107 86 114 88C121 90 121 99 116 101H82C78 94 80 84 84 76Z', RED) + `<g class="pop">${C(112, 58, 12, W)}${P('M112 51L118 56L116 63H108L106 56Z', INK)}${L('M92 62L86 66M94 52L88 50', RED, 3.2)}</g>` },
  ろ: { tone: 'mint', c: ['#7F8F99'], w: 14, f: `<path d="${strokesOf('ろ')[0] ?? ''}" fill="none" stroke="${W}" stroke-width="2" stroke-dasharray="6 6"/>` + `<g class="pop">${R(14, 92, 30, 13, RED, 4)}${P('M20 93L24 84H36L40 93Z', RED)}${R(25, 86, 10, 6, '#A9DCEF', 1)}${C(21, 106, 4, INK)}${C(37, 106, 4, INK)}</g>` },
  わ: { tone: 'lilac', b: P('M60 6H86L90 40H56ZM56 84H90L86 118H60Z', '#A65A35') + C(73, 63, 34, '#D99A1C') + C(73, 63, 27, W) + L('M73 63V45M73 63L85 69', RED, 4) + C(73, 63, 3, RED), c: [BR, INK], w: 6 },
  を: { tone: 'sky', b: C(54, 2, 11, '#F0B98D') + P('M44 -2C44 -12 64 -12 65 0C58 -4 50 -4 44 -2Z', BR) + sea(84, '#8FD0F0', '#5DB6E3') + `<g class="pop">${P('M76 -6H112C117 -6 120 -3 120 2V8C120 13 117 16 112 16H92L84 23L83 16H76C71 16 68 13 68 8V2C68 -3 71 -6 76 -6Z', W)}${T('oh!', 94, 11, 15, INK)}</g>`, c: [INK, INK, '#2F5D8A'], w: 6 },
  ん: { tone: 'peach', c: [BL], b: T('n', 62, 98, 128, BL, 'opacity=".22"') },
  っ: { tone: 'rose', b: `<g class="pop">${C(54, 22, 20, RED)}${R(45.500, 12, 6, 20, W, 2)}${R(56.500, 12, 6, 20, W, 2)}</g>`, c: [INK], w: 7 },
};
/* The marks that change a sound. With two marks the throat buzzes, like the bee. The circle is a bubble that pops: p. */
const PLAIN = 'かきくけこさしすせそたちつてとはひふへほはひふへほ', MARK = 'がぎぐげござじずぜぞだぢづでどばびぶべぼぱぴぷぺぽ', ROWS: Tone[] = ['sand', 'mint', 'peach', 'lilac', 'sky'];
const bee = (x: number, y: number, r: number) => `<g transform="translate(${x} ${y}) rotate(${r})">${E(-1, -8, 5, 7, W, 'opacity=".9" transform="rotate(-24)"') + E(6, -8, 5, 7, W, 'opacity=".9" transform="rotate(18)"') + E(2, 0, 11, 7, YE) + L('M-2 -6V6M4 -6.400V6.400', INK, 2.6) + C(10.5, -1, 1.3, INK)}</g>`;
/** Where a stroke starts. */
const startOf = (d: string) => (d.match(/^M\s*(-?[\d.]+)[ ,](-?[\d.]+)/) ?? ['', '80', '16']).slice(1).map(Number);
function marked(k: string): Trick | null {
  const i = MARK.indexOf(k); if (i < 0) return null;
  const all = strokesOf(k), pop = i >= 20, own = all.length - (pop ? 1 : 2), [x, y] = startOf(all[own] ?? '');
  const sum = `<g class="pop">${R(40, 104, 82, 22, 'var(--raise)', 11)}<text x="81" y="120" text-anchor="middle" font-family="Fredoka,Nunito,sans-serif" font-size="14" font-weight="700" fill="var(--fg)">${kanaOf(PLAIN[i]).r} → <tspan fill="var(--rk)">${kanaOf(k).r}</tspan></text></g>`;
  return { tone: ROWS[Math.floor(i / 5)], c: all.map((_, j) => (j < own ? INK : RED)), w: 7,
    b: pop ? C(x, y - 7, 16, W, 'opacity=".6"') + L(`M${x + 15} ${y - 20}L${x + 20} ${y - 26}M${x - 15} ${y - 20}L${x - 20} ${y - 26}M${x + 20} ${y + 2}L${x + 27} ${y + 5}`, RED, 3, 'class="pop"') : '',
    f: (pop ? '' : `<g class="buzz">${bee(26, 112, -10)}</g>`) + sum };
}
/** A small ゃ ゅ ょ tucks in beside the letter before it. */
function tucked(k: string): Trick | null {
  const i = 'ゃゅょ'.indexOf(k); if (i < 0) return null;
  return { tone: ROWS[i], c: [], b: `<g opacity=".3">${glyph(`き${k}`, 7)}</g><g color="${RED}" transform="translate(43 15) scale(.72)">${glyph(k, 10, 'pop')}</g>` + P('M6 100Q54 122 104 100', 'none', RED, 4, 'class="draw1"') };
}
/** Two letters said as one: a single line under both. */
const joined = (k: string): Trick | null => ([...k].length === 2 ? { tone: ROWS['ゃゅょ'.indexOf(k[1]) + 1] ?? 'mint', c: [], b: glyph(k, 7) + P('M6 100Q54 122 104 100', 'none', RED, 4.5, 'class="draw1"') } : null);
/** The picture for a letter, or null when it has none yet (the lesson then shows the words of the hook on their own). */
export function trick(k: string): { tone: Tone; svg: string } | null {
  const x = TRICKS[k] ?? KATA[k] ?? tucked(k) ?? marked(k) ?? joined(k); if (!x) return null;
  const line = (cs: (string | undefined)[], w: number) => strokesOf(k).map((d, i) => (cs[i] ? `<path d="${d}" stroke="${cs[i] === INK ? 'var(--fg)' : cs[i]}" stroke-width="${w}"/>` : '')).join('');
  const w = x.w ?? 7;
  return { tone: x.tone, svg: svg(`${x.b ?? ''}<g fill="none" stroke-linecap="round" stroke-linejoin="round">${x.o ? line(x.o, w + 3.4) : ''}${line(x.c ?? [], w)}</g>${x.f ?? ''}`, 141, 141).replace('viewBox="0 0 141 141"', 'viewBox="-16 -13 141 141" preserveAspectRatio="xMidYMid slice"') };
}
