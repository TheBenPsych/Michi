// Course robot driver. Start the dev server first: npx vite --port 5199 --strictPort
// Then: node robot/drive.cjs FROM TO OUT.json [CHUNK]  (steps are 0-based; issues are written to OUT.json)
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const [from, to, out, chunk = 100] = process.argv.slice(2).map((x, i) => (i === 2 ? x : +x));
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 780 } });
  p.on('pageerror', (e) => fs.appendFileSync(out + '.err', String(e) + '\n'));
  await p.goto('http://localhost:5199/robot/index.html'); await p.waitForFunction('window.ready', null, { timeout: 300000 });
  const all = []; await p.evaluate((n) => window.prime(n), from);
  let tot = {};
  for (let n = from; n < to; n += chunk) {
    const r = await p.evaluate(([a, z]) => window.robot(a, z), [n, Math.min(n + chunk, to)]);
    all.push(...r.issues); tot = r; console.log(n, r.cardsTotal, r.answered, all.length);
    fs.writeFileSync(out, JSON.stringify(all, null, 0));
  }
  const heard = await p.evaluate(() => [...window.heardAll]);
  const sigs = await p.evaluate(() => window.sigs());
  fs.writeFileSync(out + '.heard.json', JSON.stringify(heard)); fs.writeFileSync(out + '.sigs.json', JSON.stringify(sigs, null, 1));
  await b.close();
})();
