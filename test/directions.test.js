import { expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const app = readFileSync(new URL('../public/app.js', import.meta.url), 'utf8');
const nav = readFileSync(new URL('../public/nav.js', import.meta.url), 'utf8');

function openDirections() {
  const mapEvents = new Map();
  const panelEvents = new Map();
  const requests = [];
  const intervals = new Map();
  let nextInterval = 0;
  const appRoot = { classList: { add() {}, remove() {} }, appendChild() {}, addEventListener() {} };
  const panel = { addEventListener: (name, fn) => panelEvents.set(name, fn) };
  const line = [];
  const roadMarkers = [];
  const events = [];
  let url = new URL('https://maps.flisk.si/?place=46.059,14.507&name=Fixture+Park&from=14.49,46.05');
  class MapView {
    addControl() {}
    once() {}
    on(name, fn) { mapEvents.set(name, fn); }
    addSource() {}
    addLayer() {}
    getSource() { return { setData: (geojson) => line.push(geojson) }; }
    fitBounds() {}
    easeTo() {}
    getZoom() { return 12; }
  }
  class Marker {
    constructor({ element } = {}) { this.element = element; }
    setLngLat() { return this; }
    addTo() {
      if (this.element?.className?.startsWith('rep ')) roadMarkers.push(this.element);
      return this;
    }
    remove() {}
  }
  const context = {
    window: { flisk: (name) => events.push(name), FLISK_MAPS: { self: url.origin, search: 'https://search.flisk.si' }, addEventListener() {}, innerWidth: 800 },
    document: {
      querySelector: (selector) => selector === '#panel' ? panel : selector === '#app' ? appRoot : selector === '#nav' ? null : { addEventListener() {} },
      addEventListener() {},
      createElement: () => ({}),
    },
    navigator: { geolocation: { watchPosition() { return 1; }, clearWatch() {} } },
    setInterval(fn, ms) { const id = ++nextInterval; intervals.set(id, { fn, ms }); return id; },
    clearInterval(id) { intervals.delete(id); },
    maplibregl: {
      Map: MapView,
      Marker,
      NavigationControl: class {},
      ScaleControl: class {},
      GeolocateControl: class { on() {} },
      LngLatBounds: class { extend() {} },
    },
    history: { replaceState: (_state, _title, next) => { url = next; } },
    location: { get hash() { return url.hash; }, get search() { return url.search; }, get href() { return url.href; } },
    URL,
    URLSearchParams,
    fetch(input) {
      const endpoint = new URL(input, url);
      if (endpoint.pathname === '/api/details') return Promise.resolve(Response.json({}));
      const result = Promise.withResolvers();
      requests.push({ endpoint, ...result });
      return result.promise;
    },
  };
  context.self = context;
  runInNewContext(nav + '\n' + app, context);
  mapEvents.get('load')();
  const click = (key, value) => panelEvents.get('click')({
    target: { closest: (selector) => selector === `[data-${key}]` ? { dataset: { [key]: value } } : null },
  });
  return {
    panel, line, requests, click, roadMarkers, events,
    refreshReports() {
      const timer = [...intervals.values()].find(({ ms }) => ms === 120000);
      expect(timer).toBeDefined();
      return timer.fn();
    },
    get url() { return url; },
    take(path, profile) {
      const position = requests.findIndex(({ endpoint }) => endpoint.pathname === path && (!profile || endpoint.searchParams.get('profile') === profile));
      expect(position).toBeGreaterThanOrEqual(0);
      return requests.splice(position, 1)[0];
    },
  };
}

const route = (text) => Response.json({
  duration: 600,
  distance: 1000,
  geometry: { type: 'LineString', coordinates: [[14.49, 46.05], [14.507, 46.059]] },
  steps: [{ type: 'depart', text, lon: 14.49, lat: 46.05 }],
});
const reports = () => Response.json({ reports: [] });
const flush = () => new Promise((resolve) => setImmediate(resolve));

test('a driving response arriving after walking directions cannot replace them', async () => {
  const page = openDirections();
  const drive = page.take('/api/route', 'car');
  const walking = page.click('mode', 'foot');
  page.take('/api/route', 'foot').resolve(route('Walk through the park'));
  await flush();
  page.take('/api/reports').resolve(reports());
  await walking;

  drive.resolve(route('Drive around the park'));
  await flush();
  for (const request of page.requests) request.resolve(reports());
  await flush();

  expect(page.panel.innerHTML).toContain('Walk through the park');
  expect(page.panel.innerHTML).not.toContain('Drive around the park');
  expect(page.url.searchParams.get('mode')).toBe('foot');
});

test('going back to the place card discards a late route result or failure', async () => {
  for (const failure of [false, true]) {
    const page = openDirections();
    const drive = page.take('/api/route', 'car');
    await page.click('a', 'back');
    if (failure) drive.reject(new Error('offline'));
    else drive.resolve(route('Drive around the park'));
    await flush();
    for (const request of page.requests) request.resolve(reports());
    await flush();

    expect(page.panel.innerHTML).toContain('<h1>Fixture Park</h1>');
    expect(page.url.searchParams.has('from')).toBe(false);
    expect(page.line.at(-1)).toEqual({ type: 'FeatureCollection', features: [] });
  }
});

test('going back while reports are loading cannot draw the old route or report marker', async () => {
  const page = openDirections();
  page.take('/api/route', 'car').resolve(route('Drive around the park'));
  await flush();
  const lateReports = page.take('/api/reports');
  await page.click('a', 'back');
  lateReports.resolve(Response.json({ reports: [{ id: 'old', lon: 14.49, lat: 46.05, kind: 'closed' }] }));
  await flush();
  expect(page.panel.innerHTML).toContain('<h1>Fixture Park</h1>');
  expect(page.line.at(-1)).toEqual({ type: 'FeatureCollection', features: [] });
  expect(page.roadMarkers).toHaveLength(0);
});


test('a timer report refresh cannot restore markers after leaving Directions', async () => {
  for (const leave of [false, true]) {
    const page = openDirections();
    page.take('/api/route', 'car').resolve(route('Drive around the park'));
    await flush();
    page.take('/api/reports').resolve(reports());
    await flush();
    await page.click('a', 'start');
    const refresh = page.refreshReports();
    const response = page.take('/api/reports');
    if (leave) await page.click('a', 'back');
    response.resolve(Response.json({ reports: [{ id: 'late', lon: 14.49, lat: 46.05, kind: 'closed' }] }));
    await refresh;
    expect(page.roadMarkers).toHaveLength(leave ? 0 : 1);
  }
});

test('a route that is shown counts as finished once, and a failed one does not (docs/gel.json)', async () => {
  const shown = openDirections();
  shown.take('/api/route', 'car').resolve(route('Drive around the park'));
  await flush();
  for (const request of shown.requests) request.resolve(reports());
  await flush();
  expect(shown.events).toEqual(['route']);

  const failed = openDirections();
  failed.take('/api/route', 'car').reject(new Error('offline'));
  await flush();
  expect(failed.events).toEqual([]);
});
