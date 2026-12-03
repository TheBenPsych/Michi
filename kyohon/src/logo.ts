/** The Shirube way-marker: a stone path-marker with three lines for the steps of a lesson. */
export const markSvg = (bg: string | null, post = '#B5482F', lines = '#FAF5EA', path = '#E4DACA', top = '#2D2823') =>
  `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${bg ? `<rect width="120" height="120" fill="${bg}"/>` : ''}` +
  `<path d="M60 98 L20 112 L100 112 Z" fill="${path}"/>` +
  `<rect x="48" y="22" width="24" height="70" rx="11" fill="${post}"/>` +
  `<path d="M53 40h14M53 50h14M53 60h14" stroke="${lines}" stroke-width="3" stroke-linecap="round"/>` +
  `<circle cx="60" cy="16" r="4" fill="${top}"/></svg>`;
