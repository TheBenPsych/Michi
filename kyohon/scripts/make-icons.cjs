// Renders the logo (Shiru's face on teal) as the Android launcher icons and the Windows icon source.
// Run: node scripts/make-icons.cjs   then for Windows: npx tauri icon scripts/icon-1024.png
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const RES = path.resolve(__dirname, '../android/app/src/main/res');
const D = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };
const BG = '#1FD6B5';
// Same drawing as the app: src/logo.ts is bundled and run here, so the two never drift.
let art, mono;
async function load() {
  const { build } = require('vite'), root = path.resolve(__dirname, '..');
  const out = await build({ root, configFile: false, logLevel: 'error', publicDir: false, build: { write: false, lib: { entry: path.join(root, 'src/logo.ts'), formats: ['cjs'], fileName: 'logo' } } });
  const m = { exports: {} }; new Function('module', 'exports', [].concat(out)[0].output[0].code)(m, m.exports);
  art = () => m.exports.logoArt(); mono = m.exports.logoArt(true); // mono: white shapes with the face cut out (Android 13 themed icon and the reminder icon)
}
// kind: sq / round = legacy icon with its background; fg = adaptive foreground (transparent);
// mono = Android 13 themed icon; stat = the small white icon beside a reminder; win = edge to edge (Windows).
const svg = (kind) => {
  if (kind === 'win') return `<svg viewBox="18 18 72 72" xmlns="http://www.w3.org/2000/svg"><rect x="18" y="18" width="72" height="72" rx="16" fill="${BG}"/>${art()}</svg>`;
  if (kind === 'mono') return `<svg viewBox="0 0 108 108" xmlns="http://www.w3.org/2000/svg"><defs><mask id="m">${mono}</mask></defs><rect width="108" height="108" fill="#000" mask="url(#m)"/></svg>`;
  if (kind === 'stat') return `<svg viewBox="22 20 64 64" xmlns="http://www.w3.org/2000/svg"><defs><mask id="m">${mono}</mask></defs><rect width="108" height="108" fill="#fff" mask="url(#m)"/></svg>`;
  // Legacy icons show the 72-unit visible area of the 108 canvas, so crop to 18..90.
  const vb = kind === 'fg' ? '0 0 108 108' : '18 18 72 72';
  return `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg">${kind === 'fg' ? '' : `<rect width="108" height="108" fill="${BG}"/>`}${art()}</svg>`;
};
const page = (size, kind) => `<!doctype html><style>html,body{margin:0;width:${size}px;height:${size}px;background:transparent}
.b{width:100%;height:100%;overflow:hidden;border-radius:${kind === 'round' ? '50%' : kind === 'sq' ? '22%' : '0'}}
.b svg{width:100%;height:100%;display:block}</style><div class="b">${svg(kind)}</div>`;
(async () => {
  await load();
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
  for (const [dir, s] of Object.entries(D)) { fs.mkdirSync(`${RES}/drawable-${dir}`, { recursive: true }); await shot(Math.round(24 * s), 'stat', `${RES}/drawable-${dir}/ic_stat_shiru.png`); }
  await shot(1024, 'win', path.resolve(__dirname, 'icon-1024.png'));
  await b.close();
  console.log('icons written');
})();
