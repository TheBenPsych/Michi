import { tanukiFace } from './tanuki';

/** The brand colour behind Shiru's face. */
export const TEAL = '#1FD6B5';
/** The logo: Shiru's face, on the 108 Android adaptive-icon canvas. What matters stays inside the 66 wide safe circle; his body runs off the bottom. */
export const logoArt = (mono = false) => `<g transform="translate(54 55) scale(.262) translate(-150 -122)">${tanukiFace(mono)}</g>`;
/** The logo as a small rounded tile (side menu and small spots). */
export const logoSvg = () => `<svg viewBox="18 18 72 72" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><clipPath id="logoc"><rect x="18" y="18" width="72" height="72" rx="17"/></clipPath><g clip-path="url(#logoc)"><rect x="18" y="18" width="72" height="72" fill="${TEAL}"/>${logoArt()}</g></svg>`;
