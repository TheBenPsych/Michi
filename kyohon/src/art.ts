/** All drawings in the app: flat scenes in the Warm paper colours, hand-written SVG. No faces on objects or places. */
import type { Scene } from './data/content';

const INK = '#3A2E26', CREAM = '#FFF7E8', RED = '#B5482F', SLATE = '#5E6B7A', WOOD = '#8A6A45', GLASS = '#BFD6E6', GREEN = '#7FA487', LEAF = '#4C8A6A';
const svg = (label: string, body: string) => `<svg viewBox="0 0 280 160" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
const O = `stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;

/** A small house. x is the left wall, base is the ground line. */
const house = (x: number, base: number, w: number, hgt: number, roof: string, wall: string, lit = false) => {
  const win = lit ? '#F6D27A' : GLASS, r = hgt * 0.55;
  return `<g ${O}><path d="M${x} ${base}V${base - hgt}h${w}V${base}z" fill="${wall}"/>` +
    `<path d="M${x - 7} ${base - hgt}L${x + w / 2} ${base - hgt - r}L${x + w + 7} ${base - hgt}z" fill="${roof}"/>` +
    `<rect x="${x + w * 0.14}" y="${base - hgt * 0.62}" width="${w * 0.26}" height="${hgt * 0.62}" fill="${WOOD}"/>` +
    `<rect x="${x + w * 0.56}" y="${base - hgt * 0.72}" width="${w * 0.28}" height="${hgt * 0.34}" fill="${win}"/></g>`;
};
const pole = (x: number) => `<path d="M${x} 126V52M${x - 9} 60h18M${x - 7} 68h14" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/><path d="M0 64Q${x / 2} 76 ${x} 60M${x} 60Q${(x + 280) / 2} 76 280 58" stroke="${INK}" stroke-width="1" fill="none"/>`;
const road = `<rect y="126" width="280" height="34" fill="#D8CBB2"/><path d="M0 143h280" stroke="${CREAM}" stroke-width="2.5" stroke-dasharray="16 12"/><path d="M0 126h280" stroke="${INK}" stroke-width="2"/>`;
const hills = (a: string, b: string) => `<path d="M0 104Q60 74 130 100T280 90V160H0z" fill="${a}"/><path d="M0 116Q90 98 160 114T280 108V160H0z" fill="${b}"/>`;
const street = (lit = false) => house(18, 126, 50, 34, RED, CREAM, lit) + house(84, 126, 46, 42, SLATE, '#F3E3C7', lit) + pole(158) + house(206, 126, 52, 32, RED, CREAM, lit);

const swatch = (label: string, c: string, dark: string) => svg(label,
  `<rect width="280" height="160" fill="#F4ECDC"/><rect x="70" y="22" width="140" height="116" rx="8" fill="${CREAM}" ${O}/>` +
  `<rect x="84" y="36" width="112" height="70" rx="4" fill="${c}"/><path d="M92 46h40" stroke="#fff" stroke-opacity=".35" stroke-width="6" stroke-linecap="round"/>` +
  `<path d="M96 122h56" stroke="${dark}" stroke-width="5" stroke-linecap="round"/><path d="M162 122h22" stroke="${INK}" stroke-opacity=".25" stroke-width="5" stroke-linecap="round"/>`);

const person = (x: number, y: number, top: string, hair: string, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})" ${O}><path d="M-17 62c0-22 8-30 17-30s17 8 17 30z" fill="${top}"/><circle cx="0" cy="18" r="13" fill="#F1CFAE"/><path d="${hair}" fill="${INK}"/></g>`;
const HAIR_SHORT = 'M-13 18c-1-12 5-17 13-17s14 5 13 17c-4-7-8-9-13-9s-9 2-13 9z';
const HAIR_BACK = 'M-13 18a13 13 0 0 1 26 0c0 8-5 13-13 13s-13-5-13-13z';

/** A shop doorway with a short cloth curtain (noren) carrying a word. */
const norenSign = (label: string, text: string, cloth: string) => svg(label,
  `<rect width="280" height="160" fill="#E9DCC6"/><rect x="40" y="10" width="200" height="150" fill="#7A5A3C" stroke="${INK}" stroke-width="2"/><rect x="58" y="70" width="164" height="90" fill="#4A3B30"/>` +
  `<path d="M50 22h180" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>` +
  `<g ${O}><path d="M56 24h54v62h-54z" fill="${cloth}"/><path d="M113 24h54v62h-54z" fill="${cloth}"/><path d="M170 24h54v62h-54z" fill="${cloth}"/></g>` +
  `<text x="140" y="68" text-anchor="middle" font-size="40" font-family="Klee One,sans-serif" font-weight="700" fill="#FFF7E8" letter-spacing="30">${text}</text>`);
/** A number card: the digits, and the same number of dots below, so the picture shows the amount without any Japanese. */
const numCard = (n: number) => svg(`The number ${n}`, `<rect width="280" height="160" fill="#EEE9DD"/><rect x="70" y="14" width="140" height="132" rx="10" fill="#FFFDF8" ${O}/>` +
  `<text x="140" y="84" text-anchor="middle" font-size="58" font-family="Lexend,sans-serif" font-weight="600" fill="#2D2823">${n}</text>` +
  Array.from({ length: n }, (_, i) => `<circle cx="${140 - ((Math.min(n, 5) - 1) * 14) / 2 + (i % 5) * 14}" cy="${108 + Math.floor(i / 5) * 14}" r="5" fill="${RED}"/>`).join(''));

/** Where a red ball is, next to a table or a box: one picture for each position word. */
const TABLE = `<g ${O}><rect x="90" y="84" width="100" height="10" fill="${WOOD}"/><path d="M98 94v40M182 94v40" stroke-width="5" stroke="${WOOD}"/></g>`;
const BOX = (x = 110) => `<g ${O}><rect x="${x}" y="70" width="70" height="60" fill="#D9B88F"/><path d="M${x} 70l10-14h50l10 14" fill="#E9CDA4"/></g>`;
const ball = (x: number, y: number) => `<circle cx="${x}" cy="${y}" r="14" fill="${RED}" ${O}/><path d="M${x - 6} ${y - 6}a8 8 0 0 1 6-3" stroke="#fff" stroke-width="2" fill="none" opacity=".6"/>`;
const floor = `<rect width="280" height="160" fill="#EFE8DA"/><rect y="134" width="280" height="26" fill="#D8CBB2"/><path d="M0 134h280" stroke="${INK}" stroke-width="2"/>`;
const posScene = (label: string, body: string) => svg(label, floor + body);
/** A tear-off calendar page with the day in English, and a week strip with that day marked. */
const DAYN = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
const dayCard = (i: number) => svg(`A calendar page for ${['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'][i]}`,
  `<rect width="280" height="160" fill="#EEE9DD"/><g ${O}><rect x="80" y="10" width="120" height="104" rx="8" fill="#FFFDF8"/><rect x="80" y="10" width="120" height="28" rx="8" fill="${i > 4 ? RED : SLATE}"/></g>` +
  `<text x="140" y="88" text-anchor="middle" font-size="34" font-family="Lexend,sans-serif" font-weight="700" fill="${INK}">${DAYN[i]}</text>` +
  DAYN.map((_, j) => `<rect x="${42 + j * 28}" y="124" width="22" height="24" rx="4" fill="${j === i ? '#F2B23C' : '#E0D8C8'}" stroke="${INK}" stroke-width="${j === i ? 2 : 1}"/>`).join(''));
const kanjiTrio = (label: string, ks: string[], icons: string[]) => svg(label, `<rect width="280" height="160" fill="#EFE8DA"/>` +
  ks.map((k, i) => `<g ${O}><rect x="${22 + i * 84}" y="16" width="68" height="128" rx="8" fill="#FFFDF8"/></g>${icons[i].replace(/X/g, String(56 + i * 84))}<text x="${56 + i * 84}" y="128" text-anchor="middle" font-size="38" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">${k}</text>`).join(''));
export const SCENES = {
  morning: svg('A quiet street at sunrise',
    `<defs><linearGradient id="am" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F7C99A"/><stop offset="1" stop-color="#FBEBD0"/></linearGradient></defs>` +
    `<rect width="280" height="160" fill="url(#am)"/><circle cx="182" cy="98" r="46" fill="#F2A65A" opacity=".2"/><circle cx="182" cy="98" r="30" fill="#F2A65A"/>` +
    hills('#C9B48C', '#A9B08A') + street() + road),
  day: svg('The same street at midday',
    `<rect width="280" height="160" fill="#CFE6F2"/><circle cx="222" cy="34" r="17" fill="#F5CF6B"/>` +
    `<g fill="#fff" opacity=".9"><ellipse cx="62" cy="34" rx="26" ry="9"/><ellipse cx="82" cy="27" rx="17" ry="9"/><ellipse cx="150" cy="48" rx="20" ry="7"/></g>` +
    hills('#BFD3A6', '#9DBB8D') + street() + road),
  evening: svg('The same street after dark',
    `<defs><linearGradient id="pm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2F3566"/><stop offset="1" stop-color="#6A5A86"/></linearGradient></defs>` +
    `<rect width="280" height="160" fill="url(#pm)"/><path d="M228 22a17 17 0 1 0 14 27a14 14 0 0 1-14-27z" fill="#F6E7B0"/>` +
    `<g fill="#F6E7B0"><circle cx="40" cy="24" r="1.6"/><circle cx="96" cy="16" r="1.3"/><circle cx="150" cy="30" r="1.6"/><circle cx="188" cy="14" r="1.2"/><circle cx="70" cy="44" r="1.2"/></g>` +
    hills('#4A4A72', '#3E4466') + street(true) +
    `<rect y="126" width="280" height="34" fill="#55506E"/><path d="M0 143h280" stroke="#8D88A6" stroke-width="2.5" stroke-dasharray="16 12"/><path d="M0 126h280" stroke="${INK}" stroke-width="2"/>`),
  gift: svg('A wrapped present on a table',
    `<rect width="280" height="160" fill="#F6E3D3"/><rect y="118" width="280" height="42" fill="#D9B88F"/><path d="M0 118h280" stroke="${INK}" stroke-width="2"/>` +
    `<ellipse cx="140" cy="122" rx="62" ry="6" fill="${INK}" opacity=".12"/>` +
    `<g ${O}><rect x="92" y="64" width="96" height="56" rx="3" fill="${RED}"/><rect x="86" y="50" width="108" height="18" rx="3" fill="#C9583D"/>` +
    `<rect x="132" y="50" width="16" height="70" fill="${CREAM}"/><path d="M140 50c-8-18-34-16-26-2c4 6 16 4 26 2zM140 50c8-18 34-16 26-2c-4 6-16 4-26 2z" fill="${CREAM}"/></g>` +
    `<g stroke="${RED}" stroke-width="2.5" stroke-linecap="round" opacity=".7"><path d="M62 52l-10-6M58 70H46M218 52l10-6M222 70h12"/></g>`),
  excuse: svg('A customer raising a hand to a shop assistant who is facing the shelves',
    `<rect width="280" height="160" fill="#F1E6D2"/>` +
    `<g ${O}><path d="M150 30h112M150 62h112" stroke-width="3"/>` +
    `<rect x="160" y="14" width="12" height="16" fill="${GREEN}"/><rect x="180" y="10" width="10" height="20" fill="${RED}"/><rect x="198" y="16" width="14" height="14" fill="#E0B25C"/><rect x="224" y="12" width="10" height="18" fill="${SLATE}"/><rect x="242" y="16" width="12" height="14" fill="${GREEN}"/>` +
    `<rect x="158" y="46" width="14" height="16" fill="#E0B25C"/><rect x="238" y="42" width="12" height="20" fill="${RED}"/></g>` +
    person(206, 52, LEAF, HAIR_BACK) +
    `<g ${O}><rect x="120" y="108" width="160" height="52" fill="#C9A474"/><path d="M112 108h168" stroke-width="4"/></g>` +
    `<path d="M80 128C92 108 98 84 101 60" stroke="${INK}" stroke-width="15" stroke-linecap="round" fill="none"/><path d="M80 128C92 108 98 84 101 60" stroke="${RED}" stroke-width="11" stroke-linecap="round" fill="none"/>` +
    `<g ${O}><circle cx="102" cy="50" r="8" fill="#F1CFAE"/></g>` +
    person(64, 74, RED, HAIR_SHORT, 1.25) +
    `<g stroke="${RED}" stroke-width="2.5" stroke-linecap="round"><path d="M117 38l8-6M120 50h10M113 28l4-9"/></g>`),
  house: svg('A house with a garden',
    `<rect width="280" height="160" fill="#D9ECF2"/>` + hills('#BFD3A6', '#9DBB8D') +
    `<g ${O}><path d="M78 132V78h124v54z" fill="${CREAM}"/><path d="M64 80L140 34l76 46z" fill="${RED}"/><rect x="96" y="96" width="24" height="36" fill="${WOOD}"/><circle cx="115" cy="115" r="1.6" fill="${INK}"/>` +
    `<rect x="140" y="92" width="44" height="24" fill="${GLASS}"/><path d="M162 92v24M140 104h44"/><rect x="170" y="42" width="12" height="20" fill="${SLATE}"/></g>` +
    `<g ${O}><path d="M236 132v-22" stroke-width="4"/><circle cx="236" cy="96" r="18" fill="${LEAF}"/></g>` +
    `<rect y="132" width="280" height="28" fill="#A9C795"/><path d="M0 132h280" stroke="${INK}" stroke-width="2"/><path d="M97 133h22l10 27H87z" fill="#E6D7B8"/>`),
  blue: swatch('A paint sample card in blue', '#2F6FD0', '#2F6FD0'),
  red: swatch('A paint sample card in red', '#C8372D', '#C8372D'),
  station: svg('A train at a station platform',
    `<rect width="280" height="160" fill="#DCE9E4"/><path d="M0 66Q70 44 150 62T280 52V160H0z" fill="#B7D2BF"/>` +
    `<g ${O}><path d="M0 22h196l14 11H0z" fill="${SLATE}"/><path d="M40 33v84M152 33v84" stroke-width="3.5"/>` +
    `<path d="M100 54h158a12 12 0 0 1 12 12v50H100z" fill="${CREAM}"/><path d="M100 94h170v22H100z" fill="${LEAF}"/>` +
    `<rect x="112" y="64" width="28" height="20" rx="2" fill="${GLASS}"/><rect x="148" y="64" width="28" height="20" rx="2" fill="${GLASS}"/><rect x="184" y="64" width="28" height="20" rx="2" fill="${GLASS}"/>` +
    `<path d="M222 62h34a8 8 0 0 1 8 8v14h-42z" fill="${GLASS}"/><circle cx="262" cy="104" r="3" fill="#F6D27A"/></g>` +
    `<rect y="116" width="280" height="44" fill="#D8CBB2"/><path d="M0 123h280" stroke="#E9B03A" stroke-width="5"/><path d="M0 116h280" stroke="${INK}" stroke-width="2"/>`),
  face: svg('A person’s face',
    `<rect width="280" height="160" fill="#F6E3D3"/>` +
    `<g ${O}><path d="M84 160c0-30 24-44 56-44s56 14 56 44z" fill="${LEAF}"/><path d="M126 100h28v22a14 14 0 0 1-28 0z" fill="#E9C3A0"/>` +
    `<ellipse cx="140" cy="68" rx="40" ry="46" fill="#F1CFAE"/><path d="M100 70c-4-36 14-54 40-54s44 18 40 54c-6-18-16-28-26-32c-12 8-30 10-44 8c-6 6-8 14-10 24z" fill="${INK}"/>` +
    `<path d="M120 62q6-4 12 0M148 62q6-4 12 0" fill="none"/><circle cx="126" cy="72" r="3" fill="${INK}"/><circle cx="154" cy="72" r="3" fill="${INK}"/><path d="M140 74v12h-5" fill="none"/><path d="M128 97q12 8 24 0" fill="none"/></g>`),
  pond: svg('A garden pond with a fish and water lilies',
    `<rect width="280" height="160" fill="#DDEBC8"/><path d="M0 0h280v46Q200 62 140 50T0 54z" fill="#C7DDB0"/>` +
    `<g ${O}><ellipse cx="140" cy="98" rx="104" ry="44" fill="#9CCBE0"/><path d="M72 92q14-8 28 0M150 122q14-8 28 0" fill="none" stroke="#fff" stroke-width="2"/>` +
    `<path d="M150 88c14-12 34-10 44 0c-10 10-30 12-44 0zM150 88l-14-9v18z" fill="#EE8A3C"/><circle cx="184" cy="86" r="1.8" fill="${INK}"/>` +
    `<path d="M84 112a13 8 0 1 0 2 0l-1 8z" fill="${LEAF}"/><path d="M112 78a10 6 0 1 0 2 0l-1 6z" fill="${LEAF}"/><circle cx="96" cy="113" r="4" fill="#F4B6C0"/>` +
    `<ellipse cx="42" cy="118" rx="16" ry="10" fill="#B8AC98"/><ellipse cx="238" cy="80" rx="14" ry="9" fill="#B8AC98"/>` +
    `<path d="M236 70V38M244 72V46M228 72V50" stroke="${LEAF}" stroke-width="3"/><path d="M236 38v-8M244 46v-7M228 50v-6" stroke="${WOOD}" stroke-width="5"/></g>`),
  sign: svg('A station name sign that reads あおき',
    `<rect width="280" height="160" fill="#CFE0EA"/><path d="M0 118Q80 102 170 116T280 106V160H0z" fill="#B7D2BF"/>` +
    `<path d="M64 124v36M216 124v36" stroke="${SLATE}" stroke-width="7"/><rect x="26" y="28" width="228" height="98" rx="6" fill="#FFFDF8" ${O} stroke-width="2.5"/>` +
    `<text x="143" y="72" text-anchor="middle" font-size="36" font-family="Klee One,sans-serif" font-weight="700" fill="#2D2823" letter-spacing="6">あおき</text>` +
    `<rect x="27" y="84" width="226" height="9" fill="${LEAF}"/><text x="141" y="114" text-anchor="middle" font-size="13" font-family="Lexend,sans-serif" font-weight="700" fill="#2D2823" letter-spacing="3">AOKI</text>`),
  sushi: svg('Two pieces of sushi on a wooden board',
    `<rect width="280" height="160" fill="#F4E6D2"/><rect y="116" width="280" height="44" fill="#D9B88F"/><path d="M0 116h280" stroke="${INK}" stroke-width="2"/>` +
    `<g ${O}><rect x="56" y="92" width="168" height="26" rx="4" fill="#C79B62"/><path d="M76 118v12M204 118v12" stroke-width="5"/>` +
    `<rect x="78" y="70" width="52" height="24" rx="11" fill="#FFFDF5"/><path d="M74 74c10-14 50-14 60 0c-4 8-56 8-60 0z" fill="#F08A5D"/><path d="M90 66l6 8M106 64l4 9M120 66l2 8" stroke="#FBD3BF" stroke-width="2.5"/>` +
    `<rect x="150" y="70" width="52" height="24" rx="11" fill="#FFFDF5"/><path d="M146 74c10-14 50-14 60 0c-4 8-56 8-60 0z" fill="#E4574B"/><rect x="170" y="66" width="12" height="28" fill="#2F3A33"/></g>` +
    `<g ${O}><path d="M236 104q10-6 18 0q-8 6-18 0z" fill="#9BC27A"/></g>`),
  umbrella: svg('An open red umbrella in the rain',
    `<rect width="280" height="160" fill="#D6E2EA"/><g stroke="#8FA9BC" stroke-width="2" stroke-linecap="round"><path d="M30 20l-6 14M60 50l-6 14M220 26l-6 14M250 60l-6 14M40 100l-6 14M236 108l-6 14"/></g>` +
    `<g ${O}><path d="M70 82Q140 6 210 82q-12-8-23 0q-12-8-23 0q-12-8-24 0q-12-8-23 0q-12-8-23 0q-11-8-24 0z" fill="${RED}"/><path d="M140 30V82" fill="none"/>` +
    `<path d="M140 82v54q0 10 10 10t10-10" fill="none" stroke-width="4"/><path d="M140 22v-8" stroke-width="4"/></g>` +
    `<rect y="148" width="280" height="12" fill="#B9C9D4"/>`),
  chair: svg('A simple wooden chair',
    `<rect width="280" height="160" fill="#EFE6D6"/><rect y="132" width="280" height="28" fill="#D8C7A8"/><path d="M0 132h280" stroke="${INK}" stroke-width="2"/>` +
    `<g ${O} stroke-width="2.5"><path d="M112 30v108M168 30v108" stroke-width="7"/><rect x="108" y="28" width="64" height="12" rx="3" fill="${WOOD}"/><rect x="112" y="50" width="56" height="8" rx="2" fill="${WOOD}"/>` +
    `<path d="M102 92h86l-6 14H108z" fill="${WOOD}"/><path d="M110 106v34M180 106v34" stroke-width="7"/></g>` +
    `<path d="M112 30v108M168 30v108M110 106v34M180 106v34" stroke="${WOOD}" stroke-width="3" stroke-linecap="round"/>`),
  meet: svg('Two people bowing to each other',
    `<rect width="280" height="160" fill="#EAE3F0"/><rect y="136" width="280" height="24" fill="#D6CCE0"/><path d="M0 136h280" stroke="${INK}" stroke-width="2"/>` +
    `<g transform="rotate(12 84 136)">${person(84, 43, RED, HAIR_SHORT, 1.5)}</g><g transform="rotate(-12 196 136)">${person(196, 43, SLATE, HAIR_SHORT, 1.5)}</g>`),
  octopus: svg('An orange octopus',
    `<rect width="280" height="160" fill="#CFE6EE"/><path d="M0 132q40-8 80 0t80 0t80 0t40 0V160H0z" fill="#E8D9B5"/>` +
    `<g ${O}><path d="M108 96c-14 8-18 28-6 34M122 104c-6 12-8 26 2 34M140 106c0 12 0 24 8 30M158 104c6 12 10 24 2 32M172 96c14 8 18 26 6 32" fill="none" stroke="#E07A3F" stroke-width="10"/>` +
    `<path d="M108 96c-14 8-18 28-6 34M122 104c-6 12-8 26 2 34M140 106c0 12 0 24 8 30M158 104c6 12 10 24 2 32M172 96c14 8 18 26 6 32" fill="none"/>` +
    `<path d="M140 30c-30 0-44 22-40 50c2 18 18 28 40 28s38-10 40-28c4-28-10-50-40-50z" fill="#E07A3F"/>` +
    `<circle cx="126" cy="72" r="4" fill="${INK}"/><circle cx="154" cy="72" r="4" fill="${INK}"/><path d="M134 86q6 5 12 0" fill="none"/></g>` +
    `<g fill="#fff" opacity=".7"><circle cx="208" cy="40" r="5"/><circle cx="220" cy="24" r="3.5"/><circle cx="214" cy="12" r="2.5"/></g>`),
  mouth: svg('A smiling mouth',
    `<rect width="280" height="160" fill="#F6E3D3"/><ellipse cx="140" cy="80" rx="96" ry="58" fill="#F1CFAE"/>` +
    `<g ${O}><path d="M84 70q56 50 112 0q-56 14-112 0z" fill="#B84A4A"/><path d="M92 72q48 10 96 0v6q-48 10-96 0z" fill="#fff"/><path d="M84 70q28-14 56-4q28-10 56 4" fill="none" stroke-width="2.5"/></g>`),
  hand: svg('An open hand',
    `<rect width="280" height="160" fill="#E4EEE2"/>` +
    `<g ${O}><path d="M120 150v-40l-20-26c-6-8 4-16 12-10l12 12V34c0-10 14-10 14 0v40V24c0-10 14-10 14 0v50V32c0-10 14-10 14 0v46V46c0-10 14-10 14 0v58c0 26-14 46-38 46z" fill="#F1CFAE"/>` +
    `<path d="M138 74v-8M152 74v-8M166 78v-8" fill="none"/></g>`),
  desk: svg('A school desk with a book and a pencil',
    `<rect width="280" height="160" fill="#E8EEF2"/><rect x="20" y="14" width="240" height="56" rx="4" fill="#3F5B4C" stroke="${INK}" stroke-width="2"/><path d="M40 30h60M40 44h90M150 34q20-10 40 0" stroke="#E8EEF2" stroke-width="2" stroke-linecap="round" fill="none" opacity=".7"/>` +
    `<rect y="138" width="280" height="22" fill="#D3C6AD"/><path d="M0 138h280" stroke="${INK}" stroke-width="2"/>` +
    `<g ${O}><path d="M60 96h160l-8 12H68z" fill="#C79B62"/><path d="M72 108v32M208 108v32M92 108v26M188 108v26" stroke-width="5"/>` +
    `<path d="M96 96l6-12h40l2 12z" fill="${CREAM}"/><path d="M120 84v12" fill="none"/><path d="M160 92l40-8" stroke-width="5" stroke="#E0B25C"/></g>`),
  me: svg('A woman with her hand on her chest, talking about herself',
    `<rect width="280" height="160" fill="#F3E7D8"/><rect y="140" width="280" height="20" fill="#E3D3BC"/>` + person(140, 40, RED, HAIR_SHORT, 1.6) +
    `<path d="M164 138c4-18-2-30-18-34" stroke="${INK}" stroke-width="13" stroke-linecap="round" fill="none"/><path d="M164 138c4-18-2-30-18-34" stroke="#C9583D" stroke-width="9" stroke-linecap="round" fill="none"/>` +
    `<g ${O}><ellipse cx="143" cy="104" rx="9" ry="7" fill="#F1CFAE"/></g>`),
  student: svg('A student with a backpack and books',
    `<rect width="280" height="160" fill="#E2ECF4"/><rect y="136" width="280" height="24" fill="#C9D6CC"/><path d="M0 136h280" stroke="${INK}" stroke-width="2"/>` +
    `<g ${O}><rect x="150" y="72" width="34" height="44" rx="8" fill="#E0B25C"/></g>` + person(140, 44, '#3E6B9A', HAIR_SHORT, 1.4) +
    `<g ${O}><rect x="104" y="104" width="30" height="22" rx="2" fill="${LEAF}"/><rect x="108" y="98" width="30" height="8" rx="2" fill="${RED}"/></g>`),
  teacher: svg('A teacher at a blackboard',
    `<rect width="280" height="160" fill="#EFE8DA"/><rect x="24" y="16" width="160" height="88" rx="4" fill="#3F5B4C" stroke="${INK}" stroke-width="2"/>` +
    `<text x="104" y="74" text-anchor="middle" font-size="40" font-family="Klee One,sans-serif" font-weight="700" fill="#F3EDE0">あいう</text>` +
    `<rect y="136" width="280" height="24" fill="#D8C7A8"/><path d="M0 136h280" stroke="${INK}" stroke-width="2"/>` + person(214, 52, SLATE, HAIR_SHORT, 1.35) +
    `<path d="M196 104L172 74" stroke="${INK}" stroke-width="11" stroke-linecap="round"/><path d="M196 104L172 74" stroke="${SLATE}" stroke-width="7" stroke-linecap="round"/>`),
  noren: svg('A shop doorway with a short cloth curtain that reads すし',
    `<rect width="280" height="160" fill="#E9DCC6"/><rect x="40" y="10" width="200" height="150" fill="#7A5A3C" stroke="${INK}" stroke-width="2"/><rect x="58" y="70" width="164" height="90" fill="#4A3B30"/>` +
    `<path d="M50 22h180" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>` +
    `<g ${O}><path d="M56 24h54v62h-54z" fill="#2E4A6B"/><path d="M113 24h54v62h-54z" fill="#2E4A6B"/><path d="M170 24h54v62h-54z" fill="#2E4A6B"/></g>` +
    `<text x="140" y="68" text-anchor="middle" font-size="40" font-family="Klee One,sans-serif" font-weight="700" fill="#FFF7E8" letter-spacing="30">すし</text>`),
  cat: svg('A ginger cat sitting',
    `<rect width="280" height="160" fill="#F1E8DA"/><rect y="132" width="280" height="28" fill="#DCCDB4"/><path d="M0 132h280" stroke="${INK}" stroke-width="2"/>` +
    `<g ${O}><path d="M170 128c26 0 34-14 28-26" fill="none" stroke="#E39A4C" stroke-width="9"/><path d="M170 128c26 0 34-14 28-26" fill="none"/>` +
    `<path d="M112 132c-6-30 2-52 28-52s34 22 28 52z" fill="#E39A4C"/><path d="M110 64l4-24l14 14zM170 64l-4-24l-14 14z" fill="#E39A4C"/>` +
    `<ellipse cx="140" cy="68" rx="32" ry="26" fill="#E39A4C"/><path d="M126 112v20M154 112v20" fill="none"/>` +
    `<circle cx="128" cy="66" r="3.5" fill="${INK}"/><circle cx="152" cy="66" r="3.5" fill="${INK}"/><path d="M136 76l4 3l4-3" fill="none"/><path d="M106 76h-14M106 82l-12 4M174 76h14M174 82l12 4" fill="none" stroke-width="1.5"/></g>`),
  dog: svg('A brown dog sitting',
    `<rect width="280" height="160" fill="#E6EEDF"/><rect y="132" width="280" height="28" fill="#C8D6B8"/><path d="M0 132h280" stroke="${INK}" stroke-width="2"/>` +
    `<g ${O}><path d="M168 118q24-8 22-30" fill="none" stroke="#A8743F" stroke-width="8"/><path d="M168 118q24-8 22-30" fill="none"/>` +
    `<path d="M112 132c-4-34 6-52 28-52s32 18 28 52z" fill="#C08A52"/><ellipse cx="140" cy="64" rx="30" ry="26" fill="#C08A52"/>` +
    `<path d="M112 52c-12 2-14 28-4 34l8-10zM168 52c12 2 14 28 4 34l-8-10z" fill="#8E5E30"/><ellipse cx="140" cy="76" rx="14" ry="10" fill="#E8C9A0"/>` +
    `<circle cx="128" cy="60" r="3.5" fill="${INK}"/><circle cx="152" cy="60" r="3.5" fill="${INK}"/><ellipse cx="140" cy="72" rx="5" ry="3.5" fill="${INK}"/><path d="M126 112v20M154 112v20" fill="none"/></g>`),
  meat: svg('A piece of meat on a plate',
    `<rect width="280" height="160" fill="#F3E4D8"/><g ${O}><ellipse cx="140" cy="98" rx="96" ry="34" fill="#FFFDF5"/><ellipse cx="140" cy="96" rx="76" ry="24" fill="none" stroke-width="1.5"/>` +
    `<path d="M92 92c0-22 34-30 60-26s34 14 32 26s-20 20-48 20s-44-6-44-20z" fill="#B8503A"/><path d="M102 92c4-14 30-20 52-16" fill="none" stroke="#F4D6C4" stroke-width="5"/>` +
    `<path d="M108 100c12 6 40 8 62 0" fill="none" stroke="#F4D6C4" stroke-width="3"/><circle cx="208" cy="90" r="7" fill="${LEAF}"/><circle cx="198" cy="100" r="6" fill="#7FA487"/></g>`),
  crab: svg('A red crab on the sand',
    `<rect width="280" height="160" fill="#D4E8EE"/><path d="M0 110q70-10 140 0t140 0V160H0z" fill="#EAD9B4"/>` +
    `<g ${O}><path d="M100 104l-26 18M100 112l-22 24M180 104l26 18M180 112l22 24" fill="none" stroke-width="4"/>` +
    `<path d="M104 86l-26-26M176 86l26-26" fill="none" stroke-width="5"/><path d="M64 46c-10 6-8 20 4 22l10-8l-8-4z" fill="#D9533B"/><path d="M216 46c10 6 8 20-4 22l-10-8l8-4z" fill="#D9533B"/>` +
    `<ellipse cx="140" cy="100" rx="46" ry="26" fill="#D9533B"/><path d="M128 76v-10M152 76v-10" fill="none"/><circle cx="128" cy="64" r="4" fill="${INK}"/><circle cx="152" cy="64" r="4" fill="${INK}"/></g>`),
  flower: svg('A pink flower in a pot',
    `<rect width="280" height="160" fill="#EEF1E2"/><g ${O}><path d="M140 112V62" fill="none" stroke="${LEAF}" stroke-width="4"/>` +
    `<path d="M140 92c-16-4-24-14-22-24c12 0 20 8 22 24zM140 84c14-6 24-4 28 4c-8 8-20 6-28-4z" fill="${LEAF}"/>` +
    `<circle cx="140" cy="34" r="12" fill="#F4A3B6"/><circle cx="124" cy="46" r="12" fill="#F4A3B6"/><circle cx="156" cy="46" r="12" fill="#F4A3B6"/><circle cx="130" cy="62" r="12" fill="#F4A3B6"/><circle cx="150" cy="62" r="12" fill="#F4A3B6"/>` +
    `<circle cx="140" cy="50" r="9" fill="#F2C94C"/><path d="M112 110h56l-8 40h-40z" fill="#C46B47"/><path d="M108 104h64v10h-64z" fill="#D88160"/></g>`),
  person: svg('A man standing and waving',
    `<rect width="280" height="160" fill="#E3EAF2"/><rect y="140" width="280" height="20" fill="#CBD6E0"/>` + person(140, 46, '#5E7D5A', HAIR_SHORT, 1.5) +
    `<path d="M164 104l20-40" stroke="${INK}" stroke-width="12" stroke-linecap="round"/><path d="M164 104l20-40" stroke="#5E7D5A" stroke-width="8" stroke-linecap="round"/><g ${O}><circle cx="186" cy="58" r="7" fill="#F1CFAE"/></g>`),
  boat: svg('A small boat on the sea',
    `<rect width="280" height="160" fill="#D8E9F2"/><circle cx="226" cy="36" r="14" fill="#F5CF6B"/><rect y="104" width="280" height="56" fill="#7FB3D0"/>` +
    `<g ${O}><path d="M78 98h124l-18 26H96z" fill="${RED}"/><path d="M140 98V26" fill="none" stroke-width="3"/><path d="M144 30l40 60h-40z" fill="${CREAM}"/><path d="M136 40l-30 50h30z" fill="#F3E3C7"/></g>` +
    `<path d="M20 134q12-6 24 0t24 0M180 142q12-6 24 0t24 0" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round"/>`),
  star: svg('A bright star in the night sky',
    `<rect width="280" height="160" fill="#262C55"/><g fill="#F6E7B0"><circle cx="40" cy="30" r="1.6"/><circle cx="230" cy="40" r="1.6"/><circle cx="70" cy="120" r="1.4"/><circle cx="214" cy="126" r="1.4"/><circle cx="250" cy="96" r="1.2"/></g>` +
    `<path d="M140 30l13 27l30 4l-22 21l5 30l-26-14l-26 14l5-30l-22-21l30-4z" fill="#F5CF6B" ${O}/>`),
  yes: svg('A card with a big circle, the Japanese sign for yes and correct',
    `<rect width="280" height="160" fill="#E2EEE4"/><rect x="80" y="18" width="120" height="124" rx="10" fill="#FFFDF8" ${O}/><circle cx="140" cy="80" r="38" fill="none" stroke="#2E7D4F" stroke-width="12"/>`),
  no: svg('A card with a big cross, the Japanese sign for no and wrong',
    `<rect width="280" height="160" fill="#F3E2DE"/><rect x="80" y="18" width="120" height="124" rx="10" fill="#FFFDF8" ${O}/><path d="M110 50l60 60M170 50l-60 60" stroke="${RED}" stroke-width="12" stroke-linecap="round"/>`),
  ear: svg('An ear',
    `<rect width="280" height="160" fill="#F6E3D3"/><g ${O}><path d="M120 40c10-24 56-24 60 12c3 26-16 34-20 52c-3 14-12 26-28 22c-12-3-12-16-6-22" fill="#F1CFAE"/>` +
    `<path d="M136 58c6-14 28-12 28 6c0 12-10 16-12 26" fill="none"/><path d="M146 78c4-4 10-2 10 4" fill="none"/></g>` +
    `<g stroke="#34507F" stroke-width="2.5" stroke-linecap="round" fill="none" opacity=".7"><path d="M96 70q-8 10 0 20M84 62q-14 18 0 36"/></g>`),
  peach: svg('A ripe peach with a leaf',
    `<rect width="280" height="160" fill="#F5EADF"/><g ${O}><path d="M140 44c-34-10-60 14-56 46c4 30 30 46 56 46s52-16 56-46c4-32-22-56-56-46z" fill="#F7A98C"/>` +
    `<path d="M140 46c-8 30-6 60 0 90" fill="none" stroke="#D97C63"/><path d="M140 44c0-12 4-20 10-24" fill="none" stroke="${WOOD}" stroke-width="3"/><path d="M146 30c10-12 30-12 38-4c-10 10-28 12-38 4z" fill="${LEAF}"/></g>` +
    `<ellipse cx="112" cy="80" rx="10" ry="16" fill="#fff" opacity=".35"/>`),
  insect: svg('A ladybird on a leaf',
    `<rect width="280" height="160" fill="#E4EEDA"/><g ${O}><path d="M40 120c40-70 160-90 210-70c-30 50-140 90-210 70z" fill="${LEAF}"/><path d="M60 114c60-20 120-40 180-60" fill="none" stroke="#8FBF9A"/>` +
    `<path d="M120 66l-10-12M140 64l8-14" fill="none"/><circle cx="130" cy="74" r="12" fill="${INK}"/><ellipse cx="134" cy="98" rx="28" ry="22" fill="#D9433B"/><path d="M134 76v44" fill="none"/>` +
    `<circle cx="120" cy="92" r="4" fill="${INK}"/><circle cx="124" cy="108" r="4" fill="${INK}"/><circle cx="148" cy="92" r="4" fill="${INK}"/><circle cx="146" cy="108" r="4" fill="${INK}"/></g>`),
  nametag: svg('A name badge with the name みか written on it',
    `<rect width="280" height="160" fill="#EAE6F2"/><g ${O}><rect x="56" y="34" width="168" height="96" rx="10" fill="#FFFDF8"/><path d="M56 62h168" fill="none"/><rect x="57" y="35" width="166" height="26" rx="9" fill="${RED}"/></g>` +
    `<text x="140" y="54" text-anchor="middle" font-size="13" font-family="Lexend,sans-serif" font-weight="700" fill="#FFFDF8" letter-spacing="2">なまえ</text>` +
    `<text x="140" y="110" text-anchor="middle" font-size="36" font-family="Klee One,sans-serif" font-weight="700" fill="#2D2823" letter-spacing="8">みか</text>`),
  catcafe: svg('A café front with a hanging sign that reads ねこ',
    `<rect width="280" height="160" fill="#E6EEF0"/><g ${O}><rect x="30" y="30" width="220" height="130" fill="#F3E3C7"/><path d="M22 34h236l-12-18H34z" fill="#5E7D5A"/>` +
    `<rect x="48" y="70" width="90" height="70" fill="${GLASS}"/><rect x="160" y="70" width="70" height="90" fill="${WOOD}"/><circle cx="218" cy="116" r="3" fill="${INK}"/>` +
    `<path d="M70 140c-2-12 2-20 12-20s14 8 12 20z" fill="#E39A4C"/><path d="M72 122l2-8l6 6M92 122l-2-8l-6 6" fill="#E39A4C"/>` +
    `<path d="M150 40v8M210 40v8" fill="none"/><rect x="140" y="48" width="80" height="22" rx="4" fill="#FFFDF8"/></g>` +
    `<text x="180" y="65" text-anchor="middle" font-size="17" font-family="Klee One,sans-serif" font-weight="700" fill="#2D2823" letter-spacing="6">ねこ</text>`),
  mountain: svg('A mountain with snow on top',
    `<rect width="280" height="160" fill="#D6E8F2"/><g ${O}><path d="M30 140L140 26l110 114z" fill="#7C8FA6"/><path d="M106 62l34-36l34 36l-12 8l-10-8l-12 10l-12-10l-10 8z" fill="#FFFDF8"/></g>` +
    `<path d="M0 132q70-14 140 0t140 0V160H0z" fill="#9DBB8D"/><g fill="#F4B6C0" stroke="${INK}" stroke-width="1.5"><circle cx="40" cy="128" r="10"/><circle cx="56" cy="122" r="9"/><circle cx="232" cy="126" r="10"/><circle cx="248" cy="120" r="8"/></g>`),
  snow: svg('Snow falling on a small house',
    `<rect width="280" height="160" fill="#C9D6E6"/>` + house(100, 136, 80, 44, SLATE, CREAM, true) +
    `<path d="M92 94q48-20 96 0" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round"/><rect y="132" width="280" height="28" fill="#F4F7FB"/><path d="M0 132h280" stroke="${INK}" stroke-width="2"/>` +
    `<g fill="#fff"><circle cx="30" cy="30" r="4"/><circle cx="70" cy="60" r="3"/><circle cx="50" cy="100" r="4"/><circle cx="220" cy="24" r="4"/><circle cx="246" cy="70" r="3"/><circle cx="206" cy="96" r="4"/><circle cx="130" cy="20" r="3"/><circle cx="160" cy="40" r="3"/></g>`),
  sakura: svg('A branch of cherry blossom',
    `<rect width="280" height="160" fill="#EEF0F8"/><path d="M10 140C80 110 140 60 270 30" stroke="#6B4A33" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M150 76l20 40M90 110l-10-40" stroke="#6B4A33" stroke-width="4" fill="none" stroke-linecap="round"/>` +
    [[80, 66], [172, 120], [200, 40], [120, 90], [240, 30], [60, 118]].map(([x, y]) => `<g transform="translate(${x} ${y})" ${O} stroke-width="1.5">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-10" rx="7" ry="10" fill="#F6C6D2" transform="rotate(${a})"/>`).join('')}<circle r="4" fill="#E0708E"/></g>`).join('')),
  cake: svg('A birthday cake with candles',
    `<rect width="280" height="160" fill="#F4E8F0"/><g ${O}><ellipse cx="140" cy="134" rx="80" ry="10" fill="#FFFDF8"/><rect x="82" y="80" width="116" height="52" rx="6" fill="#F6D9B8"/>` +
    `<path d="M82 92q14 12 29 0t29 0t29 0t29 0" fill="#FFFDF8"/><path d="M112 80V56M140 80V52M168 80V56" stroke-width="5" stroke="#7FA4D8"/></g>` +
    `<path d="M112 48q-5 -8 0 -14q5 6 0 14zM140 44q-5 -8 0 -14q5 6 0 14zM168 48q-5 -8 0 -14q5 6 0 14z" fill="#F5B041"/>`),
  yu: svg('A doorway with a curtain showing the single letter ゆ',
    `<rect width="280" height="160" fill="#E8DFD0"/><rect x="40" y="10" width="200" height="150" fill="#6B4A33" stroke="${INK}" stroke-width="2"/><rect x="58" y="70" width="164" height="90" fill="#3F3229"/>` +
    `<path d="M50 22h180" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><g ${O}><path d="M56 24h82v70h-82z" fill="#2E4A6B"/><path d="M142 24h82v70h-82z" fill="#B5482F"/></g>` +
    `<text x="140" y="80" text-anchor="middle" font-size="56" font-family="Klee One,sans-serif" font-weight="700" fill="#FFF7E8">ゆ</text>`),
  ...Object.fromEntries(Array.from({ length: 10 }, (_, i) => [`num${i + 1}`, numCard(i + 1)])),
  key: svg('A door key',
    `<rect width="280" height="160" fill="#EEE8DA"/><g ${O}><circle cx="90" cy="80" r="30" fill="#E0B25C"/><circle cx="90" cy="80" r="11" fill="#EEE8DA"/>` +
    `<path d="M118 72h104v16h-14v14h-12v-14h-10v10h-12v-10h-56z" fill="#E0B25C"/></g>`),
  water: svg('A glass of water',
    `<rect width="280" height="160" fill="#E4EEF4"/><rect y="132" width="280" height="28" fill="#D3DCE2"/><path d="M0 132h280" stroke="${INK}" stroke-width="2"/>` +
    `<g ${O}><path d="M108 30h64l-8 102h-48z" fill="#FFFFFF" fill-opacity=".6"/><path d="M112 64h56l-5 68h-46z" fill="#8EC5E6"/></g><path d="M122 76v40" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`),
  map: svg('A paper map with a route and a pin',
    `<rect width="280" height="160" fill="#EEE6D6"/><g ${O}><path d="M40 30l66 -10l68 10l66 -10v110l-66 10l-68 -10l-66 10z" fill="#F8F1DF"/><path d="M106 20v110M174 30v110" fill="none" stroke-width="1.5"/>` +
    `<path d="M60 110c30-10 30-50 70-50s40 30 80-10" fill="none" stroke="${RED}" stroke-width="3" stroke-dasharray="8 6"/><path d="M210 30c-10 0-16 8-14 16c2 8 14 20 14 20s12-12 14-20c2-8-4-16-14-16z" fill="${RED}"/><circle cx="210" cy="44" r="4" fill="#F8F1DF"/>` +
    `<path d="M50 50q20 -10 40 0" fill="none" stroke="#7FB3D0" stroke-width="5"/></g>`),
  wind: svg('Wind blowing leaves past a bending tree',
    `<rect width="280" height="160" fill="#DDEBF2"/><rect y="134" width="280" height="26" fill="#A9C795"/><path d="M0 134h280" stroke="${INK}" stroke-width="2"/>` +
    `<g ${O}><path d="M70 134c4-30 14-50 30-66" fill="none" stroke="${WOOD}" stroke-width="7"/><ellipse cx="114" cy="56" rx="34" ry="22" fill="${LEAF}" transform="rotate(-16 114 56)"/></g>` +
    `<g stroke="#7E95A8" stroke-width="3" fill="none" stroke-linecap="round"><path d="M150 50q40 -10 80 6M160 80q40 -10 90 4M140 108q30 -8 70 0"/></g>` +
    `<g fill="${LEAF}" stroke="${INK}" stroke-width="1.5"><ellipse cx="236" cy="40" rx="8" ry="4" transform="rotate(30 236 40)"/><ellipse cx="200" cy="96" rx="8" ry="4" transform="rotate(-20 200 96)"/></g>`),
  phone: svg('A smartphone ringing',
    `<rect width="280" height="160" fill="#E8E6F2"/><g ${O}><rect x="112" y="18" width="56" height="124" rx="10" fill="#3A3F55"/><rect x="118" y="30" width="44" height="96" rx="3" fill="#BFD6E6"/>` +
    `<circle cx="140" cy="78" r="12" fill="${LEAF}"/><path d="M134 74q6 10 12 8" fill="none" stroke="#fff" stroke-width="2.5"/></g>` +
    `<g stroke="${RED}" stroke-width="3" fill="none" stroke-linecap="round"><path d="M94 60q-8 18 0 36M80 52q-14 26 0 52M186 60q8 18 0 36M200 52q14 26 0 52"/></g>`),
  friends: svg('Two friends side by side, arms round each other',
    `<rect width="280" height="160" fill="#F2EADF"/><rect y="140" width="280" height="20" fill="#E3D3BC"/>` + person(112, 46, '#3E6B9A', HAIR_SHORT, 1.5) + person(168, 46, RED, HAIR_BACK.replace('M-13 18a13 13 0 0 1 26 0c0 8-5 13-13 13s-13-5-13-13z', 'M-14 20c-2-14 6-20 14-20s16 6 14 20c-2-8-6-12-14-12s-12 4-14 12z'), 1.5) +
    `<path d="M128 100q12 -6 24 0" stroke="${INK}" stroke-width="10" stroke-linecap="round" fill="none"/><path d="M128 100q12 -6 24 0" stroke="#3E6B9A" stroke-width="6" stroke-linecap="round" fill="none"/>`),
  bag: svg('A leather school bag',
    `<rect width="280" height="160" fill="#EEE8DE"/><g ${O}><path d="M112 50q0-26 28-26t28 26" fill="none" stroke-width="7" stroke="${WOOD}"/><path d="M112 50q0-26 28-26t28 26" fill="none"/>` +
    `<rect x="80" y="48" width="120" height="90" rx="12" fill="#A8693E"/><path d="M80 78h120" fill="none"/><rect x="128" y="70" width="24" height="18" rx="3" fill="#E0B25C"/></g>`),
  soba: svg('A bowl of soba noodles with chopsticks',
    `<rect width="280" height="160" fill="#F1E8DA"/><g ${O}><path d="M64 70h152c0 40-34 66-76 66s-76-26-76-66z" fill="#2F3A4E"/><ellipse cx="140" cy="70" rx="76" ry="16" fill="#8A6A45"/>` +
    `<path d="M96 70q10-8 20 0t20 0t20 0t20 0" fill="none" stroke="#C9B48C" stroke-width="3"/><path d="M168 64l50-44M180 66l46-40" stroke-width="4" stroke="${WOOD}"/>` +
    `<circle cx="112" cy="66" r="6" fill="${LEAF}"/></g>`),
  pencil: svg('A yellow pencil',
    `<rect width="280" height="160" fill="#EEF0E6"/><g ${O} transform="rotate(-18 140 80)"><rect x="56" y="66" width="140" height="28" fill="#F2C94C"/><path d="M196 66l36 14l-36 14z" fill="#F1D6AE"/><path d="M220 75l12 5l-12 5z" fill="${INK}"/>` +
    `<rect x="40" y="66" width="18" height="28" rx="3" fill="#F4A3B6"/><rect x="54" y="66" width="8" height="28" fill="#B8B8B8"/><path d="M62 75h134M62 85h134" fill="none" stroke-width="1"/></g>`),
  walk: svg('A woman walking along a river path',
    `<rect width="280" height="160" fill="#DCEBF0"/><path d="M0 120q70-10 140 0t140 0V160H0z" fill="#7FB3D0"/><path d="M0 108h280v14H0z" fill="#D8CBB2"/><path d="M0 108h280" stroke="${INK}" stroke-width="2"/>` +
    `<g ${O}><path d="M30 108V70M250 108V64" stroke-width="5" stroke="${WOOD}"/><circle cx="30" cy="62" r="16" fill="${LEAF}"/><circle cx="250" cy="56" r="18" fill="${LEAF}"/></g>` +
    person(140, 22, RED, HAIR_SHORT, 1.2) + `<path d="M132 96l-8 14M148 96l8 14" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`),
  tempura: svg('Tempura prawns on a plate',
    `<rect width="280" height="160" fill="#F3E9DA"/><g ${O}><ellipse cx="140" cy="104" rx="96" ry="28" fill="#FFFDF5"/>` +
    `<path d="M84 104c0-12 40-40 80-46c10 0 12 10 4 16c-30 20-70 36-84 30z" fill="#F2C266"/><path d="M164 58l18-14l-4 18z" fill="#E4574B"/>` +
    `<path d="M100 114c0-12 40-40 80-46c10 0 12 10 4 16c-30 20-70 36-84 30z" fill="#EDB64F"/><path d="M180 68l18-14l-4 18z" fill="#E4574B"/>` +
    `<path d="M196 104h22l-4 10h-18z" fill="#F4E6C8"/></g>`),
  clock: svg('A wall clock showing three o’clock',
    `<rect width="280" height="160" fill="#ECE6DA"/><g ${O}><circle cx="140" cy="80" r="58" fill="#FFFDF8" stroke-width="4"/>` +
    Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6; return `<path d="M${140 + Math.sin(a) * 48} ${80 - Math.cos(a) * 48}L${140 + Math.sin(a) * 54} ${80 - Math.cos(a) * 54}" stroke-width="${i % 3 ? 2 : 4}"/>`; }).join('') +
    `<path d="M140 80V40" stroke-width="4"/><path d="M140 80h30" stroke-width="6" stroke="${RED}"/><circle cx="140" cy="80" r="4" fill="${INK}"/></g>`),
  sobaya: norenSign('A noodle shop doorway with a curtain that reads そば', 'そば', '#4E5B3C'),
  doctor: svg('A doctor in a white coat with a stethoscope',
    `<rect width="280" height="160" fill="#E4EEF0"/><rect y="140" width="280" height="20" fill="#CFDDE0"/>` + person(140, 40, '#FFFFFF', HAIR_SHORT, 1.6) +
    `<path d="M126 96q-4 20 14 24q18-4 14-24" fill="none" stroke="${SLATE}" stroke-width="3"/><circle cx="140" cy="120" r="5" fill="${SLATE}"/><path d="M140 92v48" stroke="${INK}" stroke-width="1.5"/>`),
  train: svg('A commuter train',
    `<rect width="280" height="160" fill="#DCE9F0"/><rect y="124" width="280" height="36" fill="#C9BFAE"/><path d="M0 128h280M0 136h280" stroke="${SLATE}" stroke-width="2"/>` +
    `<g ${O}><rect x="30" y="54" width="230" height="66" rx="12" fill="#F3F1EA"/><rect x="30" y="98" width="230" height="10" fill="#4C8A6A"/>` +
    `<rect x="48" y="66" width="30" height="24" rx="3" fill="${GLASS}"/><rect x="90" y="66" width="30" height="24" rx="3" fill="${GLASS}"/><rect x="132" y="66" width="26" height="46" rx="2" fill="#D9D4C6"/><rect x="170" y="66" width="30" height="24" rx="3" fill="${GLASS}"/><rect x="212" y="66" width="30" height="24" rx="3" fill="${GLASS}"/>` +
    `<circle cx="70" cy="122" r="7" fill="${INK}"/><circle cx="220" cy="122" r="7" fill="${INK}"/></g>`),
  photo: svg('A printed photo of a smiling woman, on a table',
    `<rect width="280" height="160" fill="#E9E1D3"/><g ${O} transform="rotate(-6 140 80)"><rect x="80" y="22" width="120" height="116" rx="4" fill="#FFFDF8"/><rect x="90" y="32" width="100" height="80" fill="#BFD6E6"/></g>` +
    `<g transform="rotate(-6 140 80)">` + person(140, 46, RED, HAIR_BACK.replace('M-13 18a13 13 0 0 1 26 0c0 8-5 13-13 13s-13-5-13-13z', 'M-14 20c-2-14 6-20 14-20s16 6 14 20c-2-8-6-12-14-12s-12 4-14 12z'), 1) + `</g>`),
  calendar: svg('A desk calendar with today circled',
    `<rect width="280" height="160" fill="#EEEAE0"/><g ${O}><rect x="70" y="24" width="140" height="116" rx="8" fill="#FFFDF8"/><rect x="70" y="24" width="140" height="28" rx="8" fill="${RED}"/><path d="M96 18v14M184 18v14" stroke-width="5"/></g>` +
    Array.from({ length: 15 }, (_, i) => `<rect x="${84 + (i % 5) * 24}" y="${62 + Math.floor(i / 5) * 24}" width="16" height="14" rx="2" fill="#E4DACA"/>`).join('') +
    `<circle cx="140" cy="93" r="15" fill="none" stroke="${RED}" stroke-width="3.5"/>`),
  stamp: svg('A postage stamp with a mountain on it',
    `<rect width="280" height="160" fill="#EFE6DA"/><g ${O}><path d="M96 24h88v112h-88z" fill="#FFFDF8" stroke-dasharray="4 3"/><rect x="106" y="34" width="68" height="76" fill="#CFE2EE"/>` +
    `<path d="M108 110l32-50l32 50z" fill="#7C8FA6"/><path d="M130 76l10-16l10 16l-5 4l-5-4l-5 4z" fill="#fff"/><circle cx="160" cy="48" r="7" fill="${RED}"/></g>` +
    `<path d="M112 124h56" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`),
  magazine: svg('A magazine with a bright cover',
    `<rect width="280" height="160" fill="#EAE6EF"/><g ${O}><rect x="88" y="16" width="104" height="132" rx="3" fill="#F4B6C0"/><rect x="100" y="28" width="80" height="16" fill="#FFFDF8"/>` +
    `<circle cx="140" cy="92" r="28" fill="#F2C94C"/><path d="M100 132h50M100 140h34" stroke-width="3"/></g>`),
  school: svg('A school building with a clock',
    `<rect width="280" height="160" fill="#DDEBF2"/><rect y="134" width="280" height="26" fill="#C9B48C"/><path d="M0 134h280" stroke="${INK}" stroke-width="2"/>` +
    `<g ${O}><rect x="40" y="54" width="200" height="80" fill="${CREAM}"/><rect x="118" y="34" width="44" height="100" fill="#F3E3C7"/><circle cx="140" cy="52" r="10" fill="#FFFDF8"/><path d="M140 52v-6M140 52h5" stroke-width="1.5"/>` +
    [56, 84, 176, 204].map((x) => `<rect x="${x}" y="70" width="20" height="18" fill="${GLASS}"/><rect x="${x}" y="100" width="20" height="18" fill="${GLASS}"/>`).join('') +
    `<rect x="128" y="102" width="24" height="32" fill="${WOOD}"/></g>`),
  mother: svg('A mother, smiling',
    `<rect width="280" height="160" fill="#F2E6E6"/><rect y="140" width="280" height="20" fill="#E3D3D3"/>` + person(140, 36, '#A45A7A', 'M-15 22c-3-16 5-22 15-22s18 6 15 22c-2-9-6-14-15-14s-13 5-15 14zM-15 22c-2 10 0 16 4 20M15 22c2 10 0 16-4 20', 1.6)),
  father: svg('A father with glasses',
    `<rect width="280" height="160" fill="#E6EAF0"/><rect y="140" width="280" height="20" fill="#D3D9E3"/>` + person(140, 36, SLATE, 'M-13 14c0-10 6-14 13-14s13 4 13 14c-4-5-8-6-13-6s-9 1-13 6z', 1.6) +
    `<g fill="none" stroke="${INK}" stroke-width="2"><circle cx="132" cy="66" r="5"/><circle cx="148" cy="66" r="5"/><path d="M137 66h6"/></g>`),
  brother: svg('An older brother in a hoodie',
    `<rect width="280" height="160" fill="#E4EEE4"/><rect y="140" width="280" height="20" fill="#CFDDCF"/>` + person(140, 36, '#4C8A6A', HAIR_SHORT, 1.6)),
  sister: svg('An older sister with a ponytail',
    `<rect width="280" height="160" fill="#F4EBDD"/><rect y="140" width="280" height="20" fill="#E6D8C2"/>` + person(140, 36, '#E0B25C', 'M-14 20c-2-14 6-20 14-20s16 6 14 20c-2-8-6-12-14-12s-12 4-14 12zM12 6c10 2 14 12 10 22', 1.6)),
  family: svg('A family of four standing together',
    `<rect width="280" height="160" fill="#EFE7DA"/><rect y="140" width="280" height="20" fill="#E0D3BE"/>` +
    person(64, 58, SLATE, 'M-13 14c0-10 6-14 13-14s13 4 13 14c-4-5-8-6-13-6s-9 1-13 6z', 1.25) + person(118, 62, '#A45A7A', 'M-15 22c-3-16 5-22 15-22s18 6 15 22c-2-9-6-14-15-14s-13 5-15 14z', 1.2) +
    person(170, 70, '#4C8A6A', HAIR_SHORT, 1.08) + person(218, 74, '#E0B25C', 'M-14 20c-2-14 6-20 14-20s16 6 14 20c-2-8-6-12-14-12s-12 4-14 12zM12 6c10 2 14 12 10 22', 1.0)),
  postbox: svg('A red Japanese post box beside a sign that reads きって',
    `<rect width="280" height="160" fill="#E2ECF0"/><rect y="138" width="280" height="22" fill="#C9C1B2"/><path d="M0 138h280" stroke="${INK}" stroke-width="2"/>` +
    `<g ${O}><rect x="70" y="34" width="70" height="96" rx="10" fill="#D9433B"/><rect x="70" y="34" width="70" height="20" rx="8" fill="#B8352E"/><rect x="84" y="64" width="42" height="6" rx="2" fill="${INK}"/><rect x="96" y="130" width="18" height="10" fill="${INK}"/>` +
    `<rect x="160" y="46" width="80" height="44" rx="6" fill="#FFFDF8"/><path d="M200 90v48" stroke-width="4"/></g>` +
    `<text x="200" y="77" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="700" fill="#B5482F" letter-spacing="2">きって</text>`),
  cafe: svg('A small café counter with cups and a cake stand',
    `<rect width="280" height="160" fill="#F1E4D0"/><rect x="0" y="100" width="280" height="60" fill="${WOOD}"/><path d="M0 100h280" stroke="${INK}" stroke-width="2"/>` +
    `<g ${O}><rect x="30" y="20" width="90" height="56" rx="4" fill="#4A3B30"/><path d="M42 36h40M42 48h56M42 60h30" stroke="#FFF7E8"/>` +
    `<path d="M150 98h40l-4-22h-32z" fill="${CREAM}"/><path d="M190 82q12 0 10 8t-12 6" fill="none"/>` +
    `<ellipse cx="236" cy="96" rx="26" ry="4" fill="${CREAM}"/><path d="M236 96V70" fill="none"/><path d="M216 70h40l-6-16h-28z" fill="#F6D9B8"/></g>` +
    `<path d="M160 70q-4-8 2-14M172 70q-4-8 2-14" stroke="${SLATE}" stroke-width="2" fill="none" stroke-linecap="round" opacity=".6"/>`),
  cocoa: svg('A mug of hot chocolate with steam',
    `<rect width="280" height="160" fill="#F2E6DA"/><g ${O}><ellipse cx="140" cy="136" rx="62" ry="9" fill="${CREAM}"/>` +
    `<path d="M98 62h78v56q0 16-16 16h-46q-16 0-16-16z" fill="#C0533A"/><path d="M176 74q24 0 22 18t-24 18" fill="none" stroke-width="6" stroke="${INK}"/>` +
    `<ellipse cx="137" cy="62" rx="39" ry="7" fill="#6B3E26"/></g>` +
    `<path d="M120 50q-8-10 2-20t0-20M140 48q-8-10 2-20t0-20M160 50q-8-10 2-20" stroke="${SLATE}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".5"/>`),
  kiwi: svg('A kiwi fruit, whole and cut in half',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><ellipse cx="96" cy="88" rx="44" ry="36" fill="#9A7A4E"/>` +
    `<circle cx="184" cy="88" r="40" fill="#8E6B43"/><circle cx="184" cy="88" r="34" fill="#9CC45A"/><circle cx="184" cy="88" r="10" fill="#F1EFC8" stroke="none"/></g>` +
    Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return `<ellipse cx="${(184 + Math.cos(a) * 18).toFixed(1)}" cy="${(88 + Math.sin(a) * 18).toFixed(1)}" rx="2" ry="3.4" transform="rotate(${(i * 30 + 90)} ${(184 + Math.cos(a) * 18).toFixed(1)} ${(88 + Math.sin(a) * 18).toFixed(1)})" fill="${INK}"/>`; }).join('')),
  icecream: svg('An ice cream cone with two scoops',
    `<rect width="280" height="160" fill="#EAF1F2"/><g ${O}><path d="M118 82l22 70l22-70z" fill="#E2B373"/><path d="M126 96l26 22M124 86l34 30M132 120l16-16" fill="none" stroke-width="1.5"/>` +
    `<circle cx="140" cy="72" r="24" fill="#F7D2DC"/><circle cx="140" cy="40" r="21" fill="#FFF3D6"/></g>` +
    `<path d="M128 34q6-6 12 0" stroke="${INK}" stroke-width="0" fill="none"/>`),
  ski: svg('A skier going down a snowy slope',
    `<rect width="280" height="160" fill="#DCE9F2"/><path d="M0 150L280 60V160H0z" fill="#FFFFFF" stroke="${INK}" stroke-width="2"/>` +
    `<path d="M40 40l30-28l30 28z" fill="#B8C7D6" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>` +
    `<g ${O}><path d="M118 126L196 100" stroke-width="4"/><path d="M150 112l8-24l18-8l6 20" fill="#C0533A"/><circle cx="182" cy="70" r="9" fill="#F1CFAE"/><path d="M174 66a9 9 0 0 1 17 0z" fill="#3F6FA6"/>` +
    `<path d="M162 90l-22 26M186 88l14 22" fill="none"/></g>`),
  sauce: svg('A bottle of brown sauce beside a plate',
    `<rect width="280" height="160" fill="#F1E8DA"/><g ${O}><ellipse cx="170" cy="120" rx="66" ry="16" fill="${CREAM}"/><ellipse cx="170" cy="117" rx="40" ry="8" fill="#E8D6B8"/>` +
    `<path d="M78 136V70q0-14 10-20V30h16v20q10 6 10 20v66z" fill="#5A3420"/><rect x="84" y="80" width="26" height="30" rx="3" fill="#F3E3C7"/><rect x="86" y="22" width="20" height="10" rx="2" fill="${RED}"/>` +
    `<path d="M150 116q10-6 20 0t20 0" stroke="#5A3420" stroke-width="5" fill="none"/></g>`),
  yum: svg('A spoon of dessert and a happy thumbs up',
    `<rect width="280" height="160" fill="#F7EBDD"/><g ${O}><ellipse cx="110" cy="124" rx="56" ry="12" fill="${CREAM}"/><path d="M70 118q40-60 80 0z" fill="#F6D9B8"/><circle cx="110" cy="72" r="8" fill="${RED}"/>` +
    `<path d="M188 120v-34q0-6 6-6h6l6-26q2-8 9-6t5 10l-4 22h18q8 0 7 9l-5 31q-1 6-8 6h-34q-6 0-6-6z" fill="#F1CFAE"/><path d="M176 86h12v40h-12z" fill="${SLATE}"/></g>`),
  cakesign: svg('A small chalkboard sign outside a shop that reads ケーキ',
    `<rect width="280" height="160" fill="#E9DFCF"/><rect y="132" width="280" height="28" fill="#CDBD9F"/><path d="M0 132h280" stroke="${INK}" stroke-width="2"/>` +
    `<g ${O}><path d="M96 150l20-120M184 150l-20-120" fill="none" stroke-width="5" stroke="${WOOD}"/><rect x="88" y="30" width="104" height="92" rx="6" fill="#2F3A33" stroke-width="5" stroke="${WOOD}"/></g>` +
    `<text x="140" y="90" text-anchor="middle" font-size="30" font-family="Klee One,sans-serif" font-weight="700" fill="#FFF7E8">ケーキ</text>` +
    `<circle cx="112" cy="106" r="4" fill="#F7D2DC"/><circle cx="168" cy="106" r="4" fill="#F6D27A"/>`),
  menu: svg('A café menu board on the wall',
    `<rect width="280" height="160" fill="#EFE3D0"/><g ${O}><rect x="46" y="18" width="188" height="124" rx="6" fill="#33403A" stroke-width="5" stroke="${WOOD}"/></g>` +
    `<path d="M66 44h70M66 66h92M66 88h56M66 110h80" stroke="#FFF7E8" stroke-width="5" stroke-linecap="round" opacity=".9"/>` +
    `<path d="M186 44h26M186 66h26M186 88h26M186 110h26" stroke="#F6D27A" stroke-width="5" stroke-linecap="round"/>`),
  pointing: svg('Two people at a table, one pointing at a cup near the other',
    `<rect width="280" height="160" fill="#F3E9DA"/><rect x="40" y="112" width="200" height="12" rx="3" fill="${WOOD}" ${O}/>` +
    person(66, 52, '#5E8A9A', HAIR_SHORT) + person(214, 52, '#C0533A', HAIR_BACK) +
    `<g ${O}><path d="M80 96l70-8" stroke-width="6" stroke="#F1CFAE"/><path d="M172 112l4-20h20l4 20z" fill="${CREAM}"/></g>`),
  test: svg('An exam paper with a pencil and a red circle mark',
    `<rect width="280" height="160" fill="#EEE8DC"/><g ${O}><rect x="80" y="16" width="120" height="132" rx="4" fill="#FFFDF8"/>` +
    `<path d="M96 40h70M96 62h88M96 84h80M96 106h60" fill="none" stroke-width="3" opacity=".5"/><circle cx="184" cy="40" r="12" fill="none" stroke="${RED}" stroke-width="3"/>` +
    `<path d="M196 128l40-70l10 6l-40 70l-12 6z" fill="#F2C14E"/></g>`),
  taxi: svg('A taxi with a roof sign',
    `<rect width="280" height="160" fill="#E4ECEF"/>${road}<g ${O}><path d="M52 118v-24l24-28h112l30 28v24z" fill="#F2C14E"/><path d="M86 72h40v22h-52zM134 72h46l22 22h-68z" fill="${GLASS}"/>` +
    `<rect x="120" y="54" width="40" height="12" rx="3" fill="${CREAM}"/><circle cx="92" cy="120" r="14" fill="#4A4A4A"/><circle cx="192" cy="120" r="14" fill="#4A4A4A"/></g>`),
  sweater: svg('A knitted sweater',
    `<rect width="280" height="160" fill="#EEE6DD"/><g ${O}><path d="M108 22l-44 24l14 34l18-8v66h88v-66l18 8l14-34l-44-24q-16 14-32 0z" fill="#7A9CC6"/>` +
    `<path d="M108 22q16 18 32 0" fill="#5D7FA8"/><path d="M96 130h88M96 120h88" fill="none" stroke-width="1.5"/></g>`),
  notebook: svg('A stack of notebooks',
    `<rect width="280" height="160" fill="#EFE8DA"/><g ${O}><rect x="70" y="100" width="140" height="22" rx="3" fill="#7FA487"/><rect x="76" y="78" width="134" height="22" rx="3" fill="#E0B25C"/>` +
    `<rect x="82" y="30" width="116" height="48" rx="3" fill="#C0533A"/><rect x="104" y="42" width="64" height="18" rx="2" fill="${CREAM}"/></g>`),
  tie: svg('A necktie',
    `<rect width="280" height="160" fill="#EDE7DE"/><g ${O}><path d="M124 18h32l-6 18h-20z" fill="#3F6FA6"/><path d="M130 36h20l14 86l-24 26l-24-26z" fill="#3F6FA6"/>` +
    `<path d="M134 60l28 20M128 92l32 22" fill="none" stroke="#F2C14E" stroke-width="4"/></g>`),
  tennis: svg('A tennis racket and ball',
    `<rect width="280" height="160" fill="#E4EEDC"/><g ${O}><ellipse cx="126" cy="66" rx="40" ry="48" fill="none" stroke-width="6" stroke="#C0533A"/>` +
    `<path d="M100 40h52M92 60h68M92 80h68M104 100h44M110 24v84M126 18v96M142 24v84" fill="none" stroke-width="1"/><path d="M126 114v38" stroke-width="10" stroke="${INK}"/>` +
    `<circle cx="206" cy="112" r="16" fill="#D8E35C"/><path d="M192 104q14 8 28 0" fill="none"/></g>`),
  coffee: svg('A cup of coffee on a saucer',
    `<rect width="280" height="160" fill="#EFE5D8"/><g ${O}><ellipse cx="140" cy="128" rx="70" ry="12" fill="${CREAM}"/><path d="M96 70h88l-8 50q-2 10-12 10h-48q-10 0-12-10z" fill="${CREAM}"/>` +
    `<ellipse cx="140" cy="70" rx="44" ry="8" fill="#5A3420"/><path d="M184 80q22 0 18 16t-22 14" fill="none" stroke-width="5"/></g>` +
    `<path d="M126 56q-6-8 2-16t0-16M152 56q-6-8 2-16t0-16" stroke="${SLATE}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".5"/>`),
  heart: svg('A red heart shape',
    `<rect width="280" height="160" fill="#F6E9E6"/><path d="M140 140C70 96 76 36 112 30q20-2 28 18q8-20 28-18c36 6 42 66-28 110z" fill="#D9433B" ${O}/>`),
  heater: svg('A small electric heater glowing',
    `<rect width="280" height="160" fill="#ECE6DC"/><g ${O}><rect x="80" y="30" width="120" height="100" rx="12" fill="#D8D2C6"/><rect x="94" y="44" width="92" height="64" rx="6" fill="#4A3B30"/>` +
    `<path d="M104 58h72M104 76h72M104 94h72" stroke="#F28C3A" stroke-width="5"/><path d="M92 130v12M188 130v12" stroke-width="4"/></g>`),
  memo: svg('A small memo pad with a few lines written and a pen',
    `<rect width="280" height="160" fill="#EEE8DC"/><g ${O}><rect x="90" y="24" width="96" height="116" rx="4" fill="#F6E7A8"/><path d="M90 40h96" fill="none"/>` +
    `<path d="M102 60h60M102 80h70M102 100h44" stroke="${SLATE}" stroke-width="3" fill="none"/><path d="M200 136l14-90l8 2l-14 90l-8 6z" fill="#3F6FA6"/></g>`),
  ham: svg('Slices of ham on a board',
    `<rect width="280" height="160" fill="#F2E8DD"/><g ${O}><rect x="56" y="104" width="168" height="24" rx="6" fill="${WOOD}"/>` +
    `<ellipse cx="112" cy="96" rx="40" ry="22" fill="#F2A7A0"/><ellipse cx="112" cy="96" rx="32" ry="16" fill="#F7C3BD" stroke="none"/><ellipse cx="170" cy="92" rx="40" ry="22" fill="#F2A7A0"/><ellipse cx="170" cy="92" rx="32" ry="16" fill="#F7C3BD" stroke="none"/></g>`),
  platform: svg('A train station platform with a train arriving',
    `<rect width="280" height="160" fill="#DCE6EC"/><rect y="104" width="280" height="56" fill="#BDB3A2"/><path d="M0 104h280" stroke="${INK}" stroke-width="2"/><path d="M0 112h280" stroke="#F2C14E" stroke-width="4" stroke-dasharray="10 6"/>` +
    `<g ${O}><rect x="120" y="44" width="160" height="58" rx="10" fill="${CREAM}"/><path d="M136 56h30v20h-30zM178 56h30v20h-30zM220 56h30v20h-30z" fill="${GLASS}"/><path d="M120 86h160" stroke="#4C8A6A" stroke-width="6"/>` +
    `<path d="M40 104V40M30 40h40v16h-40z" fill="${CREAM}"/></g>`),
  taxisign: svg('A taxi roof sign that reads タクシー',
    `<rect width="280" height="160" fill="#2F3A4A"/><g ${O}><path d="M20 160v-40q0-10 12-14l40-10h136l40 10q12 4 12 14v40z" fill="#F2C14E"/><path d="M76 96l14-22h100l14 22z" fill="${GLASS}"/>` +
    `<rect x="84" y="20" width="112" height="44" rx="8" fill="#FFF3D0"/><path d="M110 64v10M170 64v10" stroke-width="4"/></g>` +
    `<text x="140" y="52" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="700" fill="#2D2823">タクシー</text>`),
  stationery: svg('Shelves in a stationery shop with notebooks and pens',
    `<rect width="280" height="160" fill="#F0E6D6"/><g ${O}><rect x="24" y="16" width="232" height="128" fill="${WOOD}"/><path d="M24 58h232M24 100h232" stroke-width="4"/>` +
    `<rect x="36" y="24" width="18" height="34" fill="#C0533A"/><rect x="56" y="24" width="18" height="34" fill="#7FA487"/><rect x="76" y="24" width="18" height="34" fill="#E0B25C"/><rect x="96" y="24" width="18" height="34" fill="#7A9CC6"/>` +
    `<path d="M140 98l10-30M152 98l10-30M164 98l10-30M176 98l10-30" stroke-width="5" stroke="#3F6FA6"/><rect x="200" y="66" width="44" height="34" fill="#F6E7A8"/>` +
    `<rect x="40" y="108" width="80" height="30" fill="${CREAM}"/><rect x="150" y="108" width="90" height="30" fill="#F7D2DC"/></g>`),
  whichone: svg('Three notebooks in a row with a hand pointing at the middle one',
    `<rect width="280" height="160" fill="#EFE8DA"/><g ${O}><rect x="40" y="52" width="56" height="74" rx="3" fill="#C0533A"/><rect x="112" y="52" width="56" height="74" rx="3" fill="#7FA487"/><rect x="184" y="52" width="56" height="74" rx="3" fill="#E0B25C"/>` +
    `<path d="M140 46v-26" stroke-width="7" stroke="#F1CFAE"/><path d="M134 22h12" fill="none"/></g><text x="140" y="148" text-anchor="middle" font-size="20" font-family="Lexend,sans-serif" font-weight="600" fill="${INK}">?</text>`),
  camera: svg('A camera',
    `<rect width="280" height="160" fill="#E8E6E0"/><g ${O}><rect x="70" y="50" width="140" height="84" rx="10" fill="#4A4A4A"/><path d="M104 50l10-16h40l10 16z" fill="#4A4A4A"/>` +
    `<circle cx="140" cy="92" r="30" fill="#D8D2C6"/><circle cx="140" cy="92" r="18" fill="#3F6FA6"/><circle cx="132" cy="84" r="5" fill="#fff" stroke="none"/><rect x="176" y="60" width="20" height="10" rx="2" fill="#F2C14E"/></g>`),
  hotel: svg('A tall hotel building',
    `<rect width="280" height="160" fill="#DCE8EE"/>${road}<g ${O}><rect x="90" y="14" width="100" height="112" fill="${CREAM}"/>` +
    Array.from({ length: 4 }, (_, r) => Array.from({ length: 3 }, (_, c) => `<rect x="${102 + c * 28}" y="${24 + r * 22}" width="18" height="14" fill="${GLASS}"/>`).join('')).join('') +
    `<rect x="122" y="104" width="36" height="22" fill="${WOOD}"/><path d="M110 100h60" stroke="${RED}" stroke-width="5"/></g>`),
  towel: svg('A folded towel',
    `<rect width="280" height="160" fill="#E6EEF0"/><g ${O}><rect x="70" y="90" width="140" height="36" rx="8" fill="#9CC4D9"/><rect x="80" y="58" width="120" height="34" rx="8" fill="#BFD9E6"/>` +
    `<path d="M80 74h120M70 108h140" stroke="#FFFDF8" stroke-width="3" fill="none"/></g>`),
  wine: svg('A bottle of red wine and a glass',
    `<rect width="280" height="160" fill="#F1E6E4"/><g ${O}><path d="M92 140V76q0-16 12-22V22h20v32q12 6 12 22v64z" fill="#6E2235"/><rect x="98" y="88" width="32" height="28" fill="${CREAM}"/>` +
    `<path d="M170 70h44q2 30-22 34q-24-4-22-34z" fill="#FFFDF8"/><path d="M173 84h38q-4 18-19 18t-19-18z" fill="#8E2C44"/><path d="M192 104v30M176 136h32" fill="none"/></g>`),
  ramen: svg('A bowl of ramen with an egg and chopsticks',
    `<rect width="280" height="160" fill="#F2E7D6"/><g ${O}><path d="M62 74h156q-6 62-78 62t-78-62z" fill="${RED}"/><ellipse cx="140" cy="74" rx="78" ry="16" fill="#E9C27A"/>` +
    `<path d="M96 76q12-8 24 0t24 0t24 0" fill="none" stroke="#F6DFA0" stroke-width="4"/><ellipse cx="166" cy="70" rx="14" ry="9" fill="#FFFDF8"/><circle cx="166" cy="70" r="5" fill="#F2B23C"/>` +
    `<rect x="104" y="62" width="22" height="10" rx="2" fill="#2F5A3A"/><path d="M190 24l-40 52M206 28l-46 50" stroke-width="4" stroke="${WOOD}"/></g>`),
  restaurant: svg('A restaurant front with a striped awning',
    `<rect width="280" height="160" fill="#E8E2D6"/>${road}<g ${O}><rect x="50" y="40" width="180" height="86" fill="${CREAM}"/><path d="M42 40h196l-10 24H52z" fill="${RED}"/>` +
    `<path d="M74 40l-6 24M106 40l-4 24M140 40v24M174 40l4 24M206 40l6 24" stroke="#FFFDF8" stroke-width="6"/><rect x="66" y="76" width="70" height="36" fill="${GLASS}"/><rect x="160" y="74" width="40" height="52" fill="${WOOD}"/></g>`),
  melon: svg('A melon with a slice cut',
    `<rect width="280" height="160" fill="#EEF0E4"/><g ${O}><circle cx="112" cy="88" r="46" fill="#B9D27E"/><path d="M80 60q32 20 64 0M74 92q38 18 76 0M84 120q28 10 56 0" fill="none" stroke-width="1.5"/>` +
    `<path d="M168 120q30-60 76-40q-20 50-76 40z" fill="#F4B26B"/><path d="M168 120q30-60 76-40" fill="none" stroke="#9CC45A" stroke-width="6"/></g>`),
  pricey: svg('A price tag with a very long number and a surprised hand',
    `<rect width="280" height="160" fill="#F2E9E2"/><g ${O}><path d="M60 50h120l30 30l-30 30H60z" fill="${CREAM}"/><circle cx="188" cy="80" r="6" fill="#F2E9E2"/></g>` +
    `<text x="118" y="90" text-anchor="middle" font-size="26" font-family="Lexend,sans-serif" font-weight="700" fill="${RED}">¥99,800</text>` +
    `<path d="M226 50v-20M240 56l14-14M212 54l-12-14" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`),
  coins: svg('Japanese coins on a counter',
    `<rect width="280" height="160" fill="#EFE7DA"/><rect y="104" width="280" height="56" fill="${WOOD}"/><g ${O}>` +
    `<circle cx="90" cy="96" r="24" fill="#E3C46A"/><circle cx="90" cy="96" r="6" fill="#EFE7DA"/><circle cx="150" cy="104" r="22" fill="#D8D8D8"/><circle cx="200" cy="96" r="20" fill="#C98B5A"/><circle cx="200" cy="96" r="5" fill="#EFE7DA"/></g>` +
    `<text x="150" y="110" text-anchor="middle" font-size="14" font-family="Lexend,sans-serif" font-weight="700" fill="${INK}">100</text>`),
  notes: svg('Banknotes fanned out',
    `<rect width="280" height="160" fill="#ECE8DE"/><g ${O}><rect x="56" y="54" width="150" height="70" rx="4" fill="#D9C9A3" transform="rotate(-10 130 90)"/><rect x="70" y="46" width="150" height="70" rx="4" fill="#C9D6B8" transform="rotate(-2 145 80)"/>` +
    `<rect x="84" y="40" width="150" height="70" rx="4" fill="#E6D5C3"/><circle cx="194" cy="75" r="18" fill="none"/></g>` +
    `<text x="124" y="84" text-anchor="middle" font-size="22" font-family="Lexend,sans-serif" font-weight="700" fill="${INK}">1000</text>`),
  pricetag: svg('A camera on a shelf with a price tag',
    `<rect width="280" height="160" fill="#E8E6E0"/><rect y="112" width="280" height="10" fill="${WOOD}" ${O}/><g ${O}><rect x="54" y="62" width="100" height="50" rx="8" fill="#4A4A4A"/><circle cx="104" cy="87" r="16" fill="#3F6FA6"/>` +
    `<path d="M176 64h56l14 18l-14 18h-56z" fill="${CREAM}"/></g><text x="206" y="88" text-anchor="middle" font-size="15" font-family="Lexend,sans-serif" font-weight="700" fill="${RED}">¥?</text>`),
  ramensign: norenSign('A ramen shop doorway with a curtain that reads ラーメン', 'ラーメン', '#B5482F'),
  till: svg('A shop till with a shop assistant behind the counter',
    `<rect width="280" height="160" fill="#EDE5D6"/>` + person(196, 40, '#3F6FA6', HAIR_SHORT) +
    `<rect y="102" width="280" height="58" fill="${WOOD}" ${O}/><g ${O}><rect x="60" y="62" width="80" height="40" rx="4" fill="#D8D2C6"/><rect x="70" y="70" width="40" height="14" fill="#9CC45A"/><path d="M60 102l6-10h68l6 10" fill="#BDB3A2"/></g>`),
  game: svg('A handheld game controller',
    `<rect width="280" height="160" fill="#E6E4EE"/><g ${O}><path d="M70 70q0-18 18-18h104q18 0 18 18l10 50q2 14-12 14q-10 0-18-14l-6-10H98l-6 10q-8 14-18 14q-14 0-12-14z" fill="#5E6B7A"/>` +
    `<path d="M96 76v20M86 86h20" stroke-width="5" stroke="#FFFDF8"/><circle cx="182" cy="78" r="6" fill="${RED}"/><circle cx="196" cy="92" r="6" fill="#F2C14E"/></g>`),
  gum: svg('A pack of chewing gum',
    `<rect width="280" height="160" fill="#E4F0EA"/><g ${O}><rect x="80" y="56" width="120" height="50" rx="6" fill="#7FC4A0"/><path d="M80 72h120" fill="none"/>` +
    `<rect x="168" y="40" width="70" height="22" rx="4" fill="#FFFDF8" transform="rotate(-14 200 50)"/></g>`),
  cheese: svg('A wedge of cheese with holes',
    `<rect width="280" height="160" fill="#F2ECDA"/><g ${O}><path d="M70 110l140-50v54H70z" fill="#F5CF5A"/><path d="M70 110l140-50l-10-10L70 100z" fill="#F9E08A"/>` +
    `<circle cx="120" cy="104" r="7" fill="#E4B83E"/><circle cx="170" cy="92" r="9" fill="#E4B83E"/><circle cx="190" cy="106" r="5" fill="#E4B83E"/></g>`),
  dessert: svg('A pudding with cream and a cherry on a plate',
    `<rect width="280" height="160" fill="#F4ECE4"/><g ${O}><ellipse cx="140" cy="130" rx="70" ry="10" fill="${CREAM}"/><path d="M104 128l8-58h56l8 58z" fill="#F2C46B"/>` +
    `<path d="M112 70q28-14 56 0z" fill="#8A4A24"/><path d="M118 66q22-22 44 0" fill="#FFFDF8"/><circle cx="140" cy="44" r="8" fill="${RED}"/></g>`),
  tv: svg('A television on a low stand',
    `<rect width="280" height="160" fill="#E8E4DC"/><g ${O}><rect x="64" y="24" width="152" height="94" rx="6" fill="#4A4A4A"/><rect x="74" y="34" width="132" height="74" fill="#9CC4D9"/>` +
    `<path d="M74 92l30-24l24 18l30-28l48 42v8H74z" fill="#7FA487" stroke="none"/><rect x="96" y="120" width="88" height="14" fill="${WOOD}"/></g>`),
  bus: svg('A city bus',
    `<rect width="280" height="160" fill="#E4ECEF"/>${road}<g ${O}><rect x="36" y="48" width="208" height="70" rx="10" fill="#7FA487"/><path d="M36 100h208" stroke-width="2"/>` +
    `<rect x="50" y="58" width="34" height="26" fill="${GLASS}"/><rect x="92" y="58" width="34" height="26" fill="${GLASS}"/><rect x="134" y="58" width="34" height="26" fill="${GLASS}"/><rect x="200" y="58" width="32" height="44" fill="${GLASS}"/>` +
    `<circle cx="80" cy="120" r="12" fill="#4A4A4A"/><circle cx="204" cy="120" r="12" fill="#4A4A4A"/></g>`),
  door: svg('A wooden front door',
    `<rect width="280" height="160" fill="#EAE2D4"/><g ${O}><rect x="96" y="16" width="88" height="136" fill="${WOOD}"/><rect x="108" y="28" width="64" height="48" fill="#9C7A52"/><rect x="108" y="86" width="64" height="54" fill="#9C7A52"/>` +
    `<circle cx="166" cy="84" r="5" fill="#F2C14E"/></g><rect y="152" width="280" height="8" fill="#BDB3A2"/>`),
  pen: svg('A ballpoint pen',
    `<rect width="280" height="160" fill="#ECE8DE"/><g ${O}><path d="M60 110l140-60l12 10l-140 60z" fill="#3F6FA6"/><path d="M60 110l-14 14l26-4z" fill="#D8D2C6"/><path d="M180 60l26-12" stroke-width="5" stroke="#D8D2C6"/></g>`),
  bread: svg('A loaf of bread and a roll',
    `<rect width="280" height="160" fill="#F2E8D8"/><g ${O}><path d="M54 118q-6-56 66-56t66 56z" fill="#D9A15A"/><path d="M84 80l10 14M110 72l10 16M138 72l8 16" fill="none"/>` +
    `<ellipse cx="214" cy="110" rx="34" ry="20" fill="#E3B26E"/></g>`),
  deptstore: svg('A large department store building with flags',
    `<rect width="280" height="160" fill="#DFE8EE"/>${road}<g ${O}><rect x="40" y="30" width="200" height="96" fill="#F3E3C7"/><path d="M40 52h200M40 76h200M40 100h200" stroke-width="1.5"/>` +
    `<rect x="116" y="98" width="48" height="28" fill="${GLASS}"/><path d="M60 30V8M220 30V8" fill="none"/><path d="M60 8h18l-4 6l4 6H60zM220 8h18l-4 6l4 6h-18z" fill="${RED}"/></g>`),
  piano: svg('An upright piano',
    `<rect width="280" height="160" fill="#ECE6DC"/><g ${O}><rect x="66" y="24" width="148" height="112" rx="4" fill="#3A2E26"/><rect x="66" y="84" width="148" height="20" fill="#FFFDF8"/>` +
    Array.from({ length: 9 }, (_, i) => `<path d="M${82 + i * 14} 84v20" stroke-width="1"/>`).join('') + Array.from({ length: 6 }, (_, i) => `<rect x="${86 + i * 20}" y="84" width="7" height="12" fill="#3A2E26"/>`).join('') + `</g>`),
  toilet: svg('A restroom sign with a man and a woman figure',
    `<rect width="280" height="160" fill="#E4ECEF"/><g ${O}><rect x="70" y="24" width="140" height="112" rx="10" fill="#FFFDF8"/><path d="M140 34v92" fill="none"/>` +
    `<circle cx="106" cy="52" r="9" fill="#3F6FA6"/><path d="M94 66h24v34h-6v22h-12v-22h-6z" fill="#3F6FA6"/><circle cx="174" cy="52" r="9" fill="${RED}"/><path d="M164 66h20l8 36h-10v20h-16v-20h-10z" fill="${RED}"/></g>`),
  shopwelcome: svg('A shop assistant bowing at the door as a customer walks in',
    `<rect width="280" height="160" fill="#EEE6D8"/><rect x="150" y="20" width="110" height="140" fill="${GLASS}" ${O}/>` + person(200, 50, '#E0B25C', HAIR_SHORT) +
    `<g transform="translate(92 60) rotate(-24)">${person(0, 0, '#3F6FA6', HAIR_BACK)}</g>`),
  handover: svg('One hand passing a paper bag to another',
    `<rect width="280" height="160" fill="#F0E8DA"/><g ${O}><path d="M110 50h60l8 70h-76z" fill="#D9B98A"/><path d="M124 50q16-20 32 0" fill="none"/>` +
    `<path d="M40 118q30-10 64 0v14H40z" fill="#F1CFAE"/><path d="M240 118q-30-10-64 0v14h64z" fill="#E9BE98"/></g>`),
  bakery: svg('A bakery counter with breads on shelves',
    `<rect width="280" height="160" fill="#F2E7D4"/><g ${O}><rect x="24" y="20" width="232" height="66" fill="${WOOD}"/><path d="M24 54h232" stroke-width="3"/>` +
    `<ellipse cx="60" cy="44" rx="20" ry="9" fill="#D9A15A"/><ellipse cx="110" cy="44" rx="20" ry="9" fill="#E3B26E"/><ellipse cx="160" cy="44" rx="20" ry="9" fill="#C98B5A"/><ellipse cx="210" cy="44" rx="20" ry="9" fill="#D9A15A"/>` +
    `<path d="M50 76q10-12 20 0zM100 76q10-12 20 0zM150 76q10-12 20 0zM200 76q10-12 20 0z" fill="#E3B26E"/><rect x="0" y="104" width="280" height="56" fill="${CREAM}"/></g>`),
  toiletsign: svg('A station sign with an arrow that reads トイレ',
    `<rect width="280" height="160" fill="#D8E0E6"/><g ${O}><rect x="40" y="40" width="200" height="70" rx="6" fill="#2F4A6A"/><path d="M190 75h28M206 63l12 12l-12 12" fill="none" stroke="#FFFDF8" stroke-width="5"/></g>` +
    `<text x="116" y="88" text-anchor="middle" font-size="32" font-family="Klee One,sans-serif" font-weight="700" fill="#FFFDF8">トイレ</text>`),
  shirt: svg('A T-shirt',
    `<rect width="280" height="160" fill="#E8EEF2"/><g ${O}><path d="M112 24l-46 22l14 30l18-8v70h84v-70l18 8l14-30l-46-22q-14 14-28 0z" fill="#F2F2EE"/><path d="M112 24q14 16 28 0" fill="none"/></g>`),
  juice: svg('A glass of orange juice with a straw',
    `<rect width="280" height="160" fill="#F6EDDC"/><g ${O}><path d="M110 40h60l-8 96h-44z" fill="#FFFDF8"/><path d="M113 66h54l-6 70h-42z" fill="#F5A63A"/><path d="M150 20l-6 100" stroke-width="5" stroke="${RED}"/>` +
    `<circle cx="186" cy="52" r="14" fill="#F5A63A"/><path d="M186 40v24M174 52h24" fill="none" stroke-width="1"/></g>`),
  chocolate: svg('A bar of chocolate, partly unwrapped',
    `<rect width="280" height="160" fill="#F2E7DE"/><g ${O}><rect x="70" y="50" width="140" height="60" rx="4" fill="#6B3E26"/><path d="M105 50v60M140 50v60M175 50v60M70 80h140" fill="none" stroke="#4A2A18"/>` +
    `<path d="M140 46h74v68h-74z" fill="#C0533A"/><rect x="160" y="68" width="36" height="24" fill="#F2C14E"/></g>`),
  bed: svg('A bed with a pillow and blanket',
    `<rect width="280" height="160" fill="#E8E4EE"/><g ${O}><rect x="40" y="40" width="20" height="94" fill="${WOOD}"/><rect x="60" y="84" width="180" height="30" fill="#FFFDF8"/>` +
    `<rect x="70" y="70" width="50" height="20" rx="8" fill="#FFFDF8"/><path d="M112 84h128v30H112z" fill="#7A9CC6"/><path d="M60 114h180v14H60z" fill="${WOOD}"/></g>`),
  cup: svg('A plain cup',
    `<rect width="280" height="160" fill="#EDE8E0"/><g ${O}><path d="M100 50h80l-8 80h-64z" fill="#9CC4D9"/><ellipse cx="140" cy="50" rx="40" ry="8" fill="#FFFDF8"/><path d="M180 66q22 0 18 18t-24 16" fill="none" stroke-width="5"/></g>`),
  cookie: svg('Round biscuits with chocolate chips',
    `<rect width="280" height="160" fill="#F2E8DA"/><g ${O}><circle cx="112" cy="86" r="38" fill="#E0B26E"/><circle cx="180" cy="98" r="30" fill="#D9A15A"/></g>` +
    `<g fill="#5A3420"><circle cx="100" cy="74" r="5"/><circle cx="124" cy="92" r="5"/><circle cx="104" cy="104" r="4"/><circle cx="176" cy="90" r="4"/><circle cx="188" cy="108" r="4"/></g>`),
  football: svg('A football on grass in front of a goal',
    `<rect width="280" height="160" fill="#DDEBF0"/><rect y="104" width="280" height="56" fill="#8DBF73"/><g ${O}><path d="M150 104V40h110v64" fill="none" stroke-width="4" stroke="#FFFDF8"/>` +
    `<circle cx="96" cy="112" r="24" fill="#FFFDF8"/><path d="M96 102l9 7l-3 10h-12l-3-10z" fill="${INK}"/></g>`),
  metoo: svg('Two people, one pointing at herself',
    `<rect width="280" height="160" fill="#EEF0E2"/>` + person(90, 50, '#7FA487', HAIR_SHORT) + person(190, 50, '#C0533A', HAIR_BACK) +
    `<path d="M196 104l-14-12" stroke="#F1CFAE" stroke-width="6" stroke-linecap="round"/>`),
  notmine: svg('A hand holding out a cup and another hand waving it away',
    `<rect width="280" height="160" fill="#F0E9DE"/><g ${O}><path d="M30 104q30-10 60 0v16H30z" fill="#E9BE98"/><path d="M92 84h36l-4 40h-28z" fill="#9CC4D9"/>` +
    `<path d="M196 50v52q0 10 10 10h30q10 0 10-10V64q0-8-8-8v-6q0-8-8-8t-8 8v-4q0-8-8-8t-8 8v4q0-8-8-8t-8 8z" fill="#F1CFAE"/></g>`),
  agree: svg('Two people nodding over a plate of biscuits',
    `<rect width="280" height="160" fill="#F4ECDF"/>` + person(80, 52, '#3F6FA6', HAIR_BACK) + person(200, 52, '#E0B25C', HAIR_SHORT) +
    `<g ${O}><ellipse cx="140" cy="132" rx="40" ry="8" fill="${CREAM}"/><circle cx="128" cy="126" r="9" fill="#E0B26E"/><circle cx="152" cy="126" r="9" fill="#D9A15A"/></g>`),
  menusign: svg('A small café board by a door that reads メニュー',
    `<rect width="280" height="160" fill="#E9DFCF"/><rect x="170" y="10" width="90" height="150" fill="${WOOD}" stroke="${INK}" stroke-width="2"/><rect y="138" width="280" height="22" fill="#CDBD9F"/>` +
    `<g ${O}><path d="M56 150l14-110M146 150l-14-110" fill="none" stroke-width="5" stroke="${WOOD}"/><rect x="40" y="30" width="122" height="90" rx="6" fill="#2F3A33" stroke-width="5" stroke="${WOOD}"/></g>` +
    `<text x="101" y="68" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="700" fill="#FFF7E8">メニュー</text>` +
    `<path d="M60 88h82M60 104h60" stroke="#F6D27A" stroke-width="4" stroke-linecap="round"/>`),
  picnic: svg('A picnic blanket in a park with a basket and cups',
    `<rect width="280" height="160" fill="#DDEBF0"/><path d="M0 90Q140 70 280 92V160H0z" fill="#9CC98A"/><circle cx="230" cy="44" r="20" fill="#F6D27A"/>` +
    `<path d="M40 70q0-30 20-30t20 30z" fill="${LEAF}" stroke="${INK}" stroke-width="2"/><path d="M60 70v24" stroke="${WOOD}" stroke-width="5"/>` +
    `<g ${O}><path d="M60 140l40-34h120l-20 34z" fill="#E8A0A0"/><path d="M80 140l30-34M120 140l22-34M160 140l16-34" fill="none" stroke="#FFFDF8" stroke-width="3"/>` +
    `<path d="M120 112h40l-4 18h-32z" fill="${WOOD}"/><path d="M126 112q14-14 28 0" fill="none"/><path d="M180 114h12l-2 14h-8z" fill="#9CC4D9"/></g>`),
  eat: svg('A person eating rice with chopsticks',
    `<rect width="280" height="160" fill="#F3E9DA"/>` + person(120, 40, '#7FA487', HAIR_SHORT) +
    `<g ${O}><path d="M120 110h56q-4 22-28 22t-28-22z" fill="#FFFDF8"/><path d="M128 110q20-12 40 0" fill="#FFFDF8"/><path d="M180 70l-30 36M190 76l-34 32" stroke-width="3" stroke="${WOOD}"/></g>`),
  drink: svg('A person drinking from a glass',
    `<rect width="280" height="160" fill="#E8F0F2"/>` + person(130, 40, '#3F6FA6', HAIR_BACK) +
    `<g ${O}><path d="M146 54l22-4l4 34l-18 4z" fill="#BFD6E6"/><path d="M150 64l20-3l2 20l-18 3z" fill="#7FB3D5" stroke="none"/></g>`),
  watch: svg('A person on a sofa watching television',
    `<rect width="280" height="160" fill="#ECE6DC"/><g ${O}><rect x="170" y="40" width="90" height="60" rx="4" fill="#4A4A4A"/><rect x="178" y="48" width="74" height="44" fill="#9CC4D9"/><rect x="196" y="100" width="38" height="10" fill="${WOOD}"/>` +
    `<rect x="20" y="96" width="120" height="40" rx="10" fill="#C0533A"/></g>` + person(80, 50, '#E0B25C', HAIR_SHORT)),
  read: svg('A person reading an open book',
    `<rect width="280" height="160" fill="#F2EADB"/>` + person(140, 30, '#5E8A9A', HAIR_BACK) +
    `<g ${O}><path d="M100 100l40 8v34l-40-8z" fill="#FFFDF8"/><path d="M180 100l-40 8v34l40-8z" fill="#FFFDF8"/><path d="M108 112l24 4M108 122l24 4M172 112l-24 4M172 122l-24 4" fill="none" stroke-width="1.5"/></g>`),
  book: svg('A closed hardback book',
    `<rect width="280" height="160" fill="#EFE8DA"/><g ${O}><rect x="96" y="22" width="96" height="118" rx="4" fill="#3F6FA6"/><path d="M106 22v118" fill="none"/><rect x="118" y="44" width="56" height="20" rx="2" fill="${CREAM}"/>` +
    `<path d="M192 26v110h6V30z" fill="#FFFDF8"/></g>`),
  tea: svg('A cup of green tea without a handle and a teapot',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><path d="M150 76h60l-6 50q-2 8-10 8h-28q-8 0-10-8z" fill="#E9E2CC"/><ellipse cx="180" cy="76" rx="30" ry="6" fill="#9CC45A"/>` +
    `<path d="M60 70q0-24 40-24t40 24v40q0 16-40 16t-40-16z" fill="${LEAF}"/><path d="M140 82q20-6 18-22" fill="none" stroke-width="5"/><path d="M84 44q16-14 32 0" fill="none" stroke-width="4"/></g>`),
  listen: svg('A person with headphones and music notes',
    `<rect width="280" height="160" fill="#ECE8F0"/>` + person(120, 40, '#C0533A', HAIR_SHORT) +
    `<g ${O}><path d="M104 60q0-24 16-24t16 24" fill="none" stroke-width="5"/><rect x="98" y="54" width="10" height="16" rx="3" fill="${INK}"/><rect x="132" y="54" width="10" height="16" rx="3" fill="${INK}"/></g>` +
    `<path d="M180 40v34M180 40l20-6v30" stroke="${INK}" stroke-width="3" fill="none"/><circle cx="175" cy="76" r="6" fill="${INK}"/><circle cx="195" cy="66" r="6" fill="${INK}"/>`),
  talk: svg('Two people talking with speech bubbles',
    `<rect width="280" height="160" fill="#F2EADB"/>` + person(80, 60, '#3F6FA6', HAIR_SHORT) + person(200, 60, '#E0B25C', HAIR_BACK) +
    `<g ${O}><path d="M60 20h60v28h-34l-10 10v-10H60z" fill="${CREAM}"/><path d="M160 26h60v28h-16v10l-10-10h-34z" fill="${CREAM}"/></g>`),
  study: svg('A desk with an open notebook, a pencil and a lamp',
    `<rect width="280" height="160" fill="#ECE6DC"/><g ${O}><rect x="30" y="100" width="220" height="12" fill="${WOOD}"/><path d="M90 98l40-6v8l-40 6zM170 98l-40-6v8l40 6z" fill="#FFFDF8"/>` +
    `<path d="M200 98V50l-30-16" fill="none" stroke-width="4"/><path d="M152 30l26-10l8 18z" fill="#F2C14E"/><path d="M180 96l20-20" stroke-width="4" stroke="#F2C14E"/></g>`),
  do: svg('A tennis ball and racket beside a football: playing sport',
    `<rect width="280" height="160" fill="#E4EEDC"/><g ${O}><ellipse cx="96" cy="64" rx="30" ry="36" fill="none" stroke-width="5" stroke="#C0533A"/><path d="M96 100v40" stroke-width="8"/>` +
    `<circle cx="170" cy="110" r="22" fill="#FFFDF8"/><path d="M170 100l8 6l-3 9h-10l-3-9z" fill="${INK}"/><circle cx="214" cy="60" r="12" fill="#D8E35C"/></g>`),
  music: svg('Music notes on a staff',
    `<rect width="280" height="160" fill="#F0ECF4"/><path d="M40 50h200M40 66h200M40 82h200M40 98h200M40 114h200" stroke="${SLATE}" stroke-width="1.5"/>` +
    `<g fill="${INK}"><ellipse cx="100" cy="106" rx="10" ry="7"/><ellipse cx="160" cy="90" rx="10" ry="7"/><ellipse cx="200" cy="74" rx="10" ry="7"/></g>` +
    `<path d="M109 106V54M169 90V40M209 74V36M169 40l40-4" stroke="${INK}" stroke-width="3" fill="none"/>`),
  daily: svg('A diary page with a sun and a moon: a day from morning to night',
    `<rect width="280" height="160" fill="#EFE8DA"/><g ${O}><rect x="60" y="16" width="160" height="128" rx="4" fill="#FFFDF8"/><path d="M140 16v128" fill="none"/>` +
    `<circle cx="96" cy="44" r="12" fill="#F2B23C"/><path d="M196 36a12 12 0 1 0 0 18a9 9 0 1 1 0-18z" fill="#5E6B7A"/></g>` +
    `<path d="M76 74h48M76 92h40M76 110h46M156 74h48M156 92h36M156 110h44" stroke="${SLATE}" stroke-width="3" stroke-linecap="round"/>`),
  kanji1: svg('Platform signs numbered with the kanji 一, 二 and 三',
    `<rect width="280" height="160" fill="#D8E0E6"/><rect y="118" width="280" height="42" fill="#BDB3A2"/>` +
    [0, 1, 2].map((i) => `<g ${O}><rect x="${30 + i * 80}" y="30" width="60" height="60" rx="6" fill="#2F4A6A"/><path d="M${60 + i * 80} 90v28" stroke-width="4"/></g>`).join('') +
    `<text x="60" y="74" text-anchor="middle" font-size="34" font-family="Klee One,sans-serif" font-weight="700" fill="#FFFDF8">一</text>` +
    `<text x="140" y="74" text-anchor="middle" font-size="34" font-family="Klee One,sans-serif" font-weight="700" fill="#FFFDF8">二</text>` +
    `<text x="220" y="74" text-anchor="middle" font-size="34" font-family="Klee One,sans-serif" font-weight="700" fill="#FFFDF8">三</text>`),
  go: svg('A person walking away along a road with an arrow',
    `<rect width="280" height="160" fill="#E4ECEF"/>${road}` + person(100, 64, '#7FA487', HAIR_SHORT) +
    `<path d="M150 90h80M214 76l16 14l-16 14" stroke="${RED}" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`),
  gohome: svg('A person walking towards a house at dusk',
    `<rect width="280" height="160" fill="#F2D3B0"/>` + house(170, 126, 70, 46, RED, CREAM, true) + `<rect y="126" width="280" height="34" fill="#C9B48C"/>` + person(90, 64, '#3F6FA6', HAIR_BACK) +
    `<path d="M120 100h36M146 90l10 10l-10 10" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>`),
  come: svg('A person waving someone over towards them',
    `<rect width="280" height="160" fill="#EEF0E2"/>` + person(180, 50, '#C0533A', HAIR_SHORT) + person(70, 64, '#5E8A9A', HAIR_BACK, 0.8) +
    `<path d="M168 80l-16-26" stroke="#F1CFAE" stroke-width="6" stroke-linecap="round"/><path d="M120 100h-30M100 90l-10 10l10 10" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>`),
  home: svg('A home with a lit window and a front door',
    `<rect width="280" height="160" fill="#E9DCC6"/>` + house(90, 140, 100, 70, RED, CREAM, true) + `<rect y="140" width="280" height="20" fill="#A9B08A"/>`),
  library: svg('Library shelves full of books',
    `<rect width="280" height="160" fill="#EFE6D6"/><g ${O}><rect x="30" y="16" width="220" height="128" fill="${WOOD}"/><path d="M30 58h220M30 100h220" stroke-width="4"/></g>` +
    [24, 66, 108].map((y) => Array.from({ length: 11 }, (_, i) => `<rect x="${38 + i * 19}" y="${y}" width="15" height="34" fill="${['#C0533A', '#3F6FA6', '#7FA487', '#E0B25C', '#7A9CC6'][i % 5]}" stroke="${INK}" stroke-width="1.5"/>`).join('')).join('')),
  japan: svg('A simple map of Japan',
    `<rect width="280" height="160" fill="#CFE2EE"/><g ${O}><path d="M196 14q14 6 10 24q-10 10-22 4q-6-14 12-28z" fill="#A9C88A"/><path d="M176 50q14 10 6 34l-26 30q-20 12-40 18l-30 6q-8-6 0-14l30-12q18-10 30-26q12-20 30-36z" fill="#A9C88A"/>` +
    `<path d="M80 136q10 -2 16 4l-10 10q-12-4-6-14z" fill="#A9C88A"/><path d="M106 132q12-2 14 6q-8 6-16 2z" fill="#A9C88A"/></g><circle cx="168" cy="92" r="5" fill="${RED}"/>`),
  everyday: svg('A calendar with every day ticked',
    `<rect width="280" height="160" fill="#EFE8DA"/><g ${O}><rect x="64" y="20" width="152" height="124" rx="6" fill="#FFFDF8"/><rect x="64" y="20" width="152" height="26" rx="6" fill="${RED}"/></g>` +
    Array.from({ length: 14 }, (_, i) => `<path d="M${76 + (i % 7) * 20} ${70 + Math.floor(i / 7) * 34}l6 6l10-12" stroke="${LEAF}" stroke-width="3" fill="none" stroke-linecap="round"/>`).join('')),
  tomorrow: svg('A calendar page with an arrow to the next day',
    `<rect width="280" height="160" fill="#EEE9DD"/><g ${O}><rect x="40" y="30" width="80" height="96" rx="6" fill="#FFFDF8"/><rect x="160" y="30" width="80" height="96" rx="6" fill="#FFFDF8"/><rect x="40" y="30" width="80" height="20" rx="6" fill="#B8B2A6"/><rect x="160" y="30" width="80" height="20" rx="6" fill="${RED}"/></g>` +
    `<text x="80" y="100" text-anchor="middle" font-size="34" font-family="Lexend,sans-serif" font-weight="600" fill="#8A847A">3</text><text x="200" y="100" text-anchor="middle" font-size="34" font-family="Lexend,sans-serif" font-weight="600" fill="${INK}">4</text>` +
    `<path d="M126 78h28M146 70l8 8l-8 8" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>`),
  tonight: svg('A night sky with a moon over houses',
    `<rect width="280" height="160" fill="#2F3A5A"/><path d="M210 30a20 20 0 1 0 0 34a15 15 0 1 1 0-34z" fill="#F6D27A"/>` +
    `<g fill="#F6D27A"><circle cx="60" cy="30" r="2"/><circle cx="120" cy="50" r="2"/><circle cx="160" cy="24" r="2"/></g>` + street(true) + road),
  weekend: svg('A calendar with Saturday and Sunday circled',
    `<rect width="280" height="160" fill="#EFE8DA"/><g ${O}><rect x="40" y="40" width="200" height="80" rx="6" fill="#FFFDF8"/></g>` +
    Array.from({ length: 7 }, (_, i) => `<rect x="${52 + i * 26}" y="70" width="18" height="18" rx="3" fill="${i > 4 ? '#F6D27A' : '#E6DFD2'}"/>`).join('') +
    `<ellipse cx="${52 + 5 * 26 + 22}" cy="79" rx="34" ry="20" fill="none" stroke="${RED}" stroke-width="3"/>`),
  kanji2: svg('A calendar page showing the kanji 十',
    `<rect width="280" height="160" fill="#EEE9DD"/><g ${O}><rect x="90" y="20" width="100" height="120" rx="6" fill="#FFFDF8"/><rect x="90" y="20" width="100" height="24" rx="6" fill="${RED}"/></g>` +
    `<text x="140" y="116" text-anchor="middle" font-size="62" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">十</text>`),
  goingplaces: svg('A signpost pointing to school, library and home',
    `<rect width="280" height="160" fill="#DCE8EE"/><rect y="130" width="280" height="30" fill="#A9B08A"/><g ${O}><path d="M140 140V30" stroke-width="6" stroke="${WOOD}"/>` +
    `<path d="M146 36h80l14 10l-14 10h-80z" fill="${CREAM}"/><path d="M134 66h-80l-14 10l14 10h80z" fill="#F6D27A"/><path d="M146 96h70l14 10l-14 10h-70z" fill="#BFD6E6"/></g>`),
  getup: svg('A person stretching beside a bed and an alarm clock at seven',
    `<rect width="280" height="160" fill="#FBEBD0"/><g ${O}><rect x="150" y="96" width="110" height="26" fill="#FFFDF8"/><rect x="150" y="122" width="110" height="10" fill="${WOOD}"/><rect x="200" y="96" width="60" height="26" fill="#7A9CC6"/>` +
    `<circle cx="214" cy="62" r="18" fill="#FFFDF8"/><path d="M214 50v12l-8 6" fill="none"/></g>` + person(90, 50, '#F2C14E', HAIR_SHORT) +
    `<path d="M74 84l-16-30M106 84l16-30" stroke="#F1CFAE" stroke-width="6" stroke-linecap="round"/>`),
  sleep: svg('A person asleep in bed under the moon',
    `<rect width="280" height="160" fill="#2F3A5A"/><path d="M226 24a16 16 0 1 0 0 28a12 12 0 1 1 0-28z" fill="#F6D27A"/><g ${O}><rect x="40" y="96" width="200" height="30" fill="#FFFDF8"/>` +
    `<rect x="40" y="126" width="200" height="10" fill="${WOOD}"/><path d="M100 96h140v30H100z" fill="#7A9CC6"/><circle cx="76" cy="88" r="14" fill="#F1CFAE"/><path d="M62 88a14 14 0 0 1 28 0z" fill="${INK}"/></g>` +
    `<text x="110" y="70" font-size="20" font-family="Lexend,sans-serif" font-weight="700" fill="#BFD6E6">z z</text>`),
  breakfast: svg('Breakfast: toast, an egg and a cup of tea',
    `<rect width="280" height="160" fill="#FBEBD0"/><g ${O}><ellipse cx="120" cy="116" rx="70" ry="16" fill="#FFFDF8"/><path d="M80 110q-4-36 20-36q24 0 20 36z" fill="#E3B26E"/>` +
    `<ellipse cx="150" cy="108" rx="22" ry="12" fill="#FFFDF8"/><circle cx="150" cy="106" r="7" fill="#F2B23C"/><path d="M200 84h44l-4 40h-36z" fill="#E9E2CC"/><ellipse cx="222" cy="84" rx="22" ry="5" fill="#9CC45A"/></g>`),
  dinner: svg('Dinner: rice, soup and fish on a table at night',
    `<rect width="280" height="160" fill="#4A3B30"/><rect y="96" width="280" height="64" fill="${WOOD}"/><g ${O}><path d="M50 100h50q-4 24-25 24t-25-24z" fill="#FFFDF8"/><path d="M56 100q19-14 38 0" fill="#FFFDF8"/>` +
    `<path d="M112 100h50q-4 24-25 24t-25-24z" fill="#8A4A24"/><ellipse cx="210" cy="118" rx="40" ry="10" fill="#FFFDF8"/><path d="M180 114q30-16 58 0q-30 10-58 0z" fill="#9AA7B4"/></g>`),
  kanji3: svg('A price tag reading 五百円',
    `<rect width="280" height="160" fill="#F2E9E2"/><g ${O}><path d="M40 50h170l30 30l-30 30H40z" fill="${CREAM}"/><circle cx="218" cy="80" r="6" fill="#F2E9E2"/></g>` +
    `<text x="124" y="96" text-anchor="middle" font-size="42" font-family="Klee One,sans-serif" font-weight="700" fill="${RED}">五百円</text>`),
  dayplan: svg('A clock face beside a sun and a moon: a day planned by the hour',
    `<rect width="280" height="160" fill="#EFE8DA"/><g ${O}><circle cx="140" cy="80" r="52" fill="#FFFDF8"/><path d="M140 80V44M140 80l26 14" fill="none" stroke-width="4"/></g>` +
    Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return `<circle cx="${(140 + Math.sin(a) * 44).toFixed(1)}" cy="${(80 - Math.cos(a) * 44).toFixed(1)}" r="2.5" fill="${INK}"/>`; }).join('') +
    `<circle cx="44" cy="48" r="16" fill="#F2B23C"/><path d="M240 40a16 16 0 1 0 0 28a12 12 0 1 1 0-28z" fill="#5E6B7A"/>`),
  clocksign: svg('A shop door with opening hours in kanji: 十時 to 八時',
    `<rect width="280" height="160" fill="#E9DFCF"/><g ${O}><rect x="70" y="10" width="140" height="150" fill="${GLASS}"/><rect x="96" y="40" width="88" height="56" rx="4" fill="#FFFDF8"/></g>` +
    `<text x="140" y="64" text-anchor="middle" font-size="18" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">十時〜</text>` +
    `<text x="140" y="88" text-anchor="middle" font-size="18" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">八時</text>`),
  often: svg('A week of seven days with five of them ticked',
    `<rect width="280" height="160" fill="#EEF0E2"/>` + Array.from({ length: 7 }, (_, i) => `<g ${O}><rect x="${24 + i * 34}" y="60" width="28" height="40" rx="4" fill="#FFFDF8"/></g>` + (i % 3 !== 2 ? `<path d="M${30 + i * 34} 80l6 6l10-12" stroke="${LEAF}" stroke-width="3" fill="none" stroke-linecap="round"/>` : '')).join('')),
  sometimes: svg('A week of seven days with two of them ticked',
    `<rect width="280" height="160" fill="#EEF0E2"/>` + Array.from({ length: 7 }, (_, i) => `<g ${O}><rect x="${24 + i * 34}" y="60" width="28" height="40" rx="4" fill="#FFFDF8"/></g>` + (i === 1 || i === 5 ? `<path d="M${30 + i * 34} 80l6 6l10-12" stroke="${LEAF}" stroke-width="3" fill="none" stroke-linecap="round"/>` : '')).join('')),
  notmuch: svg('A dusty television with a single tick on a long calendar',
    `<rect width="280" height="160" fill="#ECE6DC"/><g ${O}><rect x="80" y="30" width="120" height="80" rx="6" fill="#4A4A4A"/><rect x="90" y="40" width="100" height="60" fill="#8A8A8A"/><rect x="118" y="110" width="44" height="12" fill="${WOOD}"/></g>` +
    `<path d="M100 50l20 20M150 46l24 24" stroke="#D8D2C6" stroke-width="2" opacity=".6"/>`),
  never: svg('A wine glass with a no sign over it',
    `<rect width="280" height="160" fill="#F1E6E4"/><g ${O}><path d="M118 40h44q2 30-22 34q-24-4-22-34z" fill="#FFFDF8"/><path d="M140 74v40M124 116h32" fill="none"/></g>` +
    `<circle cx="140" cy="80" r="54" fill="none" stroke="${RED}" stroke-width="8"/><path d="M102 42l76 76" stroke="${RED}" stroke-width="8"/>`),
  nomeat: svg('A plate of meat pushed away by a hand',
    `<rect width="280" height="160" fill="#F2E8DD"/><g ${O}><ellipse cx="110" cy="100" rx="60" ry="16" fill="#FFFDF8"/><ellipse cx="110" cy="94" rx="34" ry="12" fill="#B5634A"/>` +
    `<path d="M196 60v52q0 10 10 10h30q10 0 10-10V74q0-8-8-8v-6q0-8-8-8t-8 8v-4q0-8-8-8t-8 8v4q0-8-8-8t-8 8z" fill="#F1CFAE"/></g>`),
  askyes: svg('Two people, one asking, one answering with a nod',
    `<rect width="280" height="160" fill="#F2EADB"/>` + person(80, 56, '#C0533A', HAIR_BACK) + person(200, 56, '#3F6FA6', HAIR_BACK) +
    `<g ${O}><path d="M60 16h50v26h-30l-8 8v-8H60z" fill="${CREAM}"/></g><text x="85" y="36" text-anchor="middle" font-size="18" font-family="Lexend,sans-serif" font-weight="700" fill="${INK}">?</text>`),
  together: svg('Two people walking side by side',
    `<rect width="280" height="160" fill="#E4ECEF"/>${road}` + person(110, 64, '#7FA487', HAIR_SHORT) + person(166, 64, '#E0B25C', HAIR_BACK)),
  film: svg('A film reel and a strip of film',
    `<rect width="280" height="160" fill="#2F3A4A"/><g ${O}><circle cx="96" cy="80" r="44" fill="#5E6B7A"/><circle cx="96" cy="80" r="8" fill="#2F3A4A"/>` +
    [0, 1, 2, 3, 4].map((i) => { const a = (i / 5) * Math.PI * 2; return `<circle cx="${(96 + Math.cos(a) * 24).toFixed(1)}" cy="${(80 + Math.sin(a) * 24).toFixed(1)}" r="9" fill="#2F3A4A"/>`; }).join('') +
    `<path d="M140 100h120v34H140z" fill="#4A4A4A"/></g>` + Array.from({ length: 6 }, (_, i) => `<rect x="${148 + i * 19}" y="106" width="11" height="22" fill="#F6D27A"/>`).join('')),
  invite: svg('A person holding two cinema tickets towards a friend',
    `<rect width="280" height="160" fill="#F3E9DA"/>` + person(90, 50, '#C0533A', HAIR_BACK) + person(200, 50, '#3F6FA6', HAIR_SHORT) +
    `<g ${O}><rect x="120" y="70" width="36" height="20" rx="3" fill="#F6D27A" transform="rotate(-10 138 80)"/><rect x="126" y="78" width="36" height="20" rx="3" fill="#F2C14E" transform="rotate(6 144 88)"/></g>`),
  letsgo: svg('Two friends heading off together with a clock showing seven',
    `<rect width="280" height="160" fill="#E4ECEF"/>${road}` + person(90, 64, '#7FA487', HAIR_SHORT) + person(140, 64, '#E0B25C', HAIR_BACK) +
    `<g ${O}><circle cx="222" cy="52" r="26" fill="#FFFDF8"/><path d="M222 52V34M222 52l-12 10" fill="none" stroke-width="3"/></g>`),
  cinema: svg('A cinema front with a big screen sign and lights',
    `<rect width="280" height="160" fill="#2F3A4A"/>${road}<g ${O}><rect x="50" y="30" width="180" height="96" fill="#C0533A"/><rect x="70" y="44" width="140" height="40" fill="#FFF3D0"/>` +
    `<rect x="116" y="96" width="48" height="30" fill="${GLASS}"/></g>` + Array.from({ length: 9 }, (_, i) => `<circle cx="${62 + i * 20}" cy="36" r="3" fill="#F6D27A"/>`).join('')),
  cinemasign: svg('A cinema timetable board showing 七時',
    `<rect width="280" height="160" fill="#2F3A4A"/><g ${O}><rect x="60" y="24" width="160" height="112" rx="6" fill="#1F2640"/></g>` +
    `<text x="140" y="70" text-anchor="middle" font-size="30" font-family="Klee One,sans-serif" font-weight="700" fill="#F6D27A">七時</text>` +
    `<path d="M88 96h104M88 114h70" stroke="#BFD6E6" stroke-width="4" stroke-linecap="round" opacity=".7"/>`),
  weekchart: svg('A survey sheet with ticks and crosses',
    `<rect width="280" height="160" fill="#EFE8DA"/><g ${O}><rect x="70" y="16" width="140" height="128" rx="4" fill="#FFFDF8"/></g>` +
    [0, 1, 2, 3].map((r) => `<path d="M86 ${44 + r * 26}h60" stroke="${SLATE}" stroke-width="3" stroke-linecap="round"/>` + (r % 2 ? `<path d="M170 ${38 + r * 26}l12 12M182 ${38 + r * 26}l-12 12" stroke="${RED}" stroke-width="3"/>` : `<path d="M168 ${44 + r * 26}l6 6l10-12" stroke="${LEAF}" stroke-width="3" fill="none"/>`)).join('')),
  freetime: svg('An hourglass beside an empty diary page: free time',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><rect x="150" y="24" width="90" height="112" rx="4" fill="#FFFDF8"/><path d="M70 24h50M70 136h50M76 24q0 40 19 56q-19 16-19 56M114 24q0 40-19 56q19 16 19 56" fill="#F6E7B0"/></g>` +
    `<path d="M84 120q11-12 22 0z" fill="#E0B25C"/><path d="M164 50h60M164 72h60M164 94h60M164 116h60" stroke="#D8D2C6" stroke-width="2"/>`),
  parttime: svg('A person in an apron working behind a café counter',
    `<rect width="280" height="160" fill="#F3E3C7"/>` + person(140, 30, '#3F6FA6', HAIR_BACK) + `<g ${O}><path d="M126 66h28v26h-28z" fill="#FFFDF8"/><rect x="40" y="96" width="200" height="64" fill="${WOOD}"/>` +
    `<path d="M60 96v-16h20v16M200 96v-22h14v22" fill="#FFFDF8"/></g>`),
  classroom: svg('A classroom with a blackboard and desks',
    `<rect width="280" height="160" fill="#EDE6D6"/><g ${O}><rect x="50" y="14" width="180" height="70" rx="4" fill="#3E5A4A"/><path d="M50 84h180" stroke-width="5" stroke="${WOOD}"/>` +
    [0, 1, 2].map((i) => `<rect x="${44 + i * 70}" y="112" width="52" height="10" fill="${WOOD}"/><path d="M${50 + i * 70} 122v26M${90 + i * 70} 122v26" stroke="${WOOD}" stroke-width="4"/>`).join('') + `</g>` +
    `<path d="M72 40h60M72 58h90" stroke="#E9E2CC" stroke-width="3" stroke-linecap="round"/>`),
  child: svg('A small child holding an adult’s hand',
    `<rect width="280" height="160" fill="#E4ECEF"/><rect y="138" width="280" height="22" fill="#A9B08A"/>` + person(110, 50, '#5E8A9A', HAIR_SHORT, 1.4) + person(176, 84, '#F2C14E', HAIR_BACK, 0.85) +
    `<path d="M130 120q16 10 30 4" stroke="#F1CFAE" stroke-width="6" fill="none" stroke-linecap="round"/>`),
  bird: svg('A small bird sitting on a branch',
    `<rect width="280" height="160" fill="#DCEAF2"/><path d="M20 120q120-20 240 6" stroke="${WOOD}" stroke-width="8" fill="none" stroke-linecap="round"/><ellipse cx="200" cy="112" rx="14" ry="6" fill="${LEAF}"/>` +
    `<g ${O}><ellipse cx="140" cy="92" rx="30" ry="22" fill="#7A9CC6"/><circle cx="164" cy="72" r="14" fill="#7A9CC6"/><path d="M176 70l12 4l-12 4z" fill="#F2B23C"/><path d="M112 88l-22-8l6 16z" fill="#5E7EA6"/><path d="M132 114v8M146 114v8" fill="none"/></g><circle cx="168" cy="68" r="2.5" fill="${INK}"/>`),
  park: svg('A park with trees, a bench and a path',
    `<rect width="280" height="160" fill="#DCEAF2"/><rect y="96" width="280" height="64" fill="#A9C88A"/><path d="M110 160q20-40 80-64h20q-50 30-50 64z" fill="#E6D7B8"/>` +
    `<g ${O}><path d="M50 110V70" stroke-width="6" stroke="${WOOD}"/><circle cx="50" cy="56" r="26" fill="${LEAF}"/><path d="M236 104V70" stroke-width="6" stroke="${WOOD}"/><circle cx="236" cy="56" r="22" fill="#7FA487"/>` +
    `<rect x="92" y="104" width="54" height="8" fill="${WOOD}"/><rect x="92" y="94" width="54" height="6" fill="${WOOD}"/><path d="M98 112v12M140 112v12" fill="none" stroke-width="3"/></g>`),
  bank: svg('A bank building with columns and a yen sign',
    `<rect width="280" height="160" fill="#E4E8EC"/><g ${O}><path d="M60 56L140 22L220 56z" fill="#CFC6B4"/><rect x="66" y="56" width="148" height="12" fill="#E6DFD2"/>` +
    [0, 1, 2, 3].map((i) => `<rect x="${78 + i * 36}" y="68" width="16" height="62" fill="#FFFDF8"/>`).join('') + `<rect x="56" y="130" width="168" height="12" fill="#E6DFD2"/></g>` +
    `<text x="140" y="50" text-anchor="middle" font-size="18" font-family="Lexend,sans-serif" font-weight="700" fill="${INK}">¥</text>`),
  pos_ue: posScene('A red ball on top of a table', TABLE + ball(140, 70)),
  pos_shita: posScene('A red ball under a table', TABLE + ball(140, 120)),
  pos_naka: posScene('A red ball inside an open box', `<g ${O}><rect x="96" y="70" width="88" height="64" fill="#B8935F"/></g>` + ball(140, 96) + `<g ${O}><path d="M96 98h88v36H96z" fill="#D9B88F"/><path d="M96 70l-18-18M184 70l18-18" fill="none" stroke-width="3"/></g>`),
  pos_mae: posScene('A red ball in front of a box', BOX() + ball(145, 124)),
  pos_ushiro: posScene('A red ball peeking out from behind a box', ball(178, 66) + BOX()),
  pos_tonari: posScene('A red ball right next to a box', BOX(90) + ball(186, 116)),
  pos_chikaku: svg('A house a short walk from a station',
    `<rect width="280" height="160" fill="#E4ECEF"/>${road}` + house(40, 126, 60, 40, RED, CREAM) + `<g ${O}><rect x="170" y="70" width="80" height="56" fill="#E6DFD2"/><rect x="164" y="62" width="92" height="10" fill="${SLATE}"/></g>` +
    `<path d="M108 108h54" stroke="${LEAF}" stroke-width="4" stroke-dasharray="6 6"/><path d="M108 100v16M162 100v16" stroke="${LEAF}" stroke-width="3"/>`),
  yesterday: svg('Two calendar pages with an arrow pointing back a day',
    `<rect width="280" height="160" fill="#EEE9DD"/><g ${O}><rect x="40" y="30" width="80" height="96" rx="6" fill="#FFFDF8"/><rect x="160" y="30" width="80" height="96" rx="6" fill="#FFFDF8"/><rect x="40" y="30" width="80" height="20" rx="6" fill="${RED}"/><rect x="160" y="30" width="80" height="20" rx="6" fill="#B8B2A6"/></g>` +
    `<text x="80" y="100" text-anchor="middle" font-size="34" font-family="Lexend,sans-serif" font-weight="600" fill="${INK}">3</text><text x="200" y="100" text-anchor="middle" font-size="34" font-family="Lexend,sans-serif" font-weight="600" fill="#8A847A">4</text>` +
    `<path d="M154 78h-28M134 70l-8 8l8 8" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>`),
  lastweek: svg('A month calendar with last week shaded and an arrow back',
    `<rect width="280" height="160" fill="#EFE8DA"/><g ${O}><rect x="60" y="16" width="160" height="128" rx="6" fill="#FFFDF8"/><rect x="60" y="16" width="160" height="22" rx="6" fill="${SLATE}"/></g>` +
    [0, 1, 2, 3].map((r) => Array.from({ length: 7 }, (_, c) => `<rect x="${70 + c * 21}" y="${48 + r * 23}" width="16" height="16" rx="3" fill="${r === 1 ? '#F2B23C' : r === 2 ? '#BFD6E6' : '#E6DFD2'}"/>`).join('')).join('') +
    `<path d="M232 106v-40M224 74l8-8l8 8" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`),
  dayoff: svg('A deckchair under a sun umbrella: a day off',
    `<rect width="280" height="160" fill="#DCEAF2"/><rect y="118" width="280" height="42" fill="#EAD9B0"/><circle cx="228" cy="34" r="16" fill="#F5CF6B"/>` +
    `<g ${O}><path d="M80 120V30" stroke-width="4" fill="none"/><path d="M30 46q50-34 100 0z" fill="${RED}"/><path d="M120 128l30-40h50l-24 40M150 88l40 40" fill="none" stroke-width="4" stroke="${WOOD}"/><path d="M152 90h46l-20 30h-44z" fill="#7A9CC6"/></g>`),
  mon: dayCard(0), tue: dayCard(1), wed: dayCard(2), thu: dayCard(3), fri: dayCard(4), sat: dayCard(5), sun: dayCard(6),
  many: svg('A tall pile of many books',
    `<rect width="280" height="160" fill="#EFE8DA"/><rect y="140" width="280" height="20" fill="${WOOD}"/>` +
    Array.from({ length: 9 }, (_, i) => `<rect x="${96 + (i % 3) * 4 - 4}" y="${126 - i * 14}" width="${92 - (i % 2) * 10}" height="14" rx="2" fill="${['#C0533A', '#3F6FA6', '#7FA487', '#E0B25C', '#7A9CC6'][i % 5]}" stroke="${INK}" stroke-width="1.5"/>`).join('') +
    Array.from({ length: 5 }, (_, i) => `<rect x="${206}" y="${126 - i * 14}" width="50" height="14" rx="2" fill="${['#7A9CC6', '#E0B25C', '#C0533A', '#7FA487', '#3F6FA6'][i]}" stroke="${INK}" stroke-width="1.5"/>`).join('')),
  kanji4: svg('A passport cover reading 日本',
    `<rect width="280" height="160" fill="#E9E2D6"/><g ${O}><rect x="96" y="12" width="96" height="136" rx="8" fill="#7A2E2E"/><circle cx="144" cy="70" r="18" fill="none" stroke="#E9C46A" stroke-width="2"/></g>` +
    `<text x="144" y="124" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="700" fill="#E9C46A">日本</text>`),
  kanji5: svg('Lift buttons marked 上 and 下',
    `<rect width="280" height="160" fill="#C9CED3"/><g ${O}><rect x="100" y="14" width="80" height="132" rx="8" fill="#E4E8EC"/><circle cx="140" cy="54" r="24" fill="#FFFDF8"/><circle cx="140" cy="108" r="24" fill="#FFFDF8"/></g>` +
    `<text x="140" y="66" text-anchor="middle" font-size="30" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">上</text><text x="140" y="120" text-anchor="middle" font-size="30" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">下</text>`),
  kanji6: kanjiTrio('A moon, a flame and water drops above the kanji 月, 火 and 水', ['月', '火', '水'], [
    `<path d="MX 30a22 22 0 1 0 14 38a17 17 0 1 1-14-38z" fill="#F2B23C" stroke="${INK}" stroke-width="2"/>`,
    `<path d="MX 30q18 22 8 40q-8 8-16 0q-8-18 8-40z" fill="#E8743B" stroke="${INK}" stroke-width="2"/>`,
    `<path d="MX 30q14 20 0 34q-14-14 0-34z" fill="#7A9CC6" stroke="${INK}" stroke-width="2"/>`]),
  kanji7: kanjiTrio('A tree, a gold coin and a pile of soil above the kanji 木, 金 and 土', ['木', '金', '土'], [
    `<path d="MX 78v-20" stroke="${WOOD}" stroke-width="5"/><circle cx="X" cy="46" r="18" fill="${LEAF}" stroke="${INK}" stroke-width="2"/>`,
    `<circle cx="X" cy="52" r="20" fill="#E9C46A" stroke="${INK}" stroke-width="2"/><circle cx="X" cy="52" r="12" fill="none" stroke="#C9A040" stroke-width="2"/>`,
    `<path d="M${'X'} 40l-3 12" stroke="${LEAF}" stroke-width="3"/><ellipse cx="X" cy="70" rx="26" ry="12" fill="#9A6A45" stroke="${INK}" stroke-width="2"/>`]),
  room: svg('A room with a desk, a chair, a bag and a cat under the chair',
    `<rect width="280" height="160" fill="#EFE6D6"/><rect y="130" width="280" height="30" fill="#D8CBB2"/><path d="M0 130h280" stroke="${INK}" stroke-width="2"/>` +
    `<g ${O}><rect x="40" y="70" width="110" height="10" fill="${WOOD}"/><path d="M48 80v50M142 80v50" stroke="${WOOD}" stroke-width="5"/><rect x="70" y="56" width="34" height="14" fill="#3F6FA6"/>` +
    `<path d="M180 96h40v6h-40zM184 102v28M216 102v28M216 96V60" stroke="${WOOD}" stroke-width="4" fill="${WOOD}"/><path d="M234 108h30v22h-30z" fill="${RED}"/><path d="M240 108q9-12 18 0" fill="none"/>` +
    `<ellipse cx="200" cy="122" rx="14" ry="8" fill="#E0A05C"/><circle cx="188" cy="116" r="6" fill="#E0A05C"/></g>`),
  streetmap: svg('A town map: a station, a bank in front, a library next door and a park behind a school',
    `<rect width="280" height="160" fill="#E6EDDA"/><path d="M0 80h280M140 0v160" stroke="#FFFDF8" stroke-width="12"/>` +
    `<g ${O}><rect x="20" y="92" width="100" height="50" rx="4" fill="${SLATE}"/><rect x="40" y="20" width="60" height="44" rx="4" fill="#CFC6B4"/><rect x="160" y="20" width="44" height="44" rx="4" fill="#E0B25C"/><rect x="214" y="20" width="44" height="44" rx="4" fill="#3F6FA6"/>` +
    `<rect x="160" y="96" width="98" height="48" rx="8" fill="#A9C88A"/></g><circle cx="190" cy="120" r="10" fill="${LEAF}"/><circle cx="226" cy="118" r="12" fill="${LEAF}"/>` +
    `<text x="70" y="47" text-anchor="middle" font-size="16" font-family="Lexend,sans-serif" font-weight="700" fill="${INK}">¥</text>`),
  weekcal: svg('A week calendar headed 月 火 水 木 金 土 日',
    `<rect width="280" height="160" fill="#EFE8DA"/><g ${O}><rect x="20" y="30" width="240" height="100" rx="6" fill="#FFFDF8"/></g>` +
    ['月', '火', '水', '木', '金', '土', '日'].map((k, i) => `<text x="${40 + i * 33}" y="58" text-anchor="middle" font-size="20" font-family="Klee One,sans-serif" font-weight="700" fill="${i > 4 ? RED : INK}">${k}</text><rect x="${28 + i * 33}" y="72" width="24" height="44" rx="4" fill="${i === 5 ? '#F2B23C' : '#E6DFD2'}"/>`).join('')),
  hoursign: svg('A shop sign: 月〜金 open, 土 and 日 closed',
    `<rect width="280" height="160" fill="#E9DFCF"/><g ${O}><rect x="60" y="20" width="160" height="120" rx="6" fill="#FFFDF8"/></g>` +
    `<text x="140" y="66" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">月〜金</text>` +
    `<text x="140" y="112" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="700" fill="${RED}">土 日 ✕</text>`),
  big: svg('A big elephant beside a tiny mouse, the elephant marked',
    `<rect width="280" height="160" fill="#EEF0E2"/><rect y="138" width="280" height="22" fill="#C9C09C"/><g ${O}><ellipse cx="120" cy="92" rx="66" ry="42" fill="#9AA7B4"/><circle cx="60" cy="74" r="30" fill="#9AA7B4"/>` +
    `<path d="M40 88q-14 30 6 46" fill="none" stroke-width="10" stroke="#9AA7B4"/><path d="M40 88q-14 30 6 46" fill="none"/><path d="M80 124v14M160 124v14M110 128v10M140 128v10" stroke-width="10" stroke="#9AA7B4"/>` +
    `<ellipse cx="226" cy="132" rx="12" ry="7" fill="#C9BFAF"/><circle cx="216" cy="126" r="4" fill="#C9BFAF"/></g><circle cx="56" cy="68" r="3" fill="${INK}"/>` +
    `<path d="M120 30v-16M112 22l8-8l8 8" stroke="${RED}" stroke-width="4" fill="none" stroke-linecap="round"/>`),
  small: svg('A tiny mouse beside a big elephant’s foot, the mouse marked',
    `<rect width="280" height="160" fill="#EEF0E2"/><rect y="138" width="280" height="22" fill="#C9C09C"/><g ${O}><path d="M20 140V40h60v100z" fill="#9AA7B4"/>` +
    `<ellipse cx="170" cy="128" rx="20" ry="11" fill="#C9BFAF"/><circle cx="152" cy="120" r="7" fill="#C9BFAF"/><path d="M190 130q20 4 26-10" fill="none"/></g><circle cx="150" cy="118" r="1.8" fill="${INK}"/>` +
    `<circle cx="168" cy="124" r="36" fill="none" stroke="${RED}" stroke-width="4"/>`),
  newthing: svg('A shiny new phone still in its box, with sparkles',
    `<rect width="280" height="160" fill="#EEF2F6"/><g ${O}><rect x="90" y="40" width="100" height="100" rx="6" fill="#FFFDF8"/><rect x="116" y="24" width="48" height="96" rx="8" fill="#2F3A4A"/><rect x="122" y="34" width="36" height="72" rx="3" fill="#BFD6E6"/></g>` +
    `<path d="M210 30l4 10l10 4l-10 4l-4 10l-4-10l-10-4l10-4zM66 70l3 7l7 3l-7 3l-3 7l-3-7l-7-3l7-3z" fill="#F2B23C"/>`),
  oldthing: svg('An old cracked teapot with a cobweb',
    `<rect width="280" height="160" fill="#E6DCCB"/><g ${O}><ellipse cx="140" cy="100" rx="56" ry="40" fill="#A08060"/><path d="M84 96q-30-10-34 14q10 10 34 6M196 90q24-10 32-30" fill="none" stroke-width="8" stroke="#A08060"/>` +
    `<path d="M120 60q20-12 40 0" fill="#8A6A45"/><path d="M130 82l10 18l-6 16" fill="none"/></g><path d="M220 10l40 40M240 10v40M220 30h40M226 16l28 28" stroke="#B8B0A2" stroke-width="1.5"/>`),
  cheap: svg('A price tag reading ¥100 with a happy tick',
    `<rect width="280" height="160" fill="#EAF0E2"/><g ${O}><path d="M40 50h150l30 30l-30 30H40z" fill="${CREAM}"/><circle cx="196" cy="80" r="6" fill="#EAF0E2"/></g>` +
    `<text x="112" y="96" text-anchor="middle" font-size="40" font-family="Lexend,sans-serif" font-weight="700" fill="${LEAF}">¥100</text><path d="M232 112l10 10l20-24" stroke="${LEAF}" stroke-width="6" fill="none" stroke-linecap="round"/>`),
  good: svg('A hand giving a thumbs up',
    `<rect width="280" height="160" fill="#EAF0E2"/><g ${O}><path d="M110 76h30l6-34q4-12 14-6q6 4 4 16l-4 24h34q12 2 10 14l-8 40q-2 10-14 10h-72z" fill="#F1CFAE"/><rect x="86" y="74" width="26" height="70" rx="4" fill="#3F6FA6"/></g>`),
  hot: svg('A blazing sun and a thermometer at the top',
    `<rect width="280" height="160" fill="#F9DDB6"/><circle cx="96" cy="76" r="34" fill="#F2A65A"/>` + Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2; return `<path d="M${(96 + Math.cos(a) * 44).toFixed(0)} ${(76 + Math.sin(a) * 44).toFixed(0)}L${(96 + Math.cos(a) * 58).toFixed(0)} ${(76 + Math.sin(a) * 58).toFixed(0)}" stroke="#E8743B" stroke-width="5" stroke-linecap="round"/>`; }).join('') +
    `<g ${O}><rect x="196" y="20" width="20" height="100" rx="10" fill="#FFFDF8"/><circle cx="206" cy="128" r="16" fill="${RED}"/></g><rect x="201" y="28" width="10" height="96" fill="${RED}"/>`),
  cold: svg('Snowflakes and a thermometer at the bottom',
    `<rect width="280" height="160" fill="#DCEAF2"/>` + [[70, 50], [120, 100], [60, 120], [150, 40]].map(([x, y]) => `<path d="M${x - 14} ${y}h28M${x} ${y - 14}v28M${x - 10} ${y - 10}l20 20M${x + 10} ${y - 10}l-20 20" stroke="#7A9CC6" stroke-width="3" stroke-linecap="round"/>`).join('') +
    `<g ${O}><rect x="196" y="20" width="20" height="100" rx="10" fill="#FFFDF8"/><circle cx="206" cy="128" r="16" fill="#3F6FA6"/></g><rect x="201" y="106" width="10" height="18" fill="#3F6FA6"/>`),
  funny: svg('An open book with stars and exclamation marks bursting out',
    `<rect width="280" height="160" fill="#F3E9DA"/><g ${O}><path d="M60 120l80-14l80 14V60l-80-14l-80 14z" fill="#FFFDF8"/><path d="M140 46v60" fill="none"/></g>` +
    `<path d="M100 30l4 10l10 2l-8 6l2 10l-8-6l-8 6l2-10l-8-6l10-2zM180 22l3 8l8 1l-6 5l2 8l-7-4l-7 4l2-8l-6-5l8-1z" fill="#F2B23C"/><text x="140" y="36" text-anchor="middle" font-size="30" font-family="Lexend,sans-serif" font-weight="700" fill="${RED}">!!</text>`),
  hard: svg('A blackboard full of sums with a big question mark',
    `<rect width="280" height="160" fill="#EDE6D6"/><g ${O}><rect x="40" y="16" width="200" height="120" rx="4" fill="#3E5A4A"/></g>` +
    `<path d="M60 40h70M60 60h90M60 80h60M60 100h80M60 120h50" stroke="#E9E2CC" stroke-width="3" stroke-linecap="round"/><text x="200" y="106" text-anchor="middle" font-size="64" font-family="Lexend,sans-serif" font-weight="700" fill="#F2B23C">?</text>`),
  easy: svg('A blackboard with 1 + 1 = 2 and a tick',
    `<rect width="280" height="160" fill="#EDE6D6"/><g ${O}><rect x="40" y="16" width="200" height="120" rx="4" fill="#3E5A4A"/></g>` +
    `<text x="124" y="90" text-anchor="middle" font-size="38" font-family="Lexend,sans-serif" font-weight="600" fill="#E9E2CC">1+1=2</text><path d="M196 74l10 10l20-24" stroke="#9CC45A" stroke-width="6" fill="none" stroke-linecap="round"/>`),
  pretty: svg('A bouquet of bright flowers with sparkles',
    `<rect width="280" height="160" fill="#F6E8EC"/><path d="M140 150l-20-60M140 150l0-64M140 150l20-60" stroke="${LEAF}" stroke-width="4"/>` +
    [[120, 80, '#E07A9A'], [140, 66, '#F2B23C'], [162, 80, '#C0533A'], [130, 96, '#B08AD0'], [152, 96, '#E07A9A']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="14" fill="${c}" stroke="${INK}" stroke-width="2"/><circle cx="${x}" cy="${y}" r="4" fill="#FFF3D0"/>`).join('') +
    `<path d="M200 40l3 8l8 3l-8 3l-3 8l-3-8l-8-3l8-3zM80 50l3 7l7 3l-7 3l-3 7l-3-7l-7-3l7-3z" fill="#F2B23C"/>`),
  quiet: svg('A still lake under the moon with an old house',
    `<rect width="280" height="160" fill="#3A4466"/><path d="M220 26a16 16 0 1 0 0 28a12 12 0 1 1 0-28z" fill="#F6E7B0"/><rect y="100" width="280" height="60" fill="#4E5E86"/>` +
    house(40, 100, 60, 34, SLATE, '#D8CBB2', true) + `<path d="M120 120h80M140 134h50" stroke="#8D9AC0" stroke-width="2" stroke-linecap="round"/>`),
  lively: svg('A busy festival street with lanterns and lots of people',
    `<rect width="280" height="160" fill="#2F3566"/><path d="M0 30q140 30 280 0" stroke="${INK}" stroke-width="1.5" fill="none"/>` +
    Array.from({ length: 7 }, (_, i) => `<ellipse cx="${20 + i * 40}" cy="${38 + Math.sin(i) * 4}" rx="10" ry="13" fill="${i % 2 ? '#F2B23C' : RED}" stroke="${INK}" stroke-width="1.5"/>`).join('') +
    ([[30, '#C0533A'], [80, '#3F6FA6'], [130, '#7FA487'], [180, '#E0B25C'], [230, '#B08AD0']] as [number, string][]).map(([x, c], i) => person(x, 80 + (i % 2) * 8, c, i % 2 ? HAIR_SHORT : HAIR_BACK, 0.9)).join('')),
  town: svg('A small town with houses, a temple roof and hills',
    `<rect width="280" height="160" fill="#DCEAF2"/>` + hills('#BFD3A6', '#9DBB8D') + house(20, 130, 50, 34, RED, CREAM) + house(90, 130, 44, 40, SLATE, '#F3E3C7') +
    `<g ${O}><path d="M156 130V96h80v34z" fill="${CREAM}"/><path d="M146 98q50-30 100 0z" fill="#5E6B7A"/></g>` + `<rect y="130" width="280" height="30" fill="#D8CBB2"/>`),
  energetic: svg('A person jumping with both arms up',
    `<rect width="280" height="160" fill="#FBEBD0"/><ellipse cx="140" cy="146" rx="30" ry="5" fill="${INK}" opacity=".15"/>` + person(140, 30, '#7FA487', HAIR_SHORT) +
    `<path d="M124 64l-20-36M156 64l20-36" stroke="#F1CFAE" stroke-width="7" stroke-linecap="round"/><path d="M130 94l-10 30M150 94l10 30" stroke="#3F6FA6" stroke-width="8" stroke-linecap="round"/>`),
  free: svg('A person relaxing beside an empty planner',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><rect x="170" y="24" width="80" height="104" rx="4" fill="#FFFDF8"/><rect x="30" y="110" width="120" height="16" rx="6" fill="#7A9CC6"/></g>` +
    `<path d="M184 48h52M184 70h52M184 92h52M184 114h52" stroke="#D8D2C6" stroke-width="2"/><g ${O}><circle cx="50" cy="100" r="12" fill="#F1CFAE"/><path d="M62 104h70v10H62z" fill="#E0B25C"/></g>`),
  like: svg('One red heart',
    `<rect width="280" height="160" fill="#F6E8EC"/><path d="M140 136l-48-46a28 28 0 0 1 48-34a28 28 0 0 1 48 34z" fill="${RED}" stroke="${INK}" stroke-width="2"/>`),
  dislike: svg('A heart crossed out',
    `<rect width="280" height="160" fill="#ECE6DC"/><path d="M140 136l-48-46a28 28 0 0 1 48-34a28 28 0 0 1 48 34z" fill="#B8B0A2" stroke="${INK}" stroke-width="2"/><path d="M90 40l100 100M190 40l-100 100" stroke="${RED}" stroke-width="8" stroke-linecap="round"/>`),
  love: svg('Three red hearts, one big',
    `<rect width="280" height="160" fill="#F6E8EC"/><path d="M140 140l-52-50a30 30 0 0 1 52-36a30 30 0 0 1 52 36z" fill="${RED}" stroke="${INK}" stroke-width="2"/>` +
    `<path d="M56 70l-20-19a12 12 0 0 1 20-14a12 12 0 0 1 20 14z" fill="#E07A9A" stroke="${INK}" stroke-width="2"/><path d="M226 62l-20-19a12 12 0 0 1 20-14a12 12 0 0 1 20 14z" fill="#E07A9A" stroke="${INK}" stroke-width="2"/>`),
  whatkind: svg('Three different cups with a question mark above',
    `<rect width="280" height="160" fill="#EFE8DA"/><g ${O}><path d="M50 80h50l-6 50H56z" fill="#7A9CC6"/><path d="M118 96h44l-4 34h-36z" fill="#E0B25C"/><rect x="182" y="70" width="44" height="60" rx="6" fill="#C0533A"/></g>` +
    `<text x="140" y="60" text-anchor="middle" font-size="40" font-family="Lexend,sans-serif" font-weight="700" fill="${INK}">?</text>`),
  very: svg('A meter turned all the way up',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><path d="M60 120a80 80 0 0 1 160 0z" fill="#FFFDF8"/></g><path d="M74 120a66 66 0 0 1 132 0" stroke="#E6DFD2" stroke-width="14" fill="none"/>` +
    `<path d="M74 120a66 66 0 0 1 132 0" stroke="${RED}" stroke-width="14" fill="none" stroke-dasharray="190 400"/><path d="M140 120l56-30" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><circle cx="140" cy="120" r="8" fill="${INK}"/>`),
  kanji8: svg('A station sign reading 大山 under a mountain',
    `<rect width="280" height="160" fill="#DCEAF2"/><path d="M40 110l70-80l40 40l30-30l70 70z" fill="#9DBB8D" stroke="${INK}" stroke-width="2"/><path d="M96 46l14-16l14 16z" fill="#FFFDF8"/>` +
    `<g ${O}><rect x="70" y="100" width="140" height="44" rx="4" fill="#FFFDF8"/></g><text x="140" y="134" text-anchor="middle" font-size="30" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">大山</text>`),
  kanji9: svg('A river with a signpost reading 川口',
    `<rect width="280" height="160" fill="#E6EDDA"/><path d="M0 120q70-40 140-10t140-20V160H0z" fill="#7A9CC6"/><path d="M30 126q40-16 80-6M160 120q40-10 80-14" stroke="#BFD6E6" stroke-width="3" fill="none"/>` +
    `<g ${O}><path d="M140 104V40" stroke="${WOOD}" stroke-width="5"/><rect x="100" y="20" width="80" height="40" rx="4" fill="#FFFDF8"/></g><text x="140" y="50" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">川口</text>`),
  kanji10: svg('Two toilet doors marked 女 and 男',
    `<rect width="280" height="160" fill="#E4E8EC"/><g ${O}><rect x="40" y="20" width="90" height="140" fill="#F1D3D3"/><rect x="150" y="20" width="90" height="140" fill="#D3E1F1"/><circle cx="68" cy="96" r="4" fill="${INK}"/><circle cx="212" cy="96" r="4" fill="${INK}"/></g>` +
    `<text x="85" y="72" text-anchor="middle" font-size="40" font-family="Klee One,sans-serif" font-weight="700" fill="${RED}">女</text><text x="195" y="72" text-anchor="middle" font-size="40" font-family="Klee One,sans-serif" font-weight="700" fill="#3F6FA6">男</text>`),
  kanji11: svg('A notebook page headed 私 with 今 and 何 written below',
    `<rect width="280" height="160" fill="#EFE8DA"/><g ${O}><rect x="80" y="12" width="120" height="136" rx="4" fill="#FFFDF8"/></g><path d="M92 50h96M92 90h96" stroke="#D8D2C6" stroke-width="2"/>` +
    `<text x="140" y="44" text-anchor="middle" font-size="28" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">私</text><text x="140" y="84" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="700" fill="${SLATE}">今</text><text x="140" y="126" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="700" fill="${RED}">何？</text>`),
  onsen: svg('A hot spring entrance with curtains marked 女 and 男 and steam rising',
    `<rect width="280" height="160" fill="#E9DCC6"/><rect x="30" y="20" width="220" height="140" fill="#7A5A3C" stroke="${INK}" stroke-width="2"/><path d="M40 30h200" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>` +
    `<g ${O}><path d="M48 32h88v70h-88z" fill="${RED}"/><path d="M144 32h88v70h-88z" fill="#3F6FA6"/></g>` +
    `<text x="92" y="80" text-anchor="middle" font-size="38" font-family="Klee One,sans-serif" font-weight="700" fill="#FFF7E8">女</text><text x="188" y="80" text-anchor="middle" font-size="38" font-family="Klee One,sans-serif" font-weight="700" fill="#FFF7E8">男</text>` +
    `<path d="M120 150q-8-10 0-20t0-20M140 150q-8-10 0-20t0-20M160 150q-8-10 0-20t0-20" stroke="#FFFDF8" stroke-width="3" fill="none" opacity=".7"/>`),
  postcard: svg('A postcard with mountains and a stamp',
    `<rect width="280" height="160" fill="#E6EDDA"/><g ${O}><rect x="40" y="24" width="200" height="116" rx="4" fill="#FFFDF8"/><rect x="52" y="36" width="96" height="92" fill="#DCEAF2"/></g>` +
    `<path d="M52 128l30-50l20 30l14-16l32 36z" fill="#9DBB8D"/><g ${O}><rect x="196" y="36" width="32" height="36" fill="#F2C14E"/></g><path d="M164 90h60M164 108h50M164 126h40" stroke="#D8D2C6" stroke-width="2"/>`),
  openwin: svg('A window pushed wide open with a breeze coming in',
    `<rect width="280" height="160" fill="#EFE6D6"/><g ${O}><rect x="90" y="20" width="100" height="110" fill="#CFE6F2"/><path d="M90 20l-40 14v110l40-14z" fill="#E6DFD2"/><path d="M190 20l40 14v110l-40-14z" fill="#E6DFD2"/></g>` +
    `<path d="M110 60q20-10 40 0t40 0M110 84q20-10 40 0t40 0" stroke="#7A9CC6" stroke-width="3" fill="none" stroke-linecap="round"/>`),
  closedoor: svg('A door swinging shut with an arrow',
    `<rect width="280" height="160" fill="#EFE6D6"/><g ${O}><rect x="100" y="16" width="90" height="136" fill="#4A3B30"/><path d="M100 16l50 10v116l-50 10z" fill="${WOOD}"/><circle cx="140" cy="86" r="4" fill="#F2B23C"/></g>` +
    `<path d="M196 60q-10 30-40 30M160 80l-6 10l12 2" stroke="${RED}" stroke-width="4" fill="none" stroke-linecap="round"/>`),
  window: svg('A window with four panes and curtains',
    `<rect width="280" height="160" fill="#EFE6D6"/><g ${O}><rect x="80" y="20" width="120" height="110" fill="#CFE6F2"/><path d="M140 20v110M80 75h120" fill="none" stroke-width="4" stroke="${WOOD}"/>` +
    `<path d="M70 14q20 60 0 124h20q10-60 0-124z" fill="${RED}"/><path d="M210 14q-20 60 0 124h-20q-10-60 0-124z" fill="${RED}"/></g>`),
  waiting: svg('A person waiting beside a clock, tapping a foot',
    `<rect width="280" height="160" fill="#EEF0E2"/>` + person(100, 50, '#5E8A9A', HAIR_SHORT) + `<g ${O}><circle cx="196" cy="60" r="34" fill="#FFFDF8"/><path d="M196 60V36M196 60l14 10" fill="none" stroke-width="3"/></g>` +
    `<text x="196" y="130" text-anchor="middle" font-size="18" font-family="Lexend,sans-serif" font-weight="700" fill="${SLATE}">. . .</text>`),
  sitdown: svg('A person sitting down on a chair',
    `<rect width="280" height="160" fill="#F3E9DA"/><g ${O}><path d="M100 100h70v8h-70zM104 108v36M166 108v36M166 100V50" stroke="${WOOD}" stroke-width="4" fill="${WOOD}"/></g>` + person(134, 40, '#C0533A', HAIR_SHORT) +
    `<path d="M120 100h-14v40" stroke="#3F6FA6" stroke-width="8" fill="none" stroke-linecap="round"/>`),
  standup: svg('A person standing up from a chair with an up arrow',
    `<rect width="280" height="160" fill="#F3E9DA"/><g ${O}><path d="M60 100h60v8h-60zM64 108v36M116 108v36M116 100V50" stroke="${WOOD}" stroke-width="4" fill="${WOOD}"/></g>` + person(170, 30, '#7FA487', HAIR_BACK) +
    `<path d="M160 94v46M180 94v46" stroke="#3F6FA6" stroke-width="8" stroke-linecap="round"/><path d="M226 110V50M216 60l10-10l10 10" stroke="${RED}" stroke-width="4" fill="none" stroke-linecap="round"/>`),
  writing: svg('A hand writing on paper with a pen',
    `<rect width="280" height="160" fill="#EFE8DA"/><g ${O}><rect x="50" y="30" width="150" height="110" rx="4" fill="#FFFDF8"/></g><path d="M66 60h80M66 80h60q10-8 18 0" stroke="${SLATE}" stroke-width="3" fill="none" stroke-linecap="round"/>` +
    `<g ${O}><path d="M150 84l60-60l12 12l-60 60l-16 4z" fill="#3F6FA6"/><path d="M190 96q20 10 40 0v40h-50z" fill="#F1CFAE"/></g>`),
  right: svg('A road sign with an arrow turning right',
    `<rect width="280" height="160" fill="#E4ECEF"/><g ${O}><rect x="80" y="16" width="120" height="100" rx="10" fill="#3F6FA6"/><path d="M140 140V116" stroke-width="6"/></g>` +
    `<path d="M120 96V66q0-12 12-12h34M156 40l14 14l-14 14" stroke="#FFFDF8" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`),
  left: svg('A road sign with an arrow turning left',
    `<rect width="280" height="160" fill="#E4ECEF"/><g ${O}><rect x="80" y="16" width="120" height="100" rx="10" fill="#3F6FA6"/><path d="M140 140V116" stroke-width="6"/></g>` +
    `<path d="M160 96V66q0-12-12-12h-34M124 40l-14 14l14 14" stroke="#FFFDF8" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`),
  straight: svg('A road sign with an arrow pointing straight ahead',
    `<rect width="280" height="160" fill="#E4ECEF"/><g ${O}><rect x="80" y="16" width="120" height="100" rx="10" fill="#3F6FA6"/><path d="M140 140V116" stroke-width="6"/></g>` +
    `<path d="M140 100V34M126 48l14-14l14 14" stroke="#FFFDF8" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`),
  turn: svg('A car turning at a crossroads',
    `<rect width="280" height="160" fill="#A9C88A"/><path d="M0 70h280v40H0zM120 0h40v160h-40z" fill="#D8CBB2"/><g ${O}><rect x="36" y="78" width="40" height="24" rx="6" fill="${RED}"/></g>` +
    `<path d="M84 90h40q16 0 16-16V30" stroke="${INK}" stroke-width="3" stroke-dasharray="6 6" fill="none"/><path d="M130 40l10-12l10 12" stroke="${INK}" stroke-width="3" fill="none"/>`),
  takephoto: svg('A camera taking a photo with a flash',
    `<rect width="280" height="160" fill="#EEF2F6"/><g ${O}><rect x="80" y="50" width="120" height="80" rx="10" fill="${SLATE}"/><rect x="104" y="40" width="36" height="14" rx="3" fill="${SLATE}"/><circle cx="140" cy="90" r="26" fill="#2F3A4A"/><circle cx="140" cy="90" r="14" fill="#7A9CC6"/></g>` +
    `<path d="M200 30l10 14l-8 2l12 16" stroke="#F2B23C" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`),
  enter: svg('A person walking in through an open door',
    `<rect width="280" height="160" fill="#EFE6D6"/><g ${O}><rect x="140" y="16" width="90" height="136" fill="#F6D27A"/><path d="M230 16l20 8v120l-20 8z" fill="${WOOD}"/></g>` + person(150, 70, '#3F6FA6', HAIR_BACK, 1.1) +
    `<path d="M60 100h50M98 88l12 12l-12 12" stroke="${RED}" stroke-width="5" fill="none" stroke-linecap="round"/>`),
  usepen: svg('A hand holding a pen over a form',
    `<rect width="280" height="160" fill="#EFE8DA"/><g ${O}><rect x="40" y="40" width="130" height="100" rx="4" fill="#FFFDF8"/><rect x="56" y="60" width="16" height="16" fill="#FFFDF8"/><rect x="56" y="92" width="16" height="16" fill="#FFFDF8"/></g>` +
    `<path d="M58 66l6 6l10-12" stroke="${LEAF}" stroke-width="3" fill="none"/><path d="M84 68h60M84 100h60" stroke="#D8D2C6" stroke-width="3"/><g ${O}><path d="M150 110l70-70l10 10l-70 70l-14 4z" fill="${RED}"/></g>`),
  showerhead: svg('A shower head spraying water',
    `<rect width="280" height="160" fill="#DCEAF2"/><g ${O}><path d="M200 10v30q0 10-10 10h-40" fill="none" stroke-width="6" stroke="${SLATE}"/><path d="M120 44h50l-6 14h-38z" fill="#9AA7B4"/></g>` +
    Array.from({ length: 6 }, (_, i) => `<path d="M${128 + i * 7} 64l${-10 + i * 4} 70" stroke="#7A9CC6" stroke-width="2.5" stroke-dasharray="6 6"/>`).join('')),
  showering: svg('A person standing under a running shower',
    `<rect width="280" height="160" fill="#DCEAF2"/><rect x="60" y="10" width="160" height="150" fill="#EEF2F6"/><g ${O}><path d="M120 14h40l-4 10h-32z" fill="#9AA7B4"/></g>` +
    Array.from({ length: 5 }, (_, i) => `<path d="M${128 + i * 6} 28v24" stroke="#7A9CC6" stroke-width="2" stroke-dasharray="4 4"/>`).join('') + person(140, 56, '#F1CFAE', HAIR_BACK, 1.2)),
  helping: svg('Two people carrying a big box together',
    `<rect width="280" height="160" fill="#F3E9DA"/>` + person(70, 46, '#7FA487', HAIR_SHORT) + person(210, 46, '#E0B25C', HAIR_BACK) + `<g ${O}><rect x="84" y="80" width="112" height="56" fill="#D9B88F"/><path d="M84 96h112" fill="none"/></g>`),
  carrying: svg('A person carrying a heavy bag',
    `<rect width="280" height="160" fill="#EEF0E2"/>${road}` + person(120, 56, '#3F6FA6', HAIR_SHORT) + `<g ${O}><path d="M140 90l20 6v40h-36z" fill="${RED}"/><path d="M136 96q8-14 20 0" fill="none"/></g>`),
  lending: svg('One hand passing a notebook to another, arrow away',
    `<rect width="280" height="160" fill="#EFE8DA"/><g ${O}><rect x="110" y="50" width="60" height="70" rx="4" fill="#3F6FA6"/><path d="M40 110h70v20H40z" fill="#F1CFAE"/></g>` +
    `<path d="M180 80h60M226 68l14 12l-14 12" stroke="${RED}" stroke-width="5" fill="none" stroke-linecap="round"/>`),
  borrowing: svg('A hand receiving a book, arrow towards you',
    `<rect width="280" height="160" fill="#EFE8DA"/><g ${O}><rect x="110" y="50" width="60" height="70" rx="4" fill="#7FA487"/><path d="M170 110h70v20h-70z" fill="#F1CFAE"/></g>` +
    `<path d="M100 80H40M54 68l-14 12l14 12" stroke="${LEAF}" stroke-width="5" fill="none" stroke-linecap="round"/>`),
  kanji12: svg('A station exit sign with 右 and 左 arrows',
    `<rect width="280" height="160" fill="#D8E0E6"/><g ${O}><rect x="30" y="40" width="220" height="70" rx="6" fill="#F2C14E"/></g>` +
    `<text x="90" y="88" text-anchor="middle" font-size="34" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">← 左</text><text x="190" y="88" text-anchor="middle" font-size="34" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">右 →</text>`),
  kanji13: svg('A compass showing 東, 西 and 南',
    `<rect width="280" height="160" fill="#EFE8DA"/><g ${O}><circle cx="140" cy="76" r="58" fill="#FFFDF8"/><path d="M140 28l10 48l-10 48l-10-48z" fill="${RED}"/></g>` +
    `<text x="214" y="90" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">東</text><text x="66" y="90" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">西</text><text x="140" y="156" text-anchor="middle" font-size="20" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">南</text>`),
  kanji14: svg('A university gate sign reading 大学 and a box marked 北',
    `<rect width="280" height="160" fill="#E4E8EC"/><g ${O}><rect x="30" y="30" width="120" height="100" fill="#CFC6B4"/><rect x="46" y="46" width="88" height="40" fill="#FFFDF8"/><rect x="180" y="80" width="70" height="56" fill="#D9B88F"/></g>` +
    `<text x="90" y="76" text-anchor="middle" font-size="28" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">大学</text><text x="215" y="120" text-anchor="middle" font-size="28" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">北</text>`),
  directions: svg('A person pointing the way at a crossroads',
    `<rect width="280" height="160" fill="#A9C88A"/><path d="M0 100h280v40H0zM180 0h40v160h-40z" fill="#D8CBB2"/>` + person(110, 40, '#C0533A', HAIR_BACK) + person(60, 50, '#5E8A9A', HAIR_SHORT, 0.9) +
    `<path d="M126 70l40-14" stroke="#F1CFAE" stroke-width="6" stroke-linecap="round"/>`),
  nophoto: svg('A no-photos sign: a camera crossed out',
    `<rect width="280" height="160" fill="#F1E6E4"/><g ${O}><rect x="100" y="60" width="80" height="54" rx="8" fill="${SLATE}"/><circle cx="140" cy="87" r="16" fill="#2F3A4A"/></g>` +
    `<circle cx="140" cy="86" r="56" fill="none" stroke="${RED}" stroke-width="8"/><path d="M100 46l80 80" stroke="${RED}" stroke-width="8"/>`),
  routine: svg('A row of icons: alarm clock, shower, breakfast, school bag',
    `<rect width="280" height="160" fill="#EFE8DA"/><g ${O}><circle cx="44" cy="80" r="22" fill="#FFFDF8"/><path d="M44 80V66M44 80l8 6" fill="none"/><path d="M100 60h30l-4 10h-22z" fill="#9AA7B4"/>` +
    `<ellipse cx="180" cy="92" rx="24" ry="8" fill="#FFFDF8"/><path d="M164 90q-2-16 10-16q12 0 10 16z" fill="#E3B26E"/><rect x="222" y="64" width="40" height="40" rx="6" fill="${RED}"/></g>` +
    `<path d="M108 74v20M116 74v20M124 74v20" stroke="#7A9CC6" stroke-width="2" stroke-dasharray="4 3"/><path d="M68 80h12M140 80h12M206 80h12" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`),
  exitsign: svg('A green exit sign reading 東口 with an arrow',
    `<rect width="280" height="160" fill="#D8E0E6"/><g ${O}><rect x="40" y="46" width="200" height="66" rx="6" fill="#3E8A5A"/></g>` +
    `<text x="120" y="92" text-anchor="middle" font-size="34" font-family="Klee One,sans-serif" font-weight="700" fill="#FFFDF8">東口</text><path d="M184 80h36M208 68l12 12l-12 12" stroke="#FFFDF8" stroke-width="5" fill="none" stroke-linecap="round"/>`),
  rain: svg('Rain falling on a street with an umbrella',
    `<rect width="280" height="160" fill="#B9C6D2"/><rect y="130" width="280" height="30" fill="#8E9AA6"/><g ${O}><path d="M100 80q40-44 80 0z" fill="${RED}"/></g><path d="M140 80v40q0 8 8 8" stroke="${INK}" stroke-width="3" fill="none"/>` +
    Array.from({ length: 24 }, (_, i) => `<path d="M${(i * 37) % 280} ${(i * 23) % 120}l-4 12" stroke="#5E7FA6" stroke-width="2" stroke-linecap="round"/>`).join('')),
  livehere: svg('A person in front of their apartment building',
    `<rect width="280" height="160" fill="#DDEBF2"/><rect y="140" width="280" height="20" fill="#C9C1B2"/><g ${O}><rect x="150" y="20" width="100" height="120" fill="${CREAM}"/>` +
    [36, 66, 96].map((y) => `<rect x="164" y="${y}" width="22" height="18" fill="${GLASS}"/><rect x="214" y="${y}" width="22" height="18" fill="${GLASS}"/>`).join('') + `<rect x="188" y="114" width="24" height="26" fill="${WOOD}"/></g>` + person(80, 40, '#C0533A', HAIR_BACK)),
  office: svg('A person working at a desk with a computer',
    `<rect width="280" height="160" fill="#E6EAF0"/>` + person(110, 30, SLATE, HAIR_SHORT) + `<g ${O}><rect x="40" y="112" width="200" height="12" fill="${WOOD}"/><rect x="150" y="70" width="64" height="42" rx="4" fill="#2F3A4A"/><rect x="156" y="76" width="52" height="30" fill="${GLASS}"/></g>`),
  wedding: svg('A couple on their wedding day under a bell',
    `<rect width="280" height="160" fill="#F4EBDD"/>` + person(110, 40, '#2F3A4A', HAIR_SHORT) + person(170, 44, '#FFFDF8', 'M-14 20c-2-14 6-20 14-20s16 6 14 20c-2-8-6-12-14-12s-12 4-14 12zM12 6c10 2 14 12 10 22') +
    `<g ${O}><path d="M128 18q12-14 24 0v10h-24z" fill="#F2C14E"/></g><path d="M100 34l-8-6M180 34l8-6" stroke="${RED}" stroke-width="3" stroke-linecap="round"/>`),
  hair: svg('A woman with long hair',
    `<rect width="280" height="160" fill="#F2E6E6"/><rect y="140" width="280" height="20" fill="#E3D3D3"/>` + person(140, 36, '#5E8A9A', 'M-16 22c-3-16 5-22 16-22s19 6 16 22c-2-9-6-14-16-14s-14 5-16 14zM-16 22c-4 20-2 40 2 56M16 22c4 20 2 40-2 56', 1.6)),
  eye: svg('A big eye',
    `<rect width="280" height="160" fill="#EFE8DA"/><g ${O}><path d="M60 80q80-70 160 0q-80 70-160 0z" fill="#FFFDF8"/><circle cx="140" cy="80" r="26" fill="#6B4A2E"/><circle cx="140" cy="80" r="12" fill="${INK}"/></g><circle cx="148" cy="72" r="5" fill="#FFFDF8"/>`),
  height: svg('A tall person next to a short person, with a height mark',
    `<rect width="280" height="160" fill="#E4EEE4"/><rect y="146" width="280" height="14" fill="#CFDDCF"/>` + person(110, 14, '#4C8A6A', HAIR_SHORT, 1.3) + person(180, 70, '#E0B25C', 'M-14 20c-2-14 6-20 14-20s16 6 14 20c-2-8-6-12-14-12s-12 4-14 12zM12 6c10 2 14 12 10 22', 0.8) +
    `<path d="M60 14v130M54 14h12M54 144h12" stroke="${RED}" stroke-width="3"/>`),
  longthing: svg('A long scarf stretched out',
    `<rect width="280" height="160" fill="#EFE8DA"/><g ${O}><rect x="20" y="66" width="240" height="28" rx="6" fill="${RED}"/></g><path d="M40 66v28M240 66v28" stroke="#FFFDF8" stroke-width="3"/><path d="M20 120h240M20 114v12M260 114v12" stroke="${INK}" stroke-width="2"/>`),
  shortthing: svg('A short pencil',
    `<rect width="280" height="160" fill="#EFE8DA"/><g ${O}><rect x="110" y="70" width="44" height="20" fill="#F2C14E"/><path d="M154 70l20 10l-20 10z" fill="#F1CFAE"/></g><path d="M110 120h64M110 114v12M174 114v12" stroke="${INK}" stroke-width="2"/>`),
  young: svg('A young student with a backpack',
    `<rect width="280" height="160" fill="#DDEBF2"/><rect y="140" width="280" height="20" fill="#C9D6DD"/>` + person(140, 46, '#5E8A9A', HAIR_SHORT, 1.3) + `<g ${O}><rect x="168" y="96" width="22" height="32" rx="5" fill="${RED}"/></g>`),
  cute: svg('A cute kitten',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><ellipse cx="140" cy="118" rx="44" ry="28" fill="#E3A15C"/><circle cx="140" cy="74" r="34" fill="#E3A15C"/><path d="M112 54l-4-26l22 14zM168 54l4-26l-22 14z" fill="#E3A15C"/></g>` +
    `<circle cx="128" cy="72" r="5" fill="${INK}"/><circle cx="152" cy="72" r="5" fill="${INK}"/><path d="M136 84q4 4 8 0" stroke="${INK}" stroke-width="2" fill="none"/>`),
  shopping: svg('A person carrying shopping bags',
    `<rect width="280" height="160" fill="#F2E6E6"/><rect y="140" width="280" height="20" fill="#E3D3D3"/>` + person(140, 36, '#A45A7A', HAIR_BACK) + `<g ${O}><rect x="88" y="96" width="30" height="36" fill="#F2C14E"/><rect x="164" y="100" width="30" height="32" fill="#7FA487"/></g>`),
  oneperson: svg('One person standing alone',
    `<rect width="280" height="160" fill="#EFE7DA"/><rect y="140" width="280" height="20" fill="#E0D3BE"/>` + person(140, 46, '#C0533A', HAIR_BACK, 1.2) + ``),
  twopeople: svg('Two people side by side',
    `<rect width="280" height="160" fill="#EFE7DA"/><rect y="140" width="280" height="20" fill="#E0D3BE"/>` + person(110, 46, '#C0533A', HAIR_BACK, 1.2) + person(170, 46, '#5E8A9A', HAIR_SHORT, 1.2) + ``),
  siblings: svg('A brother and two sisters',
    `<rect width="280" height="160" fill="#F4EBDD"/><rect y="140" width="280" height="20" fill="#E6D8C2"/>` + person(84, 50, '#4C8A6A', HAIR_SHORT, 1.15) + person(140, 58, '#E0B25C', 'M-14 20c-2-14 6-20 14-20s16 6 14 20c-2-8-6-12-14-12s-12 4-14 12zM12 6c10 2 14 12 10 22', 1.05) + person(196, 66, '#A45A7A', HAIR_BACK, 0.95)),
  portrait: svg('A framed portrait of a tall young man',
    `<rect width="280" height="160" fill="#EFE8DA"/><g ${O}><rect x="80" y="10" width="120" height="140" fill="#D9B88F"/><rect x="92" y="22" width="96" height="116" fill="#DDEBF2"/></g>` + person(140, 34, SLATE, HAIR_SHORT, 1.1)),
  kanji15: svg('Two greeting cards reading 父の日 and 母の日',
    `<rect width="280" height="160" fill="#F2E6E6"/><g ${O}><rect x="26" y="34" width="106" height="92" rx="6" fill="#DDEBF2"/><rect x="148" y="34" width="106" height="92" rx="6" fill="#F7D6DC"/></g>` +
    `<text x="79" y="90" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">父の日</text><text x="201" y="90" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">母の日</text>`),
  kanji16: svg('A shop sign shouting 安い! next to a price tag marked 高',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><rect x="24" y="30" width="140" height="80" rx="6" fill="${RED}"/><path d="M190 50h60v60h-60l-14-30z" fill="#F2C14E"/></g>` +
    `<text x="94" y="84" text-anchor="middle" font-size="36" font-family="Klee One,sans-serif" font-weight="700" fill="#FFFDF8">安い!</text><text x="220" y="92" text-anchor="middle" font-size="30" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">高</text>`),
  kanji17: svg('A notebook cover reading 新 and a calendar reading 毎日',
    `<rect width="280" height="160" fill="#EFE8DA"/><g ${O}><rect x="30" y="24" width="96" height="116" rx="4" fill="#7FA487"/><rect x="154" y="36" width="100" height="92" rx="4" fill="#FFFDF8"/><rect x="154" y="36" width="100" height="22" fill="${RED}"/></g>` +
    `<text x="78" y="96" text-anchor="middle" font-size="44" font-family="Klee One,sans-serif" font-weight="700" fill="#FFFDF8">新</text><text x="204" y="106" text-anchor="middle" font-size="30" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">毎日</text>`),
  everydaysign: svg('A banner reading 毎日 and a form saying 書いて',
    `<rect width="280" height="160" fill="#DDEBF2"/><g ${O}><rect x="20" y="30" width="130" height="60" rx="6" fill="#F2C14E"/><rect x="170" y="40" width="90" height="100" fill="#FFFDF8"/></g>` +
    `<text x="85" y="72" text-anchor="middle" font-size="32" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">毎日</text><text x="215" y="72" text-anchor="middle" font-size="20" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">書いて</text><path d="M184 96h62M184 116h62" stroke="${INK}" stroke-width="2"/>`),
  swim: svg('A swimmer doing front crawl in blue water',
    `<rect width="280" height="160" fill="#7FB6D6"/><path d="M0 70q20-8 40 0t40 0t40 0t40 0t40 0t40 0t40 0" stroke="#FFFDF8" stroke-width="3" fill="none"/>` +
    `<g ${O}><circle cx="120" cy="84" r="14" fill="#F1CFAE"/><path d="M106 80c0-12 8-16 14-16s14 4 14 16c-4-5-8-6-14-6s-10 1-14 6z" fill="${INK}"/><path d="M134 90l50-16" stroke="#F1CFAE" stroke-width="8"/></g><path d="M60 92h44" stroke="#5E8A9A" stroke-width="10" stroke-linecap="round"/>`),
  sea: svg('The sea with a beach and the sun',
    `<rect width="280" height="160" fill="#CFE6F2"/><circle cx="220" cy="40" r="20" fill="#F2C14E" stroke="${INK}" stroke-width="2"/><rect y="70" width="280" height="54" fill="#4F9BC4"/><path d="M0 86q20-6 40 0t40 0t40 0t40 0t40 0t40 0t40 0M0 104q20-6 40 0t40 0t40 0t40 0t40 0t40 0t40 0" stroke="#FFFDF8" stroke-width="2" fill="none"/><rect y="124" width="280" height="36" fill="#E8D5A6"/><path d="M0 124h280" stroke="${INK}" stroke-width="2"/>`),
  busy: svg('A person at a desk buried in papers, a clock behind',
    `<rect width="280" height="160" fill="#F1E6E4"/>` + person(140, 30, SLATE, HAIR_SHORT) + `<g ${O}><rect x="40" y="112" width="200" height="12" fill="${WOOD}"/><rect x="60" y="80" width="40" height="32" fill="#FFFDF8"/><rect x="66" y="72" width="40" height="40" fill="#FFFDF8"/><rect x="180" y="84" width="40" height="28" fill="#FFFDF8"/><circle cx="230" cy="36" r="18" fill="#FFFDF8"/></g><path d="M230 36v-10M230 36h8" stroke="${INK}" stroke-width="2"/><path d="M168 40l8-6M172 50l10-2" stroke="${RED}" stroke-width="3" stroke-linecap="round"/>`),
  think: svg('A person with a thought bubble',
    `<rect width="280" height="160" fill="#EAE6F2"/><rect y="140" width="280" height="20" fill="#D9D3E6"/>` + person(110, 40, '#C0533A', 'M-14 20c-2-14 6-20 14-20s16 6 14 20c-2-8-6-12-14-12s-12 4-14 12zM12 6c10 2 14 12 10 22') + `<g ${O}><circle cx="150" cy="50" r="5" fill="#FFFDF8"/><circle cx="164" cy="38" r="8" fill="#FFFDF8"/><ellipse cx="210" cy="36" rx="44" ry="26" fill="#FFFDF8"/></g><text x="210" y="46" text-anchor="middle" font-size="28" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">?</text>`),
  weather: svg('A weather map with sun, cloud and rain symbols',
    `<rect width="280" height="160" fill="#DDEBF2"/><g ${O}><rect x="20" y="20" width="240" height="120" rx="8" fill="#FFFDF8"/><circle cx="70" cy="70" r="18" fill="#F2C14E"/><path d="M120 84a14 14 0 0 1 4-27a18 18 0 0 1 34 4a12 12 0 0 1 2 23z" fill="#D8DEE4"/><path d="M190 76a12 12 0 0 1 4-22a16 16 0 0 1 30 4a10 10 0 0 1 2 18z" fill="#9AA7B4"/></g><path d="M200 86l-4 10M212 86l-4 10M224 86l-4 10" stroke="#5E7FA6" stroke-width="3" stroke-linecap="round"/>`),
  sunny: svg('A bright sun in a clear blue sky',
    `<rect width="280" height="160" fill="#BFE0F4"/><g stroke="#E0A02E" stroke-width="4" stroke-linecap="round">` + Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4; return `<path d="M${140 + Math.cos(a) * 46} ${80 + Math.sin(a) * 46}L${140 + Math.cos(a) * 62} ${80 + Math.sin(a) * 62}"/>`; }).join('') + `</g><circle cx="140" cy="80" r="34" fill="#F2C14E" stroke="${INK}" stroke-width="2"/>`),
  say: svg('A person speaking, with a speech bubble',
    `<rect width="280" height="160" fill="#F4EBDD"/><rect y="140" width="280" height="20" fill="#E6D8C2"/>` + person(90, 40, '#4C8A6A', HAIR_SHORT) + `<g ${O}><path d="M130 24h120v50h-100l-12 12v-12h-8z" fill="#FFFDF8"/></g><path d="M146 42h88M146 56h60" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`),
  forget: svg('A note stuck on a door, with a question mark over a head',
    `<rect width="280" height="160" fill="#EFE8DA"/><g ${O}><rect x="150" y="20" width="90" height="130" fill="${WOOD}"/><rect x="170" y="50" width="50" height="44" fill="#F2E27A"/></g><path d="M178 64h34M178 76h26" stroke="${INK}" stroke-width="2"/>` + person(80, 50, '#A45A7A', HAIR_BACK) + `<text x="80" y="40" text-anchor="middle" font-size="30" font-family="Klee One,sans-serif" font-weight="700" fill="${{RED}}">?</text>`),
  worry: svg('A worried person biting their nails',
    `<rect width="280" height="160" fill="#E6EAF0"/><rect y="140" width="280" height="20" fill="#D3D9E3"/>` + person(140, 36, '#5E8A9A', HAIR_SHORT, 1.5) + `<path d="M118 62q6-6 12 0M150 62q6-6 12 0" stroke="${INK}" stroke-width="2" fill="none"/><path d="M180 50q4 10 0 14q-4-4 0-14z" fill="#7FB6D6" stroke="${INK}" stroke-width="1.5"/>`),
  goodat: svg('A chef proudly holding a perfect dish, with stars',
    `<rect width="280" height="160" fill="#F4EBDD"/>` + person(120, 40, '#FFFDF8', HAIR_SHORT) + `<g ${O}><path d="M106 44h28l-4-14q-10-6-20 0z" fill="#FFFDF8"/><ellipse cx="190" cy="96" rx="34" ry="10" fill="#FFFDF8"/><path d="M170 94q20-24 40 0z" fill="#E3B26E"/></g><path d="M190 52l3 7h7l-6 4l2 7l-6-4l-6 4l2-7l-6-4h7z" fill="#F2C14E" stroke="${INK}" stroke-width="1.5"/>`),
  badat: svg('A tennis ball flying the wrong way past a player',
    `<rect width="280" height="160" fill="#A9C88A"/><path d="M0 120h280" stroke="#FFFDF8" stroke-width="3"/>` + person(100, 40, '#C0533A', HAIR_SHORT) + `<g ${O}><circle cx="230" cy="30" r="10" fill="#D8E05A"/></g><path d="M130 90q40-40 90-56" stroke="${INK}" stroke-width="2" stroke-dasharray="5 4" fill="none"/><text x="60" y="50" text-anchor="middle" font-size="30" font-family="Klee One,sans-serif" font-weight="700" fill="${{RED}}">×</text>`),
  cooking: svg('A pan on a stove with steam and a spatula',
    `<rect width="280" height="160" fill="#EFE8DA"/><g ${O}><rect x="50" y="110" width="180" height="40" fill="#D8DEE4"/><ellipse cx="140" cy="100" rx="60" ry="14" fill="#2F3A4A"/><path d="M200 100h50" stroke-width="8"/><path d="M110 96q10-10 20 0q10-10 20 0" fill="#E3B26E"/></g><path d="M120 70q-6-10 0-20M140 66q-6-10 0-20M160 70q-6-10 0-20" stroke="#9AA7B4" stroke-width="3" fill="none" stroke-linecap="round"/>`),
  party: svg('A party: balloons, bunting and friends',
    `<rect width="280" height="160" fill="#F4EBDD"/><path d="M0 14q70 30 140 0t140 0" stroke="${INK}" stroke-width="1.5" fill="none"/>` + [20, 60, 100, 160, 200, 240].map((x, i) => `<path d="M${x} ${20 + (i % 3) * 4}l10 0l-5 12z" fill="${['#D9433B', '#F2C14E', '#5E8A9A'][i % 3]}" stroke="${INK}" stroke-width="1.2"/>`).join('') +
    person(90, 54, '#C0533A', 'M-14 20c-2-14 6-20 14-20s16 6 14 20c-2-8-6-12-14-12s-12 4-14 12zM12 6c10 2 14 12 10 22', 1.0) + person(150, 50, '#4C8A6A', HAIR_SHORT, 1.05) + `<g ${O}><ellipse cx="226" cy="64" rx="16" ry="20" fill="#D9433B"/><ellipse cx="44" cy="70" rx="14" ry="18" fill="#F2C14E"/></g><path d="M226 84v50M44 88v46" stroke="${INK}" stroke-width="1.5"/>`),
  karaoke: svg('A person singing into a microphone in front of a screen with notes',
    `<rect width="280" height="160" fill="#2F3A4A"/><g ${O}><rect x="150" y="20" width="110" height="70" rx="6" fill="#5E7FA6"/></g><path d="M178 66v-26l20-6v26" stroke="#FFFDF8" stroke-width="3" fill="none"/><circle cx="174" cy="66" r="5" fill="#FFFDF8"/><circle cx="194" cy="60" r="5" fill="#FFFDF8"/>` + person(90, 40, '#D9433B', HAIR_SHORT) + `<g ${O}><path d="M108 86l18-22" stroke-width="5"/><circle cx="128" cy="60" r="7" fill="#9AA7B4"/></g>`),
  mysterybox: svg('A closed box with a question mark: something',
    `<rect width="280" height="160" fill="#EFE8DA"/><g ${O}><path d="M90 60l50-20l50 20v60l-50 20l-50-20z" fill="#D9B88F"/><path d="M90 60l50 20l50-20M140 80v60" fill="none"/></g><text x="140" y="124" text-anchor="middle" font-size="34" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">?</text>`),
  chat: svg('A phone screen with casual chat bubbles',
    `<rect width="280" height="160" fill="#DDEBF2"/><g ${O}><rect x="90" y="8" width="100" height="148" rx="14" fill="#FFFDF8"/><rect x="100" y="30" width="56" height="20" rx="10" fill="#E6EAF0"/><rect x="124" y="58" width="56" height="20" rx="10" fill="#B8E0B0"/><rect x="100" y="86" width="64" height="20" rx="10" fill="#E6EAF0"/><rect x="132" y="114" width="48" height="20" rx="10" fill="#B8E0B0"/></g>`),
  message: svg('A message pinned to a fridge door',
    `<rect width="280" height="160" fill="#EFE8DA"/><g ${O}><rect x="70" y="6" width="140" height="154" rx="8" fill="#E6EAF0"/><rect x="100" y="34" width="80" height="90" fill="#FFFDF8"/><circle cx="140" cy="34" r="6" fill="${RED}"/></g><path d="M112 58h56M112 74h56M112 90h40M112 106h50" stroke="${INK}" stroke-width="2"/>`),
  kanji18: svg('A train timetable sign showing 行く and 来る, and a screen marked 見る',
    `<rect width="280" height="160" fill="#D8E0E6"/><g ${O}><rect x="20" y="30" width="140" height="100" rx="6" fill="#2F3A4A"/><rect x="180" y="40" width="80" height="60" rx="6" fill="#FFFDF8"/></g>` +
    `<text x="90" y="72" text-anchor="middle" font-size="28" font-family="Klee One,sans-serif" font-weight="700" fill="#F2C14E">行く</text><text x="90" y="114" text-anchor="middle" font-size="28" font-family="Klee One,sans-serif" font-weight="700" fill="#FFFDF8">来る</text><text x="220" y="80" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">見る</text>`),
  kanji19: svg('A restaurant curtain with 食 and a cup marked 飲, and a book marked 読',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><rect x="20" y="20" width="110" height="80" fill="#3E5A8A"/><path d="M57 20v80M94 20v80"/><rect x="150" y="70" width="44" height="54" rx="6" fill="#FFFDF8"/><rect x="210" y="56" width="50" height="70" rx="3" fill="#7FA487"/></g>` +
    `<text x="75" y="74" text-anchor="middle" font-size="36" font-family="Klee One,sans-serif" font-weight="700" fill="#FFFDF8">食</text><text x="172" y="106" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">飲</text><text x="235" y="100" text-anchor="middle" font-size="28" font-family="Klee One,sans-serif" font-weight="700" fill="#FFFDF8">読</text>`),
  kanji20: svg('A newspaper reading 新聞, a speech bubble with 話 and a name badge 学生',
    `<rect width="280" height="160" fill="#EFE8DA"/><g ${O}><rect x="16" y="30" width="96" height="110" fill="#FFFDF8"/><path d="M130 26h70v44h-50l-12 12v-12h-8z" fill="#FFFDF8"/><rect x="190" y="94" width="76" height="40" rx="6" fill="#F2C14E"/></g>` +
    `<text x="64" y="66" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">新聞</text><path d="M30 84h68M30 98h68M30 112h68M30 126h50" stroke="${INK}" stroke-width="2"/><text x="165" y="58" text-anchor="middle" font-size="28" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">話</text><text x="228" y="122" text-anchor="middle" font-size="22" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">学生</text>`),
  dance: svg('Two people dancing, with music notes',
    `<rect width="280" height="160" fill="#EAE6F2"/><rect y="140" width="280" height="20" fill="#D9D3E6"/>` + person(110, 40, '#D9433B', 'M-14 20c-2-14 6-20 14-20s16 6 14 20c-2-8-6-12-14-12s-12 4-14 12zM12 6c10 2 14 12 10 22') + person(176, 40, '#5E8A9A', HAIR_SHORT) +
    `<path d="M94 84l-20-24M192 84l20-24" stroke="#F1CFAE" stroke-width="6" stroke-linecap="round"/><path d="M60 40v-22l14-4v22" stroke="${INK}" stroke-width="2.5" fill="none"/><circle cx="56" cy="40" r="4" fill="${INK}"/><circle cx="70" cy="36" r="4" fill="${INK}"/><path d="M230 36v-22l14-4v22" stroke="${INK}" stroke-width="2.5" fill="none"/><circle cx="226" cy="36" r="4" fill="${INK}"/><circle cx="240" cy="32" r="4" fill="${INK}"/>`),
  sing: svg('A person singing with music notes coming out',
    `<rect width="280" height="160" fill="#F4EBDD"/><rect y="140" width="280" height="20" fill="#E6D8C2"/>` + person(110, 40, '#A45A7A', 'M-14 20c-2-14 6-20 14-20s16 6 14 20c-2-8-6-12-14-12s-12 4-14 12zM12 6c10 2 14 12 10 22') + `<ellipse cx="110" cy="76" rx="5" ry="6" fill="${INK}"/><path d="M170 60v-22l14-4v22" stroke="${INK}" stroke-width="2.5" fill="none"/><circle cx="166" cy="60" r="4" fill="${INK}"/><circle cx="180" cy="56" r="4" fill="${INK}"/><path d="M210 40v-22l14-4v22" stroke="${INK}" stroke-width="2.5" fill="none"/><circle cx="206" cy="40" r="4" fill="${INK}"/><circle cx="220" cy="36" r="4" fill="${INK}"/>`),
  tired: svg('A tired person slumped at a table with a yawn',
    `<rect width="280" height="160" fill="#E6EAF0"/><g ${O}><rect x="40" y="112" width="200" height="12" fill="${WOOD}"/></g>` + person(140, 46, SLATE, HAIR_SHORT) +
    `<path d="M128 66q6 4 12 0M144 66q6 4 12 0" stroke="${INK}" stroke-width="2" fill="none"/><text x="200" y="50" text-anchor="middle" font-size="22" font-family="Klee One,sans-serif" font-weight="700" fill="#5E7FA6">z z z</text>`),
  memorize: svg('Flashcards on a desk and a lightbulb',
    `<rect width="280" height="160" fill="#EFE8DA"/><g ${O}><rect x="40" y="70" width="70" height="50" rx="4" fill="#FFFDF8" transform="rotate(-6 75 95)"/><rect x="100" y="76" width="70" height="50" rx="4" fill="#FFFDF8"/><rect x="160" y="70" width="70" height="50" rx="4" fill="#FFFDF8" transform="rotate(6 195 95)"/><circle cx="140" cy="36" r="18" fill="#F2E27A"/><rect x="132" y="52" width="16" height="10" fill="#9AA7B4"/></g><text x="135" y="110" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">あ</text>`),
  begin: svg('A start line with a flag being raised',
    `<rect width="280" height="160" fill="#A9C88A"/><path d="M0 120h280" stroke="#FFFDF8" stroke-width="6"/><g ${O}><path d="M140 30v90" stroke-width="4"/><path d="M140 30h50l-10 14l10 14h-50z" fill="${RED}"/></g>`),
  glasses: svg('A pair of glasses',
    `<rect width="280" height="160" fill="#E6EAF0"/><g fill="#DDEBF2" stroke="${INK}" stroke-width="5"><circle cx="100" cy="84" r="30"/><circle cx="180" cy="84" r="30"/></g><path d="M130 80q10-8 20 0M70 80l-30-14M210 80l30-14" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/>`),
  hat: svg('A wide-brimmed hat',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><ellipse cx="140" cy="108" rx="90" ry="20" fill="#D9B88F"/><path d="M90 106q0-60 50-60t50 60z" fill="#D9B88F"/><path d="M92 96h96v12H92z" fill="${RED}"/></g>`),
  notyet: svg('A clock and a plate still full of food',
    `<rect width="280" height="160" fill="#EFE8DA"/><g ${O}><circle cx="80" cy="70" r="36" fill="#FFFDF8"/><ellipse cx="190" cy="112" rx="56" ry="14" fill="#FFFDF8"/><path d="M160 110q30-36 60 0z" fill="#E3B26E"/></g><path d="M80 70V46M80 70h16" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`),
  homework: svg('A notebook with half-finished homework and a pencil',
    `<rect width="280" height="160" fill="#DDEBF2"/><g ${O}><rect x="60" y="20" width="160" height="124" rx="4" fill="#FFFDF8"/><rect x="200" y="60" width="12" height="60" fill="#F2C14E" transform="rotate(20 206 90)"/></g><path d="M80 44h120M80 62h120M80 80h70" stroke="${INK}" stroke-width="2"/><path d="M80 98h120M80 116h120" stroke="#C9D6DD" stroke-width="2"/>`),
  finish: svg('A finish line ribbon being broken, with a tick',
    `<rect width="280" height="160" fill="#A9C88A"/><path d="M0 130h280" stroke="#FFFDF8" stroke-width="6"/><g ${O}><path d="M40 40v90M240 40v90" stroke-width="4"/></g><path d="M40 60q50 10 90 0M150 0M150 60q50 10 90 0" stroke="${RED}" stroke-width="5" fill="none"/><circle cx="140" cy="100" r="22" fill="#FFFDF8" stroke="${INK}" stroke-width="3"/><path d="M128 100l8 8l16-16" stroke="#3E8A5A" stroke-width="5" fill="none" stroke-linecap="round"/>`),
  colours: svg('Five paint pots: red, blue, white, black and yellow',
    `<rect width="280" height="160" fill="#EFE8DA"/><g ${O}>` + ['#D9433B', '#3E6FB0', '#FFFDF8', '#2F3A4A', '#F2C14E'].map((c, i) => `<rect x="${22 + i * 50}" y="70" width="40" height="50" rx="4" fill="#C9C1B2"/><ellipse cx="${42 + i * 50}" cy="70" rx="20" ry="8" fill="${c}"/>`).join('') + `</g>`),
  black: svg('A black cat on a black background with a white moon',
    `<rect width="280" height="160" fill="#C9C1B2"/><g ${O}><ellipse cx="140" cy="118" rx="44" ry="28" fill="#2F3A4A"/><circle cx="140" cy="74" r="32" fill="#2F3A4A"/><path d="M114 56l-4-26l22 14zM166 56l4-26l-22 14z" fill="#2F3A4A"/></g><circle cx="128" cy="72" r="5" fill="#F2E27A"/><circle cx="152" cy="72" r="5" fill="#F2E27A"/>`),
  white: svg('A white cat sitting',
    `<rect width="280" height="160" fill="#B9C6D2"/><g ${O}><ellipse cx="140" cy="118" rx="44" ry="28" fill="#FFFDF8"/><circle cx="140" cy="74" r="32" fill="#FFFDF8"/><path d="M114 56l-4-26l22 14zM166 56l4-26l-22 14z" fill="#FFFDF8"/></g><circle cx="128" cy="72" r="5" fill="${INK}"/><circle cx="152" cy="72" r="5" fill="${INK}"/>`),
  album: svg('An open photo album with two photos of people',
    `<rect width="280" height="160" fill="#EFE8DA"/><g ${O}><rect x="24" y="20" width="232" height="124" rx="6" fill="#3E5A8A"/><rect x="34" y="28" width="104" height="108" fill="#FFFDF8"/><rect x="142" y="28" width="104" height="108" fill="#FFFDF8"/><rect x="46" y="40" width="80" height="70" fill="#DDEBF2"/><rect x="154" y="40" width="80" height="70" fill="#F4EBDD"/></g>` +
    person(86, 52, SLATE, HAIR_SHORT, 0.6) + `<g fill="none" stroke="${INK}" stroke-width="1.5"><circle cx="82" cy="70" r="3"/><circle cx="91" cy="70" r="3"/></g>` + person(194, 52, '#C0533A', HAIR_SHORT, 0.6) + `<g ${O}><path d="M182 58q12-14 24 0z" fill="#D9B88F"/></g>`),
  kanji21: svg('A classroom door sign reading 先生 and a name card reading 名',
    `<rect width="280" height="160" fill="#E4E8EC"/><g ${O}><rect x="30" y="30" width="110" height="60" rx="4" fill="#FFFDF8"/><rect x="170" y="60" width="80" height="70" rx="4" fill="#F2C14E"/></g><text x="85" y="72" text-anchor="middle" font-size="32" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">先生</text><text x="210" y="108" text-anchor="middle" font-size="36" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">名</text>`),
  kanji22: svg('Opening hours sign: 午前 and 午後',
    `<rect width="280" height="160" fill="#D8E0E6"/><g ${O}><rect x="50" y="20" width="180" height="120" rx="8" fill="#FFFDF8"/></g><text x="110" y="70" text-anchor="middle" font-size="28" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">午前</text><text x="110" y="118" text-anchor="middle" font-size="28" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">午後</text><path d="M160 60h50M160 108h50" stroke="${INK}" stroke-width="3" stroke-dasharray="6 4"/>`),
  kanji23: svg('A shop shutter with a sign reading 休み, and a clock with 半',
    `<rect width="280" height="160" fill="#E4E8EC"/><g ${O}><rect x="20" y="20" width="160" height="120" fill="#C9C1B2"/><rect x="60" y="56" width="80" height="44" fill="#FFFDF8"/><circle cx="226" cy="70" r="32" fill="#FFFDF8"/></g><path d="M20 40h160M20 60h40M140 60h40M20 120h160" stroke="${INK}" stroke-width="1.5"/><path d="M226 70V44M226 70v26" stroke="${INK}" stroke-width="3"/><text x="100" y="88" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">休み</text><text x="226" y="124" text-anchor="middle" font-size="22" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">半</text>`),
  fast: svg('A running figure with speed lines',
    `<rect width="280" height="160" fill="#F4EBDD"/><rect y="140" width="280" height="20" fill="#E6D8C2"/>` + person(160, 40, '#D9433B', HAIR_SHORT) + `<path d="M40 70h70M60 90h60M30 110h80" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`),
  slow: svg('A snail crawling slowly',
    `<rect width="280" height="160" fill="#A9C88A"/><g ${O}><path d="M70 120h140q10 0 10-10q0-6-8-6h-30" fill="#F1CFAE"/><circle cx="140" cy="92" r="32" fill="#D9B88F"/><path d="M200 104l8-30M212 104l14-26" fill="none"/></g><path d="M140 92m-8 0a8 8 0 1 0 16 0a16 16 0 1 0 -32 0" fill="none" stroke="${INK}" stroke-width="2"/>`),
  summer: svg('A hot summer day: sun, sea and a parasol',
    `<rect width="280" height="160" fill="#BFE0F4"/><circle cx="230" cy="36" r="22" fill="#F2C14E" stroke="${INK}" stroke-width="2"/><rect y="96" width="280" height="24" fill="#4F9BC4"/><rect y="120" width="280" height="40" fill="#E8D5A6"/><g ${O}><path d="M60 80q40-40 80 0z" fill="${RED}"/></g><path d="M100 80v56" stroke="${INK}" stroke-width="3"/>`),
  autumn: svg('Autumn: red and orange leaves falling from a tree',
    `<rect width="280" height="160" fill="#F4EBDD"/><rect y="140" width="280" height="20" fill="#D9B88F"/><g ${O}><rect x="132" y="80" width="16" height="60" fill="${WOOD}"/><circle cx="140" cy="62" r="42" fill="#D9733B"/><circle cx="112" cy="70" r="22" fill="#C0533A"/><circle cx="170" cy="70" r="22" fill="#E0A02E"/></g>` +
    [[60, 90], [220, 110], [200, 60], [80, 130]].map(([x, y]) => `<path d="M${x} ${y}l6-8l6 8l-6 8z" fill="#D9733B" stroke="${INK}" stroke-width="1.5"/>`).join('')),
  seasons: svg('Four panels: blossom, sun, red leaf and snowflake',
    `<rect width="280" height="160" fill="#EFE8DA"/><g ${O}><rect x="20" y="30" width="56" height="100" rx="6" fill="#F7D6DC"/><rect x="84" y="30" width="56" height="100" rx="6" fill="#BFE0F4"/><rect x="148" y="30" width="56" height="100" rx="6" fill="#F4D9B8"/><rect x="212" y="30" width="56" height="100" rx="6" fill="#E6EAF0"/>` +
    `<circle cx="48" cy="80" r="12" fill="#F2A7B8"/><circle cx="112" cy="80" r="14" fill="#F2C14E"/><path d="M176 66l12 14l-12 14l-12-14z" fill="#D9733B"/></g><path d="M240 64v32M226 72l28 16M226 88l28-16" stroke="#5E7FA6" stroke-width="3" stroke-linecap="round"/>`),
  trip: svg('A suitcase with a ticket and a map',
    `<rect width="280" height="160" fill="#DDEBF2"/><g ${O}><rect x="70" y="50" width="110" height="80" rx="10" fill="${RED}"/><path d="M105 50v-14h40v14" fill="none" stroke-width="4"/><rect x="170" y="90" width="80" height="40" rx="4" fill="#F2C14E" transform="rotate(-8 210 110)"/></g><path d="M90 70v40M160 70v40" stroke="${INK}" stroke-width="2"/>`),
  grow: svg('A small plant growing into a tall one, with an arrow',
    `<rect width="280" height="160" fill="#EFE8DA"/><g ${O}><rect x="50" y="110" width="40" height="30" fill="#C0733A"/><rect x="180" y="110" width="40" height="30" fill="#C0733A"/><path d="M70 110v-14" stroke-width="3"/><path d="M200 110v-80" stroke-width="3"/></g><ellipse cx="76" cy="94" rx="8" ry="4" fill="#4C8A6A" stroke="${INK}" stroke-width="1.5"/>` +
    `<ellipse cx="212" cy="50" rx="14" ry="6" fill="#4C8A6A" stroke="${INK}" stroke-width="1.5"/><ellipse cx="188" cy="74" rx="14" ry="6" fill="#4C8A6A" stroke="${INK}" stroke-width="1.5"/><path d="M110 90h40M140 80l10 10l-10 10" stroke="${RED}" stroke-width="4" fill="none" stroke-linecap="round"/>`),
  warm: svg('A person in a sweater holding a hot drink, the sun shining',
    `<rect width="280" height="160" fill="#F4E2C8"/><circle cx="230" cy="36" r="18" fill="#F2C14E" stroke="${INK}" stroke-width="2"/>` + person(130, 40, '#D9733B', 'M-14 20c-2-14 6-20 14-20s16 6 14 20c-2-8-6-12-14-12s-12 4-14 12zM12 6c10 2 14 12 10 22') + `<g ${O}><rect x="150" y="86" width="22" height="26" rx="4" fill="#FFFDF8"/></g><path d="M156 80q-4-8 0-14M166 80q-4-8 0-14" stroke="#9AA7B4" stroke-width="2" fill="none"/>`),
  bullettrain: svg('A sleek bullet train speeding along',
    `<rect width="280" height="160" fill="#DDEBF2"/><rect y="118" width="280" height="8" fill="#9AA7B4"/><g ${O}><path d="M30 80h170q50 0 60 30v6H30z" fill="#FFFDF8"/><path d="M30 104h226" stroke="#3E6FB0" stroke-width="6"/></g>` + [50, 90, 130, 170].map((x) => `<rect x="${x}" y="86" width="26" height="12" rx="3" fill="${GLASS}" stroke="${INK}" stroke-width="1.5"/>`).join('') + `<path d="M0 70h20M0 90h14" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`),
  plane: svg('A plane flying through clouds',
    `<rect width="280" height="160" fill="#BFE0F4"/><g ${O}><path d="M40 84h170q30 0 30-8t-30-8H40l-10-20h-16l10 28z" fill="#FFFDF8"/><path d="M110 76l-30 50h20l50-50zM110 68l-20-30h16l40 30z" fill="#D8DEE4"/></g><path d="M200 130a10 10 0 0 1 4-18a14 14 0 0 1 26 2a8 8 0 0 1 2 16z" fill="#FFFDF8" stroke="${INK}" stroke-width="2"/>`),
  car: svg('A small red car',
    `<rect width="280" height="160" fill="#E6EAF0"/><rect y="128" width="280" height="32" fill="#9AA7B4"/><g ${O}><path d="M50 118v-26q0-8 8-8h20l20-24h80l24 24h20q8 0 8 8v26z" fill="${RED}"/><circle cx="90" cy="120" r="14" fill="#2F3A4A"/><circle cx="190" cy="120" r="14" fill="#2F3A4A"/><path d="M104 66h30v20h-46zM142 66h32l18 20h-50z" fill="${GLASS}"/></g>`),
  road: svg('A road winding into the distance',
    `<rect width="280" height="160" fill="#A9C88A"/><rect width="280" height="50" fill="#DDEBF2"/><path d="M110 160q40-60 20-110h20q30 50-10 110z" fill="#C9C1B2" stroke="${INK}" stroke-width="2"/><path d="M140 150q20-40 10-90" stroke="#FFFDF8" stroke-width="3" stroke-dasharray="10 8" fill="none"/>`),
  kyoto: svg('A pagoda against a sunset, Kyoto style',
    `<rect width="280" height="160" fill="#F4D9B8"/><rect y="140" width="280" height="20" fill="#C9B48C"/><g ${O}>` + [0, 1, 2, 3].map((i) => `<path d="M${100 + i * 6} ${130 - i * 26}h${80 - i * 12}l-10-10h-${60 - i * 12}z" fill="#7A3B2E"/><rect x="${120 + i * 6}" y="${110 - i * 26}" width="${40 - i * 12}" height="10" fill="#FFFDF8"/>`).join('') + `<path d="M140 28v-18" stroke-width="3"/></g>`),
  nobody: svg('An empty room with one chair',
    `<rect width="280" height="160" fill="#EFE8DA"/><rect y="120" width="280" height="40" fill="#D9B88F"/><path d="M0 120h280" stroke="${INK}" stroke-width="2"/><g ${O}><rect x="180" y="30" width="60" height="44" fill="${GLASS}"/><path d="M100 120v-50h30v28M100 98h30v22" fill="none" stroke-width="3"/></g>`),
  kanji24: svg('A calendar page showing 今年 and 日曜日',
    `<rect width="280" height="160" fill="#EFE8DA"/><g ${O}><rect x="50" y="16" width="180" height="130" rx="6" fill="#FFFDF8"/><rect x="50" y="16" width="180" height="34" rx="6" fill="${RED}"/></g><text x="140" y="42" text-anchor="middle" font-size="22" font-family="Klee One,sans-serif" font-weight="700" fill="#FFFDF8">今年</text><text x="140" y="90" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">毎週</text><text x="140" y="128" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">日曜日</text>`),
  kanji25: svg('A station sign reading 駅, with a train marked 電車 and a car marked 車',
    `<rect width="280" height="160" fill="#D8E0E6"/><g ${O}><rect x="20" y="20" width="90" height="56" rx="6" fill="#FFFDF8"/><rect x="130" y="40" width="130" height="50" rx="10" fill="#7FA487"/><rect x="40" y="100" width="80" height="36" rx="10" fill="${RED}"/></g><text x="65" y="60" text-anchor="middle" font-size="32" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">駅</text><text x="195" y="74" text-anchor="middle" font-size="28" font-family="Klee One,sans-serif" font-weight="700" fill="#FFFDF8">電車</text><text x="80" y="126" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="700" fill="#FFFDF8">車</text>`),
  kanji26: svg('A shop sign reading 店, a road sign reading 道, and a weather board reading 天気',
    `<rect width="280" height="160" fill="#E4E8EC"/><g ${O}><rect x="20" y="24" width="70" height="70" rx="6" fill="#3E5A8A"/><rect x="110" y="40" width="70" height="60" rx="6" fill="#3E8A5A"/><rect x="196" y="60" width="70" height="70" rx="6" fill="#FFFDF8"/></g><text x="55" y="72" text-anchor="middle" font-size="36" font-family="Klee One,sans-serif" font-weight="700" fill="#FFFDF8">店</text><text x="145" y="82" text-anchor="middle" font-size="32" font-family="Klee One,sans-serif" font-weight="700" fill="#FFFDF8">道</text><text x="231" y="106" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">天気</text>`),
  dream: svg('A sleeping person dreaming of a star and a plane',
    `<rect width="280" height="160" fill="#2F3A4A"/><g ${O}><rect x="40" y="110" width="140" height="24" rx="6" fill="#5E7FA6"/><circle cx="70" cy="104" r="14" fill="#F1CFAE"/><ellipse cx="200" cy="56" rx="60" ry="36" fill="#FFFDF8"/></g><circle cx="110" cy="80" r="5" fill="#FFFDF8"/><circle cx="130" cy="70" r="8" fill="#FFFDF8"/>` +
    `<path d="M180 56l5 10h11l-9 7l3 11l-10-6l-10 6l3-11l-9-7h11z" fill="#F2C14E" stroke="${INK}" stroke-width="1.5"/><path d="M214 60h30M236 52l8 8l-8 8" stroke="${INK}" stroke-width="3" fill="none"/>`),
  cleaning: svg('A broom sweeping a floor, with sparkles',
    `<rect width="280" height="160" fill="#EFE8DA"/><rect y="130" width="280" height="30" fill="#D9B88F"/><g ${O}><path d="M180 20l-50 100" stroke-width="5"/><path d="M110 112l40 16l-12 14l-44-14z" fill="#F2C14E"/></g><path d="M70 100l4 8l8 4l-8 4l-4 8l-4-8l-8-4l8-4zM210 90l3 6l6 3l-6 3l-3 6l-3-6l-6-3l6-3z" fill="#FFFDF8" stroke="${INK}" stroke-width="1.5"/>`),
  laundry: svg('Clothes hanging on a washing line',
    `<rect width="280" height="160" fill="#BFE0F4"/><path d="M20 40q120 20 240 0" stroke="${INK}" stroke-width="2" fill="none"/><g ${O}><path d="M50 44h40l6 16h-10v40h-32v-40h-10z" fill="${RED}"/><rect x="120" y="48" width="36" height="56" fill="#FFFDF8"/><path d="M190 46h44v24l-8 40h-10l-4-30l-4 30h-10l-8-40z" fill="#3E6FB0"/></g>`),
  climb: svg('A hiker climbing a mountain path',
    `<rect width="280" height="160" fill="#DDEBF2"/><g ${O}><path d="M0 160l120-120l160 120z" fill="#8FB17A"/></g><path d="M60 140q40-20 40-50q0-20 30-40" stroke="#FFFDF8" stroke-width="3" stroke-dasharray="6 5" fill="none"/>` + person(110, 50, '#D9433B', HAIR_SHORT, 0.6) + `<g ${O}><rect x="96" y="68" width="10" height="16" rx="3" fill="#F2C14E"/></g>`),
  fuji: svg('Mt Fuji with a snowy peak',
    `<rect width="280" height="160" fill="#BFE0F4"/><g ${O}><path d="M20 150l90-104h60l90 104z" fill="#5E7FA6"/><path d="M110 46h60l22 26l-14-6l-12 10l-14-10l-14 10l-12-10l-14 6z" fill="#FFFDF8"/></g><rect y="146" width="280" height="14" fill="#8FB17A"/>`),
  hobby: svg('A guitar, a fishing rod and a book: hobbies',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><ellipse cx="80" cy="110" rx="30" ry="26" fill="#D9733B"/><ellipse cx="80" cy="80" rx="22" ry="20" fill="#D9733B"/><rect x="74" y="20" width="12" height="60" fill="${WOOD}"/><circle cx="80" cy="100" r="8" fill="#2F3A4A"/>` +
    `<path d="M150 140l60-120" stroke-width="4"/><rect x="200" y="96" width="56" height="44" rx="3" fill="#3E5A8A"/></g><path d="M210 20q30 30 20 70" stroke="${INK}" stroke-width="1.5" fill="none"/>`),
  fishing: svg('A person fishing from a riverbank',
    `<rect width="280" height="160" fill="#DDEBF2"/><rect y="104" width="280" height="56" fill="#4F9BC4"/><g ${O}><path d="M0 104h110v56H0z" fill="#8FB17A"/></g>` + person(70, 30, '#5E8A9A', HAIR_SHORT) + `<path d="M90 70l110-50" stroke="${INK}" stroke-width="3"/><path d="M200 20v100" stroke="${INK}" stroke-width="1"/><circle cx="200" cy="120" r="4" fill="${RED}" stroke="${INK}" stroke-width="1"/>`),
  globe: svg('A globe on a stand',
    `<rect width="280" height="160" fill="#EFE8DA"/><g ${O}><path d="M140 140v-10M110 146h60" stroke-width="4"/><circle cx="140" cy="76" r="50" fill="#7FB6D6"/><path d="M110 50q20 10 14 30q-10 10 4 30M160 40q-10 20 10 30q20 0 14 30" fill="#8FB17A"/></g>`),
  exitdoor: svg('A person walking out of an open door',
    `<rect width="280" height="160" fill="#E4E8EC"/><g ${O}><rect x="60" y="20" width="80" height="130" fill="${WOOD}"/><rect x="60" y="20" width="80" height="130" fill="#FFF8D8"/><path d="M60 20l30 10v130l-30-10z" fill="${WOOD}"/></g>` + person(180, 44, '#C0533A', HAIR_SHORT) + `<path d="M210 90h30M232 82l8 8l-8 8" stroke="${INK}" stroke-width="3" fill="none"/>`),
  cakes: svg('Three slices of cake on a plate',
    `<rect width="280" height="160" fill="#F7D6DC"/><g ${O}><ellipse cx="140" cy="122" rx="110" ry="16" fill="#FFFDF8"/>` + [70, 140, 210].map((x) => `<path d="M${x - 26} 116v-30l52-14v44z" fill="#F4E2C8"/><path d="M${x - 26} 86l52-14l-4-6l-52 14z" fill="#F2A7B8"/>`).join('') + `</g>`),
  kanji27: svg('Station signs reading 入口 and 出口, and an umbrella under 雨',
    `<rect width="280" height="160" fill="#D8E0E6"/><g ${O}><rect x="20" y="30" width="100" height="44" rx="6" fill="#3E8A5A"/><rect x="20" y="90" width="100" height="44" rx="6" fill="#F2C14E"/><rect x="160" y="30" width="100" height="104" rx="6" fill="#FFFDF8"/></g><text x="70" y="62" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="700" fill="#FFFDF8">入口</text><text x="70" y="122" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">出口</text><text x="210" y="96" text-anchor="middle" font-size="40" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">雨</text>`),
  kanji28: svg('A shop sign reading 買う, a standing sign 立, and a speech bubble 言う',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><rect x="16" y="30" width="96" height="56" rx="6" fill="${RED}"/><rect x="130" y="60" width="50" height="80" rx="4" fill="#FFFDF8"/><path d="M196 30h70v46h-40l-14 12v-12h-16z" fill="#FFFDF8"/></g><text x="64" y="68" text-anchor="middle" font-size="28" font-family="Klee One,sans-serif" font-weight="700" fill="#FFFDF8">買う</text><text x="155" y="110" text-anchor="middle" font-size="32" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">立</text><text x="231" y="62" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">言う</text>`),
  kanji29: svg('A school gate reading 学校, a clock reading 時間 and a temple sign reading 古い',
    `<rect width="280" height="160" fill="#E4E8EC"/><g ${O}><rect x="16" y="40" width="80" height="90" fill="#CFC6B4"/><rect x="26" y="52" width="60" height="30" fill="#FFFDF8"/><circle cx="140" cy="60" r="30" fill="#FFFDF8"/><rect x="186" y="50" width="80" height="80" rx="4" fill="#7A3B2E"/></g><text x="56" y="74" text-anchor="middle" font-size="20" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">学校</text><text x="140" y="118" text-anchor="middle" font-size="22" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">時間</text><text x="226" y="98" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="700" fill="#FFFDF8">古い</text><path d="M140 60V40M140 60h14" stroke="${INK}" stroke-width="2"/>`),
  head: svg('A person holding their aching head',
    `<rect width="280" height="160" fill="#F1E6E4"/><rect y="140" width="280" height="20" fill="#E3D3D3"/>` + person(140, 36, '#5E8A9A', HAIR_SHORT, 1.5) + `<path d="M104 40l-12-8M100 56l-14 0M176 40l12-8M180 56l14 0" stroke="${RED}" stroke-width="3" stroke-linecap="round"/><path d="M126 66q6-4 12 0M144 66q6-4 12 0" stroke="${INK}" stroke-width="2" fill="none"/>`),
  stomach: svg('A person holding their sore stomach',
    `<rect width="280" height="160" fill="#F4EBDD"/><rect y="140" width="280" height="20" fill="#E6D8C2"/>` + person(140, 30, '#D9733B', HAIR_SHORT, 1.4) + `<g ${O}><ellipse cx="140" cy="118" rx="20" ry="8" fill="#F1CFAE"/></g><path d="M176 106l14-4M178 120l14 2" stroke="${RED}" stroke-width="3" stroke-linecap="round"/>`),
  throat: svg('A person with a scarf round a sore throat',
    `<rect width="280" height="160" fill="#E6EAF0"/><rect y="140" width="280" height="20" fill="#D3D9E3"/>` + person(140, 30, SLATE, HAIR_SHORT, 1.4) + `<g ${O}><rect x="116" y="88" width="48" height="12" rx="6" fill="${RED}"/><path d="M150 98v26h12v-26" fill="${RED}"/></g>`),
  sickbed: svg('A person in bed with a thermometer and a cold',
    `<rect width="280" height="160" fill="#DDEBF2"/><g ${O}><rect x="40" y="96" width="200" height="40" rx="6" fill="#FFFDF8"/><rect x="40" y="84" width="200" height="26" rx="8" fill="#7FB6D6"/><circle cx="72" cy="80" r="16" fill="#F1CFAE"/><rect x="40" y="136" width="10" height="16" fill="${WOOD}"/><rect x="230" y="136" width="10" height="16" fill="${WOOD}"/></g>` +
    `<path d="M60 72q12-10 24 0" stroke="${INK}" stroke-width="2" fill="none"/><path d="M84 84l22-10" stroke="${RED}" stroke-width="4" stroke-linecap="round"/>`),
  fever: svg('A thermometer showing a high temperature',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><rect x="128" y="16" width="24" height="104" rx="12" fill="#FFFDF8"/><circle cx="140" cy="128" r="20" fill="${RED}"/><rect x="134" y="30" width="12" height="96" fill="${RED}"/></g><path d="M156 40h10M156 60h10M156 80h10M156 100h10" stroke="${INK}" stroke-width="2"/><text x="210" y="64" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="700" fill="${{RED}}">39°</text>`),
  medicine: svg('A box of medicine, pills and a glass of water',
    `<rect width="280" height="160" fill="#EFE8DA"/><g ${O}><rect x="50" y="50" width="80" height="80" rx="6" fill="#FFFDF8"/><path d="M78 76h24M90 64v24" stroke="${RED}" stroke-width="6"/><rect x="190" y="70" width="40" height="60" rx="4" fill="#DDEBF2"/><ellipse cx="160" cy="124" rx="10" ry="6" fill="#F2C14E"/></g><rect x="190" y="90" width="40" height="40" fill="#7FB6D6" opacity=".6"/>`),
  exam: svg('An exam paper with a pencil and a clock',
    `<rect width="280" height="160" fill="#E6EAF0"/><g ${O}><rect x="50" y="20" width="130" height="130" rx="4" fill="#FFFDF8"/><circle cx="224" cy="50" r="26" fill="#FFFDF8"/><rect x="170" y="80" width="12" height="64" fill="#F2C14E" transform="rotate(20 176 112)"/></g><path d="M66 46h96M66 66h96M66 86h96M66 106h60" stroke="${INK}" stroke-width="2"/><path d="M224 50V34M224 50h12" stroke="${INK}" stroke-width="2.5"/><text x="70" y="140" text-anchor="middle" font-size="18" font-family="Klee One,sans-serif" font-weight="700" fill="${{RED}}">100</text>`),
  body: svg('A simple body outline doing a stretch',
    `<rect width="280" height="160" fill="#E4EEE4"/><rect y="140" width="280" height="20" fill="#CFDDCF"/><g ${O}><circle cx="140" cy="36" r="16" fill="#F1CFAE"/><path d="M140 52v50M140 64l-40-26M140 64l40-26M140 102l-24 38M140 102l24 38" fill="none" stroke-width="8" stroke-linecap="round"/></g><path d="M140 52v50M140 64l-40-26M140 64l40-26M140 102l-24 38M140 102l24 38" stroke="#4C8A6A" stroke-width="4" fill="none" stroke-linecap="round"/>`),
  cloudy: svg('Grey clouds covering the sky',
    `<rect width="280" height="160" fill="#C9D3DC"/><g ${O}><path d="M40 100a24 24 0 0 1 10-44a32 32 0 0 1 60 6a22 22 0 0 1 4 38z" fill="#9AA7B4"/><path d="M130 120a26 26 0 0 1 10-46a34 34 0 0 1 64 6a24 24 0 0 1 4 40z" fill="#D8DEE4"/></g>`),
  hospital: svg('A hospital building with a red cross',
    `<rect width="280" height="160" fill="#DDEBF2"/><rect y="140" width="280" height="20" fill="#C9C1B2"/><g ${O}><rect x="60" y="30" width="160" height="110" fill="#FFFDF8"/><rect x="120" y="100" width="40" height="40" fill="${GLASS}"/></g><path d="M140 44v28M126 58h28" stroke="${RED}" stroke-width="8"/>` +
    [76, 184].map((x) => `<rect x="${x}" y="84" width="20" height="16" fill="${GLASS}" stroke="${INK}" stroke-width="1.5"/>`).join('')),
  tower: svg('A tall white office tower',
    `<rect width="280" height="160" fill="#BFE0F4"/><g ${O}><rect x="100" y="10" width="80" height="140" fill="#FFFDF8"/></g>` + [24, 46, 68, 90, 112].map((y) => `<rect x="112" y="${y}" width="56" height="12" fill="${GLASS}" stroke="${INK}" stroke-width="1"/>`).join('')),
  handshake: svg('Two people meeting and shaking hands',
    `<rect width="280" height="160" fill="#F4EBDD"/><rect y="140" width="280" height="20" fill="#E6D8C2"/>` + person(96, 40, '#4C8A6A', HAIR_SHORT) + person(184, 40, '#A45A7A', HAIR_BACK) + `<path d="M116 98l24-6l24 6" stroke="#F1CFAE" stroke-width="7" fill="none" stroke-linecap="round"/>`),
  forecast: svg('A TV weather forecast: sun, then cloud, then rain',
    `<rect width="280" height="160" fill="#EFE8DA"/><g ${O}><rect x="30" y="20" width="220" height="120" rx="8" fill="#2F3A4A"/><rect x="42" y="32" width="196" height="96" fill="#DDEBF2"/><circle cx="80" cy="76" r="16" fill="#F2C14E"/><path d="M124 88a12 12 0 0 1 4-22a16 16 0 0 1 30 4a10 10 0 0 1 2 18z" fill="#D8DEE4"/><path d="M186 82a12 12 0 0 1 4-22a16 16 0 0 1 30 4a10 10 0 0 1 2 18z" fill="#9AA7B4"/></g><path d="M196 92l-4 10M208 92l-4 10" stroke="#5E7FA6" stroke-width="3"/>`),
  kanji30: svg('A white company tower with a sign reading 会社, and 白',
    `<rect width="280" height="160" fill="#BFE0F4"/><g ${O}><rect x="40" y="20" width="90" height="130" fill="#FFFDF8"/><rect x="50" y="34" width="70" height="30" fill="#3E5A8A"/><rect x="170" y="60" width="80" height="60" rx="6" fill="#FFFDF8"/></g><text x="85" y="56" text-anchor="middle" font-size="22" font-family="Klee One,sans-serif" font-weight="700" fill="#FFFDF8">会社</text><text x="210" y="102" text-anchor="middle" font-size="36" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">白</text>`),
  kanji31: svg('A hospital sign reading 病院, and 体 on a fitness poster',
    `<rect width="280" height="160" fill="#DDEBF2"/><g ${O}><rect x="20" y="30" width="150" height="60" rx="6" fill="#FFFDF8"/><rect x="190" y="40" width="70" height="90" rx="4" fill="#7FA487"/></g><path d="M44 50v20M34 60h20" stroke="${RED}" stroke-width="6"/><text x="116" y="72" text-anchor="middle" font-size="30" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">病院</text><text x="225" y="98" text-anchor="middle" font-size="36" font-family="Klee One,sans-serif" font-weight="700" fill="#FFFDF8">体</text>`),
  kanji32: svg('A card reading お元気ですか, a heart marked 心 and a doctor’s sign 医',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><rect x="16" y="30" width="150" height="56" rx="6" fill="#FFFDF8"/><path d="M210 120q-40-30-30-50q10-16 30 0q20-16 30 0q10 20-30 50z" fill="#F2A7B8"/><rect x="40" y="100" width="60" height="44" rx="4" fill="#3E8A5A"/></g><text x="91" y="66" text-anchor="middle" font-size="20" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">お元気ですか</text><text x="210" y="92" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">心</text><text x="70" y="130" text-anchor="middle" font-size="28" font-family="Klee One,sans-serif" font-weight="700" fill="#FFFDF8">医</text>`),
  tissue: svg('A box of tissues with one tissue pulled up',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><rect x="80" y="78" width="120" height="56" rx="6" fill="#9CC4D9"/><ellipse cx="140" cy="80" rx="30" ry="6" fill="#5E7FA6"/><path d="M124 80q-8-30 10-46q8 16 22 6q-2 24-12 40z" fill="#FFFDF8"/></g>`),
  icedtea: svg('A tall glass of iced tea with ice cubes and a straw',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><path d="M110 34h60l-8 112h-44z" fill="#C9874A"/><rect x="122" y="50" width="16" height="16" rx="3" fill="#E6F2F8" transform="rotate(12 130 58)"/><rect x="142" y="70" width="16" height="16" rx="3" fill="#E6F2F8" transform="rotate(-10 150 78)"/><path d="M150 34l18-26" fill="none" stroke="${RED}" stroke-width="5"/><circle cx="174" cy="40" r="10" fill="#F2C14E"/></g>`),
  cd: svg('A shiny CD in its open case',
    `<rect width="280" height="160" fill="#E8E6E0"/><g ${O}><rect x="40" y="30" width="100" height="100" rx="4" fill="#5E6B7A"/><circle cx="180" cy="80" r="50" fill="#DDE6EE"/><circle cx="180" cy="80" r="50" fill="none" stroke="#B8A6E0" stroke-width="8" opacity=".5"/><circle cx="180" cy="80" r="10" fill="#E8E6E0"/></g>`),
  fork: svg('A fork with a wooden handle beside a plate',
    `<rect width="280" height="160" fill="#EDE8E0"/><g ${O}><ellipse cx="120" cy="84" rx="64" ry="50" fill="#FFFDF8"/><ellipse cx="120" cy="84" rx="40" ry="30" fill="#F3EDE0"/><path d="M206 20v34q0 10 8 10h0q8 0 8-10V20M214 20v34" fill="none" stroke-width="3"/><rect x="209" y="64" width="10" height="76" rx="5" fill="${WOOD}"/></g>`),
  sofa: svg('A soft orange sofa with two cushions',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><rect x="50" y="46" width="180" height="56" rx="14" fill="#E39B5A"/><rect x="36" y="76" width="208" height="46" rx="12" fill="#D9844A"/><rect x="66" y="58" width="36" height="30" rx="8" fill="#F2C14E"/><rect x="178" y="58" width="36" height="30" rx="8" fill="#5E8A9A"/><path d="M56 122v16M224 122v16" stroke-width="5"/></g>`),
  film35: svg('A roll of camera film with its strip pulled out',
    `<rect width="280" height="160" fill="#E8E6E0"/><g ${O}><rect x="50" y="40" width="60" height="80" rx="8" fill="#F2C14E"/><rect x="62" y="30" width="36" height="10" fill="#4A4A4A"/><path d="M110 60h130v40H110z" fill="#3A3A3A"/></g>` + [120, 140, 160, 180, 200, 220].map((x) => `<rect x="${x}" y="64" width="8" height="6" fill="#E8E6E0"/><rect x="${x}" y="90" width="8" height="6" fill="#E8E6E0"/>`).join('')),
  chef: svg('A chef in a tall white hat holding a cake',
    `<rect width="280" height="160" fill="#F4EBDD"/>` + person(120, 46, '#FFFDF8', HAIR_SHORT, 1.1) + `<g ${O}><path d="M104 46q-10-24 10-26q6-12 20-4q14-8 20 6q16 4 6 24z" fill="#FFFDF8"/><rect x="170" y="96" width="60" height="30" rx="4" fill="#F7D9C4"/><path d="M170 96q30-14 60 0" fill="#FFFDF8"/><circle cx="200" cy="86" r="6" fill="${RED}"/><path d="M160 128h80" stroke-width="3"/></g>`),
  waiter: svg('A waiter carrying a tray with a glass',
    `<rect width="280" height="160" fill="#F1E4D0"/>` + person(130, 48, '#2F3A4A', HAIR_SHORT, 1.1) + `<g ${O}><path d="M124 86l6 8l6-8z" fill="#FFFDF8"/><ellipse cx="196" cy="70" rx="34" ry="6" fill="#C9CED6"/><path d="M186 64l2-24h16l2 24z" fill="#C9874A"/><path d="M150 100q30 0 40-26" fill="none" stroke-width="4"/></g>`),
  halloween: svg('A big orange pumpkin and a small bat at night',
    `<rect width="280" height="160" fill="#2F3A4A"/><circle cx="230" cy="34" r="16" fill="#F7E7A8"/><g ${O}><ellipse cx="130" cy="100" rx="56" ry="44" fill="#E8862E"/><path d="M130 56v-14q8-4 12 2" fill="#4C8A6A" stroke-width="3"/><path d="M112 60q-12 40 0 82M148 60q12 40 0 82M130 56v88" fill="none" stroke="#B85F1E" stroke-width="2"/></g><path d="M50 40q10-8 14 0q4-6 8 0q4-8 14 0q-12 0-18 8q-6-8-18-8z" fill="#1E2430"/>`),
  coaster: svg('A roller coaster loop with a small car',
    `<rect width="280" height="160" fill="#BFE0F4"/><g ${O}><path d="M10 150q40-120 90-60t60 0q20-70 60-60t50 120" fill="none" stroke="${RED}" stroke-width="6"/><path d="M40 150v-40M100 150v-58M160 150v-60M230 150v-90" stroke="${SLATE}" stroke-width="3"/><rect x="206" y="22" width="34" height="16" rx="5" fill="#F2C14E" transform="rotate(20 223 30)"/></g>`),
  checkin: svg('A hotel front desk with a bell and a room key',
    `<rect width="280" height="160" fill="#EFE8DA"/><rect y="90" width="280" height="70" fill="${WOOD}"/><g ${O}><path d="M0 90h280" fill="none"/><path d="M96 88a20 20 0 0 1 40 0z" fill="#F2C14E"/><path d="M90 88h52" stroke-width="3"/><circle cx="116" cy="64" r="3" fill="${INK}"/><circle cx="190" cy="66" r="10" fill="#F2C14E"/><path d="M200 66h30v8M222 66v8" fill="none" stroke-width="4" stroke="#C8A23A"/><rect x="40" y="20" width="200" height="30" rx="4" fill="#FFFDF8"/></g>`),
  walking: svg('A person walking briskly in a park',
    `<rect width="280" height="160" fill="#DDEFD9"/><rect y="128" width="280" height="32" fill="#B9D9A8"/><g ${O}><circle cx="226" cy="74" r="26" fill="${LEAF}"/><path d="M226 100v28" stroke-width="5" stroke="${WOOD}"/></g>` + person(120, 50, '#5E8A9A', HAIR_SHORT, 1.1) + `<g ${O}><path d="M110 118l-12 12M130 118l14 10M104 92l-12 14M136 92l14 10" fill="none" stroke-width="5"/></g>`),
  cafemenu: svg('A café board reading カフェ, アイスティー and シェフの ケーキ',
    `<rect width="280" height="160" fill="#E9DFCF"/><g ${O}><path d="M80 150l12-122M200 150l-12-122" fill="none" stroke-width="5" stroke="${WOOD}"/><rect x="50" y="14" width="180" height="118" rx="6" fill="#2F3A33" stroke-width="5" stroke="${WOOD}"/></g>` +
    `<text x="140" y="46" text-anchor="middle" font-size="22" font-family="Klee One,sans-serif" font-weight="700" fill="#F2C14E">カフェ</text><text x="140" y="80" text-anchor="middle" font-size="18" font-family="Klee One,sans-serif" font-weight="700" fill="#FFF7E8">アイスティー</text><text x="140" y="112" text-anchor="middle" font-size="18" font-family="Klee One,sans-serif" font-weight="700" fill="#FFF7E8">シェフの ケーキ</text>`),
  n5cert: svg('A certificate marked N5 with a red seal',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><rect x="56" y="14" width="168" height="132" rx="6" fill="#FFFDF8"/><rect x="66" y="24" width="148" height="112" rx="4" fill="none" stroke="#C8A23A" stroke-width="3"/><circle cx="186" cy="110" r="18" fill="${RED}"/></g><path d="M90 108h60M90 120h44" stroke="${SLATE}" stroke-width="3" opacity=".5"/>` +
    `<text x="140" y="80" text-anchor="middle" font-size="44" font-family="Lexend,sans-serif" font-weight="700" fill="${INK}">N5</text>`),
  interview: svg('A job interview: a candidate in a suit across a desk from an interviewer',
    `<rect width="280" height="160" fill="#EFE8DA"/>` + person(80, 44, '#2F3A4A', HAIR_SHORT, 1.1) + person(200, 44, '#8A4A6A', HAIR_BACK, 1.1) + `<g ${O}><rect x="40" y="104" width="200" height="14" fill="${WOOD}"/><path d="M60 118v30M220 118v30" stroke-width="4"/><rect x="150" y="94" width="30" height="10" fill="#FFFDF8"/></g>`),
  payslip: svg('A pay envelope with banknotes peeking out',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><rect x="96" y="34" width="70" height="40" rx="2" fill="#B9D9A8" transform="rotate(-8 130 54)"/><rect x="80" y="56" width="120" height="80" rx="4" fill="#E9DCC0"/><path d="M80 56l60 40l60-40" fill="none"/></g><text x="140" y="126" text-anchor="middle" font-size="20" font-family="Lexend,sans-serif" font-weight="700" fill="${SLATE}">¥</text>`),
  driving: svg('A small car driving down a road',
    `<rect width="280" height="160" fill="#BFE0F4"/><rect y="118" width="280" height="42" fill="#8C8C8C"/><path d="M0 140h40M70 140h40M140 140h40M210 140h40" stroke="#FFFDF8" stroke-width="4"/><g ${O}><path d="M80 112v-24l20-22h70l24 22h14v24z" fill="#5E8A9A"/><path d="M106 70h28v18h-40zM142 70h26l18 18h-44z" fill="${GLASS}"/><circle cx="110" cy="114" r="12" fill="#3A3A3A"/><circle cx="184" cy="114" r="12" fill="#3A3A3A"/></g>`),
  cando: svg('A person giving a confident thumbs up',
    `<rect width="280" height="160" fill="#F4EBDD"/>` + person(130, 44, '#4C8A6A', HAIR_SHORT, 1.15) + `<g ${O}><path d="M164 100q14-6 14-24" fill="none" stroke-width="6"/><rect x="170" y="56" width="18" height="22" rx="6" fill="#F1CFAE"/><path d="M176 56v-14q6 0 6 8v6" fill="#F1CFAE"/></g>`),
  food: svg('A table with a bowl of rice, a plate of fish and a cup',
    `<rect width="280" height="160" fill="#F1E4D0"/><rect y="104" width="280" height="56" fill="${WOOD}"/><g ${O}><path d="M40 86h60q0 30-30 30t-30-30z" fill="#C0533A"/><path d="M44 86q26-26 52 0z" fill="#FFFDF8"/><ellipse cx="160" cy="108" rx="44" ry="12" fill="#FFFDF8"/><path d="M130 104q30-18 54 0q-24 10-54 0zM184 104l12-8v16z" fill="#9AA7B4"/><path d="M222 78h30l-4 34h-22z" fill="#9CC45A"/></g>`),
  vegetables: svg('A carrot, a cabbage and a green pepper',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><path d="M60 50l20 0l-10 90z" fill="#E8862E"/><path d="M64 50q-6-18 6-24q12 6 6 24" fill="#4C8A6A"/><circle cx="140" cy="96" r="42" fill="#B9D9A8"/><path d="M110 80q30 20 60 0M110 106q30 18 60 0" fill="none" stroke="#7FA487"/><path d="M200 70q30-6 34 30q0 34-22 36q-22-2-22-36q0-26 10-30z" fill="#5E9E4A"/><path d="M212 70v-14" stroke-width="4" stroke="#4C8A6A"/></g>`),
  spicy: svg('A bowl of red curry with chilli peppers and steam',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><path d="M70 80h140q0 60-70 60t-70-60z" fill="#FFFDF8"/><ellipse cx="140" cy="80" rx="70" ry="12" fill="#D9433B"/><path d="M210 40q24 4 30 34q-14-24-34-20z" fill="#D9433B"/><path d="M40 40q-6 30 20 40q-10-24 0-36z" fill="#D9433B"/></g><path d="M120 60q-8-12 0-24q8-12 0-24M150 60q-8-12 0-24q8-12 0-24" fill="none" stroke="${SLATE}" stroke-width="2" opacity=".6"/>`),
  bored: svg('A person yawning with their chin in their hand in front of a screen',
    `<rect width="280" height="160" fill="#E8E6E0"/>` + person(90, 48, '#7A6A9A', HAIR_SHORT, 1.1) + `<g ${O}><rect x="160" y="40" width="90" height="64" rx="4" fill="#2F3A4A"/><rect x="168" y="48" width="74" height="48" fill="#9AA7B4"/><path d="M196 104v16M180 122h32" fill="none"/><ellipse cx="90" cy="76" rx="4" ry="5" fill="${INK}"/></g><text x="130" y="52" font-size="16" font-family="Lexend,sans-serif" font-weight="700" fill="${SLATE}">z z</text>`),
  sweet: svg('A slice of strawberry cake and a honey jar',
    `<rect width="280" height="160" fill="#F7E9E4"/><g ${O}><path d="M50 120l60-60l40 30v30z" fill="#FFF1C2"/><path d="M50 120l60-60l40 30" fill="none"/><path d="M60 110h90" stroke="#F2A7B8" stroke-width="6"/><circle cx="114" cy="58" r="10" fill="#D9433B"/><path d="M180 70h56v66q0 6-6 6h-44q-6 0-6-6z" fill="#F2C14E"/><rect x="176" y="58" width="64" height="14" rx="4" fill="${WOOD}"/></g>`),
  rice: svg('A bowl of white rice with chopsticks',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><path d="M70 80h140q0 60-70 60t-70-60z" fill="#3E5A8A"/><path d="M76 80q64-50 128 0z" fill="#FFFDF8"/><path d="M190 30l-60 40M200 34l-62 40" fill="none" stroke="${WOOD}" stroke-width="5"/></g>`),
  fish: svg('A whole fish on a long plate',
    `<rect width="280" height="160" fill="#E7EEF0"/><g ${O}><rect x="40" y="90" width="200" height="30" rx="8" fill="#FFFDF8"/><path d="M70 90q50-40 120 0q-70 30-120 0zM190 90l28-18v36z" fill="#9AA7B4"/><circle cx="86" cy="86" r="3" fill="${INK}"/></g>`),
  oneday: svg('The sun moving across the sky from morning to night',
    `<rect width="280" height="160" fill="#F4EBDD"/><path d="M20 130q120-140 240 0" fill="none" stroke="${SLATE}" stroke-width="2" stroke-dasharray="6 6"/><g ${O}><circle cx="40" cy="110" r="14" fill="#F7C99A"/><circle cx="140" cy="40" r="18" fill="#F2C14E"/><path d="M236 98a16 16 0 1 0 12 26a12 12 0 1 1-12-26z" fill="#F7E7A8"/></g>`),
  tally: svg('A calendar page with three tick marks',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><rect x="70" y="24" width="140" height="120" rx="6" fill="#FFFDF8"/><rect x="70" y="24" width="140" height="26" rx="6" fill="${RED}"/></g><path d="M100 80l10 14l20-28M140 80l10 14l20-28M100 116l10 14l20-28" fill="none" stroke="#4C8A6A" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`),
  sky: svg('A wide blue sky with white clouds over a low horizon',
    `<rect width="280" height="160" fill="#9CCBEB"/><rect y="132" width="280" height="28" fill="#7FA487"/><g ${O}><path d="M40 70a14 14 0 0 1 6-26a20 20 0 0 1 38 4a12 12 0 0 1 2 22z" fill="#FFFDF8"/><path d="M160 50a12 12 0 0 1 4-22a18 18 0 0 1 34 4a10 10 0 0 1 2 18z" fill="#FFFDF8"/></g>`),
  airport: svg('A plane taking off over an airport control tower',
    `<rect width="280" height="160" fill="#BFE0F4"/><rect y="128" width="280" height="32" fill="#8C8C8C"/><g ${O}><rect x="40" y="60" width="20" height="68" fill="#E8E6E0"/><path d="M30 60h40l-6-20h-28z" fill="${GLASS}"/><path d="M110 104l120-50q16-4 14 8l-110 54z" fill="#FFFDF8"/><path d="M170 80l-20-30h14l30 24zM150 100l-10 24h12l18-26z" fill="#5E8A9A"/></g>`),
  kanji33: svg('A kitchen sign reading 料理 above a plate, and 物',
    `<rect width="280" height="160" fill="#F1E4D0"/><g ${O}><rect x="30" y="20" width="130" height="54" rx="6" fill="#FFFDF8"/><ellipse cx="95" cy="120" rx="60" ry="18" fill="#FFFDF8"/><rect x="186" y="60" width="70" height="70" rx="8" fill="#FFFDF8"/></g><text x="95" y="58" text-anchor="middle" font-size="30" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">料理</text><text x="221" y="108" text-anchor="middle" font-size="36" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">物</text>`),
  kanji34: svg('A menu card reading とり肉 and ご飯 beside a bird',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><rect x="24" y="18" width="150" height="124" rx="6" fill="#FFFDF8"/><ellipse cx="220" cy="100" rx="30" ry="22" fill="#F2C14E"/><circle cx="240" cy="74" r="14" fill="#F2C14E"/><path d="M252 74l10 4l-10 4z" fill="#E8862E"/><path d="M214 122v12M226 122v12" fill="none"/></g><circle cx="244" cy="72" r="2" fill="${INK}"/><text x="99" y="66" text-anchor="middle" font-size="28" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">とり肉</text><text x="99" y="116" text-anchor="middle" font-size="28" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">ご飯</text>`),
  kanji35: svg('An airport sign reading 空港 with a plane, above the sea marked 海',
    `<rect width="280" height="160" fill="#BFE0F4"/><rect y="112" width="280" height="48" fill="#5E8AB6"/><g ${O}><rect x="40" y="20" width="130" height="52" rx="6" fill="#2F5A8A"/><path d="M190 50l60-24q8-2 6 6l-56 26z" fill="#FFFDF8"/></g><text x="105" y="58" text-anchor="middle" font-size="30" font-family="Klee One,sans-serif" font-weight="700" fill="#FFFDF8">空港</text><text x="140" y="146" text-anchor="middle" font-size="28" font-family="Klee One,sans-serif" font-weight="700" fill="#FFFDF8">海</text>`),
  present: svg('A wrapped present with a ribbon bow',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O} transform="translate(100 60) scale(1.4)"><rect x="0" y="0" width="56" height="44" rx="4" fill="#D9433B"/><path d="M28 0v44M0 20h56" stroke="#F2C14E" stroke-width="6"/><path d="M28 0q-16-16-20 0M28 0q16-16 20 0" fill="none" stroke="#F2C14E" stroke-width="4"/></g>`),
  wishing: svg('A person thinking of a camera in a thought bubble',
    `<rect width="280" height="160" fill="#EEF0E2"/>` + person(90, 56, '#5E8A9A', HAIR_SHORT, 1.1) + `<g ${O}><circle cx="124" cy="50" r="4" fill="#FFFDF8"/><circle cx="136" cy="38" r="6" fill="#FFFDF8"/><ellipse cx="200" cy="50" rx="56" ry="36" fill="#FFFDF8"/><rect x="176" y="36" width="48" height="30" rx="5" fill="#4A4A4A"/><circle cx="200" cy="51" r="10" fill="#3F6FA6"/></g>`),
  birthday: svg('A birthday cake with candles',
    `<rect width="280" height="160" fill="#F7E9E4"/><g ${O}><rect x="80" y="80" width="120" height="50" rx="6" fill="#F2A7B8"/><path d="M80 94q15 10 30 0t30 0t30 0t30 0" fill="none" stroke="#FFFDF8" stroke-width="5"/><rect x="70" y="128" width="140" height="10" rx="4" fill="#FFFDF8"/><path d="M110 80v-24M140 80v-24M170 80v-24" stroke="#5E8A9A" stroke-width="6"/></g><path d="M110 50q-5-8 0-14q5 6 0 14M140 50q-5-8 0-14q5 6 0 14M170 50q-5-8 0-14q5 6 0 14" fill="#F2C14E"/>`),
  giving: svg('One person handing a bunch of flowers to another',
    `<rect width="280" height="160" fill="#EEF0E2"/>` + person(80, 50, '#4C8A6A', HAIR_SHORT, 1.1) + person(200, 50, '#C0533A', HAIR_BACK, 1.1) + `<g ${O}><path d="M104 104l30-10" stroke-width="5"/><path d="M132 96l14-30M140 96l20-24M136 96l4-34" fill="none" stroke="${LEAF}"/><circle cx="146" cy="64" r="7" fill="#F2A7B8"/><circle cx="160" cy="70" r="7" fill="#F2C14E"/><circle cx="140" cy="60" r="7" fill="#D9433B"/></g><path d="M150 120h30l-8-6M180 120l-8 6" fill="none" stroke="${SLATE}" stroke-width="2"/>`),
  receiving: svg('A person holding out both hands to receive a small present',
    `<rect width="280" height="160" fill="#F4EBDD"/>` + person(140, 40, '#7A6A9A', HAIR_SHORT, 1.15) + `<g ${O}><path d="M112 112q28 14 56 0" fill="#F1CFAE"/><g transform="translate(123 98) scale(.6)"><rect x="0" y="0" width="56" height="44" rx="4" fill="#D9433B"/><path d="M28 0v44M0 20h56" stroke="#F2C14E" stroke-width="6"/><path d="M28 0q-16-16-20 0M28 0q16-16 20 0" fill="none" stroke="#F2C14E" stroke-width="4"/></g></g><path d="M140 30v-14l-6 6M140 16l6 6" fill="none" stroke="${SLATE}" stroke-width="2"/>`),
  letter: svg('An open envelope with a handwritten letter',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><rect x="96" y="26" width="90" height="80" rx="2" fill="#FFFDF8"/><path d="M108 46h60M108 60h66M108 74h50" fill="none" stroke="${SLATE}" stroke-width="2"/><path d="M70 70h140v70H70z" fill="#E9DCC0"/><path d="M70 70l70 40l70-40" fill="none"/><path d="M160 110q8-8 12 0q4 8-12 16q-16-8-12-16q4-8 12 0z" fill="#D9433B"/></g>`),
  kind: svg('A person helping an older person carry a bag',
    `<rect width="280" height="160" fill="#E7EEF0"/>` + person(100, 50, '#5E8A9A', HAIR_SHORT, 1.1) + person(180, 58, '#9A8A6A', 'M-13 18c-1-12 5-17 13-17s14 5 13 17c-4-7-8-9-13-9s-9 2-13 9z', 1.0) + `<g ${O}><path d="M118 100l22 6" stroke-width="5"/><rect x="130" y="98" width="30" height="30" rx="4" fill="${WOOD}"/><path d="M196 92l12 46" fill="none" stroke-width="4" stroke="${WOOD}"/></g>`),
  givetome: svg('A friend handing a scarf to the viewer, the arrow pointing out of the picture',
    `<rect width="280" height="160" fill="#F4EBDD"/>` + person(110, 40, '#C0533A', HAIR_BACK, 1.2) + `<g ${O}><path d="M130 102q30 0 50 20" stroke-width="6" fill="none"/><path d="M170 108q24-10 40 6l-10 30q-18-14-36-4z" fill="#5E8A9A"/></g><path d="M220 140l30 12M250 152l-10 0M250 152l-4-10" fill="none" stroke="${SLATE}" stroke-width="3" stroke-linecap="round"/>`),
  scarf: svg('A striped knitted scarf',
    `<rect width="280" height="160" fill="#E7EEF0"/><g ${O}><path d="M60 40q80-20 160 0v24q-80-18-160 0z" fill="#D9433B"/><path d="M180 52h34v86h-34z" fill="#D9433B"/><path d="M180 76h34M180 100h34M180 124h34M100 36v24M140 32v24" stroke="#F2C14E" stroke-width="6"/><path d="M184 138v12M196 138v12M208 138v12" stroke-width="3"/></g>`),
  happy: svg('A person beaming, holding a gift, with little sparkles',
    `<rect width="280" height="160" fill="#F7E9E4"/>` + person(140, 46, '#F2A7B8', HAIR_SHORT, 1.15) + `<g ${O}><path d="M132 72q8 8 16 0" fill="none" stroke-width="2"/><g transform="translate(122 108) scale(.6)"><rect x="0" y="0" width="56" height="44" rx="4" fill="#D9433B"/><path d="M28 0v44M0 20h56" stroke="#F2C14E" stroke-width="6"/><path d="M28 0q-16-16-20 0M28 0q16-16 20 0" fill="none" stroke="#F2C14E" stroke-width="4"/></g></g><path d="M80 40l6 12l12 6l-12 6l-6 12l-6-12l-12-6l12-6zM200 30l4 8l8 4l-8 4l-4 8l-4-8l-8-4l8-4z" fill="#F2C14E"/>`),
  advice: svg('Two people talking, one with a light-bulb idea',
    `<rect width="280" height="160" fill="#EEF0E2"/>` + person(90, 50, '#5E8A9A', HAIR_SHORT, 0.95) + person(190, 46, '#C0533A', HAIR_BACK, 1.1) + `<g ${O}><circle cx="230" cy="30" r="14" fill="#F7E7A8"/><rect x="224" y="44" width="12" height="8" fill="#C9CED6"/><path d="M118 60q30-20 50 0" fill="none" stroke-dasharray="4 4"/></g>`),
  kanji36: svg('A thank-you card reading 親切 and a book marked 英語',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><rect x="24" y="24" width="120" height="70" rx="6" fill="#FFFDF8"/><rect x="160" y="50" width="96" height="90" rx="4" fill="#3E5A8A"/></g><text x="84" y="70" text-anchor="middle" font-size="30" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">親切</text><text x="208" y="104" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="700" fill="#FFFDF8">英語</text>`),
  kanji37: svg('A music poster reading 音楽 with notes, and a lyric sheet marked 歌',
    `<rect width="280" height="160" fill="#2F3A4A"/><g ${O}><rect x="24" y="20" width="140" height="80" rx="6" fill="#F2C14E"/><rect x="186" y="40" width="70" height="100" rx="4" fill="#FFFDF8"/></g><path d="M60 130v-20l20-4v20" fill="none" stroke="#F2C14E" stroke-width="3"/><circle cx="56" cy="130" r="5" fill="#F2C14E"/><circle cx="76" cy="126" r="5" fill="#F2C14E"/><text x="94" y="72" text-anchor="middle" font-size="32" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">音楽</text><text x="221" y="100" text-anchor="middle" font-size="34" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">歌</text>`),
  kanji38: svg('A family photo marked 家族 on a house, and a dog marked 犬',
    `<rect width="280" height="160" fill="#DDEFD9"/><g ${O}><path d="M20 70l70-50l70 50v74H20z" fill="#FFFDF8"/><path d="M14 72l76-56l76 56" fill="none" stroke-width="4" stroke="${RED}"/><ellipse cx="220" cy="118" rx="30" ry="18" fill="${WOOD}"/><circle cx="246" cy="96" r="14" fill="${WOOD}"/><path d="M238 86l-6-12l12 6z" fill="#6A4E33"/><path d="M200 132v12M236 132v12M192 112q-12-6-10-18" fill="none"/></g><circle cx="250" cy="94" r="2" fill="${INK}"/><text x="90" y="108" text-anchor="middle" font-size="30" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">家族</text><text x="220" y="64" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">犬</text>`),
  ryokan: svg('A traditional wooden inn with a tiled roof, paper doors and a short curtain',
    `<rect width="280" height="160" fill="#DDEFD9"/><g ${O}><path d="M40 60l100-40l100 40z" fill="#4A4A4A"/><rect x="56" y="60" width="168" height="86" fill="#E9DCC0"/><path d="M80 70h40v76H80zM160 70h40v76h-40z" fill="#FFFDF8"/><path d="M100 70v76M80 96h40M80 120h40M180 70v76M160 96h40M160 120h40" fill="none" stroke-width="1.5"/><path d="M124 70h32v30h-32z" fill="#3E5A8A"/></g><path d="M134 70v30M146 70v30" stroke="#FFFDF8" stroke-width="2"/>`),
  souvenir: svg('A paper shopping bag with wrapped sweets boxes',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><path d="M80 60h80l8 80h-96z" fill="#E9DCC0"/><path d="M100 60q0-24 20-24t20 24" fill="none" stroke-width="3"/><rect x="170" y="90" width="70" height="44" rx="4" fill="#C0533A"/><rect x="180" y="62" width="50" height="30" rx="4" fill="#5E8A9A"/></g><path d="M170 112h70M205 90v44" stroke="#F2C14E" stroke-width="4"/>`),
  temple: svg('A wooden temple hall with a sweeping roof and a stone lantern',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><path d="M30 70q110-10 220 0l-20-26h-180z" fill="#4A4A4A"/><path d="M60 44q80-14 160 0l-12-18h-136z" fill="#4A4A4A"/><rect x="66" y="70" width="148" height="70" fill="#C0533A"/><rect x="118" y="96" width="44" height="44" fill="#6A4E33"/><rect x="236" y="100" width="16" height="40" fill="#C9CED6"/><path d="M228 100h32l-6-12h-20z" fill="#C9CED6"/></g>`),
  booking: svg('A phone screen showing a calendar date with a tick',
    `<rect width="280" height="160" fill="#E7EEF0"/><g ${O}><rect x="100" y="14" width="80" height="136" rx="12" fill="#2F3A4A"/><rect x="108" y="30" width="64" height="104" fill="#FFFDF8"/><rect x="108" y="30" width="64" height="20" fill="${RED}"/></g><path d="M124 92l10 12l24-26" fill="none" stroke="#4C8A6A" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`),
  ticket: svg('Two train tickets with punched holes',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><rect x="60" y="40" width="130" height="60" rx="6" fill="#9CC4D9" transform="rotate(-8 125 70)"/><rect x="90" y="70" width="130" height="60" rx="6" fill="#F2C14E"/><circle cx="200" cy="100" r="6" fill="#EEF0E2"/></g><path d="M106 88h70M106 104h50M106 118h60" stroke="${SLATE}" stroke-width="3" opacity=".6"/>`),
  packing: svg('An open suitcase half packed with clothes',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><rect x="50" y="70" width="180" height="70" rx="8" fill="#5E8A9A"/><path d="M50 70l20-50h140l20 50" fill="#7FA0B5"/><rect x="66" y="84" width="60" height="40" rx="4" fill="#F2A7B8"/><rect x="134" y="84" width="40" height="40" rx="4" fill="#FFFDF8"/><rect x="180" y="90" width="36" height="30" rx="4" fill="#F2C14E"/></g>`),
  lookup: svg('A finger tracing a route on a paper map with a magnifying glass',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><path d="M40 30l60 14l70-14l70 14v100l-70-14l-70 14l-60-14z" fill="#FFFDF8"/><path d="M100 44v100M170 30v100" fill="none" stroke-width="1.5"/><circle cx="170" cy="86" r="26" fill="${GLASS}" opacity=".8"/><path d="M188 106l26 26" stroke-width="8" stroke="${WOOD}"/></g><path d="M60 120q40-60 90-40" fill="none" stroke="${RED}" stroke-width="3" stroke-dasharray="6 5"/>`),
  running: svg('A person running fast with motion lines',
    `<rect width="280" height="160" fill="#DDEFD9"/><rect y="132" width="280" height="28" fill="#B9D9A8"/>` + person(150, 44, '#D9433B', HAIR_SHORT, 1.1) + `<g ${O}><path d="M140 112l-22 22M160 112l24 14M134 86l-18 10M168 86l20-14" fill="none" stroke-width="5"/></g><path d="M60 70h40M50 90h44M66 110h30" stroke="${SLATE}" stroke-width="3" stroke-linecap="round" opacity=".6"/>`),
  place: svg('A map pin standing over a small park',
    `<rect width="280" height="160" fill="#DDEFD9"/><g ${O}><ellipse cx="140" cy="132" rx="90" ry="18" fill="#B9D9A8"/><circle cx="80" cy="112" r="18" fill="${LEAF}"/><circle cx="200" cy="112" r="16" fill="${LEAF}"/><path d="M140 128q-34-46-34-70a34 34 0 0 1 68 0q0 24-34 70z" fill="${RED}"/><circle cx="140" cy="58" r="12" fill="#FFFDF8"/></g>`),
  leg: svg('A leg with a bandage around the knee',
    `<rect width="280" height="160" fill="#E7EEF0"/><g ${O}><path d="M120 10h40l-4 70l6 50h-44l4-50z" fill="#F1CFAE"/><path d="M116 130h50q20 0 20 14h-74z" fill="#5E8A9A"/><rect x="116" y="66" width="48" height="22" rx="4" fill="#FFFDF8"/></g><path d="M124 72h32M124 80h32" stroke="#C9CED6" stroke-width="2"/>`),
  kanji39: svg('A guidebook cover reading 夏の お寺 with a fish marked 魚',
    `<rect width="280" height="160" fill="#BFE0F4"/><g ${O}><rect x="24" y="16" width="140" height="128" rx="6" fill="#FFFDF8"/><path d="M190 100q30-30 64 0q-34 24-64 0zM254 100l14-12v24z" fill="#9AA7B4"/></g><circle cx="204" cy="96" r="2.5" fill="${INK}"/><text x="94" y="72" text-anchor="middle" font-size="30" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">夏の</text><text x="94" y="116" text-anchor="middle" font-size="30" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">お寺</text><text x="222" y="64" text-anchor="middle" font-size="30" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">魚</text>`),
  kanji40: svg('Running shoes marked 走, a footprint marked 足 and a sign reading 場',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><path d="M30 110q0-30 30-30h30q20 0 30 20v20h-90z" fill="#D9433B"/><ellipse cx="160" cy="100" rx="18" ry="30" fill="#E9DCC0"/><rect x="200" y="30" width="60" height="60" rx="6" fill="#FFFDF8"/><path d="M230 90v50" stroke-width="4"/></g><text x="75" y="60" text-anchor="middle" font-size="30" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">走</text><text x="160" y="150" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">足</text><text x="230" y="74" text-anchor="middle" font-size="34" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">場</text>`),
  kanji41: svg('A wooden sign over a door reading 旅館, and a field marked 地',
    `<rect width="280" height="160" fill="#DDEFD9"/><g ${O}><rect x="30" y="20" width="150" height="56" rx="4" fill="${WOOD}"/><rect x="50" y="86" width="110" height="60" fill="#E9DCC0"/><path d="M190 130q40-20 80 0v20h-80z" fill="#B9D9A8"/></g><text x="105" y="60" text-anchor="middle" font-size="32" font-family="Klee One,sans-serif" font-weight="700" fill="#FFF7E8">旅館</text><text x="232" y="118" text-anchor="middle" font-size="30" font-family="Klee One,sans-serif" font-weight="700" fill="${INK}">地</text>`),
  teach: svg('A teacher pointing at a whiteboard while a student watches',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><rect x="110" y="20" width="150" height="80" rx="4" fill="#FFFDF8"/><path d="M128 44h60M128 62h90M128 80h40" fill="none" stroke="${SLATE}" stroke-width="3" opacity=".6"/></g>` + person(80, 56, '#8A4A6A', HAIR_SHORT, 1.1) + `<g ${O}><path d="M98 96l26-30" stroke-width="4"/></g>`),
  bicycle: svg('A bicycle with a basket',
    `<rect width="280" height="160" fill="#DDEFD9"/><rect y="138" width="280" height="22" fill="#B9D9A8"/><g ${O} fill="none"><circle cx="80" cy="108" r="30" stroke-width="4"/><circle cx="200" cy="108" r="30" stroke-width="4"/><path d="M80 108l40-46h54l26 46M120 62l20 46l34-46M174 62l-6-18h-14M120 62l-8-14h20" stroke-width="4" stroke="${RED}"/><path d="M180 40h34l-4 18h-26z" fill="${WOOD}"/></g>`),
  repair: svg('A spanner tightening a bicycle wheel',
    `<rect width="280" height="160" fill="#E8E6E0"/><g ${O}><circle cx="110" cy="84" r="50" fill="none" stroke-width="5"/><path d="M110 34v100M60 84h100M75 49l70 70M145 49l-70 70" stroke-width="1.5"/><circle cx="110" cy="84" r="8" fill="#9AA7B4"/><path d="M150 120l60-60a14 14 0 1 1 10 10l-60 60z" fill="#9AA7B4"/></g>`),
  report: svg('A typed report with a red pen and a paper clip',
    `<rect width="280" height="160" fill="#EEE8DC"/><g ${O}><rect x="80" y="14" width="110" height="136" rx="3" fill="#FFFDF8"/><path d="M96 40h78M96 56h78M96 72h60M96 88h78M96 104h70M96 120h50" fill="none" stroke="${SLATE}" stroke-width="2.5" opacity=".6"/><path d="M178 10v26q0 8 8 8t8-8v-20" fill="none" stroke="#9AA7B4" stroke-width="3"/><path d="M200 130l40-70l10 6l-40 70l-12 6z" fill="${RED}"/></g>`),
  wash: svg('Hands being washed under a running tap with bubbles',
    `<rect width="280" height="160" fill="#E7EEF0"/><g ${O}><path d="M110 20h60v16h-20v20h-20v-20h-20z" fill="#C9CED6"/><path d="M80 130q60 30 120 0v-14h-120z" fill="#FFFDF8"/><path d="M110 110q-10-30 20-34q20-2 30 10q10 14-8 26z" fill="#F1CFAE"/><circle cx="96" cy="96" r="7" fill="#FFFDF8"/><circle cx="182" cy="92" r="9" fill="#FFFDF8"/><circle cx="170" cy="74" r="5" fill="#FFFDF8"/></g><path d="M140 56v24" stroke="#5E8AB6" stroke-width="5" stroke-linecap="round" stroke-dasharray="6 6"/>`),
  late: svg('A person running past a big clock showing ten past',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><circle cx="200" cy="66" r="44" fill="#FFFDF8"/><path d="M200 66V32M200 66l24 8" fill="none" stroke-width="4"/></g>` + person(90, 50, '#5E8A9A', HAIR_SHORT, 1.05) + `<g ${O}><path d="M80 114l-18 18M100 114l20 14" fill="none" stroke-width="5"/></g><path d="M30 70h24M24 90h28" stroke="${SLATE}" stroke-width="3" stroke-linecap="round" opacity=".6"/>`),
  oversleep: svg('An alarm clock ringing beside a bed with a sleeper under the covers',
    `<rect width="280" height="160" fill="#E8E6E0"/><g ${O}><rect x="30" y="90" width="170" height="40" rx="6" fill="#9CC4D9"/><rect x="24" y="70" width="14" height="70" fill="${WOOD}"/><circle cx="60" cy="82" r="14" fill="#F1CFAE"/><path d="M48 80q12-16 24 0" fill="${INK}"/><circle cx="230" cy="96" r="22" fill="#F2C14E"/><circle cx="230" cy="96" r="14" fill="#FFFDF8"/><path d="M230 96v-10M230 96l6 4" fill="none"/></g><path d="M204 70l-8-8M256 70l8-8M230 64v-10" stroke="${RED}" stroke-width="3" stroke-linecap="round"/><text x="96" y="70" font-size="16" font-family="Lexend,sans-serif" font-weight="700" fill="${SLATE}">z z z</text>`),
  kanji42: svg('A fridge note reading 起きる with a moon marked 寝 and a tool marked 使',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><rect x="24" y="20" width="130" height="60" rx="4" fill="#F2E27A"/><path d="M210 30a22 22 0 1 0 22 34a16 16 0 1 1-22-34z" fill="#F7E7A8"/><rect x="60" y="100" width="70" height="48" rx="6" fill="#FFFDF8"/></g><text x="89" y="62" text-anchor="middle" font-size="30" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">起きる</text><text x="226" y="124" text-anchor="middle" font-size="32" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">寝</text><text x="95" y="136" text-anchor="middle" font-size="30" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">使</text>`),
  kanji43: svg('A bicycle parking sign reading 自転車, and a library card marked 借',
    `<rect width="280" height="160" fill="#BFE0F4"/><g ${O}><rect x="20" y="20" width="170" height="60" rx="6" fill="#3E5A8A"/><path d="M105 80v66" stroke-width="5"/><rect x="200" y="90" width="64" height="50" rx="4" fill="#FFFDF8"/></g><text x="105" y="62" text-anchor="middle" font-size="32" font-family="Klee One,sans-serif" font-weight="600" fill="#FFFDF8">自転車</text><text x="232" y="126" text-anchor="middle" font-size="32" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">借</text>`),
  kanji44: svg('A message reading 待っています, a blackboard marked 教 and a sink marked 洗',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><rect x="20" y="16" width="170" height="54" rx="8" fill="#FFFDF8"/><rect x="24" y="90" width="90" height="56" rx="4" fill="#2F3A33"/><path d="M150 110h100v10q0 20-20 20h-60q-20 0-20-20z" fill="#C9CED6"/></g><text x="105" y="52" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">待っています</text><text x="69" y="128" text-anchor="middle" font-size="30" font-family="Klee One,sans-serif" font-weight="600" fill="#FFF7E8">教</text><text x="200" y="104" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">洗</text>`),
  gossip: svg('One person whispering into another person’s ear behind a hand',
    `<rect width="280" height="160" fill="#F4EBDD"/>` + person(110, 40, '#D9433B', HAIR_BACK, 1.15) + person(170, 44, '#5E8A9A', HAIR_SHORT, 1.1) + `<g ${O}><path d="M126 66q12-6 18 2l-4 10q-8-4-14-2z" fill="#F1CFAE"/><path d="M190 20h60q10 0 10 10v18q0 10-10 10h-40l-12 10v-10h-8q-10 0-10-10v-18q0-10 10-10z" fill="#FFFDF8"/></g><circle cx="208" cy="39" r="4" fill="${INK}"/><circle cx="222" cy="39" r="4" fill="${INK}"/><circle cx="236" cy="39" r="4" fill="${INK}"/>`),
  news: svg('A television showing a news presenter at a desk with a red banner',
    `<rect width="280" height="160" fill="#E8E6E0"/><g ${O}><rect x="40" y="14" width="200" height="120" rx="10" fill="#3E5A8A"/><rect x="52" y="26" width="176" height="96" rx="4" fill="#BFE0F4"/><path d="M110 150l14-16h32l14 16z" fill="#9AA7B4"/></g>` + person(140, 40, '#3A2E26', HAIR_SHORT, 0.9) + `<g ${O}><rect x="80" y="86" width="120" height="22" fill="${WOOD}"/><rect x="52" y="108" width="176" height="14" fill="${RED}"/></g><path d="M64 115h90" stroke="#FFFDF8" stroke-width="3" stroke-linecap="round"/>`),
  moving: svg('A stack of cardboard boxes beside a small van with its back open',
    `<rect width="280" height="160" fill="#DDEFD9"/><rect y="134" width="280" height="26" fill="#D8CBB2"/><g ${O}><rect x="20" y="96" width="50" height="40" fill="#D9B27A"/><rect x="74" y="96" width="44" height="40" fill="#D9B27A"/><rect x="34" y="58" width="56" height="38" fill="#D9B27A"/><path d="M20 106h50M74 106h44M34 68h56" stroke-width="1.5"/><path d="M140 60h80l30 30v44h-110z" fill="#FFFDF8"/><path d="M220 60v30h30" fill="${GLASS}"/><circle cx="166" cy="136" r="12" fill="${INK}"/><circle cx="230" cy="136" r="12" fill="${INK}"/><rect x="150" y="76" width="54" height="40" fill="#D9B27A"/></g>`),
  handwriting: svg('A pen writing neat strokes into the squares of grid paper',
    `<rect width="280" height="160" fill="#EEE8DC"/><g ${O}><rect x="40" y="20" width="160" height="120" fill="#FFFDF8"/><path d="M80 20v120M120 20v120M160 20v120M40 60h160M40 100h160" fill="none" stroke="${RED}" stroke-width="1" opacity=".6"/></g><path d="M134 34q8 8 14 26" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/><g ${O}><path d="M150 62l60-40l8 12l-60 40l-16 4z" fill="#3E5A8A"/></g>`),
  arrive: svg('A traveller with a suitcase stepping off a train at a platform',
    `<rect width="280" height="160" fill="#E7EEF0"/><g ${O}><rect x="10" y="30" width="150" height="96" rx="12" fill="#5E8A9A"/><rect x="24" y="44" width="40" height="30" rx="4" fill="${GLASS}"/><rect x="78" y="44" width="40" height="30" rx="4" fill="${GLASS}"/><rect x="124" y="44" width="26" height="78" fill="#9CC4D9"/><rect x="0" y="126" width="280" height="10" fill="#C9CED6"/><rect x="226" y="96" width="30" height="34" rx="4" fill="${RED}"/><path d="M234 96v-10h14v10" fill="none"/></g>` + person(200, 66, '#F2C14E', HAIR_BACK, 1)),
  haircut: svg('Scissors snipping a lock of hair above a person sitting in a salon chair',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><rect x="96" y="100" width="88" height="40" rx="8" fill="${RED}"/><path d="M130 140v14M150 140v14" stroke-width="4"/></g>` + person(140, 46, '#FFFDF8', HAIR_SHORT, 1.1) + `<g ${O}><circle cx="206" cy="40" r="9" fill="none" stroke-width="3"/><circle cx="222" cy="58" r="9" fill="none" stroke-width="3"/><path d="M212 46l-36 6M216 52l-40 0" stroke-width="3"/></g><path d="M178 66q-6 10 0 18M188 70q-4 8 2 14" stroke="${INK}" stroke-width="2" fill="none"/>`),
  paying: svg('A hand passing coins and a note across a shop counter to a till',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><rect x="0" y="104" width="280" height="56" fill="${WOOD}"/><rect x="170" y="44" width="80" height="60" rx="6" fill="#9AA7B4"/><rect x="180" y="52" width="60" height="18" fill="#BFE0F4"/><path d="M40 96q30-10 60-6l30 4v12l-30 2q-30 2-60-6z" fill="#F1CFAE"/><rect x="98" y="78" width="48" height="24" rx="3" fill="#B9D9A8"/><circle cx="150" cy="120" r="9" fill="#F2C14E"/><circle cx="130" cy="124" r="9" fill="#C9CED6"/></g>`),
  hurry: svg('A person dashing with a bag while a stopwatch ticks beside them',
    `<rect width="280" height="160" fill="#E7EEF0"/><rect y="136" width="280" height="24" fill="#D8CBB2"/>` + person(120, 52, '#D9433B', HAIR_BACK, 1.05) + `<g ${O}><path d="M110 116l-20 22M130 116l22 16" fill="none" stroke-width="5"/><rect x="140" y="84" width="26" height="22" rx="4" fill="${WOOD}"/><circle cx="224" cy="62" r="30" fill="#FFFDF8"/><rect x="218" y="24" width="12" height="8" fill="#9AA7B4"/><path d="M224 62V42M224 62l12 8" fill="none" stroke-width="3"/></g><path d="M40 70h30M34 90h34M44 110h24" stroke="${SLATE}" stroke-width="3" stroke-linecap="round" opacity=".6"/>`),
  lesson: svg('A teacher beside a student sitting at a piano',
    `<rect width="280" height="160" fill="#EEE8DC"/><g ${O}><rect x="40" y="70" width="140" height="56" rx="4" fill="${INK}"/><rect x="48" y="90" width="124" height="16" fill="#FFFDF8"/><path d="M60 90v16M72 90v16M84 90v16M96 90v16M108 90v16M120 90v16M132 90v16M144 90v16M156 90v16" stroke-width="1.5"/><path d="M50 126v24M170 126v24" stroke-width="4"/></g>` + person(110, 30, '#F2C14E', HAIR_BACK, 0.9) + person(220, 40, '#8A4A6A', HAIR_SHORT, 1.1)),
  footsteps: svg('A trail of footprints along a park path leading to a walker',
    `<rect width="280" height="160" fill="#DDEFD9"/><path d="M0 140q100-30 170-60t110-40" fill="none" stroke="#E9DCC0" stroke-width="28"/><g fill="${SLATE}" opacity=".7"><ellipse cx="30" cy="136" rx="5" ry="8"/><ellipse cx="62" cy="124" rx="5" ry="8"/><ellipse cx="94" cy="116" rx="5" ry="8"/><ellipse cx="126" cy="102" rx="5" ry="8"/><ellipse cx="156" cy="94" rx="5" ry="8"/></g>` + person(210, 20, '#5E8A9A', HAIR_SHORT, 0.95) + `<g ${O}><path d="M202 80l-10 18M218 80l10 18" fill="none" stroke-width="4"/></g>`),
  collecting: svg('A display case full of collected shells and stamps',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><rect x="40" y="20" width="200" height="124" rx="6" fill="${WOOD}"/><rect x="52" y="32" width="176" height="100" fill="#FFFDF8"/><path d="M52 82h176M110 32v100M170 32v100" stroke-width="1.5"/><path d="M66 70q15-30 30 0z" fill="#F2A7B8"/><path d="M126 70q15-30 30 0z" fill="#F2C14E"/><path d="M186 70q15-30 30 0z" fill="#9CC4D9"/><rect x="66" y="92" width="28" height="30" fill="#B9D9A8"/><rect x="126" y="92" width="28" height="30" fill="#F2A7B8"/><rect x="186" y="92" width="28" height="30" fill="#BFE0F4"/></g>`),
  sleepy: svg('A person at a desk with their head resting on one hand, with floating z letters',
    `<rect width="280" height="160" fill="#E8E6E0"/><g ${O}><rect x="40" y="106" width="200" height="14" fill="${WOOD}"/><path d="M60 120v30M220 120v30" stroke-width="4"/></g>` + person(140, 44, '#8A4A6A', HAIR_BACK, 1.1) + `<g ${O}><path d="M118 106q2-30 14-40" fill="none" stroke-width="5"/></g><text x="186" y="50" font-size="18" font-family="Lexend,sans-serif" font-weight="700" fill="${SLATE}">z</text><text x="202" y="34" font-size="24" font-family="Lexend,sans-serif" font-weight="700" fill="${SLATE}">z</text>`),
  brushteeth: svg('A toothbrush with paste resting on a cup by the sink',
    `<rect width="280" height="160" fill="#E7EEF0"/><g ${O}><path d="M30 120h220v14q0 16-16 16h-188q-16 0-16-16z" fill="#C9CED6"/><path d="M100 60h50l-6 60h-38z" fill="#9CC4D9"/><path d="M120 80l70-40l6 10l-70 40z" fill="${RED}"/><rect x="176" y="30" width="28" height="12" rx="3" fill="#FFFDF8" transform="rotate(-30 190 36)"/></g><path d="M178 26q6-6 14-2q6 4 14 0" stroke="#FFFDF8" stroke-width="5" fill="none" stroke-linecap="round"/>`),
  husband: svg('A married couple standing side by side with matching rings above them',
    `<rect width="280" height="160" fill="#F4EBDD"/>` + person(110, 46, '#3E5A8A', HAIR_SHORT, 1.15) + person(170, 50, '#F2A7B8', HAIR_BACK, 1.05) + `<g ${O}><path d="M128 110q12 6 24 0" fill="none" stroke-width="4"/></g><g fill="none" stroke="#E0A93B" stroke-width="4"><circle cx="128" cy="24" r="10"/><circle cx="146" cy="24" r="10"/></g>`),
  kanji45: svg('A photo frame labelled 写真 and a notebook page marked 字',
    `<rect width="280" height="160" fill="#BFE0F4"/><g ${O}><rect x="20" y="20" width="140" height="110" rx="6" fill="${WOOD}"/><rect x="32" y="32" width="116" height="60" fill="#DDEFD9"/><rect x="186" y="30" width="74" height="100" rx="4" fill="#FFFDF8"/></g><text x="90" y="122" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">写真</text><text x="223" y="96" text-anchor="middle" font-size="44" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">字</text>`),
  kanji46: svg('A music book marked 習, a footpath sign marked 歩 and a box marked 集',
    `<rect width="280" height="160" fill="#DDEFD9"/><g ${O}><rect x="16" y="30" width="80" height="100" rx="4" fill="#F2C14E"/><rect x="120" y="24" width="60" height="56" rx="6" fill="#3E5A8A"/><path d="M150 80v60" stroke-width="5"/><rect x="200" y="80" width="64" height="56" fill="#D9B27A"/></g><text x="56" y="96" text-anchor="middle" font-size="40" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">習</text><text x="150" y="66" text-anchor="middle" font-size="34" font-family="Klee One,sans-serif" font-weight="600" fill="#FFFDF8">歩</text><text x="232" y="120" text-anchor="middle" font-size="34" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">集</text>`),
  kanji47: svg('An invitation card reading 結婚 and a door plate reading 主人',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><rect x="20" y="24" width="130" height="112" rx="6" fill="#FFFDF8"/><path d="M20 24l65 46l65-46" fill="none" stroke="${RED}"/><rect x="176" y="44" width="84" height="56" rx="6" fill="${WOOD}"/></g><text x="85" y="116" text-anchor="middle" font-size="34" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">結婚</text><text x="218" y="84" text-anchor="middle" font-size="28" font-family="Klee One,sans-serif" font-weight="600" fill="#FFF7E8">主人</text>`),
  autodoor: svg('Glass sliding doors opening on their own at a shop entrance',
    `<rect width="280" height="160" fill="#E7EEF0"/><g ${O}><rect x="30" y="16" width="220" height="134" fill="#C9CED6"/><rect x="40" y="30" width="200" height="120" fill="#FFFDF8"/><rect x="40" y="30" width="60" height="120" fill="${GLASS}"/><rect x="180" y="30" width="60" height="120" fill="${GLASS}"/></g><path d="M112 90h-30M86 82l-8 8l8 8M168 90h30M194 82l8 8l-8 8" stroke="${RED}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`),
  shutter: svg('A metal shop shutter rolled down to the ground',
    `<rect width="280" height="160" fill="#F4EBDD"/><rect y="140" width="280" height="20" fill="#D8CBB2"/><g ${O}><rect x="40" y="20" width="200" height="22" fill="${RED}"/><rect x="50" y="42" width="180" height="98" fill="#C9CED6"/><path d="M50 56h180M50 70h180M50 84h180M50 98h180M50 112h180M50 126h180" stroke-width="1.5"/><rect x="128" y="130" width="24" height="6" fill="#9AA7B4"/></g>`),
  broken: svg('A television with a jagged crack across its dark screen',
    `<rect width="280" height="160" fill="#E8E6E0"/><g ${O}><rect x="50" y="16" width="180" height="114" rx="8" fill="#5E6B7A"/><rect x="62" y="28" width="156" height="90" rx="4" fill="#2F3A33"/><path d="M110 150l14-20h32l14 20z" fill="#9AA7B4"/></g><path d="M120 30l18 26l-14 12l26 22l-10 24" stroke="#FFFDF8" stroke-width="3" fill="none" stroke-linejoin="round"/>`),
  leaffall: svg('Autumn leaves falling from a branch to the ground',
    `<rect width="280" height="160" fill="#F4EBDD"/><rect y="140" width="280" height="20" fill="#D9C79A"/><g ${O}><path d="M0 24q80 10 160-4" fill="none" stroke-width="6" stroke="${WOOD}"/><path d="M60 40q16-10 26 6q-14 12-26-6z" fill="#E07B39"/><path d="M120 76q16-10 26 6q-14 12-26-6z" fill="#D9433B"/><path d="M180 112q16-10 26 6q-14 12-26-6z" fill="#F2C14E"/><path d="M90 138q16-10 26 6q-14 10-26-6z" fill="#E07B39"/></g><path d="M74 54q-10 10 4 20M134 92q10 10-4 18" stroke="${SLATE}" stroke-width="2" fill="none" stroke-dasharray="4 4"/>`),
  dropping: svg('A hand letting go of a cup that tumbles towards the floor',
    `<rect width="280" height="160" fill="#E7EEF0"/><rect y="142" width="280" height="18" fill="#D8CBB2"/><g ${O}><path d="M60 30q30-10 60 0l10 14q-10 10-24 6l-20-4q-20 2-26-16z" fill="#F1CFAE"/><path d="M150 80l30-6l10 34l-30 6z" fill="#FFFDF8"/><path d="M190 86q14 0 12 14q-2 10-10 10" fill="none"/></g><path d="M140 62l-8-10M160 58l2-12M128 74l-12-4" stroke="${SLATE}" stroke-width="3" stroke-linecap="round"/><path d="M168 122v12M176 126v10" stroke="${SLATE}" stroke-width="3" stroke-linecap="round" opacity=".5"/>`),
  wallet: svg('A folded leather wallet with a card peeking out',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><rect x="70" y="40" width="140" height="90" rx="10" fill="${WOOD}"/><rect x="90" y="26" width="80" height="44" rx="4" fill="#9CC4D9"/><rect x="70" y="60" width="140" height="70" rx="10" fill="#A9825A"/><rect x="176" y="84" width="34" height="22" rx="6" fill="${WOOD}"/><circle cx="190" cy="95" r="4" fill="#F2C14E"/></g>`),
  lostitem: svg('A person turning out empty pockets with a question mark above',
    `<rect width="280" height="160" fill="#F4EBDD"/>` + person(140, 40, '#5E8A9A', HAIR_BACK, 1.15) + `<g ${O}><path d="M100 110h22v20h-22zM158 110h22v20h-22z" fill="#FFFDF8"/></g><text x="196" y="56" font-size="42" font-family="Lexend,sans-serif" font-weight="700" fill="${RED}">?</text>`),
  button: svg('A round red button on a panel beside a door',
    `<rect width="280" height="160" fill="#E8E6E0"/><g ${O}><rect x="30" y="16" width="120" height="140" fill="#C9CED6"/><rect x="40" y="26" width="100" height="130" fill="${GLASS}"/><rect x="180" y="40" width="70" height="90" rx="8" fill="#FFFDF8"/><circle cx="215" cy="85" r="24" fill="${RED}"/><circle cx="215" cy="85" r="14" fill="#D9433B"/></g>`),
  pushing: svg('A finger pressing a button on a panel',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><rect x="150" y="30" width="100" height="100" rx="10" fill="#FFFDF8"/><circle cx="200" cy="80" r="24" fill="#F2C14E"/><path d="M20 70h110q14 0 14 10t-14 10h-110z" fill="#F1CFAE"/></g><path d="M156 66l-10-8M156 94l-10 8" stroke="${SLATE}" stroke-width="3" stroke-linecap="round"/>`),
  blooming: svg('A flower bud opening into full bloom beside an open flower',
    `<rect width="280" height="160" fill="#DDEFD9"/><g ${O}><path d="M90 150v-70M190 150v-80" fill="none" stroke="${LEAF}" stroke-width="5"/><path d="M90 80q-14-20 0-34q14 14 0 34z" fill="#F2A7B8"/><circle cx="190" cy="60" r="10" fill="#F2C14E"/><circle cx="190" cy="38" r="14" fill="#F2A7B8"/><circle cx="212" cy="54" r="14" fill="#F2A7B8"/><circle cx="204" cy="80" r="14" fill="#F2A7B8"/><circle cx="176" cy="80" r="14" fill="#F2A7B8"/><circle cx="168" cy="54" r="14" fill="#F2A7B8"/><circle cx="190" cy="60" r="10" fill="#F2C14E"/></g><path d="M118 92h30M140 84l8 8l-8 8" stroke="${SLATE}" stroke-width="3" fill="none" stroke-linecap="round"/>`),
  more: svg('A small stack of books beside a much taller one, with a plus sign',
    `<rect width="280" height="160" fill="#EEE8DC"/><g ${O}><rect x="50" y="110" width="70" height="16" fill="${RED}"/><rect x="54" y="126" width="62" height="16" fill="#5E8A9A"/><rect x="160" y="46" width="70" height="16" fill="#F2C14E"/><rect x="164" y="62" width="62" height="16" fill="${RED}"/><rect x="158" y="78" width="74" height="16" fill="#7FA487"/><rect x="162" y="94" width="66" height="16" fill="#5E8A9A"/><rect x="160" y="110" width="70" height="16" fill="#8A4A6A"/><rect x="164" y="126" width="62" height="16" fill="#F2A7B8"/></g><path d="M130 86h20M140 76v20" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`),
  clothes: svg('Shirts and a dress hanging on a rail in a clothes shop',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><path d="M20 26h240" stroke-width="5"/><path d="M60 26v8M60 34l-26 14v30h52v-30z" fill="#5E8A9A"/><path d="M140 26v8M140 34l-26 14l10 70h32l10-70z" fill="#F2A7B8"/><path d="M220 26v8M220 34l-26 14v30h52v-30z" fill="#F2C14E"/></g>`),
  kanji48: svg('A homework sheet headed 宿題 and a map board marked 図',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><rect x="20" y="20" width="130" height="124" rx="4" fill="#FFFDF8"/><path d="M36 84h98M36 102h98M36 120h70" stroke="${SLATE}" stroke-width="2" opacity=".5"/><rect x="176" y="34" width="84" height="84" rx="4" fill="#DDEFD9"/><path d="M186 100q20-40 40-20t26-40" stroke="${RED}" stroke-width="3" fill="none" stroke-dasharray="6 5"/></g><text x="85" y="62" text-anchor="middle" font-size="30" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">宿題</text><text x="218" y="148" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">図</text>`),
  kanji49: svg('A classroom door sign reading 試験 and a last page reading 終わり',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><rect x="20" y="20" width="120" height="56" rx="6" fill="${WOOD}"/><rect x="150" y="40" width="110" height="104" rx="4" fill="#FFFDF8"/></g><text x="80" y="60" text-anchor="middle" font-size="30" font-family="Klee One,sans-serif" font-weight="600" fill="#FFF7E8">試験</text><text x="205" y="102" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">終わり</text>`),
  kanji50: svg('A shop sign reading 洋服 and a card by an umbrella stand reading 貸します',
    `<rect width="280" height="160" fill="#BFE0F4"/><g ${O}><rect x="20" y="20" width="130" height="54" rx="6" fill="#8A4A6A"/><rect x="170" y="40" width="90" height="44" rx="4" fill="#FFFDF8"/><rect x="190" y="96" width="50" height="50" fill="#9AA7B4"/><path d="M200 96v-12M214 96v-16M228 96v-10" stroke-width="3"/></g><text x="85" y="58" text-anchor="middle" font-size="32" font-family="Klee One,sans-serif" font-weight="600" fill="#FFF7E8">洋服</text><text x="215" y="70" text-anchor="middle" font-size="20" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">貸します</text>`),
  boss: svg('An older man in a suit behind a large wooden desk with a nameplate',
    `<rect width="280" height="160" fill="#EEE8DC"/><g ${O}><rect x="100" y="20" width="80" height="50" rx="4" fill="#BFE0F4"/></g>` + person(140, 34, '#3A2E26', 'M-13 14c0-9 5-13 13-13s13 4 13 13c-4-4-8-5-13-5s-9 1-13 5z', 1.15) + `<g ${O}><rect x="40" y="100" width="200" height="50" rx="4" fill="${WOOD}"/><rect x="112" y="88" width="56" height="14" fill="#F2C14E"/><path d="M134 72l6 8l6-8" fill="${RED}"/></g>`),
  bowing: svg('A person bowing deeply at an office doorway to a visitor',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><rect x="20" y="20" width="70" height="136" fill="${WOOD}"/><rect x="30" y="30" width="50" height="126" fill="#E9DCC0"/></g>` + person(240, 46, '#5E8A9A', HAIR_SHORT, 1.05) + `<g transform="rotate(35 140 140)">` + person(140, 78, '#3E5A8A', HAIR_SHORT, 1) + `</g>`),
  dining: svg('A formal dinner table with a set meal, chopsticks and a wine glass',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><ellipse cx="140" cy="120" rx="130" ry="30" fill="#FFFDF8"/><circle cx="100" cy="112" r="24" fill="#FFFDF8"/><circle cx="100" cy="112" r="14" fill="#F2A7B8"/><rect x="140" y="96" width="44" height="30" rx="4" fill="${RED}"/><path d="M200 128l50-24M206 134l50-24" stroke-width="3"/><path d="M60 70h20l-4 22h-12z" fill="${GLASS}"/><path d="M70 92v14M62 108h16" fill="none"/></g>`),
  guest: svg('A host showing a guest to a sofa with a cup of tea on the table',
    `<rect width="280" height="160" fill="#EEE8DC"/><g ${O}><rect x="20" y="90" width="120" height="44" rx="10" fill="#9CC4D9"/><rect x="160" y="110" width="80" height="12" fill="${WOOD}"/><path d="M190 110v-10h20v10" fill="#FFFDF8"/></g>` + person(80, 40, '#F2C14E', HAIR_BACK, 1) + person(220, 40, '#8A4A6A', HAIR_SHORT, 1.05)),
  meeting: svg('A meeting table with three people and a chart on a screen behind',
    `<rect width="280" height="160" fill="#E7EEF0"/><g ${O}><rect x="80" y="10" width="120" height="66" rx="4" fill="#FFFDF8"/><path d="M96 66v-16h16v16M120 66v-30h16v30M144 66v-22h16v22M168 66v-40h16v40" fill="#9CC4D9"/></g>` + person(70, 70, '#3E5A8A', HAIR_SHORT, 0.9) + person(140, 74, '#D9433B', HAIR_BACK, 0.9) + person(210, 70, '#7FA487', HAIR_SHORT, 0.9) + `<g ${O}><rect x="30" y="118" width="220" height="22" rx="4" fill="${WOOD}"/></g>`),
  question: svg('A student raising a hand with a big question mark beside them',
    `<rect width="280" height="160" fill="#EEF0E2"/>` + person(120, 50, '#5E8A9A', HAIR_SHORT, 1.15) + `<g ${O}><path d="M136 86l20-60" fill="none" stroke-width="6"/><circle cx="158" cy="22" r="8" fill="#F1CFAE"/></g><text x="186" y="104" font-size="70" font-family="Lexend,sans-serif" font-weight="700" fill="${RED}">?</text>`),
  crowd: svg('A crowd of many people at a busy crossing',
    `<rect width="280" height="160" fill="#E8E6E0"/><path d="M0 130h280" stroke="#FFFDF8" stroke-width="12" stroke-dasharray="20 14"/>` + [[30,'#D9433B'],[70,'#5E8A9A'],[110,'#F2C14E'],[150,'#8A4A6A'],[190,'#7FA487'],[230,'#3E5A8A']].map(([x,c],i)=>person(x as number, 46+(i%2)*14, c as string, i%2?HAIR_BACK:HAIR_SHORT, 0.8)).join('')),
  kanji51: svg('Three hanging scrolls reading 春, 秋 and 冬',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><rect x="30" y="14" width="60" height="130" fill="#FFFDF8"/><rect x="110" y="14" width="60" height="130" fill="#FFFDF8"/><rect x="190" y="14" width="60" height="130" fill="#FFFDF8"/><path d="M24 14h72M104 14h72M184 14h72M24 144h72M104 144h72M184 144h72" stroke-width="5" stroke="${WOOD}"/></g><text x="60" y="94" text-anchor="middle" font-size="40" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">春</text><text x="140" y="94" text-anchor="middle" font-size="40" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">秋</text><text x="220" y="94" text-anchor="middle" font-size="40" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">冬</text>`),
  kanji52: svg('A family card signed 兄 and 姉, and a name card reading 山川様',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><rect x="20" y="24" width="120" height="112" rx="6" fill="#FFFDF8"/><rect x="160" y="40" width="100" height="56" rx="6" fill="${RED}"/></g><text x="56" y="92" text-anchor="middle" font-size="36" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">兄</text><text x="104" y="92" text-anchor="middle" font-size="36" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">姉</text><text x="210" y="78" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="600" fill="#FFF7E8">山川様</text>`),
  kanji53: svg('A slide reading 質問 and a crowd icon marked 多い',
    `<rect width="280" height="160" fill="#E7EEF0"/><g ${O}><rect x="20" y="20" width="150" height="90" rx="4" fill="#FFFDF8"/><path d="M95 110v30" stroke-width="5"/><rect x="190" y="60" width="70" height="70" rx="6" fill="#F2C14E"/></g><text x="95" y="78" text-anchor="middle" font-size="36" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">質問</text><text x="225" y="106" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">多い</text>`),
  visiting: svg('A visitor in a suit standing at an office reception desk',
    `<rect width="280" height="160" fill="#EEE8DC"/><g ${O}><rect x="150" y="96" width="120" height="54" fill="${WOOD}"/><rect x="170" y="40" width="80" height="40" rx="4" fill="#FFFDF8"/></g>` + person(90, 40, '#3A2E26', HAIR_SHORT, 1.15) + `<g ${O}><rect x="112" y="98" width="30" height="22" rx="3" fill="${WOOD}"/></g>`),
  atyourservice: svg('A shop assistant with one hand on their chest, offering help',
    `<rect width="280" height="160" fill="#F4EBDD"/>` + person(140, 34, '#7FA487', HAIR_BACK, 1.3) + `<g ${O}><rect x="118" y="100" width="44" height="30" fill="#FFFDF8"/><path d="M128 90q10-8 20 0" fill="#F1CFAE"/></g><path d="M190 60q20-10 40 0M196 74q14-6 28 0" stroke="${RED}" stroke-width="3" fill="none" stroke-linecap="round"/>`),
  luggage: svg('Two suitcases and a travel bag stacked together',
    `<rect width="280" height="160" fill="#E7EEF0"/><rect y="140" width="280" height="20" fill="#D8CBB2"/><g ${O}><rect x="40" y="56" width="70" height="86" rx="8" fill="${RED}"/><path d="M62 56v-14h26v14" fill="none" stroke-width="4"/><rect x="120" y="76" width="60" height="66" rx="8" fill="#3E5A8A"/><path d="M140 76v-12h20v12" fill="none" stroke-width="4"/><path d="M190 100q0-20 30-20t30 20v40h-60z" fill="#F2C14E"/><path d="M204 84q16-22 32 0" fill="none" stroke-width="4"/></g>`),
  plate: svg('An empty round white plate on a placemat',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><rect x="50" y="30" width="180" height="110" rx="10" fill="#9CC4D9"/><ellipse cx="140" cy="85" rx="64" ry="44" fill="#FFFDF8"/><ellipse cx="140" cy="85" rx="40" ry="26" fill="none" stroke-width="1.5"/></g>`),
  flatone: svg('A single ticket held up between two fingers',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><rect x="80" y="40" width="130" height="66" rx="6" fill="#F2C14E" transform="rotate(-8 145 73)"/><path d="M60 130q20-30 50-30h20v20h-20q-20 4-30 24z" fill="#F1CFAE"/></g><path d="M100 62h60M100 78h80" stroke="${SLATE}" stroke-width="3" opacity=".6" transform="rotate(-8 145 73)"/><text x="196" y="62" font-size="22" font-family="Lexend,sans-serif" font-weight="700" fill="${RED}">1</text>`),
  dictionary: svg('A thick dictionary lying open with tabs on its edge',
    `<rect width="280" height="160" fill="#EEE8DC"/><g ${O}><path d="M30 50q55-16 110 0q55-16 110 0v86q-55-16-110 0q-55-16-110 0z" fill="#FFFDF8"/><path d="M140 50v86" fill="none"/><rect x="246" y="60" width="10" height="12" fill="${RED}"/><rect x="246" y="80" width="10" height="12" fill="#5E8A9A"/><rect x="246" y="100" width="10" height="12" fill="#F2C14E"/></g><path d="M48 66h76M48 80h70M48 94h76M48 108h60M156 66h76M156 80h66M156 94h76M156 108h56" stroke="${SLATE}" stroke-width="2" opacity=".5"/>`),
  laughing: svg('Two friends laughing together, with laugh lines around them',
    `<rect width="280" height="160" fill="#F4EBDD"/>` + person(110, 44, '#F2A7B8', HAIR_BACK, 1.1) + person(170, 44, '#5E8A9A', HAIR_SHORT, 1.1) + `<path d="M70 50l-14-8M68 66h-16M210 50l14-8M212 66h16" stroke="${RED}" stroke-width="3" stroke-linecap="round"/>`),
  meaning: svg('A word with a magnifying glass and a question mark beside it',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><rect x="30" y="50" width="130" height="56" rx="6" fill="#FFFDF8"/><path d="M48 70h94M48 86h70" stroke="${SLATE}" stroke-width="3" opacity=".6"/><circle cx="170" cy="78" r="26" fill="${GLASS}" opacity=".8"/><path d="M188 98l24 24" stroke-width="8" stroke="${WOOD}"/></g><text x="214" y="70" font-size="44" font-family="Lexend,sans-serif" font-weight="700" fill="${RED}">?</text>`),
  shoes: svg('A pair of leather shoes side by side',
    `<rect width="280" height="160" fill="#E8E6E0"/><rect y="124" width="280" height="36" fill="#D8CBB2"/><g ${O}><path d="M40 120v-30q0-10 14-10h20q10 20 40 24t20 16z" fill="${WOOD}"/><path d="M150 124v-30q0-10 14-10h20q10 20 40 24t20 16z" fill="${WOOD}"/><path d="M40 120h94M150 124h94" stroke-width="4"/></g>`),
  first: svg('A winners’ podium with a gold medal on the top step',
    `<rect width="280" height="160" fill="#DDEFD9"/><g ${O}><rect x="40" y="96" width="66" height="50" fill="#C9CED6"/><rect x="106" y="66" width="68" height="80" fill="#F2C14E"/><rect x="174" y="110" width="66" height="36" fill="#D9B27A"/><circle cx="140" cy="40" r="16" fill="#F2C14E"/><path d="M128 10l12 14l12-14" fill="none" stroke="${RED}" stroke-width="4"/></g><text x="140" y="112" text-anchor="middle" font-size="30" font-family="Lexend,sans-serif" font-weight="700" fill="${INK}">1</text>`),
  continue: svg('A long road winding on into the distance past the hills',
    `<rect width="280" height="160" fill="#DDEFD9"/>` + hills('#B9D9A8', '#9CC48A') + `<path d="M120 160q30-50 60-80t40-40" fill="none" stroke="#E9DCC0" stroke-width="30"/><path d="M135 150q25-40 50-70t36-36" fill="none" stroke="#FFFDF8" stroke-width="3" stroke-dasharray="10 10"/><circle cx="238" cy="32" r="3" fill="${INK}"/><circle cx="250" cy="24" r="3" fill="${INK}"/><circle cx="262" cy="16" r="3" fill="${INK}"/>`),
  voice: svg('A person singing out, with sound waves spreading from them',
    `<rect width="280" height="160" fill="#E7EEF0"/>` + person(100, 40, '#8A4A6A', HAIR_BACK, 1.15) + `<path d="M140 64q12 14 0 28M156 54q20 24 0 48M172 44q28 34 0 68" stroke="${SLATE}" stroke-width="4" fill="none" stroke-linecap="round"/>`),
  kanji54: svg('A cup marked 茶, a plate marked 皿 and a ticket marked 一枚',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><path d="M20 60h70l-8 70h-54z" fill="#7FA487"/><ellipse cx="140" cy="110" rx="44" ry="20" fill="#FFFDF8"/><rect x="194" y="40" width="70" height="44" rx="4" fill="#F2C14E"/></g><text x="55" y="106" text-anchor="middle" font-size="34" font-family="Klee One,sans-serif" font-weight="600" fill="#FFF7E8">茶</text><text x="140" y="120" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">皿</text><text x="229" y="72" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">一枚</text>`),
  kanji55: svg('A ticket machine marked 払, a laughing card marked 笑 and a plaster marked 痛',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><rect x="20" y="20" width="80" height="120" rx="6" fill="#9AA7B4"/><rect x="34" y="34" width="52" height="40" fill="#BFE0F4"/><rect x="116" y="40" width="70" height="70" rx="35" fill="#F2C14E"/><rect x="200" y="56" width="66" height="36" rx="12" fill="#F1CFAE"/></g><text x="60" y="66" text-anchor="middle" font-size="30" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">払</text><text x="151" y="88" text-anchor="middle" font-size="32" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">笑</text><text x="233" y="84" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">痛</text>`),
  kanji56: svg('A book page ending in 続く, a ribbon marked 最高 and a microphone marked 声',
    `<rect width="280" height="160" fill="#E7EEF0"/><g ${O}><rect x="20" y="20" width="110" height="124" rx="4" fill="#FFFDF8"/><path d="M146 40h70l-10 16l10 16h-70z" fill="${RED}"/><rect x="214" y="90" width="26" height="40" rx="13" fill="#9AA7B4"/><path d="M227 130v16M215 146h24" fill="none" stroke-width="3"/></g><path d="M34 40h82M34 54h82M34 68h70" stroke="${SLATE}" stroke-width="2" opacity=".5"/><text x="75" y="122" text-anchor="middle" font-size="28" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">続く</text><text x="178" y="64" text-anchor="middle" font-size="20" font-family="Klee One,sans-serif" font-weight="600" fill="#FFF7E8">最高</text><text x="190" y="122" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">声</text>`),
  thief: svg('A burglar in a dark cap and mask creeping with a sack over one shoulder',
    `<rect width="280" height="160" fill="#2F3A52"/><circle cx="236" cy="30" r="14" fill="#F2E6B8"/><rect y="138" width="280" height="22" fill="#26304A"/>` + person(130, 40, '#2B2B2B', HAIR_SHORT, 1.15) + `<g ${O}><rect x="112" y="48" width="36" height="8" fill="#2B2B2B"/><path d="M160 70q30-10 40 20t-30 30q-14-20-10-50z" fill="#C9A26B"/></g>`),
  stealing: svg('A hand reaching into an open bag and lifting out a wallet',
    `<rect width="280" height="160" fill="#EEE8DC"/><g ${O}><path d="M40 70h120l-10 76h-100z" fill="${RED}"/><path d="M66 70q34-40 68 0" fill="none" stroke-width="4"/><rect x="150" y="40" width="56" height="38" rx="4" fill="${WOOD}" transform="rotate(-14 178 59)"/><path d="M196 74q30 10 60 0v30q-30 10-60 0z" fill="#3A3A3A"/></g><path d="M228 30l8-10M244 36l12-6" stroke="${SLATE}" stroke-width="3" stroke-linecap="round"/>`),
  decorating: svg('A vase of flowers set out on a low table in a tidy room',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><rect x="70" y="110" width="140" height="14" fill="${WOOD}"/><path d="M90 124v24M190 124v24" fill="none" stroke-width="4"/><path d="M126 110q-8-24 14-34q22 10 14 34z" fill="#5E8A9A"/><path d="M140 76v-30M140 70l-22-22M140 70l22-24" fill="none" stroke="#5C8A4A" stroke-width="3"/><circle cx="140" cy="40" r="10" fill="#F2A7B8"/><circle cx="114" cy="44" r="10" fill="#F2C14E"/><circle cx="166" cy="42" r="10" fill="${RED}"/></g><rect x="200" y="24" width="56" height="40" rx="3" fill="#FFFDF8" stroke="${INK}" stroke-width="2"/>`),
  littlebro: svg('A small boy with a cap, a younger brother, holding a ball',
    `<rect width="280" height="160" fill="#DDEFD9"/>` + person(140, 56, '#5E8A9A', HAIR_SHORT, 0.95) + `<g ${O}><path d="M118 56q22-20 44 0z" fill="${RED}"/><circle cx="186" cy="128" r="14" fill="#F2C14E"/></g>`),
  littlesis: svg('A small girl with pigtails, a younger sister, holding a teddy bear',
    `<rect width="280" height="160" fill="#F8E4EA"/>` + person(140, 56, '#F2A7B8', HAIR_BACK, 0.95) + `<g ${O}><circle cx="188" cy="118" r="14" fill="${WOOD}"/><circle cx="179" cy="104" r="5" fill="${WOOD}"/><circle cx="197" cy="104" r="5" fill="${WOOD}"/><circle cx="188" cy="136" r="16" fill="${WOOD}"/></g>`),
  away: svg('A dark house with the lights off and a note stuck to the front door',
    `<rect width="280" height="160" fill="#E7EEF0"/><g ${O}><path d="M60 70l80-50l80 50v80h-160z" fill="#E9DCC0"/><rect x="122" y="96" width="36" height="54" fill="${WOOD}"/><rect x="76" y="86" width="30" height="26" fill="#6E7682"/><rect x="174" y="86" width="30" height="26" fill="#6E7682"/><rect x="128" y="104" width="22" height="16" fill="#FFFDF8" transform="rotate(-5 139 112)"/></g>`),
  sound: svg('A speaker blaring music, with sound waves and notes',
    `<rect width="280" height="160" fill="#EEE8DC"/><g ${O}><rect x="60" y="30" width="80" height="110" rx="8" fill="#4A4F5A"/><circle cx="100" cy="64" r="16" fill="#9AA7B4"/><circle cx="100" cy="108" r="22" fill="#9AA7B4"/></g><path d="M156 70q14 16 0 32M172 58q24 28 0 56M188 46q34 40 0 80" stroke="${RED}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M226 50v30M226 50l16-6v30" stroke="${INK}" stroke-width="3" fill="none"/><circle cx="222" cy="82" r="5" fill="${INK}"/><circle cx="238" cy="76" r="5" fill="${INK}"/>`),
  sending: svg('A taped cardboard parcel on a post office counter',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><rect x="20" y="120" width="240" height="30" fill="${WOOD}"/><path d="M80 60l60-20l60 20v60h-120z" fill="#D9B27A"/><path d="M80 60l60 20l60-20M140 80v40" fill="none"/><rect x="152" y="88" width="36" height="22" fill="#FFFDF8"/></g><path d="M112 50l56 18" stroke="#C9A26B" stroke-width="8" opacity=".7"/>`),
  heavy: svg('A person straining to lift a big heavy box',
    `<rect width="280" height="160" fill="#E8E6E0"/>` + person(140, 30, '#7FA487', HAIR_SHORT, 1.05) + `<g ${O}><rect x="100" y="96" width="80" height="54" fill="#D9B27A"/><path d="M100 110l80 0" fill="none"/></g><path d="M80 40q-6 10 0 20M200 40q6 10 0 20" stroke="${SLATE}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M190 30l4 8M84 30l-4 8" stroke="#5E8AC4" stroke-width="3" stroke-linecap="round"/>`),
  typhoon: svg('A typhoon: a swirl of storm cloud over the sea, with palm trees bending',
    `<rect width="280" height="160" fill="#6E7F92"/><rect y="120" width="280" height="40" fill="#3E5A8A"/><path d="M140 70m-50 0a50 30 0 1 0 100 0a36 22 0 1 0-72 0a20 12 0 1 0 40 0" fill="none" stroke="#DDE3EA" stroke-width="8" stroke-linecap="round"/><g ${O}><path d="M40 160q4-40 20-70" fill="none" stroke="${WOOD}" stroke-width="6"/><path d="M60 90q30-6 40 10M60 90q24-20 44-14M60 90q10-24 34-28" fill="none" stroke="#5C8A4A" stroke-width="5"/></g><path d="M200 130q20-6 40 0M210 142q20-6 40 0" stroke="#DDE3EA" stroke-width="3" fill="none"/>`),
  kanji57: svg('A family photo labelled 弟 and 妹, with a fresh leaf labelled 若い',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><rect x="20" y="24" width="160" height="112" rx="6" fill="#FFFDF8"/><path d="M206 120q-10-60 40-90q10 60-40 90z" fill="#9CC48A"/></g>` + person(64, 46, '#5E8A9A', HAIR_SHORT, 0.75) + person(136, 46, '#F2A7B8', HAIR_BACK, 0.75) + `<text x="64" y="128" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">弟</text><text x="136" y="128" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">妹</text><text x="226" y="148" text-anchor="middle" font-size="22" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">若い</text>`),
  kanji58: svg('A parcel labelled 送, a box labelled 重い and a station board saying 遅れ',
    `<rect width="280" height="160" fill="#E7EEF0"/><g ${O}><rect x="16" y="60" width="74" height="60" fill="#D9B27A"/><rect x="104" y="50" width="76" height="80" fill="#C9A26B"/><rect x="192" y="30" width="76" height="50" rx="4" fill="#2F3A52"/></g><text x="53" y="100" text-anchor="middle" font-size="34" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">送</text><text x="142" y="102" text-anchor="middle" font-size="30" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">重い</text><text x="230" y="64" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="600" fill="#F2C14E">遅れ</text>`),
  kanji59: svg('A weather map saying 台風, a wind sock marked 風 and a ribbon saying 初めて',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><rect x="16" y="24" width="120" height="90" rx="6" fill="#BFE0F4"/><path d="M160 40v100M160 46l70 10v24l-70 10z" fill="${RED}"/><path d="M60 126h160l-10 12l10 12h-160z" fill="#F2C14E"/></g><path d="M76 70m-22 0a22 14 0 1 0 44 0a14 9 0 1 0-28 0" fill="none" stroke="#3E5A8A" stroke-width="5"/><text x="76" y="104" text-anchor="middle" font-size="22" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">台風</text><text x="196" y="72" text-anchor="middle" font-size="22" font-family="Klee One,sans-serif" font-weight="600" fill="#FFF7E8">風</text><text x="140" y="145" text-anchor="middle" font-size="18" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">初めて</text>`),
  son: svg('A mother with her hand on her young son’s shoulder',
    `<rect width="280" height="160" fill="#E7EEF0"/>` + person(110, 30, '#8A4A6A', HAIR_BACK, 1.15) + person(170, 62, '#5E8A9A', HAIR_SHORT, 0.85)),
  daughter: svg('A father and his young daughter holding hands',
    `<rect width="280" height="160" fill="#F8E4EA"/>` + person(110, 30, '#3E5A8A', HAIR_SHORT, 1.15) + person(170, 62, '#F2A7B8', HAIR_BACK, 0.85)),
  angry: svg('A person with folded arms and a red angry cloud above their head',
    `<rect width="280" height="160" fill="#F4EBDD"/>` + person(140, 46, '#7A6A5A', HAIR_SHORT, 1.1) + `<g ${O}><path d="M176 40q-10-20 10-22q4-14 20-8q14-10 24 4q20 0 14 22z" fill="${RED}"/></g><path d="M190 60l14-6M192 74l16 0" stroke="${RED}" stroke-width="3" stroke-linecap="round"/>`),
  crying: svg('A child crying, with big tears falling',
    `<rect width="280" height="160" fill="#E7EEF0"/>` + person(140, 46, '#F2C14E', HAIR_SHORT, 1.05) + `<g ${O}><path d="M128 70q-6 12 0 18q6-6 0-18z" fill="#9CC4E4"/><path d="M152 70q-6 12 0 18q6-6 0-18z" fill="#9CC4E4"/><path d="M116 96q-6 12 0 18q6-6 0-18z" fill="#9CC4E4"/><path d="M164 96q-6 12 0 18q6-6 0-18z" fill="#9CC4E4"/></g>`),
  strict: svg('A strict parent pointing up at a clock that says nine',
    `<rect width="280" height="160" fill="#EEE8DC"/>` + person(100, 40, '#3E5A8A', HAIR_SHORT, 1.15) + `<g ${O}><circle cx="210" cy="56" r="34" fill="#FFFDF8"/><path d="M210 56v-22M210 56h-18" fill="none" stroke-width="4"/><path d="M134 90l40-30" fill="none" stroke-width="6" stroke="#F1CFAE"/></g>`),
  enduring: svg('A person gritting their teeth while carrying on in the cold wind',
    `<rect width="280" height="160" fill="#DDE3EA"/>` + person(140, 40, '#7FA487', HAIR_SHORT, 1.1) + `<path d="M30 50h60M20 80h70M36 110h50" stroke="#FFFDF8" stroke-width="4" stroke-linecap="round"/><path d="M128 84h24" stroke="${INK}" stroke-width="3"/>`),
  protect: svg('A big umbrella-shaped shield sheltering a small house from rain',
    `<rect width="280" height="160" fill="#DDE3EA"/><path d="M40 20l-6 14M80 16l-6 14M200 14l-6 14M240 22l-6 14" stroke="#5E8AC4" stroke-width="3" stroke-linecap="round"/><g ${O}><path d="M60 80q80-70 160 0z" fill="${RED}"/><path d="M140 80v10" fill="none"/><path d="M100 120l40-26l40 26v30h-80z" fill="#E9DCC0"/><rect x="130" y="124" width="20" height="26" fill="${WOOD}"/></g>`),
  pickup: svg('A hand picking up a dropped coin from the pavement',
    `<rect width="280" height="160" fill="#E8E6E0"/><rect y="120" width="280" height="40" fill="#C9CED6"/><g ${O}><circle cx="140" cy="122" r="12" fill="#F2C14E"/><path d="M100 40q30 30 30 70h20q10-30-20-70z" fill="#F1CFAE"/></g><path d="M160 104l10-8M168 116l12-2" stroke="${SLATE}" stroke-width="3" stroke-linecap="round"/>`),
  awful: svg('A test paper with a big red cross and a low score',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><rect x="70" y="14" width="140" height="136" rx="4" fill="#FFFDF8"/></g><path d="M90 44h60M90 60h80M90 76h70M90 92h80" stroke="${SLATE}" stroke-width="3" opacity=".5"/><path d="M110 100l60 40M170 100l-60 40" stroke="${RED}" stroke-width="6" stroke-linecap="round"/><text x="196" y="44" text-anchor="middle" font-size="22" font-family="Lexend,sans-serif" font-weight="700" fill="${RED}">12</text>`),
  carrot: svg('Two orange carrots with green leafy tops',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><path d="M100 40l20 0l-8 100z" fill="#E8833A"/><path d="M160 46l20 0l-8 96z" fill="#E8833A"/><path d="M110 40q-14-24 0-30q8 14 0 30q10-20 22-24q-2 18-22 24" fill="#5C8A4A"/><path d="M170 46q-14-24 0-30q8 14 0 30q10-20 22-24q-2 18-22 24" fill="#5C8A4A"/></g>`),
  pepper: svg('Two shiny green peppers',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><path d="M80 60q-20 0-20 40q0 40 30 40q14 0 20-10q6 10 20 10q30 0 30-40q0-40-20-40q-10-6-30-6t-30 6z" fill="#4C8A3A"/><path d="M110 54q0-14 10-20" fill="none" stroke="#2F5A26" stroke-width="5"/><path d="M190 80q-14 0-14 28q0 28 22 28q22 0 22-28q0-28-14-28z" fill="#5FA046"/><path d="M198 80q0-10 8-14" fill="none" stroke="#2F5A26" stroke-width="4"/></g><path d="M80 80q-6 20 0 40" stroke="#FFFDF8" stroke-width="4" fill="none" opacity=".6"/>`),
  freedom: svg('A bird flying out of an open cage into the sky',
    `<rect width="280" height="160" fill="#DCEAF4"/><g ${O}><path d="M50 150v-80q40-40 80 0v80z" fill="none" stroke-width="3"/><path d="M60 150v-80M80 150v-90M100 150v-90M120 150v-80" fill="none" stroke-width="2"/><path d="M130 110l30-20" fill="none" stroke-width="3"/><path d="M190 60q20-24 40 0q-20-8-40 0zM210 58q4-24 24-28q-4 20-24 28" fill="#F2C14E"/></g>`),
  kanji60: svg('Three faces: an angry one labelled 怒, a crying one labelled 泣 and a frowning one labelled 嫌',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><circle cx="50" cy="66" r="34" fill="#F4A58A"/><circle cx="140" cy="66" r="34" fill="#BFE0F4"/><circle cx="230" cy="66" r="34" fill="#D9C8E8"/><path d="M36 54l10 6M64 54l-10 6M38 80q12-8 24 0M126 60h8M146 60h8M132 82q8-6 16 0M216 58h8M236 58h8M218 80h24" fill="none"/><path d="M128 64q-4 10 0 14" fill="#9CC4E4"/></g><text x="50" y="140" text-anchor="middle" font-size="28" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">怒</text><text x="140" y="140" text-anchor="middle" font-size="28" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">泣</text><text x="230" y="140" text-anchor="middle" font-size="28" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">嫌</text>`),
  kanji61: svg('A delivery box labelled 運, a guard sign labelled 守 and a lost-property bag labelled 拾',
    `<rect width="280" height="160" fill="#E7EEF0"/><g ${O}><rect x="16" y="56" width="74" height="60" fill="#D9B27A"/><path d="M140 30l34 14v34q0 30-34 44q-34-14-34-44v-34z" fill="#5E8A9A"/><path d="M196 60h72v66h-72z" fill="#F2C14E"/><path d="M212 60q20-20 40 0" fill="none" stroke-width="4"/></g><text x="53" y="98" text-anchor="middle" font-size="32" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">運</text><text x="140" y="90" text-anchor="middle" font-size="30" font-family="Klee One,sans-serif" font-weight="600" fill="#FFF7E8">守</text><text x="232" y="108" text-anchor="middle" font-size="30" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">拾</text>`),
  kanji62: svg('A café menu board saying 野菜カレー and a sign saying 自由',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><rect x="20" y="20" width="150" height="120" rx="6" fill="#3A4A3A"/><rect x="186" y="44" width="80" height="56" rx="4" fill="#FFFDF8"/><path d="M226 100v44" fill="none" stroke-width="4"/></g><text x="95" y="76" text-anchor="middle" font-size="30" font-family="Klee One,sans-serif" font-weight="600" fill="#FFF7E8">野菜</text><text x="95" y="112" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="600" fill="#F2C14E">カレー</text><text x="226" y="82" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">自由</text>`),
  lose: svg('A tennis player slumped beside the net after losing',
    `<rect width="280" height="160" fill="#DDEFD9"/><rect y="110" width="280" height="50" fill="#7FA487"/><g ${O}><rect x="180" y="70" width="6" height="70" fill="#FFFDF8"/><path d="M186 76h80v40h-80z" fill="none" stroke-dasharray="4 4"/></g>` + person(110, 50, '#5E8A9A', HAIR_BACK, 1.0) + `<path d="M90 40q-4 8 0 14" stroke="#9CC4E4" stroke-width="3" fill="none"/>`),
  win: svg('A tennis player raising a trophy in triumph',
    `<rect width="280" height="160" fill="#FFF1C9"/>` + person(140, 46, '#B5482F', HAIR_SHORT, 1.1) + `<g ${O}><path d="M180 20h36v14q0 20-18 20q-18 0-18-20z" fill="#F2C14E"/><rect x="190" y="54" width="16" height="12" fill="#F2C14E"/><path d="M168 70l22-6" fill="none" stroke-width="6" stroke="#F1CFAE"/></g><path d="M60 30l6 10M80 20l2 12M230 80l10-4" stroke="${RED}" stroke-width="3" stroke-linecap="round"/>`),
  sad: svg('A person sitting alone under a small grey rain cloud',
    `<rect width="280" height="160" fill="#DDE3EA"/><g ${O}><path d="M100 30q0-16 20-16q6-10 20-4q16-4 20 10q16 2 12 16h-72z" fill="#9AA7B4"/></g><path d="M112 46l-4 10M132 46l-4 10M152 46l-4 10" stroke="#5E8AC4" stroke-width="3" stroke-linecap="round"/>` + person(140, 62, '#6E7682', HAIR_SHORT, 0.95)),
  decide: svg('A pen ticking one box firmly on a choice form',
    `<rect width="280" height="160" fill="#EEE8DC"/><g ${O}><rect x="60" y="16" width="160" height="130" rx="4" fill="#FFFDF8"/><rect x="80" y="40" width="22" height="22" fill="#FFFDF8"/><rect x="80" y="78" width="22" height="22" fill="#FFFDF8"/><rect x="80" y="116" width="22" height="22" fill="#FFFDF8"/></g><path d="M84 88l8 8l16-22" stroke="${RED}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M116 51h80M116 89h80M116 127h80" stroke="${SLATE}" stroke-width="3" opacity=".5"/>`),
  myself: svg('A person pointing at themselves',
    `<rect width="280" height="160" fill="#F4EBDD"/>` + person(140, 40, '#7FA487', HAIR_SHORT, 1.15) + `<g ${O}><path d="M184 134l-36-30" fill="none" stroke-width="7" stroke="#F1CFAE"/></g>`),
  savings: svg('A piggy bank with coins dropping in',
    `<rect width="280" height="160" fill="#F8E4EA"/><g ${O}><ellipse cx="140" cy="100" rx="64" ry="42" fill="#F2A7B8"/><circle cx="196" cy="94" r="12" fill="#F2A7B8"/><rect x="104" y="136" width="14" height="16" fill="#F2A7B8"/><rect x="160" y="136" width="14" height="16" fill="#F2A7B8"/><path d="M110 60l10-12l8 14" fill="#F2A7B8"/><rect x="126" y="56" width="28" height="6" fill="${INK}"/><circle cx="140" cy="30" r="12" fill="#F2C14E"/></g><circle cx="176" cy="88" r="3" fill="${INK}"/>`),
  breakup: svg('Two friends waving goodbye as they walk apart',
    `<rect width="280" height="160" fill="#EEF0E2"/>` + person(70, 46, '#F2A7B8', HAIR_BACK, 1.0) + person(210, 46, '#3E5A8A', HAIR_SHORT, 1.0) + `<path d="M120 100h40" stroke="${SLATE}" stroke-width="3" stroke-dasharray="6 6"/><path d="M106 50l8-10M174 50l-8-10" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`),
  manual: svg('An instruction booklet with numbered steps and a phone diagram',
    `<rect width="280" height="160" fill="#E7EEF0"/><g ${O}><rect x="40" y="20" width="200" height="124" rx="4" fill="#FFFDF8"/><path d="M140 20v124" fill="none"/><rect x="170" y="40" width="40" height="70" rx="6" fill="#9AA7B4"/><circle cx="62" cy="48" r="8" fill="${RED}"/><circle cx="62" cy="80" r="8" fill="${RED}"/><circle cx="62" cy="112" r="8" fill="${RED}"/></g><path d="M78 48h48M78 80h48M78 112h40" stroke="${SLATE}" stroke-width="3" opacity=".5"/>`),
  believe: svg('Two hands holding each other, with a small heart above',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><path d="M40 110q40-30 100-10q-20 20-60 30h-40z" fill="#F1CFAE"/><path d="M240 110q-40-30-100-10q20 20 60 30h40z" fill="#D9A983"/><path d="M140 66q-14-18-24-6q-8 12 24 30q32-18 24-30q-10-12-24 6z" fill="${RED}"/></g>`),
  lie: svg('A person with crossed fingers behind their back',
    `<rect width="280" height="160" fill="#EEE8DC"/>` + person(130, 40, '#8A4A6A', HAIR_SHORT, 1.15) + `<g ${O}><path d="M176 112l12-20l8 4l-8 18z" fill="#F1CFAE"/><path d="M186 92l14-10l4 6l-12 10z" fill="#F1CFAE"/></g><text x="230" y="60" font-size="34" font-family="Lexend,sans-serif" font-weight="700" fill="${RED}">?</text>`),
  quit: svg('An office desk being cleared into a cardboard box',
    `<rect width="280" height="160" fill="#E8E6E0"/><g ${O}><rect x="30" y="100" width="220" height="14" fill="${WOOD}"/><path d="M50 114v36M230 114v36" fill="none" stroke-width="4"/><path d="M110 60h80v40h-80z" fill="#D9B27A"/><path d="M110 60l-14-14M190 60l14-14" fill="none"/><rect x="130" y="38" width="16" height="26" fill="#7FA487"/><rect x="150" y="30" width="24" height="34" fill="#FFFDF8"/></g>`),
  keepgoing: svg('A path of stepping stones leading up a hill toward the sunrise',
    `<rect width="280" height="160" fill="#FFF1C9"/><circle cx="220" cy="50" r="26" fill="#F2C14E"/>` + hills('#B9D9A8', '#9CC48A') + `<g ${O}><ellipse cx="60" cy="146" rx="18" ry="7" fill="#C9CED6"/><ellipse cx="100" cy="128" rx="15" ry="6" fill="#C9CED6"/><ellipse cx="134" cy="112" rx="12" ry="5" fill="#C9CED6"/><ellipse cx="162" cy="98" rx="10" ry="4" fill="#C9CED6"/></g>`),
  kanji63: svg('A scoreboard with 勝 on one side and 負 on the other, and a sad face labelled 悲',
    `<rect width="280" height="160" fill="#DDEFD9"/><g ${O}><rect x="16" y="20" width="170" height="90" rx="6" fill="#2F3A52"/><path d="M101 20v90" fill="none" stroke="#FFFDF8"/><circle cx="230" cy="64" r="34" fill="#BFE0F4"/><path d="M216 58h8M236 58h8M220 82q10-8 20 0" fill="none"/></g><text x="58" y="86" text-anchor="middle" font-size="40" font-family="Klee One,sans-serif" font-weight="600" fill="#F2C14E">勝</text><text x="144" y="86" text-anchor="middle" font-size="40" font-family="Klee One,sans-serif" font-weight="600" fill="#FFF7E8">負</text><text x="230" y="140" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">悲</text>`),
  kanji64: svg('A box labelled 使い方, a fork in the road marked 別 and a stamp marked 決',
    `<rect width="280" height="160" fill="#E7EEF0"/><g ${O}><rect x="16" y="40" width="96" height="80" fill="#FFFDF8"/><path d="M150 140l20-50l-20-40M170 90l40-50" fill="none" stroke-width="6" stroke="#D9CBB2"/><circle cx="236" cy="110" r="26" fill="${RED}"/></g><text x="64" y="88" text-anchor="middle" font-size="22" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">使い方</text><text x="190" y="140" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">別</text><text x="236" y="120" text-anchor="middle" font-size="28" font-family="Klee One,sans-serif" font-weight="600" fill="#FFF7E8">決</text>`),
  kanji65: svg('A piggy bank labelled 貯金, a letter labelled 辞 and a heart labelled 信',
    `<rect width="280" height="160" fill="#F8E4EA"/><g ${O}><ellipse cx="60" cy="90" rx="46" ry="34" fill="#F2A7B8"/><rect x="118" y="40" width="70" height="90" fill="#FFFDF8"/><path d="M234 70q-20-26-34-8q-12 18 34 46q46-28 34-46q-14-18-34 8z" fill="${RED}"/></g><text x="60" y="100" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">貯金</text><text x="153" y="98" text-anchor="middle" font-size="36" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">辞</text><text x="234" y="92" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="600" fill="#FFF7E8">信</text>`),
  health: svg('A jogger in a park with a heart and a bottle of water',
    `<rect width="280" height="160" fill="#DDEFD9"/>` + hills('#B9D9A8', '#9CC48A') + person(120, 40, '#5E8AC4', HAIR_SHORT, 1.05) + `<g ${O}><path d="M210 50q-12-16-22-4q-8 12 22 30q30-18 22-30q-10-12-22 4z" fill="${RED}"/><rect x="190" y="100" width="18" height="40" rx="4" fill="#BFE0F4"/></g>`),
  habit: svg('A morning routine checklist on a fridge, with a toothbrush and an alarm clock',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><rect x="30" y="16" width="120" height="132" rx="6" fill="#E8E6E0"/><rect x="50" y="34" width="80" height="90" fill="#FFFDF8"/><circle cx="210" cy="70" r="30" fill="#FFFDF8"/><path d="M210 70v-18M210 70h14" fill="none" stroke-width="3"/><path d="M186 44l-8-8M234 44l8-8" fill="none" stroke-width="4"/></g><path d="M60 52l4 4l8-8M60 76l4 4l8-8M60 100l4 4l8-8" stroke="#5C8A4A" stroke-width="3" fill="none"/><path d="M80 52h40M80 76h40M80 100h40" stroke="${SLATE}" stroke-width="3" opacity=".5"/>`),
  effort: svg('A person climbing a steep staircase, one step at a time',
    `<rect width="280" height="160" fill="#E7EEF0"/><g ${O}><path d="M20 150h50v-26h50v-26h50v-26h50v-26h40v104h-240z" fill="#D9CBB2"/><path d="M240 46v-30l26 10l-26 10" fill="${RED}"/></g>` + person(110, 30, '#7FA487', HAIR_SHORT, 0.8)),
  needed: svg('A packing list with a passport and a key marked as essential',
    `<rect width="280" height="160" fill="#EEE8DC"/><g ${O}><rect x="30" y="40" width="70" height="90" rx="6" fill="#8A3A3A"/><circle cx="65" cy="80" r="14" fill="none" stroke="#F2C14E"/><path d="M150 90a16 16 0 1 1 0 1zM166 90h60v10M210 90v12" fill="none" stroke-width="5" stroke="#C9A26B"/></g><text x="230" y="50" font-size="34" font-family="Lexend,sans-serif" font-weight="700" fill="${RED}">!</text>`),
  change: svg('A caterpillar on a leaf and a butterfly flying off, with an arrow between',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><path d="M20 130q40-40 90-10q-40 30-90 10z" fill="#9CC48A"/><circle cx="50" cy="112" r="7" fill="#7FA487"/><circle cx="62" cy="110" r="7" fill="#7FA487"/><circle cx="74" cy="110" r="7" fill="#7FA487"/><path d="M200 70q-30-30-30 0q0 20 30 10q30 10 30-10q0-30-30 0z" fill="#F2A7B8"/><path d="M200 60v30" fill="none" stroke-width="3"/></g><path d="M110 80h50l-10-8M160 80l-10 8" stroke="${SLATE}" stroke-width="3" fill="none" stroke-linecap="round"/>`),
  sudden: svg('A person startled by a sudden thunderclap, with a lightning bolt',
    `<rect width="280" height="160" fill="#6E7F92"/><g ${O}><path d="M200 10l-30 60h24l-20 60l50-80h-26l20-40z" fill="#F2C14E"/></g>` + person(100, 46, '#5E8A9A', HAIR_SHORT, 1.05) + `<path d="M60 40l-10-10M58 60l-14 0M140 40l10-10" stroke="#FFFDF8" stroke-width="3" stroke-linecap="round"/>`),
  personality: svg('Three different faces: cheerful, serious and shy',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><circle cx="60" cy="80" r="36" fill="#F2C14E"/><circle cx="140" cy="80" r="36" fill="#BFE0F4"/><circle cx="220" cy="80" r="36" fill="#F2A7B8"/><path d="M46 72h6M68 72h6M44 90q16 16 32 0M126 72h6M148 72h6M128 96h24M206 76h6M228 76h6M212 96q8 4 16 0" fill="none"/></g><circle cx="200" cy="88" r="6" fill="${RED}" opacity=".4"/><circle cx="240" cy="88" r="6" fill="${RED}" opacity=".4"/>`),
  kanji66: svg('A form with a box marked 必要 and an arrow sign marked 変',
    `<rect width="280" height="160" fill="#EEE8DC"/><g ${O}><rect x="20" y="20" width="140" height="120" rx="4" fill="#FFFDF8"/><rect x="36" y="94" width="20" height="20" fill="#FFFDF8"/><path d="M180 50h70l20 30l-20 30h-70z" fill="#5E8A9A"/></g><path d="M40 104l6 6l10-14" stroke="${RED}" stroke-width="4" fill="none"/><text x="90" y="70" text-anchor="middle" font-size="34" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">必要</text><text x="222" y="92" text-anchor="middle" font-size="32" font-family="Klee One,sans-serif" font-weight="600" fill="#FFF7E8">変</text>`),
  kanji67: svg('A packed suitcase marked 準備 and a train sign marked 急',
    `<rect width="280" height="160" fill="#E7EEF0"/><g ${O}><rect x="20" y="50" width="120" height="90" rx="10" fill="${RED}"/><path d="M60 50v-16h40v16" fill="none" stroke-width="4"/><rect x="164" y="30" width="96" height="60" rx="6" fill="#2F3A52"/></g><text x="80" y="108" text-anchor="middle" font-size="30" font-family="Klee One,sans-serif" font-weight="600" fill="#FFF7E8">準備</text><text x="212" y="72" text-anchor="middle" font-size="34" font-family="Klee One,sans-serif" font-weight="600" fill="#F2C14E">急</text>`),
  kanji68: svg('A TV weather report marked 天気予報 and a full calendar',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><rect x="16" y="24" width="150" height="100" rx="6" fill="#3A4A5A"/><rect x="26" y="34" width="130" height="80" fill="#BFE0F4"/><rect x="186" y="30" width="80" height="100" rx="4" fill="#FFFDF8"/><rect x="186" y="30" width="80" height="22" fill="${RED}"/></g><circle cx="60" cy="60" r="14" fill="#F2C14E"/><text x="91" y="100" text-anchor="middle" font-size="22" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">天気予報</text><path d="M198 70h56M198 88h56M198 106h40" stroke="${SLATE}" stroke-width="3" opacity=".5"/>`),
  overtime: svg('A tired office worker at a desk late at night, with the moon outside',
    `<rect width="280" height="160" fill="#2F3A52"/><circle cx="236" cy="34" r="14" fill="#F2E6B8"/><g ${O}><rect x="40" y="110" width="200" height="12" fill="${WOOD}"/><rect x="150" y="66" width="60" height="44" rx="4" fill="#9AA7B4"/><rect x="156" y="72" width="48" height="30" fill="#BFE0F4"/></g>` + person(100, 54, '#6E7682', HAIR_SHORT, 0.95) + `<path d="M70 50l6 6M64 62h8" stroke="#BFE0F4" stroke-width="3" stroke-linecap="round"/>`),
  cause: svg('A row of dominoes falling, with the first one pushed by a finger',
    `<rect width="280" height="160" fill="#EEE8DC"/><rect y="130" width="280" height="30" fill="#D8CBB2"/><g ${O}><rect x="60" y="70" width="16" height="60" fill="#FFFDF8" transform="rotate(30 68 130)"/><rect x="100" y="70" width="16" height="60" fill="#FFFDF8" transform="rotate(20 108 130)"/><rect x="140" y="70" width="16" height="60" fill="#FFFDF8" transform="rotate(8 148 130)"/><rect x="180" y="70" width="16" height="60" fill="#FFFDF8"/><rect x="220" y="70" width="16" height="60" fill="#FFFDF8"/><path d="M10 60h40q10 0 10 8t-10 8h-40z" fill="#F1CFAE"/></g>`),
  substitute: svg('Two people swapping places with arrows between them',
    `<rect width="280" height="160" fill="#EEF0E2"/>` + person(70, 46, '#3E5A8A', HAIR_SHORT, 1.0) + person(210, 46, '#8A4A6A', HAIR_BACK, 1.0) + `<path d="M110 70h60l-8-8M170 70l-8 8M170 96h-60l8-8M110 96l8 8" stroke="${RED}" stroke-width="3" fill="none" stroke-linecap="round"/>`),
  jobstart: svg('A new employee in a suit holding a briefcase in front of an office building',
    `<rect width="280" height="160" fill="#DCEAF4"/><g ${O}><rect x="170" y="20" width="90" height="130" fill="#C9CED6"/><path d="M184 36h20M216 36h20M184 60h20M216 60h20M184 84h20M216 84h20" fill="none" stroke-width="6" stroke="#9CC4E4"/></g>` + person(100, 40, '#2F3A52', HAIR_SHORT, 1.1) + `<g ${O}><rect x="128" y="112" width="30" height="22" rx="3" fill="${WOOD}"/></g>`),
  confident: svg('A person standing tall with hands on hips and a little star beside them',
    `<rect width="280" height="160" fill="#FFF1C9"/>` + person(140, 38, '#B5482F', HAIR_SHORT, 1.15) + `<g ${O}><path d="M210 40l6 12l13 2l-10 9l3 13l-12-7l-12 7l3-13l-10-9l13-2z" fill="#F2C14E"/></g>`),
  mistake: svg('A spilled cup of coffee across some papers',
    `<rect width="280" height="160" fill="#EEE8DC"/><g ${O}><rect x="40" y="40" width="120" height="90" fill="#FFFDF8" transform="rotate(-6 100 85)"/><path d="M150 100q40-10 70 10q-10 20-60 20q-30-10-10-30z" fill="#8A5A3A"/><path d="M200 70l30-20l14 20l-30 20z" fill="#FFFDF8"/></g><path d="M60 64h80M60 80h70M60 96h60" stroke="${SLATE}" stroke-width="3" opacity=".5" transform="rotate(-6 100 85)"/>`),
  success: svg('A person on a mountain top planting a flag',
    `<rect width="280" height="160" fill="#DCEAF4"/><g ${O}><path d="M0 160l140-110l140 110z" fill="#9CC48A"/><path d="M150 50v-40" fill="none" stroke-width="3"/><path d="M150 10h34l-8 10l8 10h-34z" fill="${RED}"/></g>` + person(120, 22, '#3E5A8A', HAIR_SHORT, 0.7)),
  experience: svg('A long path of footprints winding behind a hiker',
    `<rect width="280" height="160" fill="#EEF0E2"/><path d="M20 150q60-10 80-40t80-30" stroke="#D8CBB2" stroke-width="24" fill="none"/><g fill="${WOOD}" opacity=".7"><ellipse cx="40" cy="146" rx="5" ry="3"/><ellipse cx="62" cy="140" rx="5" ry="3"/><ellipse cx="84" cy="126" rx="5" ry="3"/><ellipse cx="100" cy="110" rx="5" ry="3"/><ellipse cx="124" cy="96" rx="5" ry="3"/><ellipse cx="150" cy="86" rx="5" ry="3"/></g>` + person(200, 26, '#7FA487', HAIR_SHORT, 0.9)),
  kanji69: svg('A river source in the hills marked 原, a box marked 因 and a relay baton marked 代',
    `<rect width="280" height="160" fill="#E7EEF0"/><g ${O}><path d="M16 120l50-70l50 70z" fill="#9CC48A"/><path d="M66 90q-4 30 10 60" fill="none" stroke="#5E8AC4" stroke-width="5"/><rect x="128" y="50" width="60" height="60" fill="#FFFDF8"/><rect x="206" y="66" width="60" height="22" rx="11" fill="#F2C14E"/></g><text x="66" y="148" text-anchor="middle" font-size="22" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">原</text><text x="158" y="92" text-anchor="middle" font-size="32" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">因</text><text x="236" y="84" text-anchor="middle" font-size="18" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">代</text>`),
  kanji70: svg('A crumpled paper marked 失敗 and a gold medal marked 成',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><path d="M20 40l60-10l40 20l-10 60l-50 20l-40-30z" fill="#E8E6E0"/><circle cx="200" cy="96" r="44" fill="#F2C14E"/><path d="M180 20l20 30l20-30" fill="none" stroke="${RED}" stroke-width="6"/></g><text x="70" y="88" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">失敗</text><text x="200" y="106" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">成</text>`),
  kanji71: svg('A CV marked 経験, a passport marked 留学 and a badge marked 職',
    `<rect width="280" height="160" fill="#EEE8DC"/><g ${O}><rect x="16" y="20" width="80" height="120" rx="4" fill="#FFFDF8"/><rect x="108" y="36" width="66" height="90" rx="6" fill="#8A3A3A"/><rect x="190" y="54" width="76" height="52" rx="8" fill="#5E8A9A"/></g><text x="56" y="86" text-anchor="middle" font-size="22" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">経験</text><text x="141" y="88" text-anchor="middle" font-size="22" font-family="Klee One,sans-serif" font-weight="600" fill="#F2C14E">留学</text><text x="228" y="88" text-anchor="middle" font-size="20" font-family="Klee One,sans-serif" font-weight="600" fill="#FFF7E8">職</text>`),
  interest: svg('A curious person leaning in to look at a display through a magnifying glass',
    `<rect width="280" height="160" fill="#EEF0E2"/>` + person(110, 40, '#5E8A9A', HAIR_SHORT, 1.05) + `<g ${O}><circle cx="190" cy="76" r="24" fill="${GLASS}" opacity=".8"/><path d="M174 94l-20 20" stroke-width="7" stroke="${WOOD}"/></g><text x="230" y="60" font-size="30" font-family="Lexend,sans-serif" font-weight="700" fill="${RED}">!</text>`),
  memories: svg('An old photo album open on a table, with faded photos',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><path d="M30 40q55-14 110 0q55-14 110 0v90q-55-14-110 0q-55-14-110 0z" fill="#E9DCC0"/><path d="M140 40v90" fill="none"/><rect x="50" y="56" width="70" height="50" fill="#FFFDF8"/><rect x="160" y="56" width="70" height="50" fill="#FFFDF8"/></g><path d="M60 96l20-20l14 14l10-8l10 14z" fill="#9CC48A" opacity=".7"/><circle cx="195" cy="78" r="12" fill="#F1CFAE" opacity=".8"/>`),
  connection: svg('Two dots joined by lines in a small network',
    `<rect width="280" height="160" fill="#E7EEF0"/><path d="M60 80L140 40L220 80L140 120ZM140 40V120" stroke="${SLATE}" stroke-width="3" fill="none"/><g ${O}><circle cx="60" cy="80" r="16" fill="${RED}"/><circle cx="140" cy="40" r="16" fill="#F2C14E"/><circle cx="220" cy="80" r="16" fill="#5E8A9A"/><circle cx="140" cy="120" r="16" fill="#7FA487"/></g>`),
  special: svg('A gift box with a big ribbon and a gold star',
    `<rect width="280" height="160" fill="#F8E4EA"/><g ${O}><rect x="90" y="70" width="100" height="74" fill="${RED}"/><rect x="82" y="56" width="116" height="20" fill="${RED}"/><path d="M140 56v88" stroke="#F2C14E" stroke-width="10"/><path d="M140 56q-30-30-30-6q10 8 30 6q30-30 30-6q-10 8-30 6" fill="#F2C14E"/><path d="M224 30l5 10l11 2l-8 8l2 11l-10-5l-10 5l2-11l-8-8l11-2z" fill="#F2C14E"/></g>`),
  result: svg('A results sheet with a rising bar chart and a tick',
    `<rect width="280" height="160" fill="#EEE8DC"/><g ${O}><rect x="50" y="20" width="180" height="124" rx="4" fill="#FFFDF8"/><rect x="74" y="100" width="24" height="30" fill="#9CC4E4"/><rect x="110" y="80" width="24" height="50" fill="#9CC4E4"/><rect x="146" y="56" width="24" height="74" fill="#5E8AC4"/></g><path d="M186 60l10 10l20-26" stroke="#5C8A4A" stroke-width="5" fill="none" stroke-linecap="round"/>`),
  culture: svg('A folding fan, a teacup and a kimono pattern together',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><path d="M30 130l60-90q40 10 60 40z" fill="${RED}"/><path d="M30 130l40-80M30 130l70-60M30 130l90-40" fill="none" stroke="#F2C14E"/><path d="M170 90h60l-6 44h-48z" fill="#7FA487"/><rect x="200" y="20" width="60" height="50" fill="#3E5A8A"/></g><circle cx="216" cy="36" r="6" fill="#F2A7B8"/><circle cx="240" cy="54" r="6" fill="#F2A7B8"/>`),
  opinion: svg('Three people around a table, each with a speech bubble',
    `<rect width="280" height="160" fill="#EEF0E2"/>` + person(60, 60, '#5E8A9A', HAIR_SHORT, 0.8) + person(140, 60, '#F2A7B8', HAIR_BACK, 0.8) + person(220, 60, '#7FA487', HAIR_SHORT, 0.8) + `<g ${O}><rect x="30" y="10" width="50" height="30" rx="10" fill="#FFFDF8"/><rect x="114" y="10" width="50" height="30" rx="10" fill="#FFFDF8"/><rect x="196" y="10" width="50" height="30" rx="10" fill="#FFFDF8"/></g>`),
  problem: svg('A tangled knot of string with a question mark',
    `<rect width="280" height="160" fill="#E8E6E0"/><path d="M60 80q30-50 60 0t60 0q-30 50-60 0t-60 0q20 30 60 10q40-20 80 10" stroke="${RED}" stroke-width="5" fill="none"/><text x="220" y="70" font-size="44" font-family="Lexend,sans-serif" font-weight="700" fill="${INK}">?</text>`),
  feel: svg('A hand touching soft fur, with little warm waves',
    `<rect width="280" height="160" fill="#F8E4EA"/><g ${O}><ellipse cx="140" cy="110" rx="90" ry="36" fill="#E8B07A"/><path d="M110 70q20-30 50-20l10 30q-30 10-60-10z" fill="#F1CFAE"/></g><path d="M80 50q6-8 12 0M110 30q6-8 12 0M180 40q6-8 12 0" stroke="${RED}" stroke-width="3" fill="none"/>`),
  increase: svg('A bar chart with bars getting taller and an arrow going up',
    `<rect width="280" height="160" fill="#DDEFD9"/><g ${O}><rect x="50" y="110" width="30" height="30" fill="#7FA487"/><rect x="100" y="86" width="30" height="54" fill="#7FA487"/><rect x="150" y="60" width="30" height="80" fill="#7FA487"/><rect x="200" y="30" width="30" height="110" fill="#7FA487"/></g><path d="M50 90l150-70l-4 14M200 20l-14-2" stroke="${RED}" stroke-width="4" fill="none" stroke-linecap="round"/>`),
  decrease: svg('A bar chart with bars getting shorter and an arrow going down',
    `<rect width="280" height="160" fill="#E7EEF0"/><g ${O}><rect x="50" y="30" width="30" height="110" fill="#9CC4E4"/><rect x="100" y="60" width="30" height="80" fill="#9CC4E4"/><rect x="150" y="86" width="30" height="54" fill="#9CC4E4"/><rect x="200" y="110" width="30" height="30" fill="#9CC4E4"/></g><path d="M50 20l150 70l-14 2M200 90l-2-14" stroke="${RED}" stroke-width="4" fill="none" stroke-linecap="round"/>`),
  compare: svg('An apple and an orange on the two pans of a balance scale',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><path d="M140 30v110M100 150h80" fill="none" stroke-width="4"/><path d="M60 50h160" fill="none" stroke-width="4"/><path d="M40 90q20 20 40 0z" fill="#E8E6E0"/><path d="M200 90q20 20 40 0z" fill="#E8E6E0"/><path d="M60 50v40M220 50v40" fill="none"/><circle cx="60" cy="78" r="12" fill="${RED}"/><circle cx="220" cy="78" r="12" fill="#E8833A"/></g>`),
  kanji72: svg('A gate marked 関, two linked rings marked 係 and a ribbon marked 特別',
    `<rect width="280" height="160" fill="#E7EEF0"/><g ${O}><path d="M20 140v-100h80v100M20 56h80" fill="none" stroke-width="6" stroke="${RED}"/><circle cx="140" cy="80" r="22" fill="none" stroke-width="5"/><circle cx="168" cy="80" r="22" fill="none" stroke-width="5"/><path d="M196 110h70l-10 14l10 14h-70z" fill="#F2C14E"/></g><text x="60" y="40" text-anchor="middle" font-size="30" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">関</text><text x="154" y="124" text-anchor="middle" font-size="22" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">係</text><text x="226" y="130" text-anchor="middle" font-size="16" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">特別</text>`),
  kanji73: svg('A heart marked 感, an alarm clock marked 覚 and a thought bubble marked 思',
    `<rect width="280" height="160" fill="#F8E4EA"/><g ${O}><path d="M60 70q-20-26-34-8q-12 18 34 46q46-28 34-46q-14-18-34 8z" fill="${RED}"/><circle cx="140" cy="80" r="32" fill="#FFFDF8"/><path d="M190 60q0-30 36-30q36 0 36 30t-36 30q-36 0-36-30z" fill="#FFFDF8"/><circle cx="196" cy="104" r="6" fill="#FFFDF8"/></g><text x="60" y="84" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="600" fill="#FFF7E8">感</text><text x="140" y="92" text-anchor="middle" font-size="30" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">覚</text><text x="226" y="72" text-anchor="middle" font-size="28" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">思</text>`),
  kanji74: svg('A chart with an up arrow marked 増, a down arrow marked 減 and scales marked 比',
    `<rect width="280" height="160" fill="#EEE8DC"/><g ${O}><path d="M50 130v-80h-20l40-34l40 34h-20v80z" fill="${RED}"/><path d="M130 30v80h-20l40 34l40-34h-20v-80z" fill="#5E8AC4"/><path d="M236 40v90M206 60h60" fill="none" stroke-width="4"/></g><text x="70" y="100" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="600" fill="#FFF7E8">増</text><text x="150" y="86" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="600" fill="#FFF7E8">減</text><text x="236" y="150" text-anchor="middle" font-size="22" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">比</text>`),
  reason: svg('A lightbulb switching on above a puzzled face',
    `<rect width="280" height="160" fill="#FFF1C9"/>` + person(140, 64, '#5E8A9A', HAIR_SHORT, 0.95) + `<g ${O}><path d="M140 8q22 0 22 22q0 12-10 20v8h-24v-8q-10-8-10-20q0-22 22-22z" fill="#F2C14E"/><rect x="130" y="58" width="20" height="6" fill="#9AA7B4"/></g><path d="M104 20l-10-6M176 20l10-6M100 40h-12M180 40h12" stroke="${RED}" stroke-width="3" stroke-linecap="round"/>`),
  truth: svg('A magnifying glass over a page with a single tick',
    `<rect width="280" height="160" fill="#EEE8DC"/><g ${O}><rect x="40" y="20" width="130" height="120" rx="4" fill="#FFFDF8"/><circle cx="170" cy="80" r="34" fill="${GLASS}" opacity=".6"/><path d="M194 104l30 30" stroke-width="9" stroke="${WOOD}"/></g><path d="M56 44h90M56 60h80M56 76h90M56 92h60" stroke="${SLATE}" stroke-width="3" opacity=".5"/><path d="M152 80l12 12l22-26" stroke="#5C8A4A" stroke-width="5" fill="none" stroke-linecap="round"/>`),
  different: svg('A row of green apples with one red apple',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><circle cx="50" cy="90" r="22" fill="#9CC48A"/><circle cx="105" cy="90" r="22" fill="#9CC48A"/><circle cx="160" cy="90" r="22" fill="${RED}"/><circle cx="215" cy="90" r="22" fill="#9CC48A"/><path d="M50 68v-10M105 68v-10M160 68v-10M215 68v-10" fill="none" stroke="${WOOD}" stroke-width="3"/></g>`),
  certain: svg('A firm handshake sealed with a stamp',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><path d="M30 100q40-30 100-10q-20 20-60 30h-40z" fill="#F1CFAE"/><path d="M250 100q-40-30-100-10q20 20 60 30h40z" fill="#D9A983"/><circle cx="140" cy="40" r="22" fill="${RED}"/></g><path d="M130 40l8 8l14-16" stroke="#FFF7E8" stroke-width="4" fill="none"/>`),
  olddays: svg('An old sepia photograph of a child by a river, pinned to a board',
    `<rect width="280" height="160" fill="#E8E6E0"/><g ${O}><rect x="60" y="20" width="160" height="120" fill="#E9D8B8" transform="rotate(-4 140 80)"/><circle cx="140" cy="22" r="6" fill="${RED}"/></g><path d="M74 110q40-20 132 0" stroke="#B9A07A" stroke-width="8" fill="none"/><circle cx="120" cy="70" r="10" fill="#B9A07A"/><rect x="112" y="80" width="16" height="22" fill="#B9A07A"/>`),
  explain: svg('A person pointing at a whiteboard with a simple diagram',
    `<rect width="280" height="160" fill="#EEE8DC"/><g ${O}><rect x="120" y="20" width="140" height="96" fill="#FFFDF8"/><circle cx="160" cy="68" r="16" fill="none"/><rect x="200" y="52" width="32" height="32" fill="none"/></g><path d="M176 68h24" stroke="${RED}" stroke-width="3"/>` + person(70, 40, '#3E5A8A', HAIR_SHORT, 1.05) + `<g ${O}><path d="M100 96l30-20" fill="none" stroke-width="6" stroke="#F1CFAE"/></g>`),
  understand: svg('A puzzle with the last piece clicking into place',
    `<rect width="280" height="160" fill="#DDEFD9"/><g ${O}><rect x="60" y="30" width="80" height="50" fill="#9CC4E4"/><rect x="140" y="30" width="80" height="50" fill="#F2C14E"/><rect x="60" y="80" width="80" height="50" fill="#F2A7B8"/><rect x="146" y="86" width="74" height="44" fill="#7FA487"/></g><path d="M226 92l12-8M228 110h14" stroke="${RED}" stroke-width="3" stroke-linecap="round"/>`),
  secret: svg('A finger to the lips beside a sealed envelope',
    `<rect width="280" height="160" fill="#F8E4EA"/>` + person(100, 40, '#8A4A6A', HAIR_BACK, 1.1) + `<g ${O}><rect x="170" y="70" width="80" height="54" fill="#FFFDF8"/><path d="M170 70l40 30l40-30" fill="none"/><circle cx="210" cy="100" r="8" fill="${RED}"/></g>`),
  pretend: svg('A person peeking out from under a blanket, pretending to sleep',
    `<rect width="280" height="160" fill="#2F3A52"/><g ${O}><rect x="40" y="90" width="200" height="40" rx="6" fill="#E9DCC0"/><path d="M80 90q60-30 150 0z" fill="#5E8AC4"/><circle cx="70" cy="84" r="16" fill="#F1CFAE"/><path d="M54 76q16-16 32 0" fill="#3A2E26"/></g><path d="M66 86h4" stroke="${INK}" stroke-width="3"/><text x="200" y="50" font-size="22" font-family="Lexend,sans-serif" font-weight="700" fill="#BFE0F4">z z</text>`),
  river: svg('A shallow river with stones, running between grassy banks',
    `<rect width="280" height="160" fill="#DDEFD9"/><path d="M0 90q70-20 140 0t140 0v40q-70 20-140 0t-140 0z" fill="#9CC4E4"/><path d="M30 104q20-6 40 0M170 112q20-6 40 0" stroke="#FFFDF8" stroke-width="3" fill="none"/><g ${O}><ellipse cx="110" cy="110" rx="14" ry="6" fill="#C9CED6"/><ellipse cx="200" cy="96" rx="10" ry="5" fill="#C9CED6"/></g>`),
  kanji75: svg('An exam paper marked 違, a stamp marked 本当 and a tick marked 確',
    `<rect width="280" height="160" fill="#EEE8DC"/><g ${O}><rect x="16" y="20" width="90" height="120" rx="4" fill="#FFFDF8"/><circle cx="156" cy="80" r="34" fill="${RED}"/><rect x="206" y="44" width="60" height="72" rx="6" fill="#DDEFD9"/></g><text x="61" y="100" text-anchor="middle" font-size="40" font-family="Klee One,sans-serif" font-weight="600" fill="${RED}">違</text><text x="156" y="90" text-anchor="middle" font-size="22" font-family="Klee One,sans-serif" font-weight="600" fill="#FFF7E8">本当</text><text x="236" y="96" text-anchor="middle" font-size="34" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">確</text>`),
  kanji76: svg('An instruction booklet marked 説明, a bright lamp marked 明 and an untied knot marked 解',
    `<rect width="280" height="160" fill="#FFF1C9"/><g ${O}><rect x="16" y="30" width="96" height="100" rx="4" fill="#FFFDF8"/><circle cx="160" cy="60" r="24" fill="#F2C14E"/><path d="M200 120q20-50 60-20" fill="none" stroke="${RED}" stroke-width="5"/></g><text x="64" y="90" text-anchor="middle" font-size="28" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">説明</text><text x="160" y="110" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">明</text><text x="232" y="150" text-anchor="middle" font-size="22" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">解</text>`),
  kanji77: svg('An old scroll marked 昔 and an envelope sealed with 秘密',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><rect x="20" y="30" width="100" height="100" fill="#E9D8B8"/><rect x="14" y="24" width="112" height="10" rx="5" fill="${WOOD}"/><rect x="14" y="126" width="112" height="10" rx="5" fill="${WOOD}"/><rect x="146" y="44" width="120" height="80" fill="#FFFDF8"/><path d="M146 44l60 40l60-40" fill="none"/><circle cx="206" cy="96" r="20" fill="${RED}"/></g><text x="70" y="96" text-anchor="middle" font-size="44" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">昔</text><text x="206" y="102" text-anchor="middle" font-size="14" font-family="Klee One,sans-serif" font-weight="600" fill="#FFF7E8">秘密</text>`),
  delivery: svg('A delivery person handing a parcel over at a front door',
    `<rect width="280" height="160" fill="#E7EEF0"/><g ${O}><rect x="190" y="20" width="70" height="130" fill="${WOOD}"/><circle cx="246" cy="86" r="4" fill="#F2C14E"/></g>` + person(110, 40, '#5E8A9A', HAIR_SHORT, 1.05) + `<g ${O}><rect x="136" y="86" width="44" height="36" fill="#D9B27A"/><path d="M136 100h44" fill="none"/></g>`),
  favour: svg('A person with hands pressed together, asking a friend a favour',
    `<rect width="280" height="160" fill="#F4EBDD"/>` + person(90, 44, '#8A4A6A', HAIR_BACK, 1.0) + person(200, 44, '#5E8A9A', HAIR_SHORT, 1.0) + `<g ${O}><path d="M128 90l6-20l6 20z" fill="#F1CFAE"/></g><path d="M150 40q10-10 20 0" stroke="${RED}" stroke-width="3" fill="none"/>`),
  heal: svg('A plaster on an arm with a little sparkle, and a thermometer back to normal',
    `<rect width="280" height="160" fill="#DDEFD9"/><g ${O}><path d="M20 110q60-30 140-10v30q-80-10-140 10z" fill="#F1CFAE"/><rect x="70" y="90" width="50" height="22" rx="10" fill="#F2D2A9" transform="rotate(-8 95 101)"/><rect x="200" y="20" width="16" height="100" rx="8" fill="#FFFDF8"/><circle cx="208" cy="124" r="14" fill="${RED}"/><rect x="204" y="80" width="8" height="40" fill="${RED}"/></g><path d="M140 60l6-10M150 70l12-4" stroke="#F2C14E" stroke-width="3" stroke-linecap="round"/>`),
  caution: svg('A yellow warning triangle with an exclamation mark beside a wet floor',
    `<rect width="280" height="160" fill="#E8E6E0"/><rect y="120" width="280" height="40" fill="#C9CED6"/><g ${O}><path d="M140 20l60 100h-120z" fill="#F2C14E"/><path d="M60 140q20-8 40 0M180 140q20-8 40 0" fill="none" stroke="#5E8AC4" stroke-width="3"/></g><path d="M140 50v40" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><circle cx="140" cy="104" r="5" fill="${INK}"/>`),
  kanji78: svg('A note marked 伝, a parcel marked 届 and a bowing figure marked 頼',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><rect x="16" y="30" width="76" height="76" fill="#F2C14E" transform="rotate(-4 54 68)"/><rect x="108" y="56" width="76" height="70" fill="#D9B27A"/></g>` + person(230, 50, '#5E8A9A', HAIR_SHORT, 0.8) + `<text x="54" y="82" text-anchor="middle" font-size="40" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">伝</text><text x="146" y="102" text-anchor="middle" font-size="34" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">届</text><text x="230" y="150" text-anchor="middle" font-size="22" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">頼</text>`),
  kanji79: svg('A thermometer marked 熱, a medicine bag marked 薬 and a smiling plaster marked 治',
    `<rect width="280" height="160" fill="#E7EEF0"/><g ${O}><rect x="40" y="20" width="22" height="100" rx="11" fill="#FFFDF8"/><circle cx="51" cy="124" r="16" fill="${RED}"/><path d="M110 40h70l-6 100h-58z" fill="#FFFDF8"/><rect x="200" y="60" width="66" height="34" rx="14" fill="#F2D2A9"/></g><text x="86" y="70" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="600" fill="${RED}">熱</text><text x="146" y="104" text-anchor="middle" font-size="34" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">薬</text><text x="233" y="86" text-anchor="middle" font-size="22" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">治</text>`),
  kanji80: svg('A yellow sign marked 注意 and a sticky note marked 忘れない',
    `<rect width="280" height="160" fill="#EEE8DC"/><g ${O}><path d="M80 20l60 100h-120z" fill="#F2C14E"/><rect x="170" y="40" width="96" height="80" fill="#F2A7B8" transform="rotate(4 218 80)"/></g><text x="80" y="104" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">注意</text><text x="218" y="88" text-anchor="middle" font-size="20" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">忘れない</text>`),
  debate: svg('Two people across a table, each pointing to their own speech bubble',
    `<rect width="280" height="160" fill="#EEF0E2"/>` + person(70, 54, '#3E5A8A', HAIR_SHORT, 0.95) + person(210, 54, '#D9433B', HAIR_BACK, 0.95) + `<g ${O}><rect x="20" y="12" width="60" height="30" rx="10" fill="#FFFDF8"/><rect x="200" y="12" width="60" height="30" rx="10" fill="#FFFDF8"/><path d="M34 22h32M34 32h20M214 22h32M214 32h24" fill="none"/><rect x="40" y="124" width="200" height="18" rx="4" fill="${WOOD}"/></g>`),
  delegate: svg('A person in a suit at a podium, with a small group behind them',
    `<rect width="280" height="160" fill="#E7EEF0"/>` + person(60, 70, '#9CC4D9', HAIR_SHORT, 0.7) + person(220, 70, '#F2A7B8', HAIR_BACK, 0.7) + person(140, 34, '#3E5A8A', HAIR_SHORT, 1.0) + `<g ${O}><path d="M110 100h60l-8 50h-44z" fill="${WOOD}"/><circle cx="140" cy="118" r="8" fill="#F2C14E"/></g>`),
  against: svg('A person crossing their arms in a big X',
    `<rect width="280" height="160" fill="#F4E3DE"/>` + person(140, 40, '#5E8A9A', HAIR_SHORT, 1.1) + `<g ${O}><path d="M112 82l56 40M168 82l-56 40" fill="none" stroke="${RED}" stroke-width="10"/></g>`),
  kinds: svg('Rows of differently shaped jars, each a different colour',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><rect x="20" y="60" width="240" height="8" fill="${WOOD}"/><rect x="20" y="130" width="240" height="8" fill="${WOOD}"/><rect x="34" y="22" width="34" height="38" rx="6" fill="#F2C14E"/><circle cx="110" cy="42" r="18" fill="#7FA487"/><path d="M150 60l18-38l18 38z" fill="#D9433B"/><rect x="206" y="28" width="40" height="32" rx="14" fill="#9CC4D9"/><rect x="40" y="96" width="24" height="34" rx="4" fill="#F2A7B8"/><rect x="90" y="104" width="48" height="26" rx="8" fill="#E8833A"/><circle cx="180" cy="114" r="16" fill="#8A4A6A"/><rect x="214" y="92" width="28" height="38" rx="10" fill="#4C8A6A"/></g>`),
  discount: svg('A coat on a hanger with a red sale tag',
    `<rect width="280" height="160" fill="#F4ECDF"/><g ${O}><path d="M140 14v10M120 34q20-18 40 0" fill="none"/><path d="M110 40h60l20 100h-100z" fill="#5E8A9A"/><path d="M140 40v100" fill="none"/><path d="M196 50h50l10 20l-10 20h-50z" fill="${RED}"/><circle cx="204" cy="70" r="4" fill="#FFFDF8"/></g><text x="230" y="78" text-anchor="middle" font-size="22" font-family="Lexend,sans-serif" font-weight="700" fill="#FFFDF8">%</text>`),
  gauge: svg('A round gauge with a needle pointing halfway',
    `<rect width="280" height="160" fill="#E8EEF0"/><g ${O}><path d="M60 130a80 80 0 0 1 160 0z" fill="#FFFDF8"/><path d="M68 130a72 72 0 0 1 30-58l10 14a54 54 0 0 0-22 44z" fill="#7FA487"/><path d="M182 72a72 72 0 0 1 30 58h-18a54 54 0 0 0-22-44z" fill="${RED}"/><path d="M140 130l30-60" fill="none" stroke-width="5"/><circle cx="140" cy="130" r="8" fill="${INK}"/></g>`),
  kanji81: svg('A whiteboard with two columns headed 賛成 and 反対, and the sign 対',
    `<rect width="280" height="160" fill="#E7EEF0"/><g ${O}><rect x="20" y="14" width="240" height="132" rx="6" fill="#FFFDF8"/><path d="M140 22v116M30 52h220" fill="none"/><path d="M60 76l10 10l20-20M60 106l10 10l20-20" fill="none" stroke="${GREEN}" stroke-width="4"/><path d="M190 70l20 20M210 70l-20 20M190 104l20 20M210 104l-20 20" fill="none" stroke="${RED}" stroke-width="4"/></g><text x="80" y="44" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">賛成</text><text x="200" y="44" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">反対</text>`),
  kanji82: svg('A tea shop menu board reading 種類 with cups of tea and the word 例えば',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><rect x="30" y="14" width="140" height="132" rx="6" fill="#3A4A3E"/><path d="M196 110h50v10q-25 24-50 0z" fill="#FFFDF8"/><ellipse cx="221" cy="110" rx="25" ry="6" fill="#B9C98A"/></g><text x="100" y="56" text-anchor="middle" font-size="32" font-family="Klee One,sans-serif" font-weight="600" fill="#FFFDF8">種類</text><text x="100" y="110" text-anchor="middle" font-size="22" font-family="Klee One,sans-serif" font-weight="600" fill="#FFFDF8">例えば</text>`),
  kanji83: svg('A shop window sign reading 三割オフ and a thermometer marked 程度',
    `<rect width="280" height="160" fill="#F4E3DE"/><g ${O}><rect x="20" y="20" width="150" height="120" rx="6" fill="${GLASS}"/><rect x="28" y="44" width="134" height="64" rx="6" fill="${RED}"/><rect x="214" y="20" width="16" height="96" rx="8" fill="#FFFDF8"/><circle cx="222" cy="120" r="14" fill="${RED}"/><rect x="218" y="64" width="8" height="52" fill="${RED}"/></g><text x="95" y="88" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="600" fill="#FFFDF8">三割オフ</text><text x="222" y="152" text-anchor="middle" font-size="16" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">程度</text>`),
  scary: svg('A dark doorway with two glowing eyes peeking out, and a person backing away',
    `<rect width="280" height="160" fill="#3A3F52"/><g ${O}><rect x="160" y="20" width="90" height="130" fill="#1E2130"/></g><circle cx="192" cy="70" r="6" fill="#F2C14E"/><circle cx="218" cy="70" r="6" fill="#F2C14E"/>` + person(80, 50, '#9CC4D9', HAIR_SHORT, 1.0) + `<path d="M120 40l10-8M124 54l14-2" stroke="#FFFDF8" stroke-width="3" stroke-linecap="round"/>`),
  surprise: svg('A person jumping back from an open box with a spring popping out',
    `<rect width="280" height="160" fill="#F4EBDD"/>` + person(90, 48, '#F2A7B8', HAIR_BACK, 1.0) + `<g ${O}><rect x="170" y="100" width="70" height="50" fill="${WOOD}"/><path d="M205 100c-10-6 10-12 0-18s10-12 0-18s10-12 0-18" fill="none" stroke-width="3"/><circle cx="205" cy="36" r="12" fill="${RED}"/></g><path d="M130 30l8-12M140 40l14-6M134 22l2-14" stroke="${RED}" stroke-width="3" stroke-linecap="round"/>`),
  pity: svg('A deflated ball on a wet pitch beside a slumped goal net',
    `<rect width="280" height="160" fill="#DCE3E8"/><g ${O}><rect x="0" y="110" width="280" height="50" fill="#7FA487"/><path d="M160 110v-60h100v60" fill="none" stroke-width="4"/><path d="M170 60l80 40M180 110l70-50M200 60v50M230 60v50" fill="none" stroke="#9AA5AE"/><path d="M60 122q30-20 60 0q-30 10-60 0z" fill="#FFFDF8"/></g><path d="M40 30v10M70 20v10M100 34v10M130 22v10" stroke="#9CC4D9" stroke-width="3" stroke-linecap="round"/>`),
  future: svg('A road stretching away to a rising sun on the horizon',
    `<rect width="280" height="160" fill="#F8E7C9"/><circle cx="140" cy="74" r="34" fill="#F2C14E"/><g ${O}><rect x="0" y="74" width="280" height="86" fill="#B9C98A"/><path d="M120 76h40l70 84h-180z" fill="#A99A86"/><path d="M140 84v12M140 106v16M140 132v20" fill="none" stroke="#FFFDF8" stroke-width="4"/></g>`),
  kanji84: svg('A newspaper headline reading 大喜び, with a jack-in-the-box marked 驚 and a ghost marked 怖',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><rect x="16" y="20" width="120" height="120" fill="#FFFDF8"/><path d="M30 104h92M30 118h70" fill="none"/><rect x="160" y="96" width="44" height="44" fill="${WOOD}"/><path d="M226 40q20-20 40 0v50l-8-8l-8 8l-8-8l-8 8l-8-8z" fill="#FFFDF8"/></g><text x="76" y="76" text-anchor="middle" font-size="30" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">大喜び</text><text x="182" y="128" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="600" fill="#FFFDF8">驚</text><text x="246" y="70" text-anchor="middle" font-size="22" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">怖</text>`),
  kanji85: svg('A stadium scoreboard reading 残念 and a tired face icon marked 疲',
    `<rect width="280" height="160" fill="#DCE3E8"/><g ${O}><rect x="20" y="20" width="160" height="90" rx="6" fill="#2D3340"/><path d="M60 110v40M140 110v40" fill="none" stroke-width="5"/><circle cx="230" cy="70" r="34" fill="#F2D2A9"/><path d="M214 64h10M236 64h10M218 86q12-6 24 0" fill="none"/></g><text x="100" y="80" text-anchor="middle" font-size="38" font-family="Klee One,sans-serif" font-weight="600" fill="#F2C14E">残念</text><text x="230" y="134" text-anchor="middle" font-size="22" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">疲</text>`),
  kanji86: svg('A gym poster with an arrow from 過去 on the left to 未来 on the right',
    `<rect width="280" height="160" fill="#F4E3DE"/><g ${O}><rect x="16" y="24" width="248" height="112" rx="6" fill="#FFFDF8"/><path d="M110 80h56l-10-10M166 80l-10 10" fill="none" stroke="${RED}" stroke-width="4"/></g><text x="66" y="92" text-anchor="middle" font-size="32" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">過去</text><text x="214" y="92" text-anchor="middle" font-size="32" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">未来</text>`),
  research: svg('A student with a clipboard counting cars on a street',
    `<rect width="280" height="160" fill="#E7EEF0"/>` + person(70, 46, '#5E8A9A', HAIR_SHORT, 1.0) + `<g ${O}><rect x="96" y="80" width="34" height="44" rx="3" fill="#FFFDF8"/><path d="M104 92h18M104 102h18M104 112h12" fill="none"/><rect x="150" y="104" width="100" height="30" rx="10" fill="${RED}"/><circle cx="172" cy="136" r="9" fill="${INK}"/><circle cx="228" cy="136" r="9" fill="${INK}"/><rect x="170" y="90" width="56" height="18" rx="6" fill="${GLASS}"/></g>`),
  handouts: svg('A neat stack of stapled handouts with a bar chart on the top sheet',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><rect x="96" y="40" width="100" height="110" fill="#FFFDF8" transform="rotate(-4 146 95)"/><rect x="90" y="34" width="100" height="110" fill="#FFFDF8"/><path d="M108 120v-20h14v20M132 120v-40h14v40M156 120v-30h14v30" fill="#9CC4D9"/><path d="M104 52h60M104 62h40" fill="none"/><path d="M180 40l6 6" fill="none" stroke-width="3"/></g>`),
  environment: svg('A green hill with trees, a river and a small recycling bin',
    `<rect width="280" height="160" fill="#DDEFD9"/><g ${O}><path d="M0 120q70-60 140-20t140-10v70h-280z" fill="#7FA487"/><path d="M0 150q60-20 120-6t160-10v26h-280z" fill="#9CC4D9"/><circle cx="60" cy="80" r="18" fill="${LEAF}"/><path d="M60 98v16" fill="none" stroke-width="4"/><circle cx="200" cy="70" r="14" fill="${LEAF}"/><path d="M200 84v14" fill="none" stroke-width="4"/><rect x="236" y="92" width="26" height="30" rx="3" fill="#4C8AB5"/></g><path d="M244 108l5-6l5 6" stroke="#FFFDF8" stroke-width="2" fill="none"/>`),
  goback: svg('A person turning round on the pavement and hurrying back towards a house',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><path d="M20 70l40-30l40 30v70h-80z" fill="#E8D7BF"/><rect x="48" y="100" width="24" height="40" fill="${WOOD}"/><rect x="0" y="140" width="280" height="20" fill="#C9C1B3"/></g>` + person(190, 52, '#F2A7B8', HAIR_BACK, 0.95) + `<path d="M150 70q-20-14-40 0l8-8M110 70l8 6" stroke="${RED}" stroke-width="3" fill="none" stroke-linecap="round"/>`),
  giveback: svg('One person handing a borrowed book back to another',
    `<rect width="280" height="160" fill="#EEF0E2"/>` + person(80, 44, '#5E8A9A', HAIR_SHORT, 1.0) + person(200, 44, '#E0B25C', HAIR_BACK, 1.0) + `<g ${O}><rect x="122" y="82" width="36" height="28" rx="2" fill="${RED}"/><path d="M140 82v28" fill="none"/></g><path d="M126 70q14-10 28 0l-6-6M154 70l-7 4" stroke="${INK}" stroke-width="2" fill="none"/>`),
  dirty: svg('A muddy shirt on a hanger with brown splashes',
    `<rect width="280" height="160" fill="#F4ECDF"/><g ${O}><path d="M140 16v10M118 34q22-18 44 0" fill="none"/><path d="M100 40l40-6l40 6l24 30l-20 12l-10-12v80h-68v-80l-10 12l-20-12z" fill="#FFFDF8"/><circle cx="124" cy="96" r="10" fill="#8A6A45"/><circle cx="156" cy="118" r="7" fill="#8A6A45"/><circle cx="144" cy="74" r="5" fill="#8A6A45"/><circle cx="170" cy="92" r="4" fill="#8A6A45"/></g>`),
  howto: svg('A step-by-step diagram with three numbered boxes joined by arrows',
    `<rect width="280" height="160" fill="#E8EEF0"/><g ${O}><rect x="16" y="50" width="64" height="60" rx="8" fill="#FFFDF8"/><rect x="108" y="50" width="64" height="60" rx="8" fill="#FFFDF8"/><rect x="200" y="50" width="64" height="60" rx="8" fill="#FFFDF8"/><path d="M84 80h18l-6-6M102 80l-6 6M176 80h18l-6-6M194 80l-6 6" fill="none" stroke="${RED}" stroke-width="3"/></g><text x="48" y="90" text-anchor="middle" font-size="28" font-family="Lexend,sans-serif" font-weight="700" fill="${INK}">1</text><text x="140" y="90" text-anchor="middle" font-size="28" font-family="Lexend,sans-serif" font-weight="700" fill="${INK}">2</text><text x="232" y="90" text-anchor="middle" font-size="28" font-family="Lexend,sans-serif" font-weight="700" fill="${INK}">3</text>`),
  kanji87: svg('A report cover reading 調査 資料 with a magnifying glass',
    `<rect width="280" height="160" fill="#E7EEF0"/><g ${O}><rect x="40" y="14" width="130" height="136" fill="#FFFDF8"/><circle cx="214" cy="70" r="28" fill="${GLASS}" stroke-width="5"/><path d="M234 92l24 26" fill="none" stroke-width="8"/></g><text x="105" y="70" text-anchor="middle" font-size="32" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">調査</text><text x="105" y="118" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">資料</text>`),
  kanji88: svg('A library return box marked 返, a U-turn arrow marked 戻 and a muddy boot marked 汚',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><rect x="20" y="40" width="80" height="100" rx="4" fill="#4C8AB5"/><rect x="34" y="56" width="52" height="10" fill="${INK}"/><path d="M130 120v-50q0-24 24-24t24 24v20l-12-12M178 90l12-12" fill="none" stroke="${RED}" stroke-width="5"/><path d="M210 70h30v50h24v20h-54z" fill="#8A6A45"/></g><text x="60" y="118" text-anchor="middle" font-size="32" font-family="Klee One,sans-serif" font-weight="600" fill="#FFFDF8">返</text><text x="154" y="146" text-anchor="middle" font-size="22" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">戻</text><text x="236" y="62" text-anchor="middle" font-size="22" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">汚</text>`),
  kanji89: svg('A window marked 窓 and a poster with a leaf marked 環境',
    `<rect width="280" height="160" fill="#DDEFD9"/><g ${O}><rect x="20" y="20" width="100" height="110" fill="${GLASS}"/><path d="M70 20v110M20 75h100" fill="none" stroke-width="4"/><rect x="150" y="16" width="110" height="128" rx="6" fill="#FFFDF8"/><path d="M205 50q30 0 24 30q-30 0-24-30z" fill="${LEAF}"/></g><text x="70" y="152" text-anchor="middle" font-size="20" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">窓</text><text x="205" y="124" text-anchor="middle" font-size="30" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">環境</text>`),
  rules: svg('A notice board with a numbered list of rules and a pin',
    `<rect width="280" height="160" fill="#E7EEF0"/><g ${O}><rect x="60" y="14" width="160" height="134" rx="4" fill="${WOOD}"/><rect x="74" y="26" width="132" height="110" fill="#FFFDF8"/><circle cx="140" cy="26" r="6" fill="${RED}"/><path d="M102 52h84M102 76h84M102 100h70M102 122h80" fill="none"/></g><text x="88" y="57" font-size="14" font-family="Lexend,sans-serif" font-weight="700" fill="${INK}">1</text><text x="88" y="81" font-size="14" font-family="Lexend,sans-serif" font-weight="700" fill="${INK}">2</text><text x="88" y="105" font-size="14" font-family="Lexend,sans-serif" font-weight="700" fill="${INK}">3</text><text x="88" y="127" font-size="14" font-family="Lexend,sans-serif" font-weight="700" fill="${INK}">4</text>`),
  senior: svg('An experienced colleague showing a younger one something on a laptop',
    `<rect width="280" height="160" fill="#F4EBDD"/>` + person(90, 40, '#3E5A8A', HAIR_BACK, 1.05) + person(190, 50, '#9CC4D9', HAIR_SHORT, 0.9) + `<g ${O}><rect x="110" y="110" width="70" height="40" rx="3" fill="${SLATE}"/><rect x="116" y="114" width="58" height="30" fill="${GLASS}"/><rect x="40" y="148" width="200" height="8" fill="${WOOD}"/></g>`),
  follow: svg('A line of ducklings following their mother along a path',
    `<rect width="280" height="160" fill="#DDEFD9"/><g ${O}><path d="M0 120h280v40h-280z" fill="#C9C1B3"/><ellipse cx="220" cy="100" rx="30" ry="20" fill="#FFFDF8"/><circle cx="246" cy="78" r="12" fill="#FFFDF8"/><path d="M256 78l12 4l-12 4z" fill="#E8833A"/><ellipse cx="150" cy="110" rx="14" ry="10" fill="#F2C14E"/><circle cx="162" cy="100" r="7" fill="#F2C14E"/><ellipse cx="100" cy="110" rx="14" ry="10" fill="#F2C14E"/><circle cx="112" cy="100" r="7" fill="#F2C14E"/><ellipse cx="50" cy="110" rx="14" ry="10" fill="#F2C14E"/><circle cx="62" cy="100" r="7" fill="#F2C14E"/></g><circle cx="250" cy="76" r="2" fill="${INK}"/><circle cx="165" cy="99" r="1.5" fill="${INK}"/><circle cx="115" cy="99" r="1.5" fill="${INK}"/><circle cx="65" cy="99" r="1.5" fill="${INK}"/>`),
  skill: svg('Hands at a potter’s wheel shaping a bowl',
    `<rect width="280" height="160" fill="#F4E3DE"/><g ${O}><ellipse cx="140" cy="136" rx="90" ry="14" fill="${SLATE}"/><path d="M100 128q-6-50 40-50t40 50z" fill="#C98A5A"/><ellipse cx="140" cy="80" rx="30" ry="6" fill="#A86B42"/><path d="M60 70q20 0 40 30l-6 8q-20-20-40-24z" fill="#F1CFAE"/><path d="M220 70q-20 0-40 30l6 8q20-20 40-24z" fill="#F1CFAE"/></g>`),
  getused: svg('A person sitting comfortably at a desk with a mug, a calendar showing many days crossed off',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><rect x="170" y="16" width="90" height="70" rx="4" fill="#FFFDF8"/><path d="M170 32h90" fill="none"/><path d="M180 42l8 8M188 42l-8 8M200 42l8 8M208 42l-8 8M220 42l8 8M228 42l-8 8M240 42l8 8M248 42l-8 8M180 62l8 8M188 62l-8 8M200 62l8 8M208 62l-8 8" fill="none" stroke="${RED}"/><rect x="20" y="130" width="200" height="10" fill="${WOOD}"/><rect x="150" y="110" width="18" height="20" rx="3" fill="#F2C14E"/></g>` + person(90, 56, '#7FA487', HAIR_SHORT, 0.95)),
  hometown: svg('A small country town with a river, rice fields and mountains behind',
    `<rect width="280" height="160" fill="#F8E7C9"/><g ${O}><path d="M0 80l60-40l50 30l60-50l110 60v80h-280z" fill="#8AAE7A"/><rect x="0" y="100" width="280" height="60" fill="#B9C98A"/><path d="M0 134q70-10 140 0t140 0v10q-70 10-140 0t-140 0z" fill="#9CC4D9"/><path d="M60 100l20-16l20 16v18h-40z" fill="#E8D7BF"/><path d="M180 96l22-18l22 18v22h-44z" fill="#E8D7BF"/><path d="M58 100l22-18l22 18M178 96l24-20l24 20" fill="none" stroke="${RED}" stroke-width="4"/></g>`),
  kanji90: svg('A staff handbook reading 会社の規則 and an arrow marked 従',
    `<rect width="280" height="160" fill="#E7EEF0"/><g ${O}><rect x="30" y="16" width="130" height="134" rx="4" fill="#3E5A8A"/><rect x="44" y="40" width="102" height="60" fill="#FFFDF8"/><path d="M190 80h60l-12-12M250 80l-12 12" fill="none" stroke="${RED}" stroke-width="5"/></g><text x="95" y="66" text-anchor="middle" font-size="18" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">会社の</text><text x="95" y="92" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">規則</text><text x="220" y="120" text-anchor="middle" font-size="28" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">従</text>`),
  kanji91: svg('A training poster reading 技術 with a wrench, and a well-worn shoe marked 慣',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><rect x="20" y="16" width="140" height="128" rx="6" fill="#FFFDF8"/><path d="M60 112l40-40M96 64a12 12 0 1 1 12 12" fill="none" stroke="${SLATE}" stroke-width="7"/><path d="M190 110q0-30 30-30h20v40h-50z" fill="${WOOD}"/></g><text x="90" y="56" text-anchor="middle" font-size="30" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">技術</text><text x="222" y="62" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">慣</text>`),
  kanji92: svg('A station poster reading 懐かしい故郷へ above a small village',
    `<rect width="280" height="160" fill="#F8E7C9"/><g ${O}><rect x="20" y="10" width="240" height="140" rx="6" fill="#FFFDF8"/><path d="M30 140l50-40l40 26l50-40l80 54z" fill="#8AAE7A"/><path d="M110 132l14-12l14 12v8h-28z" fill="#E8D7BF"/></g><text x="140" y="52" text-anchor="middle" font-size="28" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">懐かしい故郷へ</text>`),
  sightseeing: svg('A tourist with a camera and a map in front of a temple gate',
    `<rect width="280" height="160" fill="#F8E7C9"/><g ${O}><path d="M150 40h120M160 30h100l-6 10h-88z" fill="${RED}"/><path d="M172 40v110M248 40v110" fill="none" stroke="${RED}" stroke-width="8"/><path d="M164 56h92" fill="none" stroke="${RED}" stroke-width="5"/></g>` + person(80, 50, '#5E8A9A', HAIR_SHORT, 1.0) + `<g ${O}><rect x="96" y="92" width="26" height="18" rx="3" fill="${INK}"/><circle cx="109" cy="101" r="5" fill="${GLASS}"/></g>`),
  history: svg('An old scroll unrolled beside a stone lantern',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><rect x="30" y="40" width="140" height="90" fill="#F2E2C0"/><rect x="22" y="34" width="12" height="102" rx="6" fill="${WOOD}"/><rect x="166" y="34" width="12" height="102" rx="6" fill="${WOOD}"/><path d="M60 60v50M84 60v50M108 60v50M132 60v50" fill="none" stroke="#9A8A70" stroke-dasharray="6 5"/><path d="M210 50h40l-6 14h-28z" fill="#B7B0A3"/><rect x="216" y="64" width="28" height="24" fill="#D6D0C4"/><path d="M206 88h48v8h-48zM222 96h16v40h-16zM208 136h44v8h-44z" fill="#B7B0A3"/></g>`),
  international: svg('Many small flags on strings above a busy street',
    `<rect width="280" height="160" fill="#E7EEF0"/><path d="M0 20q140 40 280 0" stroke="${INK}" stroke-width="2" fill="none"/><g ${O}><path d="M30 26v20l14-8z" fill="#D9433B"/><path d="M70 34v20l14-8z" fill="#3E5A8A"/><path d="M110 38v20l14-8z" fill="#F2C14E"/><path d="M150 38v20l14-8z" fill="#7FA487"/><path d="M190 36v20l14-8z" fill="#FFFDF8"/><path d="M230 30v20l14-8z" fill="#E8833A"/></g>` + person(60, 80, '#F2A7B8', HAIR_BACK, 0.8) + person(140, 80, '#5E8A9A', HAIR_SHORT, 0.8) + person(220, 80, '#E0B25C', HAIR_SHORT, 0.8)),
  economy: svg('A line chart going up with coins stacked beside it',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><path d="M30 20v120h160" fill="none" stroke-width="3"/><path d="M40 120l30-20l30 10l30-40l40-30" fill="none" stroke="${LEAF}" stroke-width="5"/><ellipse cx="230" cy="132" rx="22" ry="7" fill="#F2C14E"/><ellipse cx="230" cy="122" rx="22" ry="7" fill="#F2C14E"/><ellipse cx="230" cy="112" rx="22" ry="7" fill="#F2C14E"/><ellipse cx="230" cy="102" rx="22" ry="7" fill="#F2C14E"/></g>`),
  politics: svg('A parliament building with a dome and a flag',
    `<rect width="280" height="160" fill="#E7EEF0"/><g ${O}><rect x="40" y="80" width="200" height="60" fill="#E8E6E0"/><path d="M110 80v-24h60v24" fill="#E8E6E0"/><path d="M120 56l20-26l20 26z" fill="#D6D0C4"/><path d="M140 30v-18" fill="none"/><path d="M140 12h18v10h-18z" fill="${RED}"/><path d="M60 92v40M84 92v40M108 92v40M172 92v40M196 92v40M220 92v40" fill="none" stroke-width="4"/><rect x="30" y="140" width="220" height="10" fill="#B7B0A3"/></g>`),
  machine: svg('A shiny coffee machine with many buttons and a small cup',
    `<rect width="280" height="160" fill="#F4E3DE"/><g ${O}><rect x="80" y="14" width="120" height="132" rx="10" fill="${SLATE}"/><rect x="94" y="28" width="92" height="30" rx="4" fill="${GLASS}"/><circle cx="104" cy="74" r="6" fill="${RED}"/><circle cx="124" cy="74" r="6" fill="#F2C14E"/><circle cx="144" cy="74" r="6" fill="#7FA487"/><circle cx="164" cy="74" r="6" fill="#9CC4D9"/><rect x="100" y="90" width="80" height="44" fill="#3A3F52"/><path d="M128 112h24v18h-24z" fill="#FFFDF8"/></g>`),
  limit: svg('A road sign showing a limit, beside a sign with a crossed-out number',
    `<rect width="280" height="160" fill="#E8EEF0"/><g ${O}><path d="M140 100v56" fill="none" stroke-width="5"/><circle cx="140" cy="62" r="44" fill="#FFFDF8" stroke="${RED}" stroke-width="10"/></g><text x="140" y="78" text-anchor="middle" font-size="40" font-family="Lexend,sans-serif" font-weight="700" fill="${INK}">40</text>`),
  kanji93: svg('A museum sign reading 日本の歴史 with a camera marked 観',
    `<rect width="280" height="160" fill="#F8E7C9"/><g ${O}><rect x="20" y="20" width="150" height="80" rx="6" fill="${WOOD}"/><rect x="34" y="34" width="122" height="52" fill="#F2E2C0"/><path d="M60 100v50M130 100v50" fill="none" stroke-width="5"/><rect x="196" y="70" width="64" height="44" rx="6" fill="${INK}"/><circle cx="228" cy="92" r="14" fill="${GLASS}"/></g><text x="95" y="68" text-anchor="middle" font-size="22" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">日本の歴史</text><text x="228" y="140" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">観</text>`),
  kanji94: svg('A newspaper front page with the headlines 経済 and 政治 and a globe marked 国際',
    `<rect width="280" height="160" fill="#E7EEF0"/><g ${O}><rect x="20" y="14" width="150" height="132" fill="#FFFDF8"/><path d="M34 86h120M34 98h120M34 110h90M34 122h110" fill="none"/><circle cx="222" cy="70" r="36" fill="#9CC4D9"/><path d="M200 50q20 10 10 30q20 10 30-6" fill="#7FA487"/></g><text x="95" y="46" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">経済</text><text x="95" y="76" text-anchor="middle" font-size="22" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">政治</text><text x="222" y="136" text-anchor="middle" font-size="22" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">国際</text>`),
  kanji95: svg('A café board reading 本日限り beside a machine marked 機械',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><path d="M30 140l20-120h80l20 120" fill="#3A4A3E"/><rect x="180" y="40" width="80" height="100" rx="8" fill="${SLATE}"/><circle cx="200" cy="60" r="5" fill="${RED}"/><circle cx="216" cy="60" r="5" fill="#F2C14E"/></g><text x="90" y="80" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="600" fill="#FFFDF8">本日限り</text><text x="220" y="112" text-anchor="middle" font-size="22" font-family="Klee One,sans-serif" font-weight="600" fill="#FFFDF8">機械</text>`),
  spark: svg('A lit match with a bright spark, starting a small flame',
    `<rect width="280" height="160" fill="#3A3F52"/><g ${O}><path d="M80 140l90-90" fill="none" stroke="#E8D7BF" stroke-width="8"/><circle cx="176" cy="44" r="10" fill="${RED}"/><path d="M182 20q14 14 4 30q-10-8-4-30z" fill="#F2C14E"/></g><path d="M200 20l10-8M206 40l14 0M196 6l2-10" stroke="#F2C14E" stroke-width="3" stroke-linecap="round"/>`),
  citylights: svg('A night view of a town with many lit windows seen from a window',
    `<rect width="280" height="160" fill="#1E2130"/><g ${O}><rect x="20" y="70" width="40" height="90" fill="#3A3F52"/><rect x="70" y="50" width="50" height="110" fill="#3A3F52"/><rect x="130" y="80" width="40" height="80" fill="#3A3F52"/><rect x="180" y="40" width="44" height="120" fill="#3A3F52"/><rect x="232" y="90" width="40" height="70" fill="#3A3F52"/></g><g fill="#F2C14E"><rect x="28" y="80" width="8" height="8"/><rect x="44" y="96" width="8" height="8"/><rect x="80" y="62" width="8" height="8"/><rect x="98" y="80" width="8" height="8"/><rect x="80" y="104" width="8" height="8"/><rect x="140" y="92" width="8" height="8"/><rect x="190" y="52" width="8" height="8"/><rect x="206" y="70" width="8" height="8"/><rect x="190" y="96" width="8" height="8"/><rect x="242" y="102" width="8" height="8"/></g><circle cx="240" cy="24" r="10" fill="#FFF7E8"/>`),
  guitar: svg('An acoustic guitar leaning on a chair beside a music stand',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><path d="M150 40l40-30l8 8l-30 40" fill="${WOOD}"/><circle cx="130" cy="96" r="26" fill="#D9A15A"/><circle cx="108" cy="122" r="32" fill="#D9A15A"/><circle cx="122" cy="106" r="9" fill="${INK}"/><path d="M98 132l64-80" fill="none"/><path d="M220 40h40v30h-40zM240 70v80M226 150h28" fill="none" stroke-width="3"/></g>`),
  adding: svg('A big plus sign between a stack of papers and one more sheet being added',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><rect x="30" y="50" width="70" height="80" fill="#FFFDF8"/><rect x="36" y="44" width="70" height="80" fill="#FFFDF8"/><rect x="180" y="44" width="70" height="80" fill="#FFF7E8"/></g><path d="M140 66v44M118 88h44" stroke="${RED}" stroke-width="10" stroke-linecap="round"/>`),
  switchoff: svg('A finger pressing a light switch, the bulb above going dark',
    `<rect width="280" height="160" fill="#D9DCE2"/><g ${O}><rect x="160" y="50" width="60" height="90" rx="8" fill="#FFFDF8"/><rect x="178" y="80" width="24" height="34" rx="4" fill="#E8E6E0"/><path d="M178 112l24-14" fill="none"/><path d="M110 100q30-10 60 0l-4 10q-26-6-54 0z" fill="#F1CFAE"/><circle cx="80" cy="44" r="22" fill="#B7B0A3"/><rect x="72" y="64" width="16" height="12" fill="${SLATE}"/></g>`),
  kanji96: svg('A station sign reading 京都 and a street sign reading 町',
    `<rect width="280" height="160" fill="#E7EEF0"/><g ${O}><rect x="20" y="30" width="150" height="70" rx="6" fill="#FFFDF8"/><path d="M40 100v50M150 100v50" fill="none" stroke-width="5"/><path d="M20 84h150" fill="none" stroke="#7FA487" stroke-width="6"/><rect x="200" y="40" width="60" height="40" rx="4" fill="#3E5A8A"/><path d="M230 80v70" fill="none" stroke-width="4"/></g><text x="95" y="72" text-anchor="middle" font-size="34" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">京都</text><text x="230" y="70" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="600" fill="#FFFDF8">町</text>`),
  kanji97: svg('A door marked 引, a house with a heart marked 帰, and a lamp marked 光',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><rect x="20" y="20" width="80" height="130" fill="${WOOD}"/><rect x="30" y="44" width="60" height="30" fill="#FFFDF8"/><circle cx="88" cy="96" r="4" fill="#F2C14E"/><path d="M120 90l36-30l36 30v50h-72z" fill="#E8D7BF"/><circle cx="240" cy="70" r="20" fill="#F2C14E"/><path d="M240 90v40M226 130h28" fill="none" stroke-width="4"/></g><text x="60" y="68" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">引</text><text x="156" y="126" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">帰</text><text x="240" y="152" text-anchor="middle" font-size="20" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">光</text>`),
  kanji98: svg('A note reading 音を消して, a guitar pick marked 練 and a plus marked 加',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><rect x="20" y="24" width="150" height="110" fill="#FFF7E8" transform="rotate(-3 95 79)"/><path d="M200 40q30 0 30 30t-30 40q-30-10-30-40t30-30z" fill="${RED}"/></g><path d="M232 130v20M222 140h20" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><text x="95" y="76" text-anchor="middle" font-size="20" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">音を</text><text x="95" y="104" text-anchor="middle" font-size="20" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">消して</text><text x="200" y="82" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="600" fill="#FFFDF8">練</text><text x="258" y="148" text-anchor="middle" font-size="18" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">加</text>`),
  responsibility: svg('A person carrying a heavy stack of folders with both arms',
    `<rect width="280" height="160" fill="#EEF0E2"/>` + person(140, 56, '#3E5A8A', HAIR_SHORT, 1.0) + `<g ${O}><rect x="112" y="20" width="56" height="12" fill="#F2C14E"/><rect x="108" y="32" width="64" height="12" fill="#9CC4D9"/><rect x="112" y="44" width="56" height="12" fill="${RED}"/></g>`),
  info: svg('A board covered in notes, charts and a big letter i',
    `<rect width="280" height="160" fill="#E7EEF0"/><g ${O}><rect x="30" y="20" width="220" height="120" rx="6" fill="#FFFDF8"/><circle cx="80" cy="80" r="30" fill="#4C8AB5"/><rect x="130" y="40" width="40" height="30" fill="#F2C14E"/><rect x="180" y="40" width="50" height="30" fill="#F2A7B8"/><path d="M136 100h90M136 116h70" fill="none"/></g><text x="80" y="96" text-anchor="middle" font-size="42" font-family="Lexend,sans-serif" font-weight="700" fill="#FFFDF8">i</text>`),
  cramped: svg('A person squeezed into a tiny room with a bed filling most of it',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><rect x="70" y="20" width="140" height="130" fill="#FFF7E8" stroke-width="4"/><rect x="76" y="96" width="128" height="50" fill="#9CC4D9"/><rect x="80" y="86" width="40" height="16" rx="6" fill="#FFFDF8"/></g>` + person(170, 30, '#E0B25C', HAIR_BACK, 0.75)),
  mood: svg('A smiling sun peeking out from behind a cloud',
    `<rect width="280" height="160" fill="#DDEFF7"/><g ${O}><circle cx="170" cy="70" r="40" fill="#F2C14E"/><path d="M60 120q0-30 30-30q10-26 40-20q24-6 34 20q30 0 30 30z" fill="#FFFDF8"/></g>`),
  commute: svg('A person cycling to work past a row of houses',
    `<rect width="280" height="160" fill="#E7EEF0"/><g ${O}><path d="M10 80l20-16l20 16v40h-40zM60 80l20-16l20 16v40h-40z" fill="#E8D7BF"/><rect x="0" y="120" width="280" height="40" fill="#C9C1B3"/><circle cx="160" cy="124" r="18" fill="none" stroke-width="4"/><circle cx="230" cy="124" r="18" fill="none" stroke-width="4"/><path d="M160 124l24-30h34l12 30M184 94l-4-10" fill="none" stroke="${RED}" stroke-width="4"/></g>` + person(196, 30, '#7FA487', HAIR_BACK, 0.8)),
  manager: svg('A manager in a suit standing by a large desk with a nameplate',
    `<rect width="280" height="160" fill="#F4EBDD"/>` + person(140, 30, '#2D3340', HAIR_SHORT, 1.1) + `<g ${O}><rect x="40" y="110" width="200" height="40" fill="${WOOD}"/><path d="M110 104h60l6 8h-72z" fill="#F2C14E"/></g>`),
  kanji99: svg('A sticky note reading 仕事は明日 on a laptop, with a saw marked 作',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><rect x="30" y="30" width="140" height="90" rx="6" fill="${SLATE}"/><rect x="40" y="40" width="120" height="70" fill="${GLASS}"/><rect x="20" y="120" width="160" height="10" fill="#B7B0A3"/><rect x="60" y="50" width="80" height="50" fill="#F2C14E" transform="rotate(-4 100 75)"/><path d="M200 120l60-60l10 10l-60 60z" fill="#D6D0C4"/></g><text x="100" y="72" text-anchor="middle" font-size="18" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">仕事は</text><text x="100" y="94" text-anchor="middle" font-size="18" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">明日</text><text x="236" y="140" text-anchor="middle" font-size="22" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">作</text>`),
  kanji100: svg('A phone screen reading 部屋に着いた with a key',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><rect x="90" y="10" width="100" height="140" rx="14" fill="${INK}"/><rect x="98" y="24" width="84" height="110" rx="4" fill="#FFFDF8"/><rect x="106" y="60" width="68" height="36" rx="10" fill="#7FA487"/><circle cx="226" cy="90" r="14" fill="#F2C14E"/><path d="M226 104v30M226 120h10M226 130h8" fill="none" stroke-width="4"/></g><text x="140" y="76" text-anchor="middle" font-size="14" font-family="Klee One,sans-serif" font-weight="600" fill="#FFFDF8">部屋に</text><text x="140" y="92" text-anchor="middle" font-size="14" font-family="Klee One,sans-serif" font-weight="600" fill="#FFFDF8">着いた</text>`),
  kanji101: svg('A library sign reading 静かに, a sun marked 暑 and a cloud marked 夢',
    `<rect width="280" height="160" fill="#E8EEF0"/><g ${O}><rect x="20" y="40" width="110" height="60" rx="6" fill="#FFFDF8"/><circle cx="180" cy="50" r="24" fill="#F2C14E"/><path d="M190 120q0-20 20-20q10-16 30-10q20 0 20 20q14 4 10 18h-80z" fill="#E4DDF2"/></g><text x="75" y="80" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">静かに</text><text x="180" y="58" text-anchor="middle" font-size="22" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">暑</text><text x="232" y="124" text-anchor="middle" font-size="20" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">夢</text>`),
  knowitall: svg('A person with folded arms and a smug look, next to a puzzled person',
    `<rect width="280" height="160" fill="#F4EBDD"/>` + person(90, 40, '#7FA487', HAIR_SHORT, 0.95) + person(190, 40, '#3E5A8A', HAIR_SHORT, 0.95) + `<g ${O}><path d="M214 30q10-14 22-4" fill="none"/></g><text x="230" y="28" font-size="22" font-family="Lexend,sans-serif" font-weight="700" fill="${RED}">?</text>`),
  presentation: svg('A person presenting a bar chart on a big screen to a small audience',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><rect x="110" y="14" width="150" height="90" rx="4" fill="#FFFDF8"/><rect x="130" y="70" width="18" height="24" fill="#4C8AB5"/><rect x="160" y="52" width="18" height="42" fill="#F2C14E"/><rect x="190" y="34" width="18" height="60" fill="${RED}"/><circle cx="140" cy="146" r="12" fill="#C9A27A"/><circle cx="180" cy="146" r="12" fill="#5B4636"/><circle cx="220" cy="146" r="12" fill="#E0B25C"/></g>` + person(60, 36, '#2D3340', HAIR_SHORT, 1.0)),
  exhibition: svg('A gallery wall with three framed paintings and a visitor looking at them',
    `<rect width="280" height="160" fill="#F7F3EA"/><g ${O}><rect x="20" y="24" width="60" height="70" fill="#9CC4D9"/><path d="M20 80l20-20l20 16l20-24v42h-60z" fill="#7FA487"/><rect x="110" y="20" width="60" height="50" fill="#F2A7B8"/><circle cx="140" cy="45" r="14" fill="#F2C14E"/><rect x="200" y="24" width="60" height="70" fill="#E4DDF2"/><path d="M210 80q20-40 40 0" fill="none" stroke="${RED}" stroke-width="4"/><rect x="0" y="140" width="280" height="20" fill="${WOOD}"/></g>` + person(140, 72, '#3E5A8A', HAIR_BACK, 0.6)),
  artwork: svg('A painting on an easel with a palette and brush beside it',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><path d="M110 150l30-140l30 140M140 10v140" fill="none" stroke="${WOOD}" stroke-width="5"/><rect x="90" y="30" width="100" height="80" fill="#FFFDF8"/><circle cx="120" cy="60" r="14" fill="#F2C14E"/><path d="M90 100q30-30 50-10t50-20v40h-100z" fill="#7FA487"/><ellipse cx="230" cy="120" rx="34" ry="22" fill="#E8D7BF"/><circle cx="218" cy="112" r="5" fill="${RED}"/><circle cx="234" cy="108" r="5" fill="#4C8AB5"/><circle cx="246" cy="120" r="5" fill="#F2C14E"/></g>`),
  messy: svg('A room strewn with bags of rubbish, cans and paper',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><rect x="0" y="120" width="280" height="40" fill="#E8D7BF"/><path d="M40 130q-10-40 20-50q30 10 20 50z" fill="#5E6B78"/><path d="M200 132q-14-36 22-44q30 12 18 44z" fill="#5E6B78"/><rect x="110" y="120" width="16" height="22" rx="3" fill="${RED}" transform="rotate(70 118 131)"/><rect x="140" y="128" width="30" height="20" fill="#FFFDF8" transform="rotate(-12 155 138)"/><rect x="90" y="140" width="22" height="14" fill="#F2C14E"/></g>`),
  lowbar: svg('A high-jump bar set very low with an arrow pointing down',
    `<rect width="280" height="160" fill="#E7EEF0"/><g ${O}><rect x="60" y="40" width="10" height="110" fill="#B7B0A3"/><rect x="210" y="40" width="10" height="110" fill="#B7B0A3"/><rect x="70" y="124" width="140" height="8" fill="${RED}"/><rect x="0" y="150" width="280" height="10" fill="#7FA487"/><path d="M140 40v50M126 76l14 16l14-16" fill="none" stroke-width="5"/></g>`),
  kanji102: svg('A presentation screen titled 発表 and a speech bubble reading 知らない',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><rect x="20" y="20" width="150" height="100" rx="4" fill="#FFFDF8"/><rect x="40" y="76" width="16" height="30" fill="#4C8AB5"/><rect x="66" y="64" width="16" height="42" fill="#F2C14E"/><path d="M190 40h76v50h-50l-14 14v-14h-12z" fill="#FFFDF8"/></g><text x="95" y="56" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">発表</text><text x="228" y="72" text-anchor="middle" font-size="17" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">知らない</text>`),
  kanji103: svg('A gallery label reading 作品 3番 next to a small framed picture',
    `<rect width="280" height="160" fill="#F7F3EA"/><g ${O}><rect x="30" y="20" width="100" height="110" fill="#9CC4D9"/><circle cx="80" cy="60" r="18" fill="#F2C14E"/><path d="M30 110l30-30l30 20l40-30v60h-100z" fill="#7FA487"/><rect x="160" y="60" width="100" height="56" rx="4" fill="#FFFDF8"/></g><text x="210" y="84" text-anchor="middle" font-size="18" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">作品</text><text x="210" y="106" text-anchor="middle" font-size="18" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">3番</text>`),
  kanji104: svg('A repair shop sign reading 直します, a low stool marked 低 and a warm stove marked 暖',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><rect x="20" y="20" width="140" height="44" rx="6" fill="#FFFDF8"/><rect x="30" y="120" width="60" height="10" fill="${WOOD}"/><path d="M36 130v20M84 130v20" fill="none" stroke-width="4"/><rect x="190" y="70" width="60" height="70" rx="8" fill="${RED}"/><path d="M205 64q5-12 0-20M220 64q5-12 0-20M235 64q5-12 0-20" fill="none" stroke="#F2C14E" stroke-width="4"/></g><text x="90" y="50" text-anchor="middle" font-size="22" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">直します</text><text x="60" y="110" text-anchor="middle" font-size="22" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">低</text><text x="220" y="115" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="600" fill="#FFFDF8">暖</text>`),
  marathon: svg('A runner with a race number crossing a finish line ribbon',
    `<rect width="280" height="160" fill="#E7EEF0"/><g ${O}><rect x="0" y="130" width="280" height="30" fill="#C9C1B3"/><rect x="30" y="30" width="8" height="110" fill="#B7B0A3"/><rect x="242" y="30" width="8" height="110" fill="#B7B0A3"/><path d="M38 70q102 20 204 0" fill="none" stroke="${RED}" stroke-width="5"/></g>` + person(140, 34, '#F2C14E', HAIR_SHORT, 0.95) + `<g ${O}><rect x="128" y="90" width="24" height="16" fill="#FFFDF8"/></g><text x="140" y="103" text-anchor="middle" font-size="11" font-family="Lexend,sans-serif" font-weight="700" fill="${INK}">42</text>`),
  lottery: svg('A lottery ticket with stars and coins bursting out of it',
    `<rect width="280" height="160" fill="#FFF4D6"/><g ${O}><rect x="70" y="50" width="140" height="70" rx="6" fill="#FFFDF8"/><circle cx="100" cy="85" r="14" fill="#F2C14E"/><circle cx="140" cy="85" r="14" fill="#F2C14E"/><circle cx="180" cy="85" r="14" fill="#F2C14E"/><path d="M40 30l6 12l12 2l-9 8l2 12l-11-6l-11 6l2-12l-9-8l12-2z" fill="${RED}"/><path d="M240 120l5 10l10 2l-7 7l2 10l-10-5l-10 5l2-10l-7-7l10-2z" fill="#4C8AB5"/></g>`),
  rainyseason: svg('Hydrangeas in heavy rain under a grey sky',
    `<rect width="280" height="160" fill="#D6DEE6"/><g ${O}><path d="M40 40q20-24 50-10q30-20 50 6q40-6 40 20h-140z" fill="#B7BFC9"/><circle cx="80" cy="120" r="22" fill="#9C8CD0"/><circle cx="120" cy="126" r="18" fill="#7FA6D9"/><circle cx="200" cy="120" r="22" fill="#C79CD0"/><path d="M70 150v-10M200 150v-10" fill="none" stroke="#5E8C5E" stroke-width="5"/></g><g stroke="#4C8AB5" stroke-width="3" stroke-linecap="round"><path d="M50 70l-4 12M100 64l-4 12M150 72l-4 12M200 66l-4 12M240 76l-4 12M120 92l-4 12M230 40l-4 12"/></g>`),
  lasttrain: svg('A train pulling away from an empty platform at night under a clock showing midnight',
    `<rect width="280" height="160" fill="#2D3340"/><g ${O}><rect x="0" y="120" width="280" height="40" fill="#5E6B78"/><rect x="150" y="70" width="140" height="50" rx="10" fill="#9CC4D9"/><rect x="164" y="80" width="24" height="18" fill="#F2C14E"/><rect x="200" y="80" width="24" height="18" fill="#F2C14E"/><circle cx="70" cy="40" r="22" fill="#FFFDF8"/><path d="M70 40v-14" fill="none" stroke-width="4"/></g>` + person(70, 70, '#F2A7B8', HAIR_BACK, 0.6)),
  nature: svg('Green mountains, a river and trees under a bright sky',
    `<rect width="280" height="160" fill="#DDEFF7"/><g ${O}><path d="M0 120l70-80l60 60l50-50l100 70v40h-280z" fill="#7FA487"/><path d="M0 140q70-20 140 0t140 0v20h-280z" fill="#9CC4D9"/><circle cx="230" cy="30" r="16" fill="#F2C14E"/><path d="M40 130l10-26l10 26z" fill="#4F7A57"/></g>`),
  beginner: svg('A green beginner badge shaped like a leaf next to a thin book',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><path d="M80 40l40 20v60l-40-20z" fill="#F2C14E"/><path d="M80 40l-40 20v60l40-20z" fill="#7FA487"/><rect x="160" y="40" width="70" height="90" rx="4" fill="#9CC4D9"/><rect x="172" y="56" width="46" height="10" fill="#FFFDF8"/></g>`),
  kanji105: svg('A day planner with three boxes marked 朝, 昼 and 夜 and a sun, a bowl and a moon',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><rect x="20" y="30" width="70" height="100" rx="6" fill="#FFF4D6"/><rect x="105" y="30" width="70" height="100" rx="6" fill="#FFFDF8"/><rect x="190" y="30" width="70" height="100" rx="6" fill="#3E4A66"/><circle cx="55" cy="96" r="14" fill="#F2C14E"/><path d="M124 92h32q0 22-16 22t-16-22z" fill="${RED}"/><path d="M232 84a14 14 0 1 0 6 22a11 11 0 1 1-6-22z" fill="#F2C14E"/></g><text x="55" y="62" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">朝</text><text x="140" y="62" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">昼</text><text x="225" y="62" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="600" fill="#FFFDF8">夜</text>`),
  kanji106: svg('Three cards showing an eye marked 目, an ear marked 耳 and a hand marked 手',
    `<rect width="280" height="160" fill="#E8EEF0"/><g ${O}><rect x="20" y="30" width="70" height="100" rx="6" fill="#FFFDF8"/><rect x="105" y="30" width="70" height="100" rx="6" fill="#FFFDF8"/><rect x="190" y="30" width="70" height="100" rx="6" fill="#FFFDF8"/><path d="M36 100q19-18 38 0q-19 18-38 0z" fill="#FFFDF8"/><circle cx="55" cy="100" r="6" fill="${INK}"/><path d="M132 86q16-10 18 12q0 16-12 18" fill="#F2C9A5"/><path d="M212 116v-24M220 114v-30M228 114v-28M236 116v-20M206 118q14 12 34 0" fill="none" stroke-width="5"/></g><text x="55" y="64" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">目</text><text x="140" y="64" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">耳</text><text x="225" y="64" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">手</text>`),
  kanji107: svg('A tour guide’s note reading 朝早く and 少し, with a flexed arm marked 力',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><rect x="20" y="24" width="140" height="110" rx="6" fill="#FFFDF8"/><path d="M200 120v-40q0-20 20-20q24 0 24 24q-8 10-20 8" fill="#F2C9A5"/></g><text x="90" y="66" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">朝早く</text><text x="90" y="106" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">少し</text><text x="226" y="150" text-anchor="middle" font-size="22" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">力</text>`),
  fresh: svg('A loaf of bread with steam rising from it on a wooden board',
    `<rect width="280" height="160" fill="#FFF4D6"/><g ${O}><rect x="40" y="110" width="200" height="20" rx="6" fill="${WOOD}"/><path d="M70 110q0-50 70-50t70 50z" fill="#E0B25C"/><path d="M100 80l10 20M140 72l0 24M180 80l-10 20" fill="none"/><path d="M110 50q-8-10 0-20t0-20M140 46q-8-10 0-20t0-20M170 50q-8-10 0-20t0-20" fill="none" stroke="#B7B0A3"/></g>`),
  scale: svg('A person looking down worriedly at a bathroom scale',
    `<rect width="280" height="160" fill="#E8EEF0"/><g ${O}><rect x="96" y="128" width="88" height="20" rx="6" fill="#FFFDF8"/><rect x="128" y="132" width="24" height="10" fill="#9CC4D9"/></g>` + person(140, 24, '#3E5A8A', HAIR_SHORT, 0.95)),
  contest: svg('Two football teams in red and blue facing each other across a ball',
    `<rect width="280" height="160" fill="#7FA487"/><g ${O}><path d="M140 0v160" fill="none" stroke="#FFFDF8" stroke-width="4"/><circle cx="140" cy="130" r="12" fill="#FFFDF8"/></g>` + person(70, 40, RED, HAIR_SHORT, 0.85) + person(210, 40, '#4C8AB5', HAIR_BACK, 0.85)),
  pricecheck: svg('A price tag with a yen sign hanging from a string',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><path d="M90 50h80l30 30l-30 30h-80z" fill="#F2C14E"/><circle cx="184" cy="80" r="6" fill="#FFFDF8"/><path d="M190 80q30-30 60-10" fill="none"/></g><text x="130" y="94" text-anchor="middle" font-size="36" font-family="Lexend,sans-serif" font-weight="700" fill="${INK}">¥</text>`),
  speciality: svg('An okonomiyaki sizzling on a hot plate with sauce and flakes on top',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><rect x="30" y="100" width="220" height="40" rx="6" fill="#5E6B78"/><ellipse cx="140" cy="96" rx="80" ry="22" fill="#C98A4B"/><path d="M80 92q20-10 40 0t40 0t40 0" fill="none" stroke="#5B3A22" stroke-width="5"/><path d="M110 86l6-4M150 84l6-4M180 90l6-4" fill="none" stroke="#F2A7B8"/></g>`),
  injection: svg('A doctor holding up a small syringe while a patient looks away',
    `<rect width="280" height="160" fill="#E7EEF0"/>` + person(80, 40, '#FFFDF8', HAIR_SHORT, 0.95) + person(200, 40, '#F2A7B8', HAIR_BACK, 0.9) + `<g ${O}><rect x="120" y="60" width="40" height="10" rx="3" fill="#9CC4D9"/><path d="M160 65h14M116 65h-6" fill="none"/></g>`),
  kanji108: svg('A shop door with a sign reading 開 and a bag held in a hand, marked 持',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><rect x="30" y="20" width="120" height="130" fill="#9CC4D9"/><rect x="50" y="40" width="80" height="44" rx="6" fill="#FFFDF8"/><rect x="190" y="70" width="60" height="60" rx="8" fill="#E0B25C"/><path d="M206 70q0-24 14-24t14 24" fill="none" stroke-width="5"/></g><text x="90" y="72" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">開</text><text x="220" y="110" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">持</text><text x="90" y="120" text-anchor="middle" font-size="18" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">始まります</text>`),
  kanji109: svg('A scoreboard reading 赤 3, 青 1 with a black whistle marked 黒',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><rect x="20" y="20" width="170" height="110" rx="6" fill="${INK}"/><rect x="34" y="34" width="66" height="80" rx="4" fill="${RED}"/><rect x="110" y="34" width="66" height="80" rx="4" fill="#4C8AB5"/><circle cx="234" cy="96" r="20" fill="${INK}"/><path d="M234 76v-30" fill="none"/></g><text x="67" y="66" text-anchor="middle" font-size="22" font-family="Klee One,sans-serif" font-weight="600" fill="#FFFDF8">赤</text><text x="67" y="102" text-anchor="middle" font-size="24" font-family="Lexend,sans-serif" font-weight="700" fill="#FFFDF8">3</text><text x="143" y="66" text-anchor="middle" font-size="22" font-family="Klee One,sans-serif" font-weight="600" fill="#FFFDF8">青</text><text x="143" y="102" text-anchor="middle" font-size="24" font-family="Lexend,sans-serif" font-weight="700" fill="#FFFDF8">1</text><text x="234" y="148" text-anchor="middle" font-size="18" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">黒</text>`),
  kanji110: svg('A riverside menu board reading 夕方の味 with a sunset and paint dots marked 色',
    `<rect width="280" height="160" fill="#FCE3CF"/><g ${O}><circle cx="220" cy="70" r="26" fill="#F2A65E"/><rect x="0" y="100" width="280" height="60" fill="#9CC4D9"/><rect x="30" y="20" width="120" height="100" rx="6" fill="${SLATE}"/><circle cx="196" cy="126" r="7" fill="${RED}"/><circle cx="216" cy="132" r="7" fill="#F2C14E"/><circle cx="236" cy="126" r="7" fill="#7FA487"/></g><text x="90" y="62" text-anchor="middle" font-size="20" font-family="Klee One,sans-serif" font-weight="600" fill="#FFFDF8">夕方の</text><text x="90" y="94" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="600" fill="#FFFDF8">味</text><text x="216" y="154" text-anchor="middle" font-size="18" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">色</text>`),
  junior: svg('A young new employee bowing nervously to an older colleague',
    `<rect width="280" height="160" fill="#F4EBDD"/>` + person(90, 34, '#2D3340', HAIR_SHORT, 1.0) + person(190, 50, '#9CC4D9', HAIR_SHORT, 0.85)),
  belongings: svg('An open bag with a phone, keys, wallet and a notebook spilling out',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><path d="M80 70h120l-10 70h-100z" fill="#C98A4B"/><path d="M110 70q0-30 30-30t30 30" fill="none" stroke-width="5"/><rect x="30" y="110" width="24" height="40" rx="4" fill="${INK}"/><circle cx="230" cy="120" r="10" fill="#F2C14E"/><path d="M238 126l16 16" fill="none" stroke-width="4"/><rect x="60" y="130" width="36" height="22" rx="3" fill="${RED}"/></g>`),
  flood: svg('A river overflowing its banks around a house and trees',
    `<rect width="280" height="160" fill="#B7BFC9"/><g ${O}><path d="M110 80l40-30l40 30v40h-80z" fill="#E8D7BF"/><path d="M0 110q35-10 70 0t70 0t70 0t70 0v50h-280z" fill="#4C8AB5"/><path d="M40 110v-40M230 110v-36" fill="none" stroke="${WOOD}" stroke-width="5"/><circle cx="40" cy="64" r="16" fill="#7FA487"/><circle cx="230" cy="64" r="16" fill="#7FA487"/></g><g stroke="#4C8AB5" stroke-width="3" stroke-linecap="round"><path d="M60 20l-4 12M120 14l-4 12M200 20l-4 12"/></g>`),
  prices: svg('A shopping basket with a receipt and a red arrow going up',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><path d="M40 80h120l-14 60h-92z" fill="#F2C14E"/><path d="M60 80l20-30M140 80l-20-30" fill="none"/><rect x="180" y="40" width="60" height="100" fill="#FFFDF8"/><path d="M196 120l30-50M210 70h16v16" fill="none" stroke="${RED}" stroke-width="5"/></g>`),
  puzzle: svg('A jigsaw puzzle with one piece being placed by a hand',
    `<rect width="280" height="160" fill="#E8EEF0"/><g ${O}><rect x="40" y="30" width="140" height="110" fill="#9CC4D9"/><path d="M110 30v110M40 85h140" fill="none"/><path d="M200 60h40v14q10 0 10 8t-10 8v14h-40z" fill="#F2C14E"/></g>`),
  rushing: svg('A person running with a briefcase past a clock showing they are late',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><circle cx="220" cy="50" r="30" fill="#FFFDF8"/><path d="M220 50v-20M220 50l14 8" fill="none" stroke-width="4"/><path d="M30 120h40M20 100h40" fill="none" stroke="#B7B0A3"/></g>` + person(110, 40, '#F2A7B8', HAIR_BACK, 0.9) + `<g ${O}><rect x="136" y="110" width="26" height="20" rx="3" fill="${WOOD}"/></g>`),
  kanji111: svg('A signpost with arrows reading 近い and 遠い and a snowflake marked 寒',
    `<rect width="280" height="160" fill="#E7EEF0"/><g ${O}><rect x="96" y="20" width="10" height="130" fill="${WOOD}"/><path d="M106 40h80l14 14l-14 14h-80z" fill="#FFFDF8"/><path d="M96 80h-70l-14 14l14 14h70z" fill="#FFFDF8"/><path d="M240 100v40M220 110l40 20M260 110l-40 20" fill="none" stroke="#4C8AB5" stroke-width="4"/></g><text x="146" y="62" text-anchor="middle" font-size="20" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">近い</text><text x="56" y="102" text-anchor="middle" font-size="20" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">遠い</text><text x="240" y="84" text-anchor="middle" font-size="22" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">寒</text>`),
  kanji112: svg('A TV weather screen reading 強い雨 with a dark cloud marked 暗',
    `<rect width="280" height="160" fill="#D6DEE6"/><g ${O}><rect x="20" y="20" width="150" height="100" rx="6" fill="${INK}"/><rect x="30" y="30" width="130" height="80" fill="#4C8AB5"/><path d="M190 90q0-24 24-24q10-20 34-12q20 4 18 28q10 6 4 20h-80z" fill="#5E6B78"/></g><text x="95" y="80" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="600" fill="#FFFDF8">強い雨</text><text x="228" y="140" text-anchor="middle" font-size="22" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">暗</text>`),
  kanji113: svg('A whiteboard reading よく考えて with a heart marked 好 and a head marked 頭',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><rect x="20" y="20" width="160" height="90" rx="4" fill="#FFFDF8"/><path d="M220 60q-14-16-28 0q-6 12 28 36q34-24 28-36q-14-16-28 0z" fill="#F2A7B8"/><circle cx="100" cy="134" r="16" fill="#F2C9A5"/></g><text x="100" y="72" text-anchor="middle" font-size="22" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">よく考えて</text><text x="220" y="80" text-anchor="middle" font-size="18" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">好</text><text x="140" y="142" text-anchor="middle" font-size="20" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">頭</text>`),
  surprisewin: svg('An underdog holding up a small trophy while a favourite looks shocked',
    `<rect width="280" height="160" fill="#EEF0E2"/>` + person(90, 40, '#7FA487', HAIR_SHORT, 0.9) + person(200, 40, '#3E5A8A', HAIR_SHORT, 0.9) + `<g ${O}><path d="M74 20h32v12q0 14-16 14t-16-14z" fill="#F2C14E"/><rect x="86" y="46" width="8" height="10" fill="#F2C14E"/></g><text x="228" y="34" font-size="22" font-family="Lexend,sans-serif" font-weight="700" fill="${RED}">!</text>`),
  concert: svg('A band on a lit stage with a singer at the microphone and raised hands in the crowd',
    `<rect width="280" height="160" fill="#2D3340"/><g ${O}><rect x="0" y="100" width="280" height="20" fill="${WOOD}"/><path d="M60 0l40 100h-80zM220 0l40 100h-80z" fill="#F2C14E" opacity="0.35"/><path d="M60 160v-26M100 160v-30M180 160v-28M220 160v-24" fill="none" stroke="#F2C9A5" stroke-width="6"/></g>` + person(140, 20, RED, HAIR_BACK, 0.75)),
  volunteer: svg('A volunteer in a bright vest handing out name badges at a desk',
    `<rect width="280" height="160" fill="#F4EBDD"/>` + person(140, 30, '#F2A65E', HAIR_SHORT, 1.0) + `<g ${O}><rect x="40" y="110" width="200" height="40" fill="${WOOD}"/><rect x="60" y="100" width="30" height="16" fill="#FFFDF8"/><rect x="190" y="100" width="30" height="16" fill="#FFFDF8"/></g>`),
  venue: svg('A large hall with rows of seats facing a stage and a sign on the door',
    `<rect width="280" height="160" fill="#E8EEF0"/><g ${O}><rect x="40" y="20" width="200" height="40" fill="#9CC4D9"/><path d="M20 90h240M30 110h220M40 130h200" fill="none" stroke="${RED}" stroke-width="8"/></g>`),
  goal: svg('A flag on a mountain top with a path winding up to it',
    `<rect width="280" height="160" fill="#DDEFF7"/><g ${O}><path d="M20 150l120-120l120 120z" fill="#7FA487"/><path d="M60 150q60-30 30-60t50-60" fill="none" stroke="#FFFDF8" stroke-width="4"/><path d="M140 30v-24" fill="none"/><path d="M140 6h26l-6 8l6 8h-26z" fill="${RED}"/></g>`),
  magic: svg('A magic wand with sparkles and stars coming out of a hat',
    `<rect width="280" height="160" fill="#E4DDF2"/><g ${O}><path d="M100 140h80l-10-60h-60z" fill="${INK}"/><rect x="88" y="136" width="104" height="10" rx="4" fill="${INK}"/><path d="M200 120l50-60" fill="none" stroke-width="6"/><path d="M140 40l5 10l10 2l-7 7l2 10l-10-5l-10 5l2-10l-7-7l10-2z" fill="#F2C14E"/><path d="M200 30l4 8l8 2l-6 6l2 8l-8-4l-8 4l2-8l-6-6l8-2z" fill="#F2A7B8"/></g>`),
  kanji114: svg('A band poster reading 工場 on a factory wall with a notebook marked 勉強',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><path d="M20 140v-80l40 20v-20l40 20v-20l40 20v60z" fill="#C9C1B3"/><rect x="40" y="90" width="70" height="40" fill="#FFFDF8"/><rect x="170" y="40" width="80" height="100" rx="4" fill="#9CC4D9"/></g><text x="75" y="118" text-anchor="middle" font-size="20" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">工場</text><text x="210" y="96" text-anchor="middle" font-size="22" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">勉強</text><text x="210" y="124" text-anchor="middle" font-size="16" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">作文</text>`),
  kanji115: svg('A volunteer badge reading 働く人 and a coffee stand sign reading 売り切れ',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><rect x="20" y="40" width="110" height="70" rx="8" fill="#FFFDF8"/><path d="M75 40v-20" fill="none"/><rect x="150" y="30" width="110" height="110" rx="6" fill="${WOOD}"/><rect x="160" y="44" width="90" height="40" fill="#FFFDF8"/></g><text x="75" y="84" text-anchor="middle" font-size="22" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">働く人</text><text x="205" y="72" text-anchor="middle" font-size="18" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">売り切れ</text><text x="205" y="120" text-anchor="middle" font-size="18" font-family="Klee One,sans-serif" font-weight="600" fill="#FFFDF8">動</text>`),
  kanji116: svg('A resolution list reading 乗る and 住む with a pin marked 所 on a map',
    `<rect width="280" height="160" fill="#FFF4D6"/><g ${O}><rect x="20" y="20" width="130" height="120" rx="4" fill="#FFFDF8"/><rect x="170" y="40" width="90" height="90" fill="#DDEFF7"/><path d="M180 110q30-40 70-30" fill="none" stroke="#7FA487" stroke-width="4"/><path d="M215 60q-12 0-12 12q0 10 12 24q12-14 12-24q0-12-12-12z" fill="${RED}"/></g><text x="85" y="66" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">乗る</text><text x="85" y="110" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">住む</text><text x="215" y="146" text-anchor="middle" font-size="16" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">所</text>`),
  ghost: svg('A cartoon sheet ghost with round eyes floating in a dark corridor',
    `<rect width="280" height="160" fill="#2D3340"/><g ${O}><path d="M110 140v-70q0-40 30-40t30 40v70l-10-10l-10 10l-10-10l-10 10l-10-10z" fill="#FFFDF8"/><circle cx="128" cy="70" r="6" fill="${INK}"/><circle cx="152" cy="70" r="6" fill="${INK}"/><ellipse cx="140" cy="90" rx="6" ry="8" fill="${INK}"/></g>`),
  nevermore: svg('A shop door with a big red cross over it and a person walking away',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><rect x="30" y="20" width="110" height="130" fill="#9CC4D9"/><path d="M40 30l90 110M130 30l-90 110" fill="none" stroke="${RED}" stroke-width="8"/></g>` + person(210, 40, '#F2A7B8', HAIR_BACK, 0.85)),
  contract: svg('A contract on a desk with a pen and a red seal stamp',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><rect x="70" y="20" width="120" height="130" fill="#FFFDF8"/><path d="M86 44h88M86 60h88M86 76h70M86 92h88" fill="none" stroke="#B7B0A3"/><circle cx="160" cy="122" r="14" fill="${RED}"/><path d="M210 140l40-80" fill="none" stroke-width="6"/></g>`),
  businesstrip: svg('A person with a suitcase checking a watch on a station platform at dawn',
    `<rect width="280" height="160" fill="#FCE3CF"/><g ${O}><circle cx="230" cy="40" r="18" fill="#F2A65E"/><rect x="0" y="130" width="280" height="30" fill="#C9C1B3"/><rect x="170" y="100" width="40" height="34" rx="4" fill="#4C8AB5"/><path d="M182 100v-10h16v10" fill="none"/></g>` + person(120, 30, '#2D3340', HAIR_SHORT, 1.0)),
  ourhome: svg('A tiny cosy flat with a plant, a lamp and a cushion by the window',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><rect x="70" y="20" width="140" height="130" fill="#FFF7E8" stroke-width="4"/><rect x="110" y="40" width="60" height="44" fill="#9CC4D9"/><rect x="84" y="120" width="40" height="20" rx="8" fill="${RED}"/><path d="M180 140v-30M170 110h20l-6-16h-8z" fill="#F2C14E"/><circle cx="96" cy="100" r="10" fill="#7FA487"/></g>`),
  nodrink: svg('A wine glass with a no sign over it next to a cup of tea',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><path d="M80 40h40q0 40-20 46q-20-6-20-46zM100 86v40M84 126h32" fill="#F2A7B8"/><circle cx="100" cy="80" r="44" fill="none" stroke="${RED}" stroke-width="6"/><path d="M70 110l60-60" fill="none" stroke="${RED}" stroke-width="6"/><path d="M180 90h50v30q0 20-25 20t-25-20z" fill="#FFFDF8"/><path d="M230 100q14 0 14 10t-14 10" fill="none"/></g>`),
  kanji117: svg('A quiz board reading 正しい答えは? with two hands raised marked 同',
    `<rect width="280" height="160" fill="#FFF4D6"/><g ${O}><rect x="20" y="20" width="180" height="80" rx="6" fill="#FFFDF8"/><path d="M220 140v-40M250 140v-40" fill="none" stroke="#F2C9A5" stroke-width="8"/></g><text x="110" y="70" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">正しい答えは?</text><text x="236" y="86" text-anchor="middle" font-size="20" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">同</text>`),
  kanji118: svg('A packing note reading 軽いかばんで next to a thick book marked 太 and a short pencil marked 短',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><rect x="20" y="20" width="140" height="60" rx="4" fill="#FFFDF8"/><rect x="40" y="96" width="70" height="44" fill="${RED}"/><rect x="190" y="110" width="50" height="10" fill="#F2C14E"/></g><text x="90" y="58" text-anchor="middle" font-size="18" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">軽いかばんで</text><text x="75" y="126" text-anchor="middle" font-size="22" font-family="Klee One,sans-serif" font-weight="600" fill="#FFFDF8">太</text><text x="215" y="100" text-anchor="middle" font-size="20" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">短</text>`),
  kanji119: svg('A red stop sign reading 止まれ and a café sign reading 有名なケーキ',
    `<rect width="280" height="160" fill="#E8EEF0"/><g ${O}><path d="M60 20l40 0l30 30v40l-30 30h-40l-30-30v-40z" fill="${RED}"/><path d="M80 120v30" fill="none" stroke-width="5"/><rect x="150" y="40" width="110" height="60" rx="6" fill="#FFFDF8"/></g><text x="80" y="78" text-anchor="middle" font-size="22" font-family="Klee One,sans-serif" font-weight="600" fill="#FFFDF8">止まれ</text><text x="205" y="66" text-anchor="middle" font-size="16" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">有名な</text><text x="205" y="88" text-anchor="middle" font-size="16" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">ケーキ</text>`),
  debt: svg('An empty wallet with a moth flying out and a stack of bills',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><rect x="40" y="60" width="110" height="70" rx="8" fill="${WOOD}"/><path d="M40 80h110" fill="none"/><path d="M110 40q-10-14 0-20q10 6 0 20q10-14 20-6q-6 12-20 6z" fill="#B7B0A3"/><rect x="180" y="40" width="70" height="90" fill="#FFFDF8"/><path d="M194 60h42M194 76h42M194 92h30" fill="none" stroke="${RED}"/></g>`),
  nocontact: svg('A phone showing many unanswered calls and a lone person waiting',
    `<rect width="280" height="160" fill="#E8EEF0"/><g ${O}><rect x="40" y="20" width="80" height="130" rx="12" fill="${INK}"/><rect x="48" y="34" width="64" height="100" fill="#FFFDF8"/><path d="M58 52h44M58 70h44M58 88h44M58 106h44" fill="none" stroke="${RED}" stroke-width="4"/></g>` + person(200, 40, '#3E5A8A', HAIR_SHORT, 0.9)),
  bigcity: svg('Tall city buildings with lit windows and a small figure on the street',
    `<rect width="280" height="160" fill="#DDEFF7"/><g ${O}><rect x="20" y="40" width="50" height="110" fill="#9CC4D9"/><rect x="80" y="10" width="60" height="140" fill="#5E6B78"/><rect x="150" y="50" width="50" height="100" fill="#B7BFC9"/><rect x="210" y="30" width="50" height="120" fill="#9CC4D9"/><path d="M92 30h12M116 30h12M92 50h12M116 50h12M92 70h12M116 70h12" fill="none" stroke="#F2C14E" stroke-width="6"/></g>`),
  reunion: svg('Two old friends hugging at an arrivals gate',
    `<rect width="280" height="160" fill="#FFF4D6"/>` + person(120, 34, '#F2A7B8', HAIR_BACK, 0.95) + person(160, 34, '#7FA487', HAIR_BACK, 0.95) + `<g ${O}><path d="M130 30q10-14 20 0q-10 12-10 12q0 0-10-12z" fill="${RED}"/></g>`),
  quarrel: svg('A daughter and father arguing across a kitchen table with lightning between them',
    `<rect width="280" height="160" fill="#F4EBDD"/>` + person(70, 40, '#F2A7B8', HAIR_BACK, 0.9) + person(210, 40, '#5E6B78', HAIR_SHORT, 0.95) + `<g ${O}><path d="M130 40l14 16h-10l12 18" fill="none" stroke="#F2C14E" stroke-width="5"/><rect x="40" y="130" width="200" height="20" fill="${WOOD}"/></g>`),
  smoking: svg('A cigarette in an ashtray with smoke curling up',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><ellipse cx="140" cy="130" rx="70" ry="16" fill="#B7B0A3"/><rect x="110" y="114" width="80" height="10" rx="3" fill="#FFFDF8"/><rect x="180" y="114" width="12" height="10" fill="${RED}"/><path d="M188 110q-10-20 6-34t-4-40" fill="none" stroke="#B7B0A3" stroke-width="4"/></g>`),
  kanji120: svg('A phone screen reading 5回 and a sign reading 通 on a road',
    `<rect width="280" height="160" fill="#E8EEF0"/><g ${O}><rect x="30" y="20" width="90" height="130" rx="12" fill="${INK}"/><rect x="38" y="34" width="74" height="100" fill="#FFFDF8"/><rect x="150" y="100" width="120" height="50" fill="#C9C1B3"/><rect x="186" y="30" width="60" height="44" rx="4" fill="#4C8AB5"/><path d="M216 74v26" fill="none" stroke-width="4"/></g><text x="75" y="96" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">5回</text><text x="216" y="60" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="600" fill="#FFFDF8">通</text>`),
  kanji121: svg('A cinema sign reading 映画 with a globe marked 世',
    `<rect width="280" height="160" fill="#2D3340"/><g ${O}><rect x="30" y="30" width="130" height="70" rx="6" fill="${RED}"/><circle cx="220" cy="90" r="40" fill="#4C8AB5"/><path d="M196 74q20 10 12 30M232 60q-10 20 14 30" fill="none" stroke="#7FA487" stroke-width="6"/></g><text x="95" y="76" text-anchor="middle" font-size="30" font-family="Klee One,sans-serif" font-weight="600" fill="#FFFDF8">映画</text><text x="220" y="150" text-anchor="middle" font-size="20" font-family="Klee One,sans-serif" font-weight="600" fill="#FFFDF8">世</text>`),
  kanji122: svg('A bank sign reading 銀行 and a poster reading 世界 and 文化',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><rect x="20" y="30" width="120" height="110" fill="#B7BFC9"/><rect x="30" y="40" width="100" height="36" fill="#FFFDF8"/><path d="M40 90v40M70 90v40M100 90v40" fill="none" stroke-width="6"/><rect x="160" y="30" width="100" height="110" rx="4" fill="#F2C14E"/></g><text x="80" y="66" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">銀行</text><text x="210" y="76" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">世界</text><text x="210" y="114" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">文化</text>`),
  oneword: svg('A meeting table where a manager frowns at a speech bubble that says one word too many',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><rect x="30" y="110" width="220" height="20" fill="${WOOD}"/><path d="M60 30h90v40h-60l-14 14v-14h-16z" fill="#FFFDF8"/><circle cx="90" cy="50" r="5" fill="${RED}"/><circle cx="110" cy="50" r="5" fill="${RED}"/><circle cx="130" cy="50" r="5" fill="${RED}"/></g>` + person(210, 30, '#5E6B78', HAIR_SHORT, 0.9)),
  dithering: svg('A person standing between two pairs of shoes, a question mark above',
    `<rect width="280" height="160" fill="#FFF4D6"/><g ${O}><path d="M30 140h60l-6-16h-40z" fill="${RED}"/><path d="M190 140h60l-6-16h-40z" fill="#4C8AB5"/><path d="M130 24q10-14 22-4q8 10-8 18v8" fill="none" stroke="${RED}" stroke-width="5"/><circle cx="144" cy="56" r="3" fill="${RED}"/></g>` + person(140, 60, '#F2A7B8', HAIR_BACK, 0.75)),
  resolve: svg('A runner tying her shoe at a starting line with a race number',
    `<rect width="280" height="160" fill="#DDEFF7"/><g ${O}><path d="M20 140h240" fill="none" stroke="#FFFDF8" stroke-width="8"/><rect x="180" y="40" width="70" height="50" rx="4" fill="#FFFDF8"/></g><text x="215" y="74" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">42</text>` + person(100, 34, '#F2A7B8', HAIR_BACK, 0.95)),
  giveup: svg('A tired runner sitting on the road with a sign showing kilometre thirty',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><rect x="190" y="30" width="60" height="40" rx="4" fill="#F2C14E"/><path d="M220 70v70" fill="none" stroke-width="5"/><path d="M30 140h220" fill="none"/></g><text x="220" y="58" text-anchor="middle" font-size="20" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">30km</text>` + person(90, 50, '#F2A7B8', HAIR_BACK, 0.85)),
  lab: svg('A researcher at a desk piled with papers, a lamp and a microscope',
    `<rect width="280" height="160" fill="#2D3340"/><g ${O}><rect x="20" y="110" width="240" height="16" fill="${WOOD}"/><rect x="40" y="80" width="60" height="30" fill="#FFFDF8"/><rect x="46" y="70" width="60" height="30" fill="#FFFDF8"/><path d="M200 110v-40l20-20" fill="none" stroke-width="5"/><path d="M190 110h30" fill="none" stroke-width="5"/><circle cx="160" cy="40" r="14" fill="#F2C14E"/></g>` + person(130, 50, '#7FA487', HAIR_BACK, 0.7)),
  thesis: svg('A thick bound paper with a title page and a pen beside it',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><rect x="80" y="20" width="110" height="130" rx="4" fill="#FFFDF8"/><rect x="80" y="20" width="14" height="130" fill="#4C8AB5"/><path d="M110 50h60M110 66h60M110 100h60M110 112h60M110 124h40" fill="none" stroke="#B7B0A3"/><path d="M210 140l40-90 8 4-40 90z" fill="${RED}"/></g>`),
  kanji123: svg('An address sign with 県, 市 and 区 on a city street',
    `<rect width="280" height="160" fill="#DDEFF7"/><g ${O}><rect x="20" y="70" width="60" height="80" fill="#9CC4D9"/><rect x="200" y="50" width="60" height="100" fill="#B7BFC9"/><rect x="90" y="30" width="100" height="90" rx="6" fill="#FFFDF8"/></g><text x="140" y="62" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">県</text><text x="140" y="102" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">市 区</text>`),
  kanji124: svg('A staff board listing 会社員 and 医者 with a 作業 sign',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><rect x="20" y="20" width="140" height="120" rx="6" fill="#FFFDF8"/><rect x="180" y="50" width="80" height="50" rx="4" fill="#F2C14E"/></g><text x="90" y="64" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">会社員</text><text x="90" y="108" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">医者</text><text x="220" y="84" text-anchor="middle" font-size="22" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">作業</text>`),
  kanji125: svg('A wall clock over a door marked 研究 and a notebook marked 計画',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><circle cx="70" cy="50" r="30" fill="#FFFDF8"/><path d="M70 50v-18M70 50l12 8" fill="none"/><rect x="130" y="20" width="120" height="50" rx="4" fill="#FFFDF8"/><rect x="40" y="100" width="90" height="50" rx="4" fill="#9CC4D9"/></g><text x="190" y="54" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">研究</text><text x="85" y="134" text-anchor="middle" font-size="22" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">計画</text>`),
  ricefield: svg('Green rice fields in neat rows with hills behind',
    `<rect width="280" height="160" fill="#DDEFF7"/><g ${O}><path d="M0 70q70-40 140 0t140 0v20H0z" fill="#7FA487"/><rect x="0" y="90" width="280" height="70" fill="#B9D98A"/><path d="M0 110h280M0 130h280M70 90v70M140 90v70M210 90v70" fill="none" stroke="#7FA487"/></g>`),
  vacant: svg('An old empty house with boarded windows and tall grass',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><path d="M80 70l60-40 60 40z" fill="#8A6E5A"/><rect x="90" y="70" width="100" height="70" fill="${WOOD}"/><rect x="104" y="84" width="26" height="22" fill="#B7B0A3"/><path d="M104 84l26 22M130 84l-26 22" fill="none"/><rect x="150" y="96" width="24" height="44" fill="#B7B0A3"/><path d="M60 140l6-20 6 20 6-24 6 24M200 140l6-18 6 18 6-22 6 22" fill="none" stroke="#7FA487"/></g>`),
  roadworks: svg('A digger and orange cones in front of a block of flats',
    `<rect width="280" height="160" fill="#DDEFF7"/><g ${O}><rect x="170" y="20" width="90" height="120" fill="#B7BFC9"/><rect x="40" y="96" width="80" height="34" rx="4" fill="#F2C14E"/><path d="M110 96l30-40 20 20" fill="none" stroke="#F2C14E" stroke-width="8"/><circle cx="60" cy="134" r="10" fill="${INK}"/><circle cx="100" cy="134" r="10" fill="${INK}"/><path d="M140 144l8-26 8 26z" fill="#E8833A"/></g>`),
  skipmeal: svg('An empty plate and a cup of coffee beside a wristwatch',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><ellipse cx="110" cy="100" rx="60" ry="24" fill="#FFFDF8"/><rect x="190" y="70" width="40" height="44" rx="6" fill="#8A6E5A"/><path d="M230 82q14 0 14 12t-14 12" fill="none"/><path d="M196 56q6-10 0-20M214 56q6-10 0-20" fill="none" stroke="#B7B0A3"/></g>`),
  awestruck: svg('A woman with her hands over her mouth in front of a large painting',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><rect x="120" y="16" width="140" height="100" fill="#F2C14E"/><rect x="132" y="28" width="116" height="76" fill="#4C8AB5"/><circle cx="200" cy="60" r="16" fill="#F2A7B8"/></g>` + person(70, 40, '#F2A7B8', HAIR_BACK, 0.9)),
  artmuseum: svg('A quiet gallery with framed pictures and a bench',
    `<rect width="280" height="160" fill="#FAF5EA"/><g ${O}><rect x="20" y="30" width="60" height="50" fill="#7FA487"/><rect x="110" y="20" width="60" height="70" fill="#4C8AB5"/><rect x="200" y="30" width="60" height="50" fill="${RED}"/><rect x="90" y="120" width="100" height="14" rx="4" fill="${WOOD}"/><path d="M100 134v16M180 134v16" fill="none"/></g>`),
  kanji126: svg('A bus stop sign reading 林田村 beside rice fields',
    `<rect width="280" height="160" fill="#DDEFF7"/><g ${O}><rect x="0" y="110" width="280" height="50" fill="#B9D98A"/><path d="M140 60v90" fill="none" stroke-width="5"/><rect x="80" y="20" width="120" height="44" rx="6" fill="#FFFDF8"/></g><text x="140" y="52" text-anchor="middle" font-size="28" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">林田村</text>`),
  kanji127: svg('A notice on a door reading 工事中 and 不便',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><rect x="70" y="10" width="140" height="150" fill="${WOOD}"/><rect x="90" y="30" width="100" height="90" fill="#FFFDF8"/></g><text x="140" y="66" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">工事中</text><text x="140" y="104" text-anchor="middle" font-size="22" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">不便</text>`),
  kanji128: svg('A framed portrait with the labels 顔 and 首',
    `<rect width="280" height="160" fill="#FAF5EA"/><g ${O}><rect x="90" y="16" width="100" height="128" fill="#F2C14E"/><rect x="100" y="26" width="80" height="108" fill="#FFFDF8"/><ellipse cx="140" cy="62" rx="20" ry="24" fill="#F2A7B8"/><rect x="132" y="86" width="16" height="30" fill="#F2A7B8"/></g><text x="50" y="70" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">顔</text><text x="230" y="110" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">首</text>`),
  townmeeting: svg('Neighbours in a hall raising hands, a building plan on an easel',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><rect x="190" y="20" width="70" height="80" fill="#FFFDF8"/><rect x="212" y="36" width="26" height="56" fill="#9CC4D9"/><path d="M200 100l-10 50M250 100l10 50" fill="none" stroke-width="4"/></g>` + person(50, 50, '#7FA487', HAIR_SHORT, 0.75) + person(110, 50, '#F2A7B8', HAIR_BACK, 0.75)),
  datachart: svg('A bar chart on a screen with an arrow going up',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><rect x="40" y="20" width="200" height="120" rx="8" fill="#FFFDF8"/><rect x="70" y="90" width="26" height="36" fill="#4C8AB5"/><rect x="110" y="70" width="26" height="56" fill="#4C8AB5"/><rect x="150" y="50" width="26" height="76" fill="#4C8AB5"/><path d="M70 80l110-46" fill="none" stroke="${RED}" stroke-width="5"/></g>`),
  emcee: svg('A woman at a microphone on a small stage with a banner behind her',
    `<rect width="280" height="160" fill="#FFF4D6"/><g ${O}><rect x="30" y="14" width="220" height="30" rx="4" fill="${RED}"/><rect x="20" y="130" width="240" height="20" fill="${WOOD}"/><path d="M190 130v-60" fill="none" stroke-width="4"/><ellipse cx="190" cy="64" rx="8" ry="10" fill="${INK}"/></g>` + person(130, 50, '#F2A7B8', HAIR_BACK, 0.8)),
  hopeful: svg('A calendar with a day circled and hearts around it',
    `<rect width="280" height="160" fill="#FAF5EA"/><g ${O}><rect x="70" y="20" width="140" height="120" rx="6" fill="#FFFDF8"/><rect x="70" y="20" width="140" height="26" fill="${RED}"/><circle cx="160" cy="96" r="18" fill="none" stroke="${RED}" stroke-width="5"/><path d="M230 50q8-10 16 0q-8 12-8 12q0 0-8-12z" fill="#F2A7B8"/></g>`),
  publiccry: svg('A bride crying happy tears beside a smiling friend',
    `<rect width="280" height="160" fill="#FFF4D6"/>` + person(110, 34, '#FFFDF8', HAIR_BACK, 0.95) + person(180, 40, '#7FA487', HAIR_BACK, 0.85) + `<g ${O}><path d="M100 70q-4 10 0 14q4-4 0-14z" fill="#9CC4D9"/></g>`),
  nerves: svg('A man in a suit with shaking hands holding a speech, sweat drops flying',
    `<rect width="280" height="160" fill="#EEF0E2"/>` + person(140, 34, '#3E5A8A', HAIR_SHORT, 0.95) + `<g ${O}><rect x="170" y="100" width="40" height="30" fill="#FFFDF8"/><path d="M110 40q-4 8 0 12q4-4 0-12zM180 36q-4 8 0 12q4-4 0-12z" fill="#9CC4D9"/></g>`),
  kanji129: svg('A building plan reading 建物 with 広い and 教室 marked on it',
    `<rect width="280" height="160" fill="#DDEFF7"/><g ${O}><rect x="30" y="16" width="220" height="130" rx="6" fill="#FFFDF8"/><path d="M50 120h180M50 50h180" fill="none" stroke="#9CC4D9"/></g><text x="140" y="44" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">建物</text><text x="90" y="100" text-anchor="middle" font-size="22" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">広い</text><text x="190" y="100" text-anchor="middle" font-size="22" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">教室</text>`),
  kanji130: svg('A garden with a gate marked 門, a pond marked 池 and a sheet of 紙',
    `<rect width="280" height="160" fill="#DDEFF7"/><g ${O}><rect x="0" y="110" width="280" height="50" fill="#B9D98A"/><path d="M30 110v-70h70v70M24 40h82" fill="none" stroke="${RED}" stroke-width="6"/><ellipse cx="200" cy="130" rx="60" ry="16" fill="#9CC4D9"/><rect x="150" y="30" width="60" height="60" fill="#FFFDF8"/></g><text x="65" y="94" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">門</text><text x="200" y="138" text-anchor="middle" font-size="20" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">池</text><text x="180" y="70" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">紙</text>`),
  kanji131: svg('A dining hall sign reading 食堂 above a queue, with an arrow marked 進む',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><rect x="60" y="16" width="160" height="44" rx="6" fill="#FFFDF8"/><path d="M40 120h170" fill="none" stroke="${RED}" stroke-width="5"/><path d="M200 108l16 12-16 12" fill="none" stroke="${RED}" stroke-width="5"/></g><text x="140" y="48" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">食堂</text><text x="120" y="108" text-anchor="middle" font-size="22" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">進む</text>`),
  dairyfarm: svg('A black-and-white cow in a green field with a red barn',
    `<rect width="280" height="160" fill="#DDEFF7"/><g ${O}><rect x="0" y="100" width="280" height="60" fill="#B9D98A"/><path d="M190 100v-50l30-20 30 20v50z" fill="${RED}"/><rect x="50" y="76" width="90" height="44" rx="14" fill="#FFFDF8"/><ellipse cx="80" cy="90" rx="14" ry="10" fill="${INK}"/><rect x="128" y="64" width="30" height="28" rx="8" fill="#FFFDF8"/><path d="M60 120v18M80 120v18M110 120v18M130 120v18" fill="none" stroke-width="5"/></g>`),
  milkbottle: svg('A glass bottle of milk and a full glass on a wooden table',
    `<rect width="280" height="160" fill="#FAF5EA"/><g ${O}><rect x="20" y="120" width="240" height="20" fill="${WOOD}"/><path d="M100 120v-60q0-10 10-16v-14h24v14q10 6 10 16v60z" fill="#FFFDF8"/><rect x="104" y="26" width="32" height="8" fill="#4C8AB5"/><path d="M170 120l-6-50h40l-6 50z" fill="#FFFDF8"/></g>`),
  cafeopen: svg('A small café front with balloons and a sign on the door',
    `<rect width="280" height="160" fill="#FFF4D6"/><g ${O}><rect x="60" y="40" width="160" height="110" fill="#FFFDF8"/><path d="M50 40h180l-10-20H60z" fill="#7FA487"/><rect x="120" y="80" width="40" height="70" fill="${WOOD}"/><rect x="72" y="70" width="36" height="36" fill="#9CC4D9"/><rect x="172" y="70" width="36" height="36" fill="#9CC4D9"/><circle cx="34" cy="40" r="14" fill="${RED}"/><circle cx="246" cy="44" r="14" fill="#F2C14E"/><path d="M34 54v60M246 58v56" fill="none"/></g>`),
  funds: svg('A piggy bank with coins stacked beside it and a notebook of sums',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><ellipse cx="110" cy="96" rx="60" ry="40" fill="#F2A7B8"/><rect x="100" y="54" width="24" height="6" fill="${INK}"/><path d="M80 130v14M140 130v14" fill="none" stroke-width="6"/><ellipse cx="210" cy="130" rx="20" ry="6" fill="#F2C14E"/><ellipse cx="210" cy="120" rx="20" ry="6" fill="#F2C14E"/><ellipse cx="210" cy="110" rx="20" ry="6" fill="#F2C14E"/></g>`),
  allages: svg('A child, an adult and an old man sitting together at a table with notebooks',
    `<rect width="280" height="160" fill="#FAF5EA"/>` + person(60, 60, '#F2C14E', HAIR_SHORT, 0.6) + person(140, 44, '#7FA487', HAIR_BACK, 0.8) + person(220, 44, '#B7B0A3', HAIR_SHORT, 0.8) + `<g ${O}><rect x="20" y="130" width="240" height="16" fill="${WOOD}"/></g>`),
  citizens: svg('A town hall with a crowd of people waving flags in front',
    `<rect width="280" height="160" fill="#DDEFF7"/><g ${O}><rect x="80" y="20" width="120" height="80" fill="#FFFDF8"/><path d="M70 20h140l-70-14z" fill="#B7BFC9"/><path d="M110 40v50M140 40v50M170 40v50" fill="none" stroke-width="5"/><circle cx="50" cy="126" r="12" fill="#F2A7B8"/><circle cx="100" cy="130" r="12" fill="#F2C14E"/><circle cx="150" cy="126" r="12" fill="#7FA487"/><circle cx="200" cy="130" r="12" fill="#9CC4D9"/><circle cx="240" cy="126" r="12" fill="#F2A7B8"/></g>`),
  kanji132: svg('A farm shop sign reading お土産 with a toy 牛 and a 市民 notice',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><rect x="30" y="20" width="130" height="44" rx="6" fill="#FFFDF8"/><rect x="190" y="20" width="60" height="60" rx="6" fill="#B9D98A"/><rect x="60" y="90" width="160" height="50" rx="6" fill="#FFFDF8"/></g><text x="95" y="52" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">お土産</text><text x="220" y="62" text-anchor="middle" font-size="30" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">牛</text><text x="140" y="124" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">市民</text>`),
  kanji133: svg('A card reading 両親 and 友達 beside a café opening ribbon',
    `<rect width="280" height="160" fill="#FFF4D6"/><g ${O}><rect x="40" y="20" width="200" height="110" rx="8" fill="#FFFDF8"/><path d="M20 140h240" fill="none" stroke="${RED}" stroke-width="6"/></g><text x="140" y="62" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">両親</text><text x="140" y="108" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">友達</text>`),
  kanji134: svg('A whiteboard reading 言葉, 結果 and 選ぶ',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><rect x="20" y="16" width="240" height="120" rx="6" fill="#FFFDF8"/><path d="M60 136l-10 20M220 136l10 20" fill="none" stroke-width="4"/></g><text x="80" y="62" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">言葉</text><text x="200" y="62" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">結果</text><text x="140" y="112" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">選ぶ</text>`),
  oldalbum: svg('An open photo album with faded snapshots on a table',
    `<rect width="280" height="160" fill="#F4EBDD"/><g ${O}><rect x="30" y="30" width="110" height="110" rx="4" fill="#FFFDF8"/><rect x="140" y="30" width="110" height="110" rx="4" fill="#FFFDF8"/><rect x="44" y="44" width="40" height="34" fill="#9CC4D9"/><rect x="90" y="84" width="40" height="34" fill="#F2C14E"/><rect x="156" y="50" width="76" height="56" fill="#B9D98A"/></g>`),
  littlekid: svg('A small child in a sunhat holding a bucket at the beach',
    `<rect width="280" height="160" fill="#DDEFF7"/><g ${O}><rect x="0" y="110" width="280" height="50" fill="#F2DDA4"/><path d="M0 110q40-10 80 0t80 0t80 0t40 0" fill="#9CC4D9"/><rect x="180" y="110" width="30" height="26" fill="${RED}"/></g>` + person(130, 60, '#F2C14E', HAIR_SHORT, 0.6)),
  rookie: svg('A man in a new suit standing in front of a small team, a speech card in hand',
    `<rect width="280" height="160" fill="#EEF0E2"/>` + person(140, 24, '#3E5A8A', HAIR_SHORT, 0.95) + `<g ${O}><circle cx="40" cy="130" r="12" fill="#F2A7B8"/><circle cx="80" cy="134" r="12" fill="#7FA487"/><circle cx="200" cy="134" r="12" fill="#F2C14E"/><circle cx="240" cy="130" r="12" fill="#9CC4D9"/></g>`),
  mystaff: svg('Desks in an office with three people looking up at their new boss',
    `<rect width="280" height="160" fill="#FAF5EA"/><g ${O}><rect x="20" y="110" width="70" height="14" fill="${WOOD}"/><rect x="105" y="110" width="70" height="14" fill="${WOOD}"/><rect x="190" y="110" width="70" height="14" fill="${WOOD}"/><circle cx="55" cy="90" r="14" fill="#F2A7B8"/><circle cx="140" cy="90" r="14" fill="#7FA487"/><circle cx="225" cy="90" r="14" fill="#F2C14E"/></g>`),
  skislope: svg('A sunny snowy slope with a ski lift and a skier coming down',
    `<rect width="280" height="160" fill="#BFE0F2"/><g ${O}><path d="M0 160L180 40l100 60v60z" fill="#FFFDF8"/><circle cx="50" cy="40" r="18" fill="#F2C14E"/><path d="M200 20l70 40" fill="none" stroke-width="3"/><rect x="226" y="30" width="14" height="12" fill="${RED}"/><path d="M110 120l30-6" fill="none" stroke="${RED}" stroke-width="5"/></g>`),
  blizzard: svg('Heavy snow blowing sideways past a mountain hut window',
    `<rect width="280" height="160" fill="#B7BFC9"/><g ${O}><rect x="70" y="30" width="140" height="100" fill="${WOOD}"/><rect x="90" y="50" width="100" height="60" fill="#DDEFF7"/><path d="M20 30l40 10M30 70l40 10M200 20l40 10M220 90l40 10M150 140l40 10M10 120l40 10" fill="none" stroke="#FFFDF8" stroke-width="6"/></g>`),
  kanji135: svg('A beach photo labelled 彼, 遊ぶ and 泳ぐ',
    `<rect width="280" height="160" fill="#DDEFF7"/><g ${O}><rect x="0" y="110" width="280" height="50" fill="#F2DDA4"/><rect x="20" y="20" width="240" height="60" rx="6" fill="#FFFDF8"/></g><text x="60" y="60" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">彼</text><text x="140" y="60" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">遊ぶ</text><text x="220" y="60" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">泳ぐ</text>`),
  kanji136: svg('An office floor sign reading 二階 with arrows to 階段 and a 席 plan',
    `<rect width="280" height="160" fill="#FAF5EA"/><g ${O}><rect x="30" y="20" width="100" height="50" rx="6" fill="#FFFDF8"/><path d="M160 140h30v-20h30v-20h30v-20" fill="none" stroke-width="5"/><rect x="40" y="100" width="90" height="44" rx="6" fill="#9CC4D9"/></g><text x="80" y="54" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">二階</text><text x="210" y="60" text-anchor="middle" font-size="22" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">階段</text><text x="85" y="130" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">席</text>`),
  kanji137: svg('A weather board reading 晴れ, then 雪 and 降る',
    `<rect width="280" height="160" fill="#DDEFF7"/><g ${O}><rect x="20" y="20" width="240" height="120" rx="8" fill="#FFFDF8"/><circle cx="60" cy="60" r="16" fill="#F2C14E"/><path d="M160 50l10 10M170 50l-10 10M200 80l10 10M210 80l-10 10" fill="none" stroke="#9CC4D9" stroke-width="4"/></g><text x="60" y="118" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">晴れ</text><text x="160" y="118" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">雪</text><text x="220" y="118" text-anchor="middle" font-size="22" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">降る</text>`),
  boxes: svg('A stack of cardboard boxes with a cat peeking out of the top one',
    `<rect width="280" height="160" fill="#FAF5EA"/><g ${O}><rect x="60" y="90" width="80" height="60" fill="#D9B48A"/><rect x="140" y="90" width="80" height="60" fill="#D9B48A"/><rect x="100" y="40" width="80" height="50" fill="#D9B48A"/><path d="M60 110h80M140 110h80" fill="none"/><path d="M122 40l6-14 8 10h12l8-10 6 14" fill="#E8833A"/><circle cx="132" cy="34" r="2" fill="${INK}"/><circle cx="148" cy="34" r="2" fill="${INK}"/></g>`),
  movingvan: svg('A small moving van parked outside a block of flats',
    `<rect width="280" height="160" fill="#DDEFF7"/><g ${O}><rect x="160" y="10" width="100" height="130" fill="#B7BFC9"/><rect x="20" y="70" width="110" height="60" rx="4" fill="#FFFDF8"/><path d="M130 90h30l14 20v20h-44z" fill="#4C8AB5"/><circle cx="50" cy="134" r="12" fill="${INK}"/><circle cx="150" cy="134" r="12" fill="${INK}"/></g>`),
  cast: svg('A man in a hospital bed with a leg in a white cast, a medal on the table',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><rect x="20" y="100" width="240" height="30" fill="#FFFDF8"/><rect x="150" y="80" width="90" height="26" rx="10" fill="#FFFDF8"/><circle cx="60" cy="80" r="18" fill="#F2C9A0"/><circle cx="220" cy="40" r="12" fill="#F2C14E"/><path d="M220 28l-10-20M220 28l10-20" fill="none" stroke="${RED}" stroke-width="4"/></g>`),
  rehab: svg('A man holding parallel bars, taking a careful step',
    `<rect width="280" height="160" fill="#FAF5EA"/><g ${O}><path d="M40 70h200M40 100h200M50 70v70M230 70v70" fill="none" stroke-width="6"/></g>` + person(140, 30, '#3E5A8A', HAIR_SHORT, 0.85)),
  cancelboard: svg('An airport departures board with every line marked in red',
    `<rect width="280" height="160" fill="#2D3340"/><g ${O}><rect x="30" y="20" width="220" height="120" rx="6" fill="#1F2640"/><path d="M50 50h120M50 80h120M50 110h120" fill="none" stroke="#FFFDF8" stroke-width="5"/><rect x="190" y="40" width="40" height="18" fill="${RED}"/><rect x="190" y="70" width="40" height="18" fill="${RED}"/><rect x="190" y="100" width="40" height="18" fill="${RED}"/></g>`),
  nohotel: svg('A woman sitting on her suitcase in an empty airport hall, looking at her phone',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><rect x="110" y="110" width="60" height="40" rx="6" fill="${RED}"/><path d="M0 60h280" fill="none" stroke="#B7BFC9"/></g>` + person(140, 40, '#7FA487', HAIR_BACK, 0.8)),
  kanji138: svg('A road sign reading 込む above a moving van, with 寄る and 引っ越す written beside it',
    `<rect width="280" height="160" fill="#DDEFF7"/><g ${O}><rect x="20" y="20" width="240" height="120" rx="8" fill="#FFFDF8"/></g><text x="70" y="70" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">込む</text><text x="200" y="70" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">寄る</text><text x="140" y="118" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">引っ越す</text>`),
  kanji139: svg('A get-well card reading 優しい, 美しい and 恥ずかしい',
    `<rect width="280" height="160" fill="#FFF4D6"/><g ${O}><rect x="30" y="16" width="220" height="128" rx="8" fill="#FFFDF8"/><path d="M220 30q8-10 16 0q-8 12-8 12q0 0-8-12z" fill="#F2A7B8"/></g><text x="100" y="58" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">優しい</text><text x="100" y="94" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">美しい</text><text x="140" y="130" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">恥ずかしい</text>`),
  kanji140: svg('A hotel room with a sign reading 泊まる and a tag reading 荷物 on a suitcase',
    `<rect width="280" height="160" fill="#FAF5EA"/><g ${O}><rect x="140" y="90" width="120" height="40" rx="6" fill="#FFFDF8"/><rect x="40" y="90" width="60" height="50" rx="6" fill="${RED}"/><rect x="30" y="20" width="120" height="44" rx="6" fill="#FFFDF8"/></g><text x="90" y="52" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">泊まる</text><text x="70" y="124" text-anchor="middle" font-size="18" font-family="Klee One,sans-serif" font-weight="600" fill="#FFFDF8">荷物</text><text x="200" y="118" text-anchor="middle" font-size="22" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">置く</text>`),
  classphoto: svg('Old friends crowded together for a class photo in a restaurant',
    `<rect width="280" height="160" fill="#FFF4D6"/><g ${O}><rect x="0" y="120" width="280" height="40" fill="#D9B48A"/></g>` + person(80, 40, '#4C8AB5', HAIR_SHORT, 0.7) + person(140, 34, '#7FA487', HAIR_BACK, 0.75) + person(200, 40, '#E8833A', HAIR_SHORT, 0.7)),
  oldteacher: svg('An older teacher with grey hair smiling at a former student',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><rect x="20" y="20" width="110" height="60" fill="#3E5A3E"/></g>` + person(100, 40, '#8A8F98', HAIR_SHORT, 0.8) + person(190, 44, '#7FA487', HAIR_BACK, 0.75)),
  confession: svg('A man holding out a single flower to a surprised woman under a street lamp',
    `<rect width="280" height="160" fill="#2D3340"/><g ${O}><path d="M140 10v140" fill="none" stroke="#B7BFC9" stroke-width="5"/><circle cx="140" cy="14" r="10" fill="#F2C14E"/><path d="M128 100l12-20" fill="none" stroke="#7FA487" stroke-width="3"/><circle cx="140" cy="78" r="6" fill="${RED}"/></g>` + person(90, 44, '#4C8AB5', HAIR_SHORT, 0.75) + person(190, 48, '#7FA487', HAIR_BACK, 0.72)),
  brokenheart: svg('A big red heart cracked down the middle',
    `<rect width="280" height="160" fill="#FAF5EA"/><g ${O}><path d="M140 140l-56-56a32 32 0 0 1 56-40a32 32 0 0 1 56 40z" fill="${RED}"/><path d="M140 44l-10 30 14 14-10 30" fill="none" stroke="#FAF5EA" stroke-width="5"/></g>`),
  interviewdesk: svg('A job interview: a candidate in a suit facing two interviewers across a desk',
    `<rect width="280" height="160" fill="#DDEFF7"/><g ${O}><rect x="150" y="100" width="120" height="16" fill="#D9B48A"/></g>` + person(70, 44, '#2D3340', HAIR_SHORT, 0.75) + person(180, 44, '#8A8F98', HAIR_SHORT, 0.6) + person(240, 44, '#B5482F', HAIR_BACK, 0.6)),
  offerletter: svg('An open envelope with a letter and a red stamp of approval',
    `<rect width="280" height="160" fill="#FFF4D6"/><g ${O}><rect x="70" y="60" width="140" height="90" fill="#D9B48A"/><rect x="85" y="20" width="110" height="100" fill="#FFFDF8"/><path d="M100 45h80M100 62h80M100 79h50" fill="none" stroke="#B7BFC9"/><circle cx="170" cy="98" r="14" fill="${RED}"/></g>`),
  kanji141: svg('A reunion banner reading 再会 with 久しぶり and 恋人 written on name tags',
    `<rect width="280" height="160" fill="#FFF4D6"/><g ${O}><rect x="40" y="16" width="200" height="50" rx="6" fill="#FFFDF8"/><rect x="30" y="90" width="100" height="50" rx="6" fill="#FFFDF8"/><rect x="150" y="90" width="100" height="50" rx="6" fill="#FFFDF8"/></g><text x="140" y="52" text-anchor="middle" font-size="28" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">再会</text><text x="80" y="124" text-anchor="middle" font-size="18" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">久しぶり</text><text x="200" y="124" text-anchor="middle" font-size="22" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">恋人</text>`),
  kanji142: svg('A café table with a note reading 相談 and two cups, and the words 告白 and 相手',
    `<rect width="280" height="160" fill="#FAF5EA"/><g ${O}><rect x="30" y="20" width="220" height="120" rx="8" fill="#FFFDF8"/></g><text x="80" y="70" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">告白</text><text x="200" y="70" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">相手</text><text x="140" y="118" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">相談</text>`),
  kanji143: svg('An exam result notice reading 合格, with 受ける and 社内 written below',
    `<rect width="280" height="160" fill="#DDEFF7"/><g ${O}><rect x="30" y="16" width="220" height="128" rx="8" fill="#FFFDF8"/><circle cx="220" cy="46" r="16" fill="none" stroke="${RED}" stroke-width="4"/></g><text x="130" y="62" text-anchor="middle" font-size="32" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">合格</text><text x="90" y="118" text-anchor="middle" font-size="22" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">受ける</text><text x="200" y="118" text-anchor="middle" font-size="22" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">社内</text>`),
  novelist: svg('A woman writing at a desk piled with books, an old diary open beside her',
    `<rect width="280" height="160" fill="#FAF5EA"/><g ${O}><rect x="20" y="110" width="240" height="14" fill="#D9B48A"/><rect x="190" y="70" width="50" height="40" fill="#4C8AB5"/><rect x="196" y="56" width="40" height="14" fill="#7FA487"/><rect x="40" y="96" width="60" height="14" fill="#E8D7B0"/></g>` + person(140, 40, '#7FA487', HAIR_BACK, 0.75)),
  manuscript: svg('A thick stack of handwritten pages with red notes in the margins',
    `<rect width="280" height="160" fill="#FFF4D6"/><g ${O}><rect x="80" y="30" width="120" height="110" fill="#FFFDF8"/><rect x="74" y="36" width="120" height="110" fill="#FFFDF8"/><path d="M90 60h90M90 78h90M90 96h90M90 114h60" fill="none" stroke="#B7BFC9"/><path d="M170 52l14 10M168 92q10 8 18 0" fill="none" stroke="${RED}"/></g>`),
  newboss: svg('A stern man in a suit with folded arms standing in an office',
    `<rect width="280" height="160" fill="#DDEFF7"/><g ${O}><rect x="20" y="30" width="70" height="60" fill="#FFFDF8"/><rect x="200" y="30" width="60" height="60" fill="#FFFDF8"/></g>` + person(140, 34, '#2D3340', HAIR_SHORT, 0.85)),
  lateclock: svg('A big office clock showing just past nine, and a man running in',
    `<rect width="280" height="160" fill="#FAF5EA"/><g ${O}><circle cx="70" cy="70" r="44" fill="#FFFDF8"/><path d="M70 70v-30M70 70l-26 4" fill="none" stroke-width="5"/></g>` + person(190, 46, '#4C8AB5', HAIR_SHORT, 0.75)),
  noticeboard: svg('A neighbourhood notice board on a street corner with a clipboard hanging from it',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><path d="M90 150V90M190 150V90" fill="none" stroke-width="6"/><rect x="70" y="20" width="140" height="80" rx="4" fill="#D9B48A"/><rect x="86" y="32" width="40" height="52" fill="#FFFDF8"/><rect x="150" y="32" width="44" height="30" fill="#FFF4D6"/><rect x="138" y="70" width="44" height="22" fill="#F2A7B8"/></g>`),
  rubbish: svg('Neatly sorted rubbish bags under a net at a street collection point',
    `<rect width="280" height="160" fill="#DDEFF7"/><g ${O}><rect x="0" y="130" width="280" height="30" fill="#B7BFC9"/><circle cx="90" cy="112" r="24" fill="#FFFDF8"/><circle cx="140" cy="108" r="28" fill="#FFF4D6"/><circle cx="190" cy="112" r="24" fill="#DDEFF7"/><path d="M56 92q84-40 168 0" fill="none" stroke="#3E5A8A" stroke-dasharray="6 4"/></g>`),
  kanji144: svg('An old diary labelled 日記, a brush labelled 筆 and a book stamped 出版',
    `<rect width="280" height="160" fill="#FFF4D6"/><g ${O}><rect x="20" y="30" width="110" height="80" rx="6" fill="#B5482F"/><rect x="160" y="30" width="100" height="100" rx="6" fill="#FFFDF8"/></g><text x="75" y="80" text-anchor="middle" font-size="28" font-family="Klee One,sans-serif" font-weight="600" fill="#FFFDF8">日記</text><text x="75" y="140" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">筆</text><text x="210" y="90" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">出版</text>`),
  kanji145: svg('An office whiteboard reading 責任, with notes reading 役に立つ and 任せる',
    `<rect width="280" height="160" fill="#DDEFF7"/><g ${O}><rect x="20" y="16" width="240" height="128" rx="8" fill="#FFFDF8"/></g><text x="140" y="62" text-anchor="middle" font-size="32" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">責任</text><text x="80" y="118" text-anchor="middle" font-size="22" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">役に立つ</text><text x="205" y="118" text-anchor="middle" font-size="22" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">任せる</text>`),
  kanji146: svg('A clipboard with a red name stamp labelled 判子, and the words 断る and 認める',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><rect x="30" y="16" width="220" height="128" rx="8" fill="#FFFDF8"/><circle cx="210" cy="56" r="18" fill="none" stroke="${RED}" stroke-width="4"/></g><text x="110" y="64" text-anchor="middle" font-size="30" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">判子</text><text x="90" y="120" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">断る</text><text x="195" y="120" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">認める</text>`),
  checkup: svg('A doctor taking a man’s blood pressure with a cuff on his arm',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><rect x="30" y="30" width="60" height="44" rx="6" fill="#FFFDF8"/><path d="M42 60l10-14 10 18 10-22 10 18" fill="none" stroke="${RED}"/></g>` + person(140, 40, '#FFFDF8', HAIR_SHORT, 0.75) + person(220, 46, '#4C8AB5', HAIR_SHORT, 0.7)),
  hospitalbed: svg('An empty hospital bed by a window, a drip stand beside it',
    `<rect width="280" height="160" fill="#DDEFF7"/><g ${O}><rect x="40" y="96" width="170" height="24" fill="#FFFDF8"/><rect x="40" y="80" width="40" height="18" rx="6" fill="#FFFDF8"/><path d="M50 120v24M200 120v24M240 30v114" fill="none"/><rect x="228" y="34" width="24" height="32" rx="6" fill="#DDEFF7"/><rect x="170" y="20" width="60" height="50" fill="#FFF4D6"/></g>`),
  foodstall: svg('A small night food stall with a red lantern and steam rising from a pot',
    `<rect width="280" height="160" fill="#2D3340"/><g ${O}><rect x="60" y="60" width="160" height="70" fill="#D9B48A"/><path d="M50 60h180l-20-24H70z" fill="${RED}"/><ellipse cx="200" cy="44" rx="12" ry="16" fill="#F2C14E"/><path d="M110 50q6-10 0-20M130 50q6-10 0-20" fill="none" stroke="#FFFDF8"/></g>`),
  bigwaves: svg('Huge waves crashing on a beach with a red flag flying',
    `<rect width="280" height="160" fill="#DDEFF7"/><g ${O}><path d="M0 90q40-50 80 0t80 0 80 0 40 0v70H0z" fill="#4C8AB5"/><rect x="0" y="130" width="280" height="30" fill="#F2DDB0"/><path d="M240 130V70" fill="none" stroke-width="4"/><path d="M240 70l28 10-28 10z" fill="${RED}"/></g>`),
  oldschool: svg('An old wooden school building with its gate shut and a chain on it',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><rect x="40" y="40" width="200" height="80" fill="#D9B48A"/><path d="M30 40l110-26 110 26z" fill="#8A8F98"/><rect x="70" y="60" width="30" height="24" fill="#FFFDF8"/><rect x="180" y="60" width="30" height="24" fill="#FFFDF8"/><path d="M100 150v-30h80v30M100 135h80" fill="none" stroke-width="4"/></g>`),
  cranes: svg('Two construction cranes on a green hill above a small town',
    `<rect width="280" height="160" fill="#DDEFF7"/><g ${O}><path d="M0 120q140-60 280 0v40H0z" fill="#7FA487"/><path d="M90 100V30h60M90 40l50-10M200 90V24h50" fill="none" stroke="#F2C14E" stroke-width="5"/><rect x="30" y="120" width="30" height="24" fill="#FFFDF8"/><rect x="220" y="122" width="30" height="22" fill="#FFFDF8"/></g>`),
  kanji147: svg('A clinic chart reading 血圧, with 血 and 科学 written beside it',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><rect x="30" y="16" width="220" height="128" rx="8" fill="#FFFDF8"/></g><text x="140" y="62" text-anchor="middle" font-size="32" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">血圧</text><text x="80" y="120" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">血</text><text x="195" y="120" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">科学</text>`),
  kanji148: svg('A beach warning sign reading 危ない and 危険, with 保険 on a card',
    `<rect width="280" height="160" fill="#DDEFF7"/><g ${O}><rect x="30" y="16" width="140" height="90" rx="6" fill="#F2C14E"/><rect x="180" y="80" width="80" height="54" rx="6" fill="#FFFDF8"/></g><text x="100" y="54" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">危ない</text><text x="100" y="92" text-anchor="middle" font-size="26" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">危険</text><text x="220" y="116" text-anchor="middle" font-size="22" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">保険</text>`),
  kanji149: svg('A town notice reading 平和, with 平日 and 争う written below',
    `<rect width="280" height="160" fill="#FFF4D6"/><g ${O}><rect x="30" y="16" width="220" height="128" rx="8" fill="#FFFDF8"/></g><text x="140" y="62" text-anchor="middle" font-size="32" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">平和</text><text x="85" y="120" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">平日</text><text x="195" y="120" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">争う</text>`),
  strategy: svg('A new company president pointing at a chart in front of a meeting room',
    `<rect width="280" height="160" fill="#DDEFF7"/><g ${O}><rect x="130" y="20" width="130" height="90" rx="6" fill="#FFFDF8"/><path d="M146 92l28-24 24 12 40-40" fill="none" stroke="${RED}" stroke-width="4"/></g>` + person(80, 40, '#2D3340', HAIR_SHORT, 0.8)),
  reformchart: svg('A whiteboard with an old plan crossed out and a new plan drawn beside it',
    `<rect width="280" height="160" fill="#FAF5EA"/><g ${O}><rect x="20" y="20" width="240" height="120" rx="8" fill="#FFFDF8"/><rect x="40" y="40" width="80" height="80" fill="#EEF0E2"/><path d="M40 40l80 80M120 40l-80 80" fill="none" stroke="${RED}" stroke-width="4"/><rect x="160" y="40" width="80" height="80" fill="#DDEFF7"/><path d="M175 100l20-30 20 18 15-30" fill="none" stroke="#7FA487" stroke-width="4"/></g>`),
  contestposter: svg('A poster for a writing contest with a golden pen and a ribbon',
    `<rect width="280" height="160" fill="#FFF4D6"/><g ${O}><rect x="70" y="14" width="140" height="132" rx="6" fill="#FFFDF8"/><path d="M110 120l50-80 10 6-50 80z" fill="#F2C14E"/><circle cx="170" cy="110" r="16" fill="${RED}"/><path d="M164 124l-6 18M176 124l6 18" fill="none" stroke="${RED}" stroke-width="4"/></g>`),
  deadlinecal: svg('A wall calendar with one date circled in red and a clock beside it',
    `<rect width="280" height="160" fill="#FAF5EA"/><g ${O}><rect x="30" y="20" width="140" height="120" rx="6" fill="#FFFDF8"/><rect x="30" y="20" width="140" height="24" fill="${RED}"/><path d="M50 64h100M50 88h100M50 112h100M80 44v90M110 44v90M140 44v90" fill="none" stroke="#B7BFC9"/><circle cx="125" cy="100" r="12" fill="none" stroke="${RED}" stroke-width="4"/><circle cx="220" cy="80" r="34" fill="#FFFDF8"/><path d="M220 80v-22M220 80l16 8" fill="none" stroke-width="4"/></g>`),
  carehome: svg('A bright care home building with a garden bench and flowers',
    `<rect width="280" height="160" fill="#DDEFF7"/><g ${O}><rect x="40" y="40" width="200" height="90" fill="#FFFDF8"/><path d="M30 40h220l-20-20H50z" fill="#E8833A"/><rect x="70" y="60" width="30" height="24" fill="#DDEFF7"/><rect x="180" y="60" width="30" height="24" fill="#DDEFF7"/><rect x="126" y="90" width="28" height="40" fill="#D9B48A"/><circle cx="60" cy="140" r="6" fill="#F2A7B8"/><circle cx="220" cy="140" r="6" fill="#F2C14E"/></g>`),
  wheelchair: svg('A young woman pushing her grandmother in a wheelchair along a path',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><circle cx="120" cy="128" r="22" fill="none" stroke-width="5"/><path d="M100 104h44v-30" fill="none" stroke-width="5"/></g>` + person(120, 52, '#B5482F', HAIR_BACK, 0.6) + person(190, 36, '#7FA487', HAIR_BACK, 0.75)),
  kanji150: svg('A wishing board with cards reading 望む and 願う, and a tree labelled 自然',
    `<rect width="280" height="160" fill="#FFF4D6"/><g ${O}><rect x="20" y="20" width="110" height="50" rx="6" fill="#FFFDF8"/><rect x="20" y="90" width="110" height="50" rx="6" fill="#FFFDF8"/><circle cx="210" cy="64" r="40" fill="#7FA487"/><rect x="202" y="100" width="16" height="40" fill="#D9B48A"/></g><text x="75" y="54" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">望む</text><text x="75" y="124" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">願う</text><text x="210" y="72" text-anchor="middle" font-size="22" fill="#FFFDF8" font-family="Klee One,sans-serif" font-weight="600">自然</text>`),
  kanji151: svg('A note reading 突然 with 落ちる and 付ける written below',
    `<rect width="280" height="160" fill="#FAF5EA"/><g ${O}><rect x="30" y="16" width="220" height="128" rx="8" fill="#FFFDF8"/></g><text x="140" y="62" text-anchor="middle" font-size="32" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">突然</text><text x="85" y="120" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">落ちる</text><text x="195" y="120" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">付ける</text>`),
  kanji152: svg('A notice reading 労働 with 給料 and 戦う written below',
    `<rect width="280" height="160" fill="#EEF0E2"/><g ${O}><rect x="30" y="16" width="220" height="128" rx="8" fill="#FFFDF8"/></g><text x="140" y="62" text-anchor="middle" font-size="32" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">労働</text><text x="85" y="120" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">給料</text><text x="195" y="120" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">戦う</text>`),
  toothache: svg('A man holding his swollen cheek with an ice pack',
    `<rect width="280" height="160" fill="#FAF5EA"/><g ${O}><rect x="160" y="50" width="30" height="30" rx="6" fill="#DDEFF7"/><path d="M190 40l12-10M196 56l16 0M190 72l12 10" fill="none" stroke="${RED}" stroke-width="3"/></g>` + person(140, 40, '#4C8AB5', HAIR_SHORT, 0.8)),
  dentistchair: svg('A dentist’s chair under a bright round lamp, with a tray of tools',
    `<rect width="280" height="160" fill="#DDEFF7"/><g ${O}><path d="M60 120h120l30-40h30" fill="none" stroke-width="14" stroke="#7FA487"/><path d="M120 120v24M90 144h60" fill="none" stroke-width="6"/><circle cx="200" cy="30" r="20" fill="#F2C14E"/><path d="M200 50v20" fill="none" stroke-width="4"/><rect x="30" y="60" width="60" height="14" rx="4" fill="#FFFDF8"/></g>`),
  salon: svg('A hair salon with a big mirror, a chair and scissors on the counter',
    `<rect width="280" height="160" fill="#FFF4D6"/><g ${O}><rect x="80" y="16" width="120" height="80" rx="40" fill="#DDEFF7"/><rect x="60" y="96" width="160" height="12" fill="#D9B48A"/><rect x="110" y="114" width="60" height="30" rx="8" fill="${RED}"/><circle cx="220" cy="88" r="6" fill="none"/><circle cx="232" cy="88" r="6" fill="none"/><path d="M224 84l14-14M230 84l-12-14" fill="none"/></g>`),
  mirrorcut: svg('A woman with a fresh short haircut smiling into a hand mirror',
    `<rect width="280" height="160" fill="#FAF5EA"/><g ${O}><ellipse cx="200" cy="70" rx="26" ry="34" fill="#DDEFF7"/><path d="M200 104v30" fill="none" stroke-width="6"/></g>` + person(110, 40, '#B5482F', HAIR_SHORT, 0.8)),
  spices: svg('A shelf of seasonings: a soy sauce bottle, a miso tub and a salt jar',
    `<rect width="280" height="160" fill="#FAF5EA"/><g ${O}><rect x="20" y="130" width="240" height="10" fill="#D9B48A"/><path d="M60 130V70l10-16h12l10 16v60z" fill="#5A3A2A"/><rect x="120" y="96" width="60" height="34" rx="6" fill="#E8D7B0"/><rect x="200" y="80" width="40" height="50" rx="8" fill="#FFFDF8"/></g>`),
  recipebook: svg('An open recipe book beside a steaming bowl of soup',
    `<rect width="280" height="160" fill="#FFF4D6"/><g ${O}><path d="M20 120l70-14 70 14V40l-70-14-70 14z" fill="#FFFDF8"/><path d="M90 26v94" fill="none"/><path d="M34 56h44M34 72h44M104 56h44M104 72h44" fill="none" stroke="#B7BFC9"/><path d="M180 100h80q-6 36-40 36t-40-36z" fill="${RED}"/><path d="M206 92q6-10 0-20M224 92q6-10 0-20" fill="none" stroke="#B7BFC9"/></g>`),
  kanji153: svg('A dentist’s chart with 歯, 指 and 鼻 labelled',
    `<rect width="280" height="160" fill="#DDEFF7"/><g ${O}><rect x="20" y="20" width="240" height="120" rx="8" fill="#FFFDF8"/></g><text x="70" y="94" text-anchor="middle" font-size="40" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">歯</text><text x="140" y="94" text-anchor="middle" font-size="40" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">指</text><text x="210" y="94" text-anchor="middle" font-size="40" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">鼻</text>`),
  kanji154: svg('A salon price list with 髪, 腕 and 背 written on it',
    `<rect width="280" height="160" fill="#FFF4D6"/><g ${O}><rect x="20" y="20" width="240" height="120" rx="8" fill="#FFFDF8"/></g><text x="70" y="94" text-anchor="middle" font-size="40" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">髪</text><text x="140" y="94" text-anchor="middle" font-size="40" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">腕</text><text x="210" y="94" text-anchor="middle" font-size="40" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">背</text>`),
  kanji155: svg('Three tasting cards reading 甘い, 辛い and 苦い',
    `<rect width="280" height="160" fill="#FAF5EA"/><g ${O}><rect x="14" y="40" width="80" height="80" rx="8" fill="#F2A7B8"/><rect x="100" y="40" width="80" height="80" rx="8" fill="#E8833A"/><rect x="186" y="40" width="80" height="80" rx="8" fill="#7FA487"/></g><text x="54" y="88" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">甘い</text><text x="140" y="88" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">辛い</text><text x="226" y="88" text-anchor="middle" font-size="24" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">苦い</text>`),
  launchstage: svg('A small stage with a product on a stand under a spotlight, and rows of chairs',
    `<rect width="280" height="160" fill="#DDEFF7"/><g ${O}><rect x="40" y="90" width="200" height="16" fill="#D9B48A"/><rect x="126" y="56" width="28" height="34" rx="4" fill="${RED}"/><path d="M140 0l-30 56h60z" fill="#FFF4D6" opacity="0.7"/><rect x="50" y="124" width="24" height="16" rx="3" fill="#7FA487"/><rect x="90" y="124" width="24" height="16" rx="3" fill="#7FA487"/><rect x="166" y="124" width="24" height="16" rx="3" fill="#7FA487"/><rect x="206" y="124" width="24" height="16" rx="3" fill="#7FA487"/></g>`),
  stiffneck: svg('A man at a desk late at night rubbing his stiff shoulder',
    `<rect width="280" height="160" fill="#2D3550"/><g ${O}><rect x="150" y="96" width="110" height="10" fill="#D9B48A"/><rect x="180" y="62" width="50" height="34" rx="4" fill="#DDEFF7"/><circle cx="240" cy="30" r="10" fill="#F2C14E"/></g>` + person(110, 40, '#4C8AB5', HAIR_SHORT, 0.8)),
  boxpacking: svg('Cardboard boxes half packed with books, and a roll of tape',
    `<rect width="280" height="160" fill="#FAF5EA"/><g ${O}><rect x="30" y="80" width="90" height="60" fill="#D9B48A"/><path d="M30 80l-14-16M120 80l14-16" fill="none"/><rect x="46" y="66" width="14" height="24" fill="${RED}"/><rect x="62" y="70" width="14" height="20" fill="#7FA487"/><rect x="150" y="60" width="90" height="80" fill="#D9B48A"/><path d="M150 76h90" fill="none"/><circle cx="196" cy="40" r="14" fill="#E8D7B0"/><circle cx="196" cy="40" r="6" fill="#FAF5EA"/></g>`),
  movers: svg('Two movers carrying a big box to a small truck',
    `<rect width="280" height="160" fill="#DDEFF7"/><g ${O}><rect x="170" y="60" width="90" height="70" rx="6" fill="#FFFDF8"/><rect x="236" y="80" width="30" height="50" rx="4" fill="#7FA487"/><circle cx="190" cy="134" r="10" fill="#555"/><circle cx="246" cy="134" r="10" fill="#555"/><rect x="70" y="76" width="60" height="40" fill="#D9B48A"/></g>` + person(50, 50, '#4C8AB5', HAIR_SHORT, 0.65) + person(130, 50, '#4C8AB5', HAIR_SHORT, 0.65)),
  caretaker: svg('A building manager by a noticeboard full of rules at the entrance',
    `<rect width="280" height="160" fill="#FFF4D6"/><g ${O}><rect x="150" y="24" width="110" height="90" rx="4" fill="#FFFDF8"/><path d="M164 44h80M164 60h80M164 76h80M164 92h60" fill="none" stroke="#B7BFC9"/><circle cx="160" cy="30" r="4" fill="${RED}"/></g>` + person(70, 40, '#7FA487', HAIR_SHORT, 0.8)),
  noisewall: svg('A wall with sound lines coming through it from a drill next door',
    `<rect width="280" height="160" fill="#FAF5EA"/><g ${O}><rect x="130" y="10" width="20" height="140" fill="#E8D7B0"/><rect x="180" y="70" width="60" height="18" rx="4" fill="#F2C14E"/><path d="M180 79h-20" fill="none" stroke-width="5"/><path d="M110 50q-10 10 0 20M96 40q-16 20 0 40M82 30q-22 30 0 60" fill="none" stroke="${RED}" stroke-width="3"/></g>`),
  kanji156: svg('A body chart with 肩, 腰 and 骨 labelled',
    `<rect width="280" height="160" fill="#DDEFF7"/><g ${O}><rect x="20" y="20" width="240" height="120" rx="8" fill="#FFFDF8"/></g><text x="70" y="94" text-anchor="middle" font-size="40" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">肩</text><text x="140" y="94" text-anchor="middle" font-size="40" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">腰</text><text x="210" y="94" text-anchor="middle" font-size="40" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">骨</text>`),
  kanji157: svg('Moving labels reading 箱, 棚 and 壁',
    `<rect width="280" height="160" fill="#FAF5EA"/><g ${O}><rect x="14" y="40" width="80" height="80" rx="4" fill="#D9B48A"/><rect x="100" y="40" width="80" height="80" rx="4" fill="#D9B48A"/><rect x="186" y="40" width="80" height="80" rx="4" fill="#D9B48A"/></g><text x="54" y="94" text-anchor="middle" font-size="36" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">箱</text><text x="140" y="94" text-anchor="middle" font-size="36" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">棚</text><text x="226" y="94" text-anchor="middle" font-size="36" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">壁</text>`),
  kanji158: svg('A notice in the hallway with 床, 鏡 and 鳴 written large',
    `<rect width="280" height="160" fill="#FFF4D6"/><g ${O}><rect x="20" y="20" width="240" height="120" rx="8" fill="#FFFDF8"/></g><text x="70" y="94" text-anchor="middle" font-size="40" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">床</text><text x="140" y="94" text-anchor="middle" font-size="40" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">鏡</text><text x="210" y="94" text-anchor="middle" font-size="40" font-family="Klee One,sans-serif" font-weight="600" fill="${INK}">鳴</text>`),
} as Record<Scene, string>;

export function ill(scene: Scene, cls = ''): HTMLElement {
  const d = document.createElement('div');
  d.className = `ill ${cls}`.trim();
  d.innerHTML = SCENES[scene];
  return d;
}

const avatar = (hair: string, top: string) => `<svg class="av" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="24" fill="${top}" opacity=".28"/><path d="M7 48c0-11 8-16 17-16s17 5 17 16z" fill="${top}"/><circle cx="24" cy="20" r="10.5" fill="#F1CFAE"/><path d="${hair}" fill="${INK}"/></svg>`;
export const AVATARS: Record<'f' | 'm', string> = {
  f: avatar('M12 31c-3-15 3-24 12-24s15 9 12 24c-1-8-3-13-6-16c-4 3-9 4-13 3c-3 3-4 7-5 13z', LEAF),
  m: avatar('M13.5 20c-1-9 4-13 10.5-13s11.500 4 10.500 13c-3-5-6-7-10.500-7s-7.500 2-10.500 7z', RED),
};
export const SPEAKER = { f: 'Nanami', m: 'Keita' };
export function av(kind: 'f' | 'm'): HTMLElement { const s = document.createElement('span'); s.style.lineHeight = '0'; s.innerHTML = AVATARS[kind]; return s; }

export const ICONS = {
  kana: `<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="5" y="5" width="38" height="38" rx="10" fill="var(--tint)"/><text x="24" y="34" text-anchor="middle" font-size="27" font-family="Klee One,sans-serif" font-weight="500" fill="var(--accent)">あ</text></svg>`,
  words: `<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"><path d="M6 10h13a5 5 0 0 1 5 5v25a5 5 0 0 0-5-4H6zM42 10H29a5 5 0 0 0-5 5v25a5 5 0 0 1 5-4h13z" fill="var(--tint)"/><path d="M11 18h7M11 24h7M30 18h7M30 24h7"/></svg>`,
};
