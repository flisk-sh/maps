// Which language and which cities a visitor gets (docs/adr/0001, flisk-sh/.github ADR 0016).
// Language: the address (/de/), else ?lang=, else the choice remembered in the flisk_lang cookie, else the browser's own list
// (Accept-Language), else English. Always the same page in place, never a redirect. The country never decides the language.
// Country: Cloudflare's country code for the request, used only for the cities, never stored with the visitor.
import { CITIES } from './cities.js';
import { SITE_LANGS } from './lang-picker.js';

const CODES = SITE_LANGS.map((l) => l.code);
const known = (s) => {
  const code = String(s || '').trim().toLowerCase().split('-')[0];
  return CODES.includes(code) ? code : '';
};

// "nl-NL,nl;q=0.9,en;q=0.8" -> the supported language with the highest weight, '' when there is none.
export function fromBrowser(header) {
  return (
    String(header || '')
      .split(',')
      .map((part, i) => {
        const [tag, ...params] = part.split(';');
        const q = Number((params.find((p) => p.trim().startsWith('q=')) || 'q=1').trim().slice(2));
        return { code: known(tag), q: Number.isFinite(q) ? q : 0, i };
      })
      .filter((p) => p.code && p.q > 0)
      .sort((a, b) => b.q - a.q || a.i - b.i)[0]?.code || ''
  );
}

// The language in the address: '' at "/", undefined for a path that is not the map.
export function pathLang(pathname) {
  if (pathname === '/') return '';
  const m = /^\/([a-z]{2})\/?$/.exec(pathname);
  return m && m[1] !== 'en' && CODES.includes(m[1]) ? m[1] : undefined;
}

export function langFor(request, url) {
  // An old cookie of this site alone and the shared one can both be there: the newer, shared one comes last.
  const cookie = [...(request.headers.get('cookie') || '').matchAll(/(?:^|;\s*)flisk_lang=([a-z]{2})/g)].pop()?.[1];
  return pathLang(url.pathname) || known(url.searchParams.get('lang')) || known(cookie) || fromBrowser(request.headers.get('accept-language')) || 'en';
}

// The main cities of the visitor's country, the first one is where the map opens. Unknown country (Tor, a private network): none.
export function citiesFor(request, lang = 'en') {
  const cc = String(request.cf?.country || '').toUpperCase();
  const rows = Object.hasOwn(CITIES, cc) ? CITIES[cc] : [];
  return rows.map(([lon, lat, en, names]) => ({ name: names?.[lang] || en, lon, lat }));
}
