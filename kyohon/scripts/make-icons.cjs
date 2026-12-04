// Renders the Shirube name seal (標 stamp) as the Android launcher icons and the Windows icon source.
// Run: node scripts/make-icons.cjs   then for Windows: npx tauri icon scripts/icon-1024.png
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const RES = path.resolve(__dirname, '../android/app/src/main/res');
const D = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };
const BG = '#F6F0E4', SEAL = '#B5432B';
// Same drawing as src/logo.ts (read from it so the two never drift).
const src = fs.readFileSync(path.resolve(__dirname, '../src/logo.ts'), 'utf8');
const HYO = src.match(/HYO = '([^']+)'/)[1];
const art = (seal, cut) => `<rect x="30" y="30" width="48" height="48" rx="8" fill="${seal}"/><rect x="33.5" y="33.5" width="41" height="41" rx="5" fill="none" stroke="${cut}" stroke-width="1.3"/><g transform="translate(36 35.5) scale(.036)"><path d="${HYO}" fill="${cut}"/></g>`;
// kind: sq / round = legacy icon with paper background; fg = adaptive foreground (transparent);
// mono = Android 13 themed icon (seal with the kanji cut out); win = seal alone, edge to edge (Windows).
const svg = (kind) => {
  if (kind === 'win') return `<svg viewBox="29.5 29.5 49 49" xmlns="http://www.w3.org/2000/svg">${art(SEAL, BG)}</svg>`;
  if (kind === 'mono') return `<svg viewBox="0 0 108 108" xmlns="http://www.w3.org/2000/svg"><defs><mask id="m"><rect width="108" height="108" fill="#fff"/><rect x="33.5" y="33.5" width="41" height="41" rx="5" fill="none" stroke="#000" stroke-width="1.3"/><g transform="translate(36 35.5) scale(.036)"><path d="${HYO}" fill="#000"/></g></mask></defs><rect x="30" y="30" width="48" height="48" rx="8" fill="#000" mask="url(#m)"/></svg>`;
  // Legacy icons show the 72-unit visible area of the 108 canvas, so crop to 18..90.
  const vb = kind === 'fg' ? '0 0 108 108' : '18 18 72 72';
  return `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg">${kind === 'fg' ? '' : `<rect width="108" height="108" fill="${BG}"/>`}${art(SEAL, BG)}</svg>`;
};
const page = (size, kind) => `<!doctype html><style>html,body{margin:0;width:${size}px;height:${size}px;background:transparent}
.b{width:100%;height:100%;overflow:hidden;border-radius:${kind === 'round' ? '50%' : kind === 'sq' ? '22%' : '0'}}
.b svg{width:100%;height:100%;display:block}</style><div class="b">${svg(kind)}</div>`;
(async () => {
  const b = await chromium.launch();
  const shot = async (px, kind, file) => {
    const p = await b.newPage({ viewport: { width: px, height: px } });
    await p.setContent(page(px, kind));
    await p.screenshot({ path: file, omitBackground: true });
    await p.close();
  };
  for (const [dir, s] of Object.entries(D))
    for (const [name, kind, size] of [['ic_launcher', 'sq', 48], ['ic_launcher_round', 'round', 48], ['ic_launcher_foreground', 'fg', 108], ['ic_launcher_monochrome', 'mono', 108]])
      await shot(Math.round(size * s), kind, `${RES}/mipmap-${dir}/${name}.png`);
  await shot(1024, 'win', path.resolve(__dirname, 'icon-1024.png'));
  await b.close();
  console.log('icons written');
})();
