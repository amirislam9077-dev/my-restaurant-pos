// Loaded only when the "New design" switch is on.
import '@fontsource-variable/hanken-grotesk';
import '@fontsource-variable/jetbrains-mono';
import '../chronicle/chronicle.css';
import '../chronicle/legacy-zone.css';
import './next.css';
import { markNewDesign } from './design.js';

// the old whole-page stylesheet is switched off: its copy now lives only inside .legacy-zone
function legacySheets() {
  return [
    ...document.querySelectorAll('style[data-vite-dev-id$="/src/index.css"]'), // dev
    ...[...document.querySelectorAll('link[rel="stylesheet"]')].filter((l) => /\/assets\/index-[^/]*\.css$/.test(l.getAttribute('href') || '')), // build
  ];
}

export function start() {
  const sheets = legacySheets();
  if (!sheets.length) throw new Error('legacy stylesheet not found');
  sheets.forEach((s) => { s.disabled = true; if (s.tagName === 'STYLE') s.media = 'not all'; });
  document.body.classList.add('new-ui');
  markNewDesign();
}
