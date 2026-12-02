import { expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { SITE_LANGS, langPicker } from '../src/lang-picker.js';
import { handle, mapPage } from '../src/index.js';

const rowsOf = (html) => [...html.matchAll(/<li><a href="([^"]+)" lang="([^"]+)" hreflang="([^"]+)"( aria-current="true")?>/g)].map((m) => ({ href: m[1], lang: m[2], hreflang: m[3], current: !!m[4] }));
const get = (p, headers = {}) => handle(new Request(`https://maps.flisk.si${p}`, { headers }), { SEARCH_ORIGIN: 'https://search.flisk.si' }, { cache: null });

test('the site serves exactly English and Hindi, English first, each with its own home path', () => {
  expect(SITE_LANGS.map((l) => [l.code, l.native_name, l.home_path])).toEqual([
    ['en', 'English', '/'],
    ['hi', 'हिन्दी', '/hi/'],
  ]);
});

test('the picker lists one row per site language, in order, and marks only the current one', () => {
  const en = rowsOf(langPicker('en'));
  expect(en).toEqual([
    { href: '/', lang: 'en', hreflang: 'en', current: true },
    { href: '/hi/', lang: 'hi', hreflang: 'hi', current: false },
  ]);
  const hi = rowsOf(langPicker('hi'));
  expect(hi.map((r) => r.current)).toEqual([false, true]);
  expect(langPicker('hi')).toContain('<span class="lang-cur" lang="hi">HI</span>');
  expect(langPicker('en')).toContain('<span class="lang-cur" lang="en">EN</span>');
});

test('the pill is a details/summary with aria-label Language, and a list of links', () => {
  const html = langPicker('en');
  expect(html).toMatch(/^<details id="lang" class="lang"><summary aria-label="Language"/);
  expect(html).toContain('<ul class="lang-menu" role="list">');
});

test('both pages carry the pill for their own language and the old bottom-right English link is gone', () => {
  const en = mapPage({ self: 'https://maps.flisk.si', search: 'https://search.flisk.si', chat: 'c' });
  const hi = mapPage({ self: 'https://maps.flisk.si', search: 'https://search.flisk.si', chat: 'c', lang: 'hi' });
  expect(rowsOf(en).find((r) => r.current)?.lang).toBe('en');
  expect(rowsOf(hi).find((r) => r.current)?.lang).toBe('hi');
  for (const html of [en, hi]) {
    expect(html.match(/id="lang"/g)).toHaveLength(1);
    expect(html).toContain('<script src="/lang.js" defer></script>');
    expect(html).not.toContain('langsw');
    expect(html).not.toContain("a.id='langsw'");
  }
  expect(hi).toContain('<html lang="hi">');
});

test('no redirect by browser language: the pill and the page follow the path only', async () => {
  const r = await get('/', { 'accept-language': 'hi-IN,hi;q=0.9', 'user-agent': 'x' });
  expect(r.status).toBe(200);
  expect(r.headers.get('location')).toBeNull();
  expect(await r.text()).toContain('<html lang="en">');
  const script = readFileSync(new URL('../public/lang.js', import.meta.url), 'utf8');
  expect(script).not.toMatch(/navigator|Accept-Language|location\s*=/i);
});

test('the pill sits in a header bar above the map, not over it, on both pages', () => {
  for (const lang of ['en', 'hi']) {
    const html = mapPage({ self: 'https://maps.flisk.si', search: 'https://search.flisk.si', chat: 'c', lang });
    const bar = html.match(/<header id="bar">([\s\S]*?)<\/header>\s*<div id="app">/);
    expect(bar).not.toBeNull();
    expect(bar[1]).toContain('<details id="lang"');
    expect(html.indexOf('<header id="bar">')).toBeLessThan(html.indexOf('<div id="app">'));
  }
});

test('the pill stays visible during navigation and the header is a flex row that never wraps', () => {
  const css = readFileSync(new URL('../public/app.css', import.meta.url), 'utf8');
  expect(css).not.toMatch(/navigating\s+#lang/);
  expect(css).toMatch(/#bar\{[^}]*display:flex[^}]*height:52px[^}]*\}/);
  expect(css).not.toMatch(/#lang\{[^}]*position:absolute/);
});
