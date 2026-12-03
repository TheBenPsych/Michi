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
  `<text x="140" y="68" text-anchor="middle" font-size="40" font-family="Zen Maru Gothic,sans-serif" font-weight="700" fill="#FFF7E8" letter-spacing="30">${text}</text>`);
/** A number card: the digits, and the same number of dots below, so the picture shows the amount without any Japanese. */
const numCard = (n: number) => svg(`The number ${n}`, `<rect width="280" height="160" fill="#EEE9DD"/><rect x="70" y="14" width="140" height="132" rx="10" fill="#FFFDF8" ${O}/>` +
  `<text x="140" y="84" text-anchor="middle" font-size="58" font-family="Lexend,sans-serif" font-weight="600" fill="#2D2823">${n}</text>` +
  Array.from({ length: n }, (_, i) => `<circle cx="${140 - ((Math.min(n, 5) - 1) * 14) / 2 + (i % 5) * 14}" cy="${108 + Math.floor(i / 5) * 14}" r="5" fill="${RED}"/>`).join(''));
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
    `<text x="143" y="72" text-anchor="middle" font-size="36" font-family="Zen Maru Gothic,sans-serif" font-weight="700" fill="#2D2823" letter-spacing="6">あおき</text>` +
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
    `<text x="104" y="74" text-anchor="middle" font-size="40" font-family="Zen Maru Gothic,sans-serif" font-weight="700" fill="#F3EDE0">あいう</text>` +
    `<rect y="136" width="280" height="24" fill="#D8C7A8"/><path d="M0 136h280" stroke="${INK}" stroke-width="2"/>` + person(214, 52, SLATE, HAIR_SHORT, 1.35) +
    `<path d="M196 104L172 74" stroke="${INK}" stroke-width="11" stroke-linecap="round"/><path d="M196 104L172 74" stroke="${SLATE}" stroke-width="7" stroke-linecap="round"/>`),
  noren: svg('A shop doorway with a short cloth curtain that reads すし',
    `<rect width="280" height="160" fill="#E9DCC6"/><rect x="40" y="10" width="200" height="150" fill="#7A5A3C" stroke="${INK}" stroke-width="2"/><rect x="58" y="70" width="164" height="90" fill="#4A3B30"/>` +
    `<path d="M50 22h180" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>` +
    `<g ${O}><path d="M56 24h54v62h-54z" fill="#2E4A6B"/><path d="M113 24h54v62h-54z" fill="#2E4A6B"/><path d="M170 24h54v62h-54z" fill="#2E4A6B"/></g>` +
    `<text x="140" y="68" text-anchor="middle" font-size="40" font-family="Zen Maru Gothic,sans-serif" font-weight="700" fill="#FFF7E8" letter-spacing="30">すし</text>`),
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
    `<text x="140" y="110" text-anchor="middle" font-size="36" font-family="Zen Maru Gothic,sans-serif" font-weight="700" fill="#2D2823" letter-spacing="8">みか</text>`),
  catcafe: svg('A café front with a hanging sign that reads ねこ',
    `<rect width="280" height="160" fill="#E6EEF0"/><g ${O}><rect x="30" y="30" width="220" height="130" fill="#F3E3C7"/><path d="M22 34h236l-12-18H34z" fill="#5E7D5A"/>` +
    `<rect x="48" y="70" width="90" height="70" fill="${GLASS}"/><rect x="160" y="70" width="70" height="90" fill="${WOOD}"/><circle cx="218" cy="116" r="3" fill="${INK}"/>` +
    `<path d="M70 140c-2-12 2-20 12-20s14 8 12 20z" fill="#E39A4C"/><path d="M72 122l2-8l6 6M92 122l-2-8l-6 6" fill="#E39A4C"/>` +
    `<path d="M150 40v8M210 40v8" fill="none"/><rect x="140" y="48" width="80" height="22" rx="4" fill="#FFFDF8"/></g>` +
    `<text x="180" y="65" text-anchor="middle" font-size="17" font-family="Zen Maru Gothic,sans-serif" font-weight="700" fill="#2D2823" letter-spacing="6">ねこ</text>`),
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
    `<text x="140" y="80" text-anchor="middle" font-size="56" font-family="Zen Maru Gothic,sans-serif" font-weight="700" fill="#FFF7E8">ゆ</text>`),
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
    `<text x="200" y="77" text-anchor="middle" font-size="24" font-family="Zen Maru Gothic,sans-serif" font-weight="700" fill="#B5482F" letter-spacing="2">きって</text>`)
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
  kana: `<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="5" y="5" width="38" height="38" rx="10" fill="var(--tint)"/><text x="24" y="34" text-anchor="middle" font-size="27" font-family="Zen Maru Gothic,sans-serif" font-weight="500" fill="var(--accent)">あ</text></svg>`,
  words: `<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"><path d="M6 10h13a5 5 0 0 1 5 5v25a5 5 0 0 0-5-4H6zM42 10H29a5 5 0 0 0-5 5v25a5 5 0 0 1 5-4h13z" fill="var(--tint)"/><path d="M11 18h7M11 24h7M30 18h7M30 24h7"/></svg>`,
};
