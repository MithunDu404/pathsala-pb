/*
 * Every open after the first: the fonts are already on the phone (service worker). Asked for now, they are ready for
 * the first layout, so the text is shaped once in its own font instead of a system font and then again (it also stops
 * the text jumping). On a first visit they would only slow the scripts down, so then they come when the text needs them.
 */
const FACES: [string, string][] = [
  ['400 1em "Noto Sans Bengali"', 'অ'],
  ['500 1em "Noto Sans Bengali"', 'অ'],
  ['600 1em "Noto Sans Bengali"', 'অ'],
  ['700 1em "Hind Siliguri"', 'অ'],
  ['700 1em "Anek Paper"', 'অ'],
  ['500 1em "Atma"', 'অ'],
  ['400 1em "Atkinson Hyperlegible Next"', 'a'],
  ['500 1em "Atkinson Hyperlegible Next"', 'a'],
];

if (typeof navigator !== 'undefined' && navigator.serviceWorker?.controller) {
  for (const [face, sample] of FACES) {
    document.fonts.load(face, sample).catch((err: unknown) => console.warn(`Font ${face} could not be loaded early; it loads when the text needs it.`, err));
  }
}
