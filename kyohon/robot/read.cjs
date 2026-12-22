// Reads the course out as text. Start the dev server first: npx vite --port 5199 --strictPort
// Then: node robot/read.cjs FROM TO OUT.txt  (steps are 0-based)
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const [from, to] = process.argv.slice(2, 4).map(Number), out = process.argv[4];
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 780 } });
  p.on('pageerror', (e) => console.error(String(e)));
  await p.goto('http://localhost:5199/robot/read.html'); await p.waitForFunction('window.ready', null, { timeout: 300000 });
  await p.evaluate((n) => window.prime(n), from);
  fs.writeFileSync(out, '');
  for (let n = from; n < to; n += 20) fs.appendFileSync(out, await p.evaluate(([a, z]) => window.read(a, z), [n, Math.min(n + 20, to)]));
  await b.close();
})();
