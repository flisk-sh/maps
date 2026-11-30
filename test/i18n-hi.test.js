import { expect, test } from 'bun:test';
import { HI, HI_PATTERNS, hiScript } from '../src/i18n-hi.js';
import { handle, mapPage } from '../src/index.js';

const hreflangs = (html) => [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map((m) => `${m[1]} ${m[2]}`);
const SET = ['en https://maps.flisk.si/', 'hi https://maps.flisk.si/hi/', 'x-default https://maps.flisk.si/'];
const get = (p, headers = {}) => handle(new Request(`https://maps.flisk.si${p}`, { headers }), { SEARCH_ORIGIN: 'https://search.flisk.si' }, { cache: null });

test('/hi/ is lang hi with Hindi title, description, canonical to itself, og:locale hi_IN and the full hreflang set', () => {
  const html = mapPage({ self: 'https://maps.flisk.si', search: 'https://search.flisk.si', chat: 'c', lang: 'hi' });
  expect(html).toContain('<html lang="hi">');
  expect(html).toContain('<title>maps.flisk.si: दुनिया का मुफ़्त नक्शा</title>');
  expect(html).toMatch(/<meta name="description" content="[^"]*जगहें खोजें/);
  expect(html).toContain('<link rel="canonical" href="https://maps.flisk.si/hi/">');
  expect(html).toContain('<meta property="og:locale" content="hi_IN">');
  expect(html).toContain("window.__LANG='hi'");
  expect(hreflangs(html)).toEqual(SET);
});

test('English at / is unchanged in language, carries the same hreflang set, and has no Hindi script', () => {
  const html = mapPage({ self: 'https://maps.flisk.si', search: 'https://search.flisk.si', chat: 'c' });
  expect(html).toContain('<html lang="en">');
  expect(html).toContain('<title>maps.flisk.si: a free map of the world</title>');
  expect(html).toContain('<link rel="canonical" href="https://maps.flisk.si/">');
  expect(html).toContain('<meta property="og:locale" content="en_US">');
  expect(html).not.toContain("window.__LANG='hi'");
  expect(hreflangs(html)).toEqual(SET);
});

test('the Hindi script is valid JavaScript and ships no raw </script>', () => {
  expect(() => new Function(hiScript())).not.toThrow();
  expect(hiScript()).not.toContain('</script');
});

test('Hindi entries are filled in, patterns work, and they translate numbers', () => {
  for (const [k, v] of Object.entries(HI)) expect(v.trim().length, k).toBeGreaterThan(0);
  expect(Object.keys(HI).length).toBeGreaterThan(80);
  const via = (s) => {
    for (const [re, fn] of HI_PATTERNS) {
      const m = re.exec(s);
      if (m) return fn(m);
    }
  };
  expect(via('Child 2')).toBe('बच्चा 2');
  expect(via('5 years')).toBe('5 साल');
  expect(via('1 year')).toBe('1 साल');
});

test('the Worker serves /hi and /hi/ in Hindi, / stays English, and nothing redirects by browser language', async () => {
  const [en, enHiHeader, hi, hi2] = await Promise.all([get('/'), get('/', { 'accept-language': 'hi-IN,hi;q=0.9' }), get('/hi'), get('/hi/')]);
  expect(await en.text()).toContain('<html lang="en">');
  expect(enHiHeader.status).toBe(200);
  expect(await enHiHeader.text()).toContain('<html lang="en">');
  for (const r of [hi, hi2]) {
    expect(r.status).toBe(200);
    expect(r.headers.get('content-security-policy')).toContain("script-src 'self' 'unsafe-inline'");
    expect(await r.text()).toContain('<html lang="hi">');
  }
});

test('/hi/?q= still goes to the search frame, escaped, and the canonical stays /hi/', async () => {
  const h = await (await get('/hi/?q=caf%C3%A9')).text();
  expect(h).toContain('src="https://search.flisk.si/embed?q=caf%C3%A9"');
  expect(h).toContain('<link rel="canonical" href="https://maps.flisk.si/hi/">');
});

test('sitemap.xml lists both pages with alternates and robots.txt allows /hi/', async () => {
  const xml = await (await get('/sitemap.xml')).text();
  expect(xml).toContain('<loc>https://maps.flisk.si/</loc>');
  expect(xml).toContain('<loc>https://maps.flisk.si/hi/</loc>');
  expect(xml).toContain('hreflang="hi" href="https://maps.flisk.si/hi/"');
  expect(xml).toContain('hreflang="x-default" href="https://maps.flisk.si/"');
  const robots = await (await get('/robots.txt')).text();
  expect(robots).toContain('Allow: /hi/$');
  expect(robots).toContain('Sitemap: https://maps.flisk.si/sitemap.xml');
});
