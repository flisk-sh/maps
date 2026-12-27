// public/openapi.json says what the API answers.
import { expect, test } from 'bun:test';
import { existsSync, readFileSync } from 'node:fs';
import { CALLS_A_DAY, DailyCalls } from '../src/daily.js';
import { handle } from '../src/index.js';
import { expectDescribed, undescribed } from './described.js';

const step = (type, extra = {}) => ({ name: 'Slovenska', distance: 10, maneuver: { type, location: [14.5, 46.05], ...extra } });
const way = { distance: 1629.1, duration: 1317.6, geometry: { type: 'LineString', coordinates: [[14.5, 46.05], [14.51, 46.06]] }, legs: [{ steps: [step('depart'), step('roundabout', { exit: 2 }), { ...step('turn'), mode: 'ferry' }, step('arrive')] }] };
const answers = { 'routing.openstreetmap.de': { code: 'Ok', routes: [way, way] }, 'api.open-meteo.com': { daily: { weather_code: [1], precipitation_probability_max: [10], temperature_2m_max: [21.4] } } };
const fetch = async (u) => (answers[new URL(u).host] ? Response.json(answers[new URL(u).host]) : new Response('', { status: 404 }));
// The places of the Netherlands are files of ours.
const assets = async (path) => {
  const file = new URL(`../public${path}`, import.meta.url);
  return existsSync(file) ? new Response(readFileSync(file)) : new Response('', { status: 404 });
};
const get = (path, env = {}, deps = {}) => handle(new Request(`https://maps.flisk.si${path}`), env, { cache: null, fetch, assets, ...deps });
const ROUTE = '/api/route?from=14.5,46.05&to=14.51,46.06';
const DAYOUT = '/api/dayout?near=51.589,4.776&date=2026-12-05&kids=3,7&km=25';

test('every address is described, or belongs to our own page', () => {
  expect(undescribed(['src/index.js'], ['/api/icon', '/api/visits'])).toEqual([]);
});

test('the answers fit their descriptions', async () => {
  const route = await expectDescribed(await get(ROUTE), '/api/route', 200);
  expect(route.alts).toHaveLength(1);
  await expectDescribed(await get('/api/route'), '/api/route', 400);
  await expectDescribed(await get(ROUTE, {}, { fetch: async () => new Response('', { status: 500 }) }), '/api/route', 404);
  await expectDescribed(await get('/api/weather?lat=46&lon=14&date=2027-01-02'), '/api/weather', 200);
  await expectDescribed(await get('/api/weather'), '/api/weather', 400);
  const day = await expectDescribed(await get(DAYOUT), '/api/dayout', 200);
  expect(day.places.length).toBeGreaterThan(0);
  await expectDescribed(await get(`${DAYOUT}&weather=rain`), '/api/dayout', 200);
  await expectDescribed(await get('/api/dayout?near=52.09,5.12&km=1'), '/api/dayout', 400);
  const reports = { list: async () => [{ id: 'a', kind: 'closed', lat: 46.05, lon: 14.5, at: 1, n: 2 }] };
  await expectDescribed(await get('/api/reports', {}, { reports }), '/api/reports', 200);
  await expectDescribed(await get('/api/reports', {}, { reports: { list: async () => { throw new Error('down'); } } }), '/api/reports', 503);
  await expectDescribed(await get('/api/count'), '/api/count', 503);
});

test('a used-up day refuses new answers, for the MCP tools too', async () => {
  let kept;
  const object = new DailyCalls({ storage: { get: async () => kept, put: async (_, v) => (kept = v) } });
  const env = { DAILY: { idFromName: (n) => n, get: () => object } };
  await expectDescribed(await get(DAYOUT, env), '/api/dayout', 200);
  expect(kept.n).toBe(1);
  kept.n = CALLS_A_DAY;
  for (const path of [ROUTE, '/api/weather?lat=46&lon=14&date=2027-01-02', DAYOUT]) {
    const refused = await get(path, env);
    expect(Number(refused.headers.get('retry-after'))).toBeGreaterThan(0);
    await expectDescribed(refused, path.split('?')[0], 429);
  }
  expect((await get(`${DAYOUT}&weather=rain`, env)).status).toBe(200); // it needs only our own files
  const call = (name, args) => handle(new Request('https://maps.flisk.si/mcp', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } }) }), env, { cache: null, fetch });
  expect((await call('get_directions', { from: '46.05,14.5', to: '46.06,14.51' })).status).toBe(429);
  expect((await call('map_link', { place: '46.05,14.5' })).status).toBe(200);
});
