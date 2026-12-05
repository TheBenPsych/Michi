/** Shiru, the Shirube dragon (drawn by scripts/art/build_shiru.py into public/shiru/). He greets, thinks, rests and stamps chapter seals; he never nags. */
export type Pose = 'hold' | 'think' | 'hello' | 'seal' | 'sleep';
const ALT: Record<Pose, string> = { hold: 'Shiru the dragon, holding his pearl', think: 'Shiru the dragon, thinking', hello: 'Shiru the dragon, waving hello', seal: 'Shiru the dragon, holding up a chapter seal', sleep: 'Shiru the dragon, resting' };
export function shiru(pose: Pose, size = 140, cls = ''): HTMLElement {
  const img = document.createElement('img');
  img.src = `shiru/${pose}.svg`;
  img.alt = ALT[pose]; img.className = `shiru ${cls}`.trim(); img.width = Math.round(size * 1.06); img.height = size; img.decoding = 'async';
  return img;
}
