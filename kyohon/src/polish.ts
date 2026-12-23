import { mix } from './people';
/** Gives every hand-written scene the same light when it is shown, so the drawings themselves stay simple:
 *  - an outline takes a darker shade of the shape it goes round, instead of one black line for everything (people have no black lines either);
 *  - plain fills get a soft light-to-shade gradient;
 *  - the wall or sky behind is lit from the top left, with window light on a plain wall and a pale disc behind a single object.
 * People (.toon) carry their own shading and are left alone. */
const INK = '#3A2E26', HEX = /^#[0-9a-f]{6}$/i, NS = 'http://www.w3.org/2000/svg';
const full = (h: string) => (/^#[0-9a-f]{3}$/i.test(h) ? '#' + [...h.slice(1)].map((c) => c + c).join('') : h);
const luma = (h: string) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); return 0.3 * r + 0.59 * g + 0.11 * b; };
let uid = 0;
const el = (tag: string, a: Record<string, string | number>) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, String(a[k])); return e; };

export function polish(svg: SVGSVGElement, sign = false) {
  const id = `p${++uid}`, defs = el('defs', {}), made = new Map<string, string>();
  const grad = (key: string, tag: string, attrs: Record<string, string | number>, stops: [number, string][]) => {
    let n = made.get(key);
    if (!n) { made.set(key, n = `${id}-${made.size}`); const g = el(tag, { id: n, ...attrs }); for (const [o, c] of stops) g.append(el('stop', { offset: o, 'stop-color': c })); defs.append(g); }
    return `url(#${n})`;
  };
  const pc = svg.querySelector('.pc'), bg = pc?.firstElementChild;
  let wall = '', hasFloor = false;
  if (pc && bg?.tagName === 'rect' && bg.getAttribute('width') === '280' && bg.getAttribute('height') === '160') {
    const c = full(bg.getAttribute('fill') || '');
    if (HEX.test(c)) wall = c;
    // Anything reaching right across the picture is a floor, a table or a landscape.
    hasFloor = [...pc.children].slice(1).some((e) => e.getAttribute('width') === '280' || /280|300/.test(e.getAttribute('d') || ''));
  }
  const walk = (e: Element, fill: string, stroke: string) => {
    if (e.classList.contains('toon') || e.tagName === 'text' || e.tagName === 'defs') return;
    fill = full(e.getAttribute('fill') || fill); stroke = e.getAttribute('stroke') || stroke;
    if (e.tagName === 'g') { for (const k of [...e.children]) walk(k, fill, stroke); return; }
    if (e === bg || !HEX.test(fill)) return;
    if (stroke.toUpperCase() === INK) e.setAttribute('stroke', mix(mix(fill, '#000000', 0.42), luma(fill) > 200 ? '#5F4230' : INK, luma(fill) > 200 ? 0.6 : 0.25));
    if (/^(rect|path|circle|ellipse|polygon)$/.test(e.tagName)) e.setAttribute('fill', grad(fill, 'linearGradient', { x1: 0.15, y1: 0, x2: 0.4, y2: 1 }, [[0, mix(fill, '#FFF6E0', luma(fill) > 200 ? 0.3 : 0.17)], [0.45, fill], [1, mix(fill, '#5A2E1C', luma(fill) > 200 ? 0.07 : 0.13)]]));
  };
  for (const g of svg.querySelectorAll('.pc')) for (const k of [...g.children]) walk(k, '', '');
  if (wall && bg) {
    const dark = luma(wall) < 110;
    bg.setAttribute('fill', grad('wall', 'radialGradient', { cx: 0.28, cy: 0.1, r: 1.15 }, [[0, mix(wall, dark ? '#8FA0D0' : '#FFFFFF', dark ? 0.18 : 0.55)], [0.5, wall], [1, mix(wall, dark ? '#000000' : '#8A5A3C', dark ? 0.25 : 0.16)]]));
    const [r, , b] = [1, 3, 5].map((k) => parseInt(wall.slice(k, k + 2), 16)), warm = r >= b && r - b < 45, people = !!svg.querySelector('.toon');
    if (!sign && luma(wall) > 200) {
      if (hasFloor ? warm : people) bg.after(el('path', { d: 'M34 0H74L26 160H-14ZM88 0H112L64 160H40Z', fill: '#FFFFFF', opacity: 0.2, class: 'lit' }));
      else if (!hasFloor) bg.after(el('circle', { cx: 140, cy: 80, r: 71, fill: '#FFFFFF', opacity: 0.34, class: 'lit' }));
    }
  }
  svg.prepend(defs);
}
