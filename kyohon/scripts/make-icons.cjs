// Renders the Shirube way-marker as the Android launcher icons and the Windows icon source. Run: node scripts/make-icons.cjs
// Then for Windows: npx tauri icon scripts/icon-1024.png
const { chromium } = require('playwright');
const path = require('path');
const RES = path.resolve(__dirname, '../android/app/src/main/res');
const D = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };
const BG = '#F3EDE0';
// Same drawing as src/logo.ts (kept here so this script runs without a build).
const mark = (bg) => `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">${bg ? `<rect width="120" height="120" fill="${bg}"/>` : ''}<path d="M60 98 L20 112 L100 112 Z" fill="#E4DACA"/><rect x="48" y="22" width="24" height="70" rx="11" fill="#B5482F"/><path d="M53 40h14M53 50h14M53 60h14" stroke="#FAF5EA" stroke-width="3" stroke-linecap="round"/><circle cx="60" cy="16" r="4" fill="#2D2823"/></svg>`;
const page = (size, kind) => `<!doctype html><style>html,body{margin:0;width:${size}px;height:${size}px;background:transparent}
.b{width:100%;height:100%;overflow:hidden;border-radius:${kind === 'round' ? '50%' : kind === 'sq' ? '22%' : '0'};background:${kind === 'fg' ? 'transparent' : BG};display:grid;place-items:center}
.b svg{width:${kind === 'fg' ? 62 : kind === 'big' ? 100 : 94}%;height:auto;display:block}</style><div class="b">${mark(null)}</div>`;
(async () => {
  const b = await chromium.launch();
  const shot = async (px, kind, file) => {
    const p = await b.newPage({ viewport: { width: px, height: px } });
    await p.setContent(page(px, kind));
    await p.screenshot({ path: file, omitBackground: true });
    await p.close();
  };
  for (const [dir, s] of Object.entries(D))
    for (const [name, kind, size] of [['ic_launcher', 'sq', 48], ['ic_launcher_round', 'round', 48], ['ic_launcher_foreground', 'fg', 108]])
      await shot(Math.round(size * s), kind, `${RES}/mipmap-${dir}/${name}.png`);
  await shot(1024, 'big', path.resolve(__dirname, 'icon-1024.png'));
  await b.close();
  console.log('icons written');
})();
