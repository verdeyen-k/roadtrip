const test = require('node:test'), assert = require('node:assert');
const Trip = require('../trip.js'), PLACES = require('../places.js'), COUNTRIES = require('../countries.js'), WORLD = require('../world.js');

test('every country is on the globe, and the family can visit all of them', () => {
  assert.equal(COUNTRIES.length, 198);   // 197 countries, and Greenland
  assert.equal(new Set(COUNTRIES.map(c => c.name)).size, COUNTRIES.length);
  COUNTRIES.forEach(c => {
    const w = WORLD.countries[c.name];
    assert.ok(w && (w.rings.length || c.name === 'Tuvalu'), c.name); assert.ok(c.region, c.name);
    assert.ok(PLACES.some(p => p.country === c.name), 'No clues for ' + c.name);
  });
});

test('every place has enough clues, and they do not give away its name', () => {
  assert.equal(new Set(PLACES.map(p => p.name)).size, PLACES.length);
  const common = ['city', 'south', 'north', 'america', 'africa', 'island', 'islands', 'mount', 'village', 'great', 'united', 'lake', 'states', 'republic', 'saint', 'central'];
  PLACES.forEach(p => {
    assert.ok(p.clues.length === 3 || p.clues.length === 4, p.name);
    assert.ok(Math.abs(p.lat) < 85 && Math.abs(p.lon) <= 180, p.name);
    const words = `${p.name} ${p.country}`.toLowerCase().split(/[^\p{L}]+/u).filter(w => w.length > 3 && !common.includes(w));
    p.clues.slice(0, -1).forEach(c => words.forEach(w => assert.ok(!c.toLowerCase().match(new RegExp('(^|[^\\p{L}])' + w + '($|[^\\p{L}])', 'u')), `${p.name}: "${w}" in "${c}"`)));
  });
});

test('the same seed makes the same trip', () => {
  const list = s => { const t = Trip.plan(s); return Array.from({ length: 37 }, (_, i) => t.stop(i)); };
  assert.deepEqual(list(77), list(77)); assert.notDeepEqual(list(77), list(78));
});

test('the car keeps moving to new countries', () => {
  for (let s = 0; s < 100; s++) {
    const t = Trip.plan(s); let before = t.start;
    const ats = Array.from({ length: 37 }, (_, n) => { const r = t.stop(n); assert.equal(r.from, before); before = r.at; return PLACES[r.at].country; });   // 4 players can need at most 37 rounds
    for (let n = 1; n < 37; n++) assert.ok(!ats.slice(Math.max(0, n - 20), n).includes(ats[n]));
  }
});

test('a wrong guess points the right way', () => {
  assert.match(Trip.hint('France', 'Germany'), /close.*east/);
  assert.match(Trip.hint('United States', 'Brazil'), /south-east/);
  assert.match(Trip.hint('New Zealand', 'Tonga'), /north/);
  assert.match(Trip.hint('Fiji', 'Samoa'), /close.*east/);   // across the date line
  assert.match(Trip.hint('Spain', 'New Zealand'), /Other side/);
});

test('clues come one at a time and harder computers are faster', () => {
  assert.deepEqual([0, 9.9, 10, 20, 99].map(t => Trip.cluesAt(t, 3)), [1, 1, 2, 3, 3]); assert.equal(Trip.cluesAt(99, 4), 4);
  const avg = Trip.SPEED.map(([a, b]) => a + b);
  avg.slice(1).forEach((v, i) => assert.ok(v < avg[i]));
});
