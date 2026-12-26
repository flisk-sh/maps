// The language pill: a globe and the current language's short label, opening a small list with one row per language this
// site serves. Rows link to the same page in that language (here the map is the same page at / and /hi/). Nothing here picks a
// language for the visitor: no redirect, no browser-language guess. The list of languages is the one place to change.

export const SITE_LANGS = [
  { code: 'en', native_name: 'English', home_path: '/', label: 'EN' },
  { code: 'nl', native_name: 'Nederlands', home_path: '/nl/', label: 'NL' },
  { code: 'de', native_name: 'Deutsch', home_path: '/de/', label: 'DE' },
  { code: 'uk', native_name: 'Українська', home_path: '/uk/', label: 'UK' },
  { code: 'hi', native_name: 'हिन्दी', home_path: '/hi/', label: 'HI' },
];

const GLOBE =
  '<svg class="lang-globe" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.7 5.6 3.7 9s-1.2 6.4-3.7 9c-2.5-2.6-3.7-5.6-3.7-9S9.5 5.6 12 3z"/></svg>';
const CHECK =
  '<svg class="lang-check" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

// The pill for the page in `current` (a code from SITE_LANGS). English is listed first.
export function langPicker(current = 'en') {
  const cur = SITE_LANGS.find((l) => l.code === current) || SITE_LANGS[0];
  const rows = SITE_LANGS.map((l) => {
    const on = l.code === cur.code;
    return `<li><a href="${l.code === 'en' ? '/?lang=en' : l.home_path}" lang="${l.code}" hreflang="${l.code}"${on ? ' aria-current="true"' : ''}>${on ? CHECK : '<span class="lang-check" aria-hidden="true"></span>'}<span>${l.native_name}</span></a></li>`;
  }).join('');
  return `<details id="lang" class="lang"><summary aria-label="Language" title="Language">${GLOBE}<span class="lang-cur" lang="${cur.code}">${cur.label}</span></summary><ul class="lang-menu" role="list">${rows}</ul></details>`;
}
