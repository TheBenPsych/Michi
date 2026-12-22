// The recorded voices are 1.3 GB, so they are not part of the app. They sit in bundles of about 32 MB on one GitHub release
// (tag shirube-voices) and the app downloads each bundle once. This script works out which lines are new or re-recorded since
// the last run and puts only those in new bundles, so an update never downloads the same voice twice.
//
//   node scripts/voice-bundles.mjs <old index.json or -> <output folder>
//
// Output: the new bundles, index.json (every line's fingerprint, for the next run) and voices.json (the bundle list the app
// ships with, in public/). Bundles are read in order, so a re-recorded line in a later bundle replaces the older one.
// Bundle: "SHV1", then for each line: id length (2 bytes), id, pack length (4 bytes), pack. Numbers are big-endian.
// Pack (one line's clips): 4-byte little-endian header length, a JSON header {"f": [offset, length], "f-s": ...}, the Ogg Opus
// clips. src/audio.ts reads clips from packs.
import { readdirSync, readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

const [oldPath, out] = process.argv.slice(2), dir = 'public/voice', SIZE = 32 * 1024 * 1024;
if (!oldPath || !out) { console.error('usage: voice-bundles.mjs <old index or -> <output folder>'); process.exit(1); }
const old = existsSync(oldPath) ? JSON.parse(readFileSync(oldPath, 'utf8')) : { bundles: [], ids: {} };
mkdirSync(out, { recursive: true });

const groups = new Map();
for (const f of readdirSync(dir).sort()) {
  const m = /^([\w-]+)-((?:f|m)q?(?:-s)?)\.ogg$/.exec(f);
  if (!m) throw new Error(`Unexpected file in ${dir}: ${f}`);
  if (!groups.has(m[1])) groups.set(m[1], []);
  groups.get(m[1]).push([m[2], f]);
}
// Lines in course order (as in lines.json) first, so the first bundles hold the first chapters.
const order = [...Object.keys(JSON.parse(readFileSync('src/data/lines.json', 'utf8'))).filter((id) => groups.has(id))];
const ids = [...new Set([...order, ...groups.keys()])];

const index = { bundles: [...old.bundles], ids: { ...old.ids } };
let parts = [], size = 0, count = 0, added = 0;
const flush = () => {
  if (!parts.length) return;
  const body = Buffer.concat([Buffer.from('SHV1'), ...parts]), name = `voices-${createHash('sha256').update(body).digest('hex').slice(0, 16)}.bin`;
  writeFileSync(join(out, name), body);
  index.bundles.push([name, body.length]);
  parts = []; size = 0;
};
for (const id of ids) {
  const header = {}, bodies = [];
  let off = 0;
  for (const [key, f] of groups.get(id)) { const b = readFileSync(join(dir, f)); header[key] = [off, b.length]; bodies.push(b); off += b.length; }
  const h = Buffer.from(JSON.stringify(header)), len = Buffer.alloc(4); len.writeUInt32LE(h.length);
  const pack = Buffer.concat([len, h, ...bodies]), print = createHash('sha256').update(pack).digest('hex').slice(0, 16);
  if (index.ids[id] === print) continue;
  index.ids[id] = print; added++;
  const name = Buffer.from(id), head = Buffer.alloc(2 + name.length + 4);
  head.writeUInt16BE(name.length, 0); name.copy(head, 2); head.writeUInt32BE(pack.length, 2 + name.length);
  parts.push(head, pack); size += head.length + pack.length; count++;
  if (size >= SIZE) flush();
}
flush();
writeFileSync(join(out, 'index.json'), JSON.stringify(index));
writeFileSync('public/voices.json', JSON.stringify(index.bundles));
console.log(`${ids.length} lines, ${added} new or changed, ${index.bundles.length - old.bundles.length} new bundles, ${index.bundles.length} in all, ${(index.bundles.reduce((n, b) => n + b[1], 0) / 1e6).toFixed(0)} MB`);
