// Builds src/cities.js, the main cities of every country, from Natural Earth's populated places (public domain):
//   curl -sSLo /tmp/places.geojson https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_populated_places.geojson
//   bun scripts/cities-build.js /tmp/places.geojson
// The first city is where the map opens: the capital when it is at least half the size of the largest city, else the largest
// one (New York, not Washington). The others follow by the number of people inside the city itself.
import { readFileSync, writeFileSync } from 'node:fs';

const LANGS = ['nl', 'de', 'uk', 'hi'];
const MAX = 6;
// Names Natural Earth has not caught up with, by Wikidata id.
const FIX = {
  Q1520: { en: 'Astana', nl: 'Astana', de: 'Astana', uk: 'Астана', hi: 'अस्ताना' },
  Q60: { en: 'New York', nl: 'New York', de: 'New York' },
  Q1899: { nl: 'Kyiv', de: 'Kyjiw' },
  Q42308: { nl: 'Charkiv' },
  Q1874: { en: 'Odesa', nl: 'Odesa', de: 'Odesa' },
};
const SKIP = new Set(['Q378879']); // Saidu Sharif: its number of people is wrong in the source

const file = process.argv[2];
if (!file) throw new Error('usage: bun scripts/cities-build.js <ne_10m_populated_places.geojson>');
const byCountry = {};
for (const { properties: p } of JSON.parse(readFileSync(file, 'utf8')).features) {
  const cc = p.ADM0NAME === 'Kosovo' ? 'XK' : p.ISO_A2;
  if (!/^[A-Z]{2}$/.test(cc) || SKIP.has(p.WIKIDATAID)) continue;
  (byCountry[cc] ||= []).push(p);
}

const row = (p) => {
  const fix = FIX[p.WIKIDATAID] || {};
  const en = fix.en || p.NAME_EN || p.NAME;
  const names = {};
  for (const l of LANGS) {
    const n = fix[l] || p[`NAME_${l.toUpperCase()}`];
    if (n && n !== en) names[l] = n;
  }
  return [Number(p.LONGITUDE.toFixed(3)), Number(p.LATITUDE.toFixed(3)), en, ...(Object.keys(names).length ? [names] : [])];
};

const lines = Object.keys(byCountry)
  .sort()
  .map((cc) => {
    const all = byCountry[cc].sort((a, b) => b.POP_MIN - a.POP_MIN || b.POP_MAX - a.POP_MAX);
    const largest = all.reduce((a, b) => (b.POP_MAX > a.POP_MAX ? b : a));
    const capital = all.find((p) => p.FEATURECLA === 'Admin-0 capital');
    const first = capital && capital.POP_MAX * 2 >= largest.POP_MAX ? capital : largest;
    return `  ${cc}: ${JSON.stringify([first, ...all.filter((p) => p !== first)].slice(0, MAX).map(row))},`;
  });

writeFileSync(
  new URL('../src/cities.js', import.meta.url),
  `// The main cities of every country, the one the map opens on first: [lon, lat, English name, { other names }].
// Made by scripts/cities-build.js from Natural Earth (public domain). Do not edit by hand.
export const CITIES = {
${lines.join('\n')}
};
`,
);
console.log(`${lines.length} countries`);
