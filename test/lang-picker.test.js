import { expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { SITE_LANGS, langPicker } from '../src/lang-picker.js';
import { mapPage } from '../src/index.js';

const rowsOf = (html) => [...html.matchAll(/<li><a href="([^"]+)" lang="([^"]+)" hreflang="([^"]+)"( aria-current="true")?>/g)].map((m) => ({ href: m[1], lang: m[2], hreflang: m[3], current: !!m[4] }));

test('the site serves English, Dutch, German, Ukrainian and Hindi, English first, each with its own home path', () => {
  expect(SITE_LANGS.map((l) => [l.code, l.native_name, l.home_path])).toEqual([
    ['en', 'English', '/'],
    ['nl', 'Nederlands', '/nl/'],
    ['de', 'Deutsch', '/de/'],
    ['uk', 'Українська', '/uk/'],
    ['hi', 'हिन्दी', '/hi/'],
  ]);
});

test('the picker lists one row per site language, in order, and marks only the current one', () => {
  const en = rowsOf(langPicker('en'));
  expect(en).toEqual([
    { href: '/?lang=en', lang: 'en', hreflang: 'en', current: true },
    { href: '/nl/', lang: 'nl', hreflang: 'nl', current: false },
    { href: '/de/', lang: 'de', hreflang: 'de', current: false },
    { href: '/uk/', lang: 'uk', hreflang: 'uk', current: false },
    { href: '/hi/', lang: 'hi', hreflang: 'hi', current: false },
  ]);
  const hi = rowsOf(langPicker('hi'));
  expect(hi.map((r) => r.current)).toEqual([false, false, false, false, true]);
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

test('a language picked in the pill is remembered in the flisk_lang cookie, and the script never guesses or redirects', () => {
  const script = readFileSync(new URL('../public/lang.js', import.meta.url), 'utf8');
  expect(script).not.toMatch(/navigator|Accept-Language|location\s*=/i);
  const on = {};
  const writes = [];
  const doc = { getElementById: () => ({ open: true, contains: () => true }), addEventListener: (type, fn) => (on[type] = fn), set cookie(value) { writes.push(value); } };
  const location = { protocol: 'https:', hostname: 'maps.flisk.si' };
  new Function('document', 'location', script)(doc, location);
  on.click({ target: { closest: (sel) => (sel === '#lang a[lang]' ? { getAttribute: () => 'de' } : null) } });
  // The site's own older cookie goes first, then one for every flisk.si site.
  expect(writes.splice(0)).toEqual(['flisk_lang=; Path=/; Max-Age=0', 'flisk_lang=de; Path=/; Max-Age=31536000; SameSite=Lax; Domain=.flisk.si; Secure']);
  on.click({ target: { closest: () => null } });
  expect(writes).toEqual([]);
  location.hostname = 'notflisk.si';
  on.click({ target: { closest: () => ({ getAttribute: () => 'nl' }) } });
  expect(writes).toEqual(['flisk_lang=nl; Path=/; Max-Age=31536000; SameSite=Lax; Secure']);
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
