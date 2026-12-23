import { describe, expect, test } from 'bun:test';
import { handle, lonLat, stepText, shapeRoute, csp, mapPage } from '../src/index.js';

const OSRM = { code: 'Ok', routes: [{ distance: 1629.1, duration: 1317.6, geometry: { type: 'LineString', coordinates: [[14.5, 46.05], [14.51, 46.06]] }, legs: [{ steps: [{ name: 'Slovenska', distance: 100, maneuver: { type: 'depart', bearing_after: 90 } }, { name: 'Čopova', distance: 50, maneuver: { type: 'turn', modifier: 'left' } }, { name: '', distance: 0, maneuver: { type: 'arrive' } }] }] }] };
let asked = '';
const deps = { cache: null, fetch: async (u) => ((asked = String(u)), Response.json(OSRM)) };
const env = { SEARCH_ORIGIN: 'https://search.flisk.si' };
const get = (p) => handle(new Request(`https://maps.flisk.si${p}`), env, deps);

describe('page', () => {
  test('the map frames only search.flisk.si and is framed by nobody', async () => {
    const r = await get('/');
    const c = r.headers.get('content-security-policy');
    expect(c).toContain('frame-src https://search.flisk.si;');
    expect(c).toContain('frame-ancestors https://analytics.flisk.si;');
    const h = await r.text();
    expect(h).toContain('src="https://search.flisk.si/embed"');
    expect(h).toMatch(/maplibre-gl\.js" integrity="sha384-/);
  });
  test('?q= goes to the search frame, escaped', () => {
    expect(mapPage({ self: 'x', search: 'https://search.flisk.si', chat: 'c', q: 'a"b' })).toContain('src="https://search.flisk.si/embed?q=a%22b"');
  });
  test('page carries the Flisk analytics snippet in the head', () => {
    const h = mapPage({ self: 's', search: 'https://search.flisk.si', chat: 'c' });
    const tag = '<script defer data-domain="maps.flisk.si" src="https://flisk.sh/a.js"></script>';
    expect(h).toContain(tag);
    expect(h.indexOf(tag)).toBeLessThan(h.indexOf('</head>'));
  });
  test('csp allows the analytics script and beacon', () => {
    const c = csp('https://s');
    expect(c).toMatch(/script-src[^;]*https:\/\/flisk\.sh/);
    expect(c).toMatch(/connect-src[^;]*https:\/\/flisk\.sh/);
  });
  test('csp lets the map load its tiles', () => expect(csp('https://s')).toContain('https://tiles.openfreemap.org'));
  test('photos may come from any https host, scripts may not', () => {
    expect(csp('https://s')).toContain("img-src 'self' data: blob: https:;");
    expect(csp('https://s')).toMatch(/script-src 'self' 'unsafe-inline' https:\/\/flisk.si https:\/\/flisk.sh;/);
  });
});

describe('route', () => {
  test('coordinates are checked', () => {
    expect(lonLat('14.5,46.05')).toEqual([14.5, 46.05]);
    expect(lonLat('14.5,96')).toBeNull();
    expect(lonLat('1;2')).toBeNull();
  });
  test('steps read as sentences', () => {
    expect(stepText({ name: 'Čopova', maneuver: { type: 'turn', modifier: 'left' } })).toBe('Turn left onto Čopova');
    expect(stepText({ name: 'Slovenska', maneuver: { type: 'depart', bearing_after: 90 } })).toBe('Head east on Slovenska');
    expect(stepText({ maneuver: { type: 'roundabout', exit: 2 } })).toBe('At the roundabout, take exit 2');
  });
  test('/api/route asks the right profile and shapes the answer', async () => {
    const r = await get('/api/route?profile=foot&from=14.5,46.05&to=14.51,46.06');
    expect(asked).toContain('/routed-foot/route/v1/driving/14.5,46.05;14.51,46.06');
    const j = await r.json();
    expect(j.distance).toBe(1629);
    expect(j.steps.map((s) => s.text)).toEqual(['Head east on Slovenska', 'Turn left onto Čopova', 'Arrive at your destination']);
  });
  test('an unknown profile falls back to car, bad points are a 400', async () => {
    await get('/api/route?profile=rocket&from=14.5,46.05&to=14.51,46.06');
    expect(asked).toContain('/routed-car/');
    expect((await get('/api/route?from=x&to=1,2')).status).toBe(400);
  });
  test('no route is a 404', () => expect(shapeRoute({ code: 'NoRoute' })).toBeNull());
});

test('a U-turn reads as one', () => {
  const { stepText } = require('../src/index.js');
  expect(stepText({ name: 'Stationstraat', maneuver: { type: 'continue', modifier: 'uturn' } })).toBe('Make a U-turn onto Stationstraat');
});


describe('Flisk Sans, and no other third-party font or script host', () => {
  const root = new URL('../public/', import.meta.url);
  const SANS = '<link rel="stylesheet" href="https://flisk.si/assets/fonts/flisk-sans.css?v=1">';
  test('the CSP lets the stylesheet in from flisk.si and the font files in from GitHub, and names no other font host', () => {
    const c = csp('https://s');
    expect(c).toContain("style-src 'self' 'unsafe-inline' https://flisk.si;");
    expect(c).toContain('font-src https://raw.githubusercontent.com;');
    for (const h of ['unpkg.com', 'fonts.googleapis.com', 'fonts.gstatic.com']) expect(c).not.toContain(h);
  });
  test('every page kind links the Flisk Sans stylesheet and uses it first', async () => {
    for (const path of ['/', '/hi/']) {
      const html = await (await get(path)).text();
      expect(html).toContain(SANS);
      for (const h of ['unpkg.com', 'fonts.googleapis.com', 'fonts.gstatic.com']) expect(html).not.toContain(h);
      expect(html).toContain('/vendor/maplibre-gl/maplibre-gl.js');
      expect(html).toContain('/vendor/maplibre-gl/maplibre-gl.css');
      expect(html).not.toContain('href="/fonts/');
    }
    const privacy = await Bun.file(new URL('privacy/index.html', root)).text();
    expect(privacy).toContain(SANS);
    expect(privacy).toContain('"Flisk Sans",system-ui');
  });
  test('the stylesheet puts Flisk Sans first, keeps no self-hosted text font and no Geist', async () => {
    const css = await Bun.file(new URL('app.css', root)).text();
    expect(css).toContain("font:14px/1.45 'Flisk Sans',system-ui");
    expect(css).not.toContain('Geist');
    expect(css).not.toMatch(/@font-face/);
    expect(await Bun.file(new URL('fonts', root)).exists()).toBe(false);
  });
  test('the vendored MapLibre files match the SRI hashes and keep their licence', async () => {
    const { MAPLIBRE } = require('../src/index.js');
    const sri = async (f) => 'sha384-' + Buffer.from(await crypto.subtle.digest('SHA-384', await Bun.file(new URL(f, root)).arrayBuffer())).toString('base64');
    expect(await sri('vendor/maplibre-gl/maplibre-gl.js')).toBe(MAPLIBRE.jsSri);
    expect(await sri('vendor/maplibre-gl/maplibre-gl.css')).toBe(MAPLIBRE.cssSri);
    expect(await Bun.file(new URL('vendor/maplibre-gl/LICENSE.txt', root)).text()).toContain('MapLibre contributors');
  });
});
