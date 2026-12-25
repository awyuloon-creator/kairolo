// Sprachwahl für Startseite und Konto. Deutsch steht fest im HTML.
// languageMenu baut in <details class="settings"> (hinter <summary>): <div class="langs"><button type="button" lang="xx" aria-current="true">Name</button>…</div> (kein nav: .kopf nav ist die Kopfnavigation).
export const LANGS = { de: 'Deutsch', en: 'English', es: 'Español', fr: 'Français', pt: 'Português', tr: 'Türkçe', ru: 'Русский', el: 'Ελληνικά', ar: 'العربية', hi: 'हिन्दी', zh: '中文' };
const STORE = 'kairolo.lang';

const save = (lang) => {
  try {
    localStorage.setItem(STORE, lang);
  } catch {
    // Speicher gesperrt: die Wahl gilt dann nur über ?lang=
  }
};
const saved = () => {
  try {
    return localStorage.getItem(STORE);
  } catch {
    return null;
  }
};

export function startLanguage() {
  const asked = new URLSearchParams(location.search).get('lang');
  for (const wanted of [asked, saved(), ...(navigator.languages ?? [])]) {
    const lang = String(wanted ?? '').slice(0, 2).toLowerCase();
    if (!Object.hasOwn(LANGS, lang)) continue;
    if (wanted === asked) save(lang);
    return lang;
  }
  return 'de';
}

const german = new WeakMap(); // der deutsche Text aus dem HTML, für den Rückweg
const TARGETS = { 'data-t': null, 'data-t-label': 'aria-label', 'data-t-alt': 'alt' };

/** texts: { en: { schlüssel: text }, … }. Ein fehlender Schlüssel lässt den deutschen Text stehen. */
export function applyLanguage(lang, texts) {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  for (const [marker, attr] of Object.entries(TARGETS)) {
    for (const el of document.querySelectorAll(`[${marker}]`)) {
      const before = german.get(el) ?? {};
      if (!(marker in before)) german.set(el, Object.assign(before, { [marker]: attr ? el.getAttribute(attr) : el.textContent }));
      const value = texts[lang]?.[el.getAttribute(marker)] ?? before[marker];
      if (attr) el.setAttribute(attr, value ?? '');
      else el.textContent = value;
    }
  }
}

/** Ziel und Sprache je data-seite. Rechtsseiten gibt es nur deutsch und englisch. */
export function pagesFor(lang) {
  const help = lang === 'de' ? 'kontakt.html' : lang === 'en' ? 'contact.html' : `contact-${lang}.html`;
  const [legal, ...names] = lang === 'de' ? ['de', 'datenschutz', 'konto-loeschen', 'nutzungsbedingungen', 'impressum'] : ['en', 'privacy', 'delete-account', 'terms', 'imprint'];
  const [datenschutz, loeschen, bedingungen, impressum] = names.map((name) => [`${name}.html`, legal]);
  return { hilfe: [help, lang], test: [`${help}?thema=test`, lang], datenschutz, loeschen, bedingungen, impressum };
}

/** hreflang trägt auch den sichtbaren Zusatz „(English)“, siehe kairolo.css. */
export function linkPages(lang) {
  const to = pagesFor(lang);
  for (const link of document.querySelectorAll('[data-seite]')) [link.href, link.hreflang] = to[link.dataset.seite];
}

export function languageMenu(details, onChange) {
  const menu = document.createElement('div');
  menu.className = 'langs';
  const mark = (lang) => {
    for (const button of menu.children) button.lang === lang ? button.setAttribute('aria-current', 'true') : button.removeAttribute('aria-current');
  };
  const close = () => {
    details.open = false;
    details.querySelector('summary').focus();
  };
  for (const [lang, name] of Object.entries(LANGS)) {
    const button = document.createElement('button');
    button.type = 'button';
    button.lang = lang;
    button.textContent = name;
    button.addEventListener('click', () => {
      save(lang);
      const url = new URL(location.href);
      url.searchParams.set('lang', lang);
      history.replaceState(history.state, '', url);
      mark(lang);
      close();
      onChange(lang);
    });
    menu.append(button);
  }
  mark(startLanguage());
  details.append(menu);
  details.addEventListener('keydown', (e) => e.key === 'Escape' && details.open && close());
  document.addEventListener('click', (e) => details.open && !details.contains(e.target) && (details.open = false));
}
