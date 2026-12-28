import { expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { handle } from '../src/index.js';

const get = (path, init) => handle(new Request(`https://maps.flisk.si${path}`, init), { PUBLIC_ORIGIN: 'https://maps.flisk.si' }, { cache: null });

test('a wrong address answers 404 with a page that leads back to the front page', async () => {
  const res = await get('/no-such-page');
  expect(res.status).toBe(404);
  expect(res.headers.get('content-type')).toContain('text/html');
  expect(await res.text()).toContain('<a href="/">');
  expect(await (await get('/no-such-page', { method: 'HEAD' })).text()).toBe('');
});

test('a wrong API address does not get a web page', async () => {
  const res = await get('/api/no-such-thing');
  expect(res.status).toBe(404);
  expect(res.headers.get('content-type')).toContain('text/plain');
});

test('the page says what it does without JavaScript, and has a share image of 1200x630', async () => {
  const html = await (await get('/')).text();
  const words = /<noscript>([\s\S]*?)<\/noscript>/.exec(html)[1].replace(/<[^>]+>/g, ' ').trim().split(/\s+/);
  expect(words.length).toBeGreaterThanOrEqual(50);
  expect(html).toContain('<meta property="og:image" content="https://maps.flisk.si/og.png">');
  const png = readFileSync(new URL('../public/og.png', import.meta.url));
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
});
