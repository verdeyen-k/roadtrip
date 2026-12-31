const test = require('node:test'), assert = require('node:assert');
const Trip = require('../trip.js'), PLACES = require('../places.js');

test('every place has a spot on the map and 3 clues that do not give away its name', () => {
  assert.equal(new Set(PLACES.map(p => p.name)).size, PLACES.length);
  PLACES.forEach(p => {
    assert.equal(p.clues.length, 3, p.name);
    assert.ok(p.x > 0 && p.x < 1080 && p.y > 0 && p.y < 426, p.name);
    const words = p.name.toLowerCase().split(/[^\p{L}]+/u).filter(w => w.length > 3 && !['city', 'south', 'america', 'africa', 'island', 'islands', 'mount', 'village', 'great', 'united', 'lake'].includes(w));
    p.clues.forEach(c => words.forEach(w => assert.ok(!c.toLowerCase().match(new RegExp('(^|[^\\p{L}])' + w + '($|[^\\p{L}])', 'u')), `${p.name}: "${w}" in "${c}"`)));
  });
});

test('the same seed makes the same trip', () => {
  const a = Trip.plan(77), b = Trip.plan(77), c = Trip.plan(78);
  const list = t => Array.from({ length: 37 }, (_, i) => t.stop(i));
  assert.deepEqual(list(a), list(b)); assert.notDeepEqual(list(a), list(c));
});

test('every stop can be found, and spots are far enough apart to tap', () => {
  for (let s = 0; s < 150; s++) {
    const t = Trip.plan(s);
    let before = t.start;
    for (let n = 0; n < 37; n++) {   // 4 players can need at most 37 rounds
      const r = t.stop(n);
      assert.equal(r.from, before); assert.notEqual(r.at, before); before = r.at;
      assert.ok(r.choices.includes(r.at)); assert.ok(!r.choices.includes(r.from));
      assert.equal(new Set(r.choices).size, r.choices.length); assert.ok(r.choices.length >= 9, String(r.choices.length));
      r.choices.forEach((a, i) => r.choices.slice(i + 1).forEach(b => assert.ok(Trip.far(a, b) >= Trip.ROOM)));
    }
    const ten = Array.from({ length: 10 }, (_, i) => t.stop(i).at);
    assert.equal(new Set(ten).size, 10);
  }
});

test('clues come one at a time and harder computers are faster', () => {
  assert.deepEqual([0, 7.9, 8, 16, 99].map(Trip.cluesAt), [1, 1, 2, 3, 3]);
  const avg = Trip.SPEED.map(([a, b]) => a + b);
  avg.slice(1).forEach((v, i) => assert.ok(v < avg[i]));
});
