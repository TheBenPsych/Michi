/** What the patterns of chapters 4 to 6 look like at work. See grammar.ts for how they are shown. */
import { P, C, R, E as El, G, M } from './kit';
import { INK, W, RED, RD, DB, BL, YE, GR, FLOOR, shade, fo } from './pieces';
import { who } from './who';
import type { Show } from './grammar';

const jp = (x: number, y: number, s: string, z: number, c = INK) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="var(--jp)" font-size="${z}" font-weight="700" fill="${c}">${s}</text>`;
const fi = (s: string, d = 0) => `<g class="fi" style="--t:${d}s">${s}</g>`;
const L = (d: string, c: string, w = 6, ex = '') => P(d, 'none', c, w, ex);
/** One pencil, standing up. */
const pencil = (x: number, c: string) => R(x, 74, 11, 118, c, 1) + P(`M${x} 74L${x + 5.5} 52L${x + 11} 74Z`, '#F6D9B0') + P(`M${x + 3} 62L${x + 5.5} 52L${x + 8} 62Z`, INK) + R(x, 184, 11, 8, '#5F7482', 1);
/** Ten pencils with a band round them: five in front, five behind. */
const ten = (x: number) => G([0, 1, 2, 3, 4].map((i) => G(pencil(6 + i * 11.5, '#D99A1C'), 'translate(5.500 -14)')).join('') + [0, 1, 2, 3, 4].map((i) => pencil(i * 11.5 + 2, YE)).join('') + R(-1, 126, 66, 15, RED, 4), `translate(${x} 0)`);
const tag = (x: number, y: number, s: string, w = 58) => G(R(-w / 2, -24, w, 48, RED, 12) + jp(0, 12, s, 32, W), `translate(${x} ${y})`);

export const SHOW46: Record<string, Show> = {
  num: { tone: 'sand', act: 'Add more pencils', from: [[['じゅう', 'jū']], 'One bundle is ten.'], to: ['n_35', [], '35: three tens and five'],
    pic: El(40, 200, 44, 8, INK, 'opacity=".12"') + fi(El(182, 200, 116, 8, INK, 'opacity=".12"')) + ten(6) + fo(jp(38, 246, 'じゅう', 24, 'var(--fg)')) + `<g class="fi">${M(ten(78), 'translate(60px,0)', 'none') + M(ten(150), 'translate(80px,0)', 'none')}</g>` + fi([0, 1, 2, 3, 4].map((i) => pencil(228 + i * 14, BL)).join(''), .35) + fi(L('M10 216H212', 'var(--fg)', 4) + L('M230 216H294', 'var(--fg)', 4) + jp(110, 250, 'さん じゅう', 26, 'var(--fg)') + jp(262, 250, 'ご', 26, 'var(--fg)'), .5) },
  sai: { tone: 'rose', act: 'Light the candles', from: [[['にじゅうご', 'nijūgo']], '25'], to: ['s_25sai', [1], 'I’m 25.'],
    pic: shade(270, 136) + El(150, 262, 136, 14, W) + P('M42 176H258V252C258 262 42 262 42 252Z', '#F9DDB0') + P('M42 206H258V222H42Z', RED) + P('M42 176C42 160 258 160 258 176V190C246 204 232 204 222 190C212 204 196 204 186 190C176 204 160 204 150 190C140 204 124 204 114 190C104 204 88 204 78 190C68 204 54 204 42 190Z', W)
      + `<g font-family="Fredoka,Nunito,sans-serif" font-size="96" font-weight="700" text-anchor="middle" stroke="${W}" stroke-width="9" paint-order="stroke" stroke-linejoin="round"><text x="112" y="162" fill="${BL}">2</text><text x="184" y="162" fill="${GR}">5</text></g>` + L('M112 84V72M184 84V72', INK, 5)
      + fi([112, 184].map((x) => C(x, 48, 27, '#FFE9A8', 'opacity=".7"') + P(`M${x} 22C${x + 14} 42 ${x + 15} 50 ${x + 13} 58A13 13 0 0 1 ${x - 13} 58C${x - 15} 50 ${x - 12} 38 ${x} 22Z`, '#F2934B') + P(`M${x} 44C${x + 6} 52 ${x + 6} 56 ${x + 5} 60A6 6 0 0 1 ${x - 5} 60C${x - 6} 56 ${x - 6} 52 ${x} 44Z`, YE)).join('')) + `<g class="fi">${M(L('M252 184V120', DB, 6) + tag(252, 108, 'さい', 80), 'translate(0,-70px)', 'none')}</g>` },
  ji: { tone: 'sky', act: 'Move the hand to three', from: [[['さん', 'san']], 'three'], to: ['s_3ji', [1], 'It’s three o’clock.'],
    pic: shade(284, 90) + P('M88 250L70 280M212 250L230 280', 'none', DB, 13) + C(150, 150, 120, RED) + C(150, 150, 100, W) + Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6; return L(`M${(150 + 82 * Math.sin(a)).toFixed(1)} ${(150 - 82 * Math.cos(a)).toFixed(1)}L${(150 + 90 * Math.sin(a)).toFixed(1)} ${(150 - 90 * Math.cos(a)).toFixed(1)}`, '#C9BFAE', 6); }).join('')
      + `<text x="206" y="162" text-anchor="middle" font-family="Fredoka,Nunito,sans-serif" font-size="34" font-weight="700" fill="${INK}">3</text>` + L('M150 150V82', INK, 8) + M(L('M150 150V104', RED, 12), 'none', 'rotate(90deg)', '150px 150px') + C(150, 150, 9, INK)
      + `<g class="fi">${M(tag(256, 62, 'じ', 62), 'translate(20px,-50px)', 'none')}</g>` },
  long: { tone: 'mint', act: 'Stretch the か', from: [[['か', 'ka']], 'A short か. One beat.'], to: ['okaasan', [0], 'mother. The か is held for two beats.'],
    pic: shade(238, 130) + `<g class="fi">${M([0, 1, 2, 3, 4, 5, 6].map((i) => P(`M${92 + i * 17} 92L${100.5 + i * 17} 104V212L${92 + i * 17} 224Z`, '#C8412D') + P(`M${109 + i * 17} 92L${100.5 + i * 17} 104V212L${109 + i * 17} 224Z`, RED)).join(''), 'scaleX(.1)', 'none', '92px 150px')}</g>` + R(16, 86, 78, 144, DB, 12) + R(26, 96, 58, 124, '#F2D9A8', 6) + jp(55, 176, 'か', 50)
      + M(R(206, 86, 78, 144, DB, 12) + R(216, 96, 58, 124, '#F2D9A8', 6) + fi(jp(245, 176, 'あ', 50, RD)), 'translate(-112px,0)', 'none') + C(55, 54, 13, INK) + fi(C(245, 54, 13, RED) + L('M80 54H220', RED, 6), .3) },
  no: { tone: 'peach', act: 'Tie them together', from: [[['わたし', 'watashi'], ['かばん', 'kaban']], 'I, bag. Whose bag is it?'], to: ['s_watashino', [1], 'It’s my bag.'],
    pic: FLOOR + who('mika', 78, 262, 216) + G(P('M22 26C22 -10 84 -10 84 26', 'none', DB, 9) + R(0, 26, 106, 82, BL, 14) + P('M0 40C0 30 6 26 14 26H92C100 26 106 30 106 40V60C80 74 26 74 0 60Z', '#2A5C9E') + R(43, 58, 20, 20, YE, 4), 'translate(182 154)') + `<g class="fi">${L('M112 176C130 126 196 118 230 150', RED, 6)}${M(tag(166, 116, 'の'), 'translate(0,-70px)', 'none')}</g>` },
};
