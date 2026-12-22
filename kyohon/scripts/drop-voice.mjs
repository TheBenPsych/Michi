// After `vite build`: takes the recorded lines out of the finished app. The apps download them separately, once
// (src/voices.ts, scripts/voice-bundles.mjs), so an app update stays small. The kana clips stay in.
import { rmSync } from 'node:fs';
rmSync('dist/voice', { recursive: true, force: true });
