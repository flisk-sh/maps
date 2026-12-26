import { describe, expect, test } from 'bun:test';
import { CITIES } from '../src/cities.js';
import { HI } from '../src/i18n-hi.js';
import { PATTERNS, WORDS, WORD_LANGS, wordScript } from '../src/i18n-words.js';
import { handle } from '../src/index.js';
import { citiesFor, fromBrowser, langFor, pathLang } from '../src/lang.js';

const req = (path = '/', { country, ...headers } = {}) => Object.assign(new Request(`https://maps.flisk.si${path}`, { headers }), { cf: country ? { country } : undefined });
const page = async (path, opts) => {
  const r = await handle(req(path, opts), { SEARCH_ORIGIN: 'https://search.flisk.si' }, { cache: null });
  return { r, html: await r.text() };
};
const lang = (path, opts) => langFor(req(path, opts), new URL(`https://maps.flisk.si${path}`));

describe('which language a visitor gets', () => {
  test('the browser list decides, by weight; an unsupported or empty list is English', () => {
    expect(fromBrowser('nl-NL,nl;q=0.9,en;q=0.8')).toBe('nl');
    expect(fromBrowser('pl,uk;q=0.8,en;q=0.9')).toBe('en');
    expect(fromBrowser('de;q=0,en')).toBe('en');
    expect(fromBrowser('sl,*;q=0.5')).toBe('');
    expect(lang('/')).toBe('en');
    expect(lang('/', { 'accept-language': 'sl' })).toBe('en');
  });
  test('the address wins over ?lang=, that over the remembered choice, that over the browser', () => {
    const all = { cookie: 'a=1; flisk_lang=uk', 'accept-language': 'nl' };
    expect(lang('/de/?lang=hi', all)).toBe('de');
    expect(lang('/?lang=hi', all)).toBe('hi');
    expect(lang('/', all)).toBe('uk');
    expect(lang('/', { 'accept-language': 'nl' })).toBe('nl');
    expect(lang('/?lang=en', { 'accept-language': 'nl' })).toBe('en');
    expect(lang('/', { cookie: 'flisk_lang=nl; b=2; flisk_lang=de' })).toBe('de'); // this site's old cookie, then the shared one
    expect(lang('/?lang=xx', { cookie: 'flisk_lang=xx', 'accept-language': 'nl' })).toBe('nl');
  });
  test('the country never decides the language', async () => {
    expect((await page('/', { country: 'NL' })).html).toContain('<html lang="en">');
    expect((await page('/', { country: 'NL', 'accept-language': 'uk' })).html).toContain('<html lang="uk">');
  });
  test('only the languages the site has are addresses of the map', async () => {
    expect(['/', '/nl', '/nl/', '/hi/'].map(pathLang)).toEqual(['', 'nl', 'nl', 'hi']);
    expect(['/en/', '/fr/', '/nl/x', '/api/route'].map(pathLang)).toEqual([undefined, undefined, undefined, undefined]);
    expect((await page('/fr/')).r.status).toBe(404);
  });
  test('the page is served in place, is private to the browser, and its canonical is the address of its language', async () => {
    const { r, html } = await page('/', { 'accept-language': 'de' });
    expect(r.status).toBe(200);
    expect(r.headers.get('cache-control')).toBe('private, max-age=300');
    expect(r.headers.get('vary')).toBe('Accept-Language, Cookie');
    expect(html).toContain('<link rel="canonical" href="https://maps.flisk.si/de/">');
    expect(html).toContain('src="https://search.flisk.si/embed?lang=de"');
  });
});

describe('which cities a visitor gets', () => {
  test('the map opens on the main city of their country and offers the others, named in their language', async () => {
    const { html } = await page('/', { country: 'NL', 'accept-language': 'uk' });
    expect(html).toContain(`"start":${JSON.stringify(CITIES.NL[0].slice(0, 2))}`);
    expect(CITIES.NL[0][2]).toBe('Amsterdam');
    expect(html).toContain('>Роттердам</button>');
    expect(html).not.toContain('Ljubljana');
    expect((await page('/', { country: 'SI' })).html).toContain('>Ljubljana</button>');
  });
  test('an unknown country opens the world, with no cities', async () => {
    for (const country of [undefined, 'T1', 'XX', 'constructor']) {
      const { html } = await page('/', { country });
      expect(html).not.toContain('"start"');
      expect(html).not.toContain('id="cities"');
    }
  });
  test('a country with one city has no list of one', async () => {
    const { html } = await page('/', { country: 'SG' });
    expect(html).toContain('"start"');
    expect(html).not.toContain('id="cities"');
  });
  test('the capital comes first unless another city is more than twice as big', () => {
    const first = (cc) => citiesFor(req('/', { country: cc }))[0].name;
    expect(['FR', 'DE', 'UA', 'IT', 'US', 'TR', 'AU'].map(first)).toEqual(['Paris', 'Berlin', 'Kyiv', 'Rome', 'New York', 'Istanbul', 'Sydney']);
  });
  test('every city has real coordinates and no country has more than six', () => {
    for (const [cc, rows] of Object.entries(CITIES)) {
      for (const l of ['nl', 'de', 'uk', 'hi']) expect(new Set(rows.map((r) => r[3]?.[l] || r[2])).size, `${cc} ${l}: two cities with one name`).toBe(rows.length);
      expect(rows.length, cc).toBeGreaterThan(0);
      expect(rows.length, cc).toBeLessThanOrEqual(6);
      for (const [lon, lat, name] of rows) expect(Math.abs(lon) <= 180 && Math.abs(lat) <= 90 && name.length > 0, `${cc} ${name}`).toBe(true);
    }
  });
});

describe('Dutch, German and Ukrainian', () => {
  test('every string has all three translations, and nearly everything Hindi has is there', () => {
    for (const [en, row] of Object.entries(WORDS)) expect(row.filter((w) => w?.trim()).length, en).toBe(WORD_LANGS.length);
    const spokenOrOpeningHours = /^(Rerouting|Arrive in|In|Public holidays|(Mon|Tues|Wednes|Thurs|Fri|Sun)day)$/;
    expect(Object.keys(HI).filter((k) => !(k in WORDS) && !spokenOrOpeningHours.test(k))).toEqual([]);
  });
  test('the scripts are valid JavaScript with no raw </script>', () => {
    for (const l of WORD_LANGS) {
      expect(() => new Function(wordScript(l))).not.toThrow();
      expect(wordScript(l)).not.toContain('</script');
    }
  });
  test('a place named after a day keeps its name', () => {
    for (const l of WORD_LANGS) for (const s of ['Friday Harbor', 'Sunday Market', 'Saturday, 5th Avenue']) expect(PATTERNS[l].some(([re]) => re.test(s)), s).toBe(false);
  });
  test('each pattern gives an answer that no pattern changes again: the page would translate it forever', () => {
    const samples = ['Child 2', 'Remove child 1', '1 year', '3 years', '12 years', 'Ages 4+', '1 adult, no age limit.', '2 adults, 2 children (under 1, 3)', '4 people. The youngest is 3, so every place here is fine from that age.', 'For ages 6+, the youngest is 3', '12 within 25 km', 'Zoo · Breda · 3.2 km away', 'Show all 40', 'Near you', 'Near the middle of the map ·', 'Forecast: rain, 80% chance of rain, up to 9°C. Outdoor-only places are hidden.', '12 km · arrive 14:05', 'Arrive in 300 m', 'Monday–Friday 08:00–18:00', 'Sunday off', '1 h 5 min', '45 min', 'Wheelchair access: yes', 'No place found for “x”', 'Do not rely on this route in Ukraine.'];
    for (const l of WORD_LANGS) {
      const tr = (s) => {
        for (const [re, fn] of PATTERNS[l]) if (re.test(s)) return fn(re.exec(s));
        return s;
      };
      for (const s of samples) {
        if (!/^\d+ min$/.test(s) || l === 'uk') expect(tr(s), `${l}: ${s}`).not.toBe(s);
        expect(tr(tr(s)), `${l}: ${s}`).toBe(tr(s));
        expect(tr(s), `${l}: ${s}`).not.toMatch(/undefined|NaN/);
      }
    }
    expect(PATTERNS.uk.map(([re, fn]) => ['1 year', '3 years', '12 years', '21 years'].map((s) => re.exec(s)).filter(Boolean).map(fn)).find((x) => x.length)).toEqual(['1 рік', '3 роки', '12 років', '21 рік']);
  });
});
