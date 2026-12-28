/** What the patterns of chapters 7 and 8 look like at work. See grammar.ts for how they are shown. */
import { P, C, R, E as El, G, M } from './kit';
import { INK, W, RED, RD, DB, BL, YE, GR, GL, FLOOR, shade } from './pieces';
import { who } from './who';
import type { Show } from './grammar';

const jp = (x: number, y: number, s: string, z: number, c = INK) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="var(--jp)" font-size="${z}" font-weight="700" fill="${c}">${s}</text>`;
const tag = (x: number, y: number, s: string, tip: string) => G(P(tip, RED) + R(-46, -24, 92, 48, RED, 12) + jp(0, 11, s, 32, W), `translate(${x} ${y}) scale(.85)`);
const cake = P('M0 0L44 -20V8L0 28Z', '#F9DDB0') + P('M0 0L44 -20L58 -12L22 6Z', W) + P('M0 0L22 6V32L0 28Z', '#F4C98A') + P('M22 6L58 -12V14L22 32Z', '#F9DDB0') + P('M22 16L58 -2V4L22 22Z', RED) + C(30, -14, 8, RD);

export const SHOW78: Record<string, Show> = {
  kata: { tone: 'sand', act: 'Turn the card over', from: [[['か', 'ka']], 'A hiragana letter you know.'], to: ['keeki', [0], 'cake, a word from English, in katakana'],
    pic: shade(276, 96) + M(R(50, 30, 200, 236, GR, 18) + R(62, 42, 176, 212, W, 10) + jp(150, 196, 'か', 140), 'none', 'scaleX(0)', '150px 150px', 'front') + M(R(50, 30, 200, 236, BL, 18) + R(62, 42, 176, 212, W, 10) + jp(150, 196, 'カ', 140), 'scaleX(0)', 'none', '150px 150px', 'back') },
  kore: { tone: 'sky', act: 'Point further away', from: [[['これ', 'kore']], 'this, right here by me'], to: ['s_are_eki', [0], 'That over there is the station.'],
    pic: R(-1200, 116, 2700, 200, GL) + P('M-60 128C60 96 220 100 360 128V300H-60Z', GL) + G(R(0, 0, 96, 46, '#FFF1D6') + P('M-10 2L48 -28L106 2Z', RD) + C(48, -8, 8, W) + R(38, 16, 20, 30, DB) + R(10, 14, 16, 16, '#A9DCEF', 2) + R(70, 14, 16, 16, '#A9DCEF', 2), 'translate(102 100)') + FLOOR
      + who('mika', 58, 262, 176) + who('aya', 242, 262, 176) + G(cake, 'translate(82 226) scale(.9)') + G(P('M0 0H38C38 20 32 30 19 30C6 30 0 20 0 0Z', BL) + El(19, 0, 19, 5, '#6B3A20') + P('M38 4C50 4 50 20 34 20', 'none', BL, 5), 'translate(168 226)')
      + tag(60, 58, 'これ', 'M-8 20H12L0 40Z') + `<g class="fi">${tag(242, 58, 'それ', 'M-8 20H12L4 40Z')}</g><g class="fi" style="--t:.5s">${tag(150, 26, 'あれ', 'M-8 20H12L2 42Z')}</g>` },
};
