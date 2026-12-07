// Packs the recorded line clips in dist/voice into one file per line, after `vite build`.
// Why: an Android APK holds at most 65,535 files, and the course has more clips than that
// (normal + slow, Nanami + Keita, for every line). One pack per line keeps the APK well under the limit.
// Pack format: 4-byte little-endian header length, a JSON header {"f": [offset, length], "f-s": ...},
// then the clip bytes (Ogg Opus). src/audio.ts reads a clip from its pack, or the single mp3 when no pack exists (dev server).
import { readdirSync, readFileSync, writeFileSync, unlinkSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const dir = join(process.argv[2] || 'dist', 'voice');
if (!existsSync(dir)) { console.log('pack-voice: no voice folder, nothing to do'); process.exit(0); }
const groups = new Map();
for (const f of readdirSync(dir)) {
  const m = /^(.+)-((?:f|m)q?(?:-s)?)\.ogg$/.exec(f);
  if (!m) continue;
  if (!groups.has(m[1])) groups.set(m[1], []);
  groups.get(m[1]).push([m[2], f]);
}
let clips = 0;
for (const [id, list] of groups) {
  const header = {}, bodies = [];
  let off = 0;
  for (const [key, f] of list) {
    const b = readFileSync(join(dir, f));
    header[key] = [off, b.length]; bodies.push(b); off += b.length;
  }
  const h = Buffer.from(JSON.stringify(header));
  const len = Buffer.alloc(4); len.writeUInt32LE(h.length);
  writeFileSync(join(dir, `${id}.pack`), Buffer.concat([len, h, ...bodies]));
  for (const [, f] of list) unlinkSync(join(dir, f));
  clips += list.length;
}
console.log(`pack-voice: ${clips} clips -> ${groups.size} packs`);
