/** Things and places, drawn as simply as the people: rounded boxes, circles, a few flat bright colours, no outlines, and a flat pill for a shadow.
 * Word pictures are 300 x 300 with two states: at rest, and after you say the word (the class "go"). */
import { P, C, E, R, G, M } from '../look/kit';
import { fi, fo, L } from '../look/pieces';
import type { WordArt } from '../look/art';

const W = '#FFFFFF', CRM = '#FFF1D4', RED = '#F2543D', RD = '#CB3A29', YEL = '#FFC93C', YD = '#E9A61F', TEAL = '#1FA39A', TD = '#157C78', GRN = '#4DB56A', GD = '#37935A', BLU = '#3D7BF0', BD = '#2A59BD', WOOD = '#B9763F', WD = '#8F5628', NAVY = '#33406F';
const pill = (x: number, w: number, y = 258) => R(x, y, w, 20, '#2A2027', 10, 'opacity=".15"');
/** A shape with every corner rounded: the same colour drawn round its edge. */
const soft = (d: string, c: string, w = 16, ex = '') => P(d, c, c, w, ex);
const puffs = (x: number, y: number) => fi(C(x, y, 13, W) + C(x + 20, y - 24, 17, W) + C(x + 50, y - 46, 12, W), .25);

/** Someone of the cozy cast inside a picture (look/who.ts puts them there). */
const man = (key: string, pose: string, x: number, y: number, w: number) => `<g data-fig="${key},${pose},${x},${y},${w}"></g>`;
export const WORDS1: Record<string, WordArt> = {
  ie: { tone: 'sky', does: 'open the door', s: pill(34, 236) + R(196, 62, 32, 70, WD, 10) + puffs(214, 40) + R(64, 122, 172, 146, CRM, 18) + R(64, 122, 46, 146, '#F3DCAF', 18) + soft('M46 134L150 54L254 134Z', RED, 22) + soft('M46 134L150 54L128 134Z', RD, 22)
    + R(86, 164, 50, 46, NAVY, 14) + fi(R(86, 164, 50, 46, YEL, 14)) + L('M111 166V208M88 187H134', CRM, 5) + R(158, 172, 54, 96, WD, 20) + fi(R(158, 172, 54, 96, YEL, 20)) + M(R(158, 172, 54, 96, TEAL, 20) + C(199, 224, 5, YEL), 'none', 'scaleX(.3)', '158px 220px')
    + C(48, 246, 20, GRN) + C(26, 252, 14, GD) + C(254, 250, 16, GD) },
  ao: { tone: 'sand', does: 'paint it blue', s: pill(26, 248)
    + `<g fill="none" stroke-linecap="round"><path class="brushed" pathLength="100" d="M66 182C62 66 214 40 240 158" stroke="${BLU}" stroke-width="50"/><path class="brushed" pathLength="100" d="M56 168C64 74 188 50 228 128" stroke="#7FA8F8" stroke-width="8"/></g>`
    + R(34, 172, 104, 94, W, 18) + R(34, 172, 34, 94, '#DCE5F5', 18) + R(34, 200, 104, 40, BLU, 0) + R(28, 160, 116, 26, BD, 13) + E(86, 170, 48, 8, BLU) + P('M52 176V206Q52 216 60 216T68 206V190Q68 184 74 184T80 190V196', 'none', BLU, 13) + L('M36 172C34 118 138 118 136 172', NAVY, 6, 'opacity=".9"')
    + M(G(R(-13, -112, 26, 96, YEL, 13) + R(-20, -26, 40, 22, NAVY, 8) + soft('M-14 0H14L8 26Q0 40 -8 26Z', BD, 10)), 'translate(196px,206px) rotate(28deg)', 'translate(238px,184px) rotate(-10deg)', '0 0') },
  aka: { tone: 'mint', does: 'paint it red', s: pill(40, 220) + R(48, 34, 204, 216, W, 26) + R(48, 34, 30, 216, '#E2EEE8', 15)
    + M(R(74, 46, 152, 184, RED, 24), 'scaleY(.2)', 'none', '150px 46px') + fi(R(92, 218, 18, 26, RED, 9) + R(160, 216, 22, 38, RED, 11), .5)
    + M(G(R(-88, -20, 176, 44, RD, 22) + R(-74, -12, 120, 9, '#FF8C78', 5) + L('M88 2H108V52H8V74', NAVY, 9) + R(-10, 70, 36, 66, YEL, 18)), 'translate(142px,62px)', 'translate(142px,192px)', '0 0') },
  eki: { tone: 'sky', g: '#8B7F96', does: 'bring in the train', s: R(-1200, 206, 2700, 460, '#8B7F96') + R(-1200, 196, 2700, 24, '#E6D3AE') + R(-1200, 214, 2700, 8, YEL)
    + R(52, 84, 196, 118, CRM, 18) + R(52, 84, 44, 118, '#F3DCAF', 18) + soft('M46 92L84 50H216L254 92Z', NAVY, 20) + C(150, 72, 27, W) + L('M150 58V72L160 78', NAVY, 6) + R(76, 118, 40, 40, '#8FD6EE', 12) + R(184, 118, 40, 40, '#8FD6EE', 12) + R(128, 118, 44, 80, WD, 18)
    + M(R(8, 142, 420, 112, W, 40) + P('M8 208H428V214Q428 254 388 254H48Q8 254 8 214Z', GRN) + R(8, 200, 420, 10, YEL) + P('M48 158H78V192H22Q24 158 48 158Z', NAVY) + R(94, 158, 48, 34, NAVY, 11) + R(210, 158, 48, 34, NAVY, 11) + R(156, 152, 42, 94, '#DDE6EE', 13) + R(164, 160, 26, 32, NAVY, 9) + C(28, 226, 8, YEL) + C(70, 256, 13, NAVY) + C(112, 256, 13, NAVY) + C(236, 256, 13, NAVY), 'translate(330px,0)', 'none', '0 0') },
  kao: { tone: 'peach', does: 'wake it up', s: pill(74, 160, 268) + R(122, 214, 58, 60, '#E8A877', 20) + R(72, 62, 160, 176, '#FFD0A8', 66) + C(78, 162, 19, '#FFD0A8') + C(78, 162, 9, '#E8A877')
    + soft('M74 142C58 72 98 36 156 36C218 36 246 70 236 104C196 114 158 108 132 88C126 108 114 116 106 118C104 132 98 142 90 146Z', TD, 12) + soft('M206 40C232 26 258 42 246 62C240 72 222 70 214 62Z', TEAL, 10)
    + fo(L('M128 154Q140 164 152 154M192 154Q204 164 216 154', '#2A2027', 7) + L('M170 208Q180 212 190 208', '#7E2B35', 7)) + fi(C(142, 152, 20, W) + C(204, 152, 20, W) + C(147, 152, 11, '#2A2027') + C(209, 152, 11, '#2A2027') + C(151, 147, 4, W) + C(213, 147, 4, W) + soft('M150 196H212C210 224 156 226 150 196Z', '#7E2B35', 6) + soft('M154 197H208V202H154Z', W, 4) + E(182, 214, 13, 6, '#F26D6D'))
    + M(L('M122 126Q138 116 154 122M190 122Q206 114 220 124', '#157C78', 8), 'translate(0,8px)', 'none') + soft('M176 162Q190 176 184 184Q176 188 168 182', '#F2A578', 6) },
  ike: { tone: 'mint', does: 'make the fish jump', s: R(16, 176, 268, 96, '#C79A62', 48) + R(16, 172, 268, 88, '#E3BE85', 44) + R(30, 182, 240, 68, '#35B5C9', 34) + R(44, 190, 150, 9, '#8FE0EA', 5) + `<g>${E(78, 226, 34, 13, GRN)}${P('M78 226L104 212L112 226Z', '#35B5C9')}${E(224, 232, 24, 9, GD)}</g>` + G(Array.from({ length: 5 }, (_, i) => E(0, -8, 6, 10, '#FF8FA8', `transform="rotate(${72 * i})"`)).join('') + C(0, 0, 5, YEL), 'translate(68 218)')
    + L('M250 186C250 150 258 130 262 116M266 190C266 168 274 156 282 146', GD, 7) + R(254, 88, 15, 40, WOOD, 8) + R(275, 122, 13, 32, WOOD, 7)
    + fi(R(110, 212, 84, 9, W, 5) + R(130, 228, 44, 8, W, 4) + C(108, 176, 8, W) + C(196, 172, 9, W) + C(180, 150, 6, W), .4)
    + M(G(soft('M88 2L118 -22V26Z', RD, 12) + R(-8, -30, 106, 60, RED, 30) + P('M34 -30H66Q74 0 60 30H40Q24 0 34 -30Z', W) + C(12, -6, 9, W) + C(10, -6, 5, '#2A2027') + soft('M40 22L58 40L62 22Z', RD, 6), 'translate(104 100) rotate(-28)'), 'translate(20px,130px) scale(.12)', 'none', '150px 100px') },
  hai: { tone: 'mint', does: 'mark it right', s: pill(72, 156, 262) + R(48, 34, 204, 220, W, 36) + C(150, 144, 62, 'none', 'stroke="#E3EFE8" stroke-width="24"') + `<circle class="ring" cx="150" cy="144" r="62" fill="none" stroke="${RED}" stroke-width="24" stroke-linecap="round" pathLength="100" transform="rotate(-90 150 144)"/>` },
  iie: { tone: 'lilac', does: 'mark it wrong', s: pill(72, 156, 262) + R(48, 34, 204, 220, W, 36) + L('M100 94L200 194M200 94L100 194', '#E9E3F6', 24) + `<path class="ring" d="M100 94L200 194" fill="none" stroke="${BLU}" stroke-width="24" stroke-linecap="round" pathLength="100"/><path class="ring two" d="M200 94L100 194" fill="none" stroke="${BLU}" stroke-width="24" stroke-linecap="round" pathLength="100"/>` },
  watashi: { tone: 'peach', does: 'get a wave', s: man('mika', 'bust', 34, 62, 236) },
  gakusei: { tone: 'sky', does: 'get a wave', s: man('student', 'bust', 20, 56, 236) + R(196, 262, 92, 20, RED, 7) + R(204, 243, 80, 20, YEL, 7) + R(198, 224, 76, 20, TEAL, 7) },
  sensei: { tone: 'mint', does: 'get a wave', s: R(18, 34, 176, 128, WOOD, 16) + R(28, 44, 156, 108, '#2E7D65', 9) + `<text x="88" y="106" text-anchor="middle" font-family="var(--jp)" font-size="46" font-weight="700" fill="#EAF7EF">あか</text>` + man('kato', 'bust', 84, 92, 206) },
  hito: { tone: 'sand', does: 'get a wave', s: man('ryo', 'bust', 30, 56, 240) },
  te: { tone: 'sand', does: 'open it', s: [[92, 34, -13], [127, 16, -4], [162, 18, 5], [195, 40, 15]].map(([x, y, r]) => G(M(R(-17, y - 150, 34, 140, '#FFCFA3', 17), 'scaleY(.36)', 'none', '0 -8px'), `translate(${x} 168) rotate(${r})`)).join('') + R(72, 142, 146, 112, '#FFCFA3', 44) + fi(R(210, 136, 36, 92, '#F5BC8B', 18, 'transform="rotate(38 228 214)"')) + R(100, 216, 92, 100, '#FFCFA3', 26) + R(88, 262, 116, 60, BLU, 16) + fi(L('M104 196Q132 182 162 200', '#EDAE7D', 6)) + fo(R(112, 176, 100, 34, '#F5BC8B', 17)) },
  inu: { tone: 'sand', does: 'make it wag', s: pill(46, 204, 262) + M(L('M74 176C46 168 40 142 48 118', '#C98242', 20), 'rotate(28deg)', 'none', '78px 176px', 'wag') + R(66, 148, 140, 78, '#DB9450', 36) + R(74, 190, 30, 82, '#DB9450', 15) + R(110, 196, 26, 74, '#BC7638', 13) + R(148, 196, 26, 74, '#BC7638', 13) + R(174, 186, 30, 86, '#DB9450', 15)
    + M(R(170, 142, 46, 16, RED, 8) + R(154, 58, 92, 92, '#DB9450', 40) + R(208, 96, 66, 48, '#FFE6C7', 23) + E(266, 106, 11, 9, '#2A2027') + C(214, 90, 10, W) + C(217, 91, 5.5, '#2A2027') + R(146, 58, 34, 80, '#8F5628', 17, 'transform="rotate(8 163 60)"') + L('M232 132Q242 138 252 132', '#7E4A22', 5) + fi(R(232, 133, 20, 27, '#F2728A', 10)), 'rotate(10deg)', 'none', '190px 152px') + fi(C(262, 252, 19, TEAL) + L('M246 246Q262 256 278 246', '#BFEDE8', 5), .2) },
};

const tile = (bg: string, s: string) => { const id = `cz${tile.n++}`; return `<svg viewBox="0 0 100 100" aria-hidden="true"><clipPath id="${id}"><rect width="100" height="100" rx="26"/></clipPath><g clip-path="url(#${id})"><rect width="100" height="100" fill="${bg}"/>${s}</g></svg>`; };
tile.n = 0;
const land = (a: string, b: string) => R(-20, 68, 90, 70, a, 35) + R(28, 74, 100, 60, b, 30);
/** The moment a phrase belongs to, as a small square. */
export const MOMENT: Record<string, () => string> = {
  ohayo: () => tile('#FFD9AE', C(50, 60, 34, '#FFC585') + C(50, 60, 24, '#FF9F45') + land('#8CC98A', '#5FB277')),
  konnichiwa: () => tile('#A9E1F5', C(50, 34, 27, '#FFE58F') + C(50, 34, 19, YEL) + R(8, 46, 34, 12, W, 6) + R(66, 24, 30, 11, W, 6) + land('#8CD37C', '#55B567')),
  konbanwa: () => tile('#3E3F80', C(56, 34, 21, '#FFEDB3') + C(46, 28, 19, '#3E3F80') + C(20, 24, 3, '#FFEDB3') + C(84, 54, 3, '#FFEDB3') + C(26, 52, 2.5, '#FFEDB3') + land('#5A66A8', '#48548F') + R(58, 78, 9, 9, YEL, 3) + R(72, 78, 9, 9, YEL, 3)),
  arigato: () => tile('#FFD3CC', R(18, 82, 64, 8, '#2A2027', 4, 'opacity=".14"') + R(24, 44, 52, 42, RED, 9) + R(24, 44, 15, 42, RD, 8) + R(18, 36, 64, 16, '#FF7A64', 8) + R(44, 36, 12, 50, YEL, 2) + E(38, 27, 13, 9, YEL, 'transform="rotate(24 38 27)"') + E(62, 27, 13, 9, YD, 'transform="rotate(-24 62 27)"') + C(50, 32, 6, '#FFE08A')),
  hajimemashite: () => tile('#D8CBF5', R(12, 58, 34, 50, BLU, 15) + C(29, 44, 14, '#FFD0A8') + P('M14 44Q14 28 30 28T44 42Q32 42 28 36Q24 44 14 44Z', NAVY) + R(54, 58, 34, 50, RED, 15) + C(71, 44, 14, '#E8B083') + P('M86 44Q86 28 70 28T56 42Q68 42 72 36Q76 44 86 44Z', '#5A2E4C') + R(34, 8, 32, 17, W, 8) + P('M44 22H54L49 31Z', W) + C(42, 16.5, 2.4, NAVY) + C(50, 16.5, 2.4, NAVY) + C(58, 16.5, 2.4, NAVY)),
  yoroshiku: () => tile('#FFE0A3', L('M34 -4L46 26M66 -4L54 26', BLU, 7) + R(18, 26, 64, 52, W, 10) + P('M18 42V36Q18 26 28 26H72Q82 26 82 36V42Z', RED) + C(36, 55, 7, '#FFD0A8') + P('M25 73Q25 64 36 64T47 73Z', TEAL) + L('M55 55H72M55 66H67', '#C9BBA6', 5)),
  sumimasen: () => tile('#CFEBC9', R(14, 76, 72, 10, WD, 5) + P('M24 72Q24 38 50 38T76 72Z', YEL, YEL, 5) + P('M24 72Q24 38 44 39Q34 50 36 72Z', YD, YD, 5) + C(50, 32, 6.5, YD) + L('M20 34L11 27M28 23L23 13M80 34L89 27M72 23L77 13', RED, 5.5)),
};
/** A present, with or without its ribbon. */
export const gift = (ribbon: boolean) => `<svg viewBox="0 0 160 150" aria-hidden="true">${R(20, 128, 120, 14, '#2A2027', 7, 'opacity=".14"')}${R(28, 60, 104, 76, BLU, 16)}${R(28, 60, 32, 76, BD, 16)}${R(18, 46, 124, 28, '#6A9BFA', 13)}${ribbon ? `<g class="pop">${R(69, 46, 22, 90, YEL)}${E(56, 30, 25, 16, YEL, 'transform="rotate(22 56 30)"')}${E(104, 30, 25, 16, YD, 'transform="rotate(-22 104 30)"')}${C(80, 40, 11, '#FFE08A')}</g>` : ''}</svg>`;
