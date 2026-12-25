import { applyLanguage, languageMenu, linkPages, startLanguage } from './sprache.js';
import { start } from './texte-start.js';

function show(lang) {
  applyLanguage(lang, start);
  linkPages(lang);
  const shots = { de: '', ar: '-ar' }[lang] ?? '-en'; // Aufnahmen gibt es auf Deutsch, Arabisch und Englisch
  for (const img of document.querySelectorAll('[data-bild]')) img.src = `bilder/${img.dataset.bild}${shots}.webp`;
}

// Der Punkt trägt das heutige Datum, der Ring den vergangenen Teil des Tages.
function showDay() {
  const now = new Date();
  document.querySelector('.datum').textContent = now.getDate();
  document.querySelector('.vergangen').style.strokeDasharray = `${(now.getHours() * 60 + now.getMinutes()) / 1440} 1`;
}

// Ein E-Mail-Link kann hier landen: Seine Schlüssel dürfen nicht in der Adresszeile bleiben.
if (/[#&](access_token|error_code)=/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search);

show(startLanguage());
languageMenu(document.querySelector('.settings'), show);
requestAnimationFrame(() => requestAnimationFrame(showDay)); // erst leer zeichnen, dann füllt sich der Ring
document.addEventListener('visibilitychange', () => document.hidden || showDay());
