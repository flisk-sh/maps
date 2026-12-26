// The kind of an opened place becomes one word of a list, or nothing (public/topics.js, docs/adr/0002).
import { expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';

const T = require('../public/topics.js');
// What flisk-sh/analytics takes from this site (its src/topics.js). It drops every other word.
const TAKEN = ['airport', 'beach', 'cafe', 'camping', 'charging', 'cinema', 'climbing', 'garden', 'hotel', 'library', 'market', 'mountain', 'museum', 'park', 'parking', 'playground', 'pool', 'restaurant', 'shop', 'sight', 'sports', 'station', 'supermarket', 'themepark', 'theatre', 'town', 'water', 'zoo'];

test('the kind of a place is one word', () => {
  for (const [kind, topic] of [['Cafe', 'cafe'], ['fast_food', 'restaurant'], ['Fast food', 'restaurant'], ['Museum', 'museum'], ['Theme park', 'themepark'], ['Viewpoint', 'sight'], ['City', 'town']]) expect([kind, T.topicOf(kind)]).toEqual([kind, topic]);
  expect([...T.TOPICS].sort()).toEqual([...TAKEN].sort());
});

test('nothing for a kind that says something about a person, and nothing for a name', () => {
  for (const kind of ['Hospital', 'Doctors', 'Clinic', 'Pharmacy', 'Dentist', 'Place of worship', 'Church', 'Mosque', 'Synagogue', 'School', 'Kindergarten', 'Bar', 'Pub', 'Nightclub', 'Casino', 'Bank', 'Prison', 'Police', 'Embassy', 'Social facility', 'House', 'Residential', 'Cemetery', 'Stripclub', 'Place', '', null, 'Cafe Jane Doe', 'museum 52.1,4.3', 'constructor', '__proto__']) expect([kind, T.topicOf(kind)]).toEqual([kind, '']);
});

test('the page keeps each word once, and never the place', () => {
  let mark = null;
  const page = { getAttribute: () => mark, setAttribute: (_k, v) => { mark = v; } };
  for (const kind of ['Hospital', 'Cafe', 'Museum', 'Cafe', 'Church']) T.note(kind, page);
  expect(mark).toBe('cafe museum');
  const app = readFileSync(new URL('../public/app.js', import.meta.url), 'utf8');
  // The map gives it the kind and nothing else.
  expect(app.match(/FliskTopics[^;]*;/g)).toEqual(['FliskTopics?.note(p.kind, document.documentElement);']);
  expect(readFileSync(new URL('../src/index.js', import.meta.url), 'utf8')).toMatch(/src="\/topics\.js"[\s\S]*src="\/app\.js"/);
});
