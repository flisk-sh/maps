// Road reports from the people using the map: "closed", "blocked", "works", "accident". There is no free live
// closure feed for the whole world, so the map says what its own users saw, and says how long ago.
// ReportBook holds the rules (no storage of its own); the Reports Durable Object below keeps one book on disk.

export const KINDS = { closed: 'Road closed', blocked: 'Blocked', works: 'Road works', accident: 'Accident' };
const HOURS = { closed: 6, blocked: 3, works: 12, accident: 3 }; // how long a report counts
const MAX_LIVE = 500; // reports kept at once
const MAX_PER_HOUR = 10; // new reports one person may send per hour
const HOUR = 3600e3; // what the limit looks back on, so how long a sender's hash is kept after their last report
const SAME_SPOT_M = 40; // a repeat this close is a confirmation, not a new report

const rad = (d) => (d * Math.PI) / 180;
const metres = (a, b) => {
  const x = (rad(b.lon - a.lon)) * Math.cos(rad((a.lat + b.lat) / 2));
  return 6371008.8 * Math.hypot(x, rad(b.lat - a.lat));
};

// Checks what a client sent; returns { kind, lat, lon } or null.
export function parseReport(b) {
  const lat = Number(b?.lat);
  const lon = Number(b?.lon);
  if (!KINDS[b?.kind] || !(Math.abs(lat) <= 90) || !(Math.abs(lon) <= 180)) return null;
  return { kind: b.kind, lat: Math.round(lat * 1e5) / 1e5, lon: Math.round(lon * 1e5) / 1e5 };
}

export class ReportBook {
  // store: { get(key), put(key, value), delete(key), list({ prefix }) } with JSON values, list as a Map; clock: () => ms
  constructor(store, clock = Date.now) {
    this.store = store;
    this.now = clock;
  }

  async live() {
    const t = this.now();
    const all = (await this.store.get('reports')) || [];
    return all.filter((r) => r.until > t);
  }

  async list() {
    return (await this.live()).map(({ id, kind, lat, lon, at, n }) => ({ id, kind, lat, lon, at, n }));
  }

  // who: any stable string for the sender (a hash of the address), only used to limit how many they send.
  async add(r, who = '') {
    const t = this.now();
    const sent = ((await this.store.get(`rate:${who}`)) || []).filter((x) => x > t - HOUR);
    if (who && sent.length >= MAX_PER_HOUR) return { error: 'too many reports, try again later' };
    const all = await this.live();
    const same = all.find((x) => x.kind === r.kind && metres(x, r) <= SAME_SPOT_M);
    let out;
    if (same) {
      same.n = (same.n || 1) + 1;
      same.until = t + HOURS[r.kind] * 3600e3;
      out = same;
    } else {
      out = { id: `${t.toString(36)}${Math.random().toString(36).slice(2, 6)}`, ...r, at: t, until: t + HOURS[r.kind] * 3600e3, n: 1 };
      all.push(out);
      all.sort((a, b) => b.at - a.at);
      all.length = Math.min(all.length, MAX_LIVE);
    }
    await this.store.put('reports', all);
    if (who) await this.store.put(`rate:${who}`, [...sent, t]);
    return { report: { id: out.id, kind: out.kind, lat: out.lat, lon: out.lon, at: out.at, n: out.n } };
  }

  // Deletes the hash of every sender whose last report is an hour old. Returns when the next one is due, or null.
  async forget() {
    const t = this.now();
    let next = null;
    for (const [key, times] of await this.store.list({ prefix: 'rate:' })) {
      const due = Math.max(0, ...times) + HOUR;
      if (due <= t) await this.store.delete(key);
      else next = Math.min(next ?? due, due);
    }
    return next;
  }
}

// One book for the whole map: the Worker asks the object named "all".
export class Reports {
  constructor(state, env, clock = Date.now) {
    this.storage = state.storage;
    this.now = clock;
    this.book = new ReportBook(state.storage, clock);
    // hashes from before there was an alarm: the first request after the deploy sets one
    state.blockConcurrencyWhile(async () => {
      if ((await this.storage.list({ prefix: 'rate:', limit: 1 })).size) await this.wake(clock());
    });
  }

  // One alarm at a time: it finds the next one due by itself.
  async wake(at) {
    if ((await this.storage.getAlarm()) == null) await this.storage.setAlarm(at);
  }

  async alarm() {
    const next = await this.book.forget();
    if (next != null) await this.storage.setAlarm(next);
  }

  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === '/list') return Response.json(await this.book.list());
    if (url.pathname === '/add' && request.method === 'POST') {
      const { report, who } = await request.json();
      const r = parseReport(report);
      if (!r) return Response.json({ error: 'bad report' }, { status: 400 });
      if (who) await this.wake(this.now() + HOUR);
      return Response.json(await this.book.add(r, String(who || '')));
    }
    return new Response('not found', { status: 404 });
  }
}

// What the Worker uses: a book behind env.REPORTS (the object), or null when none is bound.
export function bookFor(env) {
  if (!env?.REPORTS) return null;
  const stub = () => env.REPORTS.get(env.REPORTS.idFromName('all'));
  return {
    list: async () => (await stub().fetch('https://reports/list')).json(),
    add: async (report, who) => (await stub().fetch('https://reports/add', { method: 'POST', body: JSON.stringify({ report, who }) })).json(),
  };
}
