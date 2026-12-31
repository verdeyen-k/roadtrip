// Plans the family's trip. The same seed always makes the same trip, so online friends all chase the same car.
(function (root) {
  'use strict';
  const PLACES = typeof module !== 'undefined' ? require('./places.js') : root.PLACES;
  const GOAL = 10, CHOICES = 12, ROOM = 60;   // finds to win, spots to pick from, and how far apart spots must be
  const CLUE_EVERY = 8;                       // seconds until the next clue
  const LEVELS = ['Very Easy', 'Easy', 'Medium', 'Hard', 'Insane'];
  const SPEED = [[32, 55], [23, 38], [16, 28], [10, 20], [5, 12]];   // how many seconds each computer takes

  function seeded(s) {
    return () => {
      s = (s + 0x6D2B79F5) >>> 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(a, rng) {
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  const far = (a, b) => Math.hypot(PLACES[a].x - PLACES[b].x, PLACES[a].y - PLACES[b].y);

  // Gives a function: stop(n) -> { at, choices, from }, all as numbers of places in PLACES.
  function plan(seed) {
    const rng = seeded(seed), stops = [], all = PLACES.map((_, i) => i);
    let from = Math.floor(rng() * all.length);
    const start = from;
    function next() {
      const recent = stops.slice(-20).map(s => s.at).concat(from);
      // The car goes somewhere it hasn't been lately, and doesn't cross the whole world in one go.
      const near = all.filter(i => !recent.includes(i)).sort((a, b) => far(from, a) - far(from, b)).slice(0, 9);
      const at = near[Math.floor(rng() * near.length)], choices = [at];
      shuffle(all.slice(), rng).forEach(i => {
        if (choices.length < CHOICES && i !== from && choices.every(c => far(c, i) >= ROOM)) choices.push(i);
      });
      choices.sort((a, b) => PLACES[a].x - PLACES[b].x);
      stops.push({ at, choices, from }); from = at;
    }
    return { start, stop(n) { while (stops.length <= n) next(); return stops[n]; } };
  }

  const cpuTime = (level, rng) => { const [a, b] = SPEED[level]; return a + (rng || Math.random)() * (b - a); };
  const cluesAt = secs => Math.min(3, 1 + Math.floor(secs / CLUE_EVERY));

  const api = { GOAL, CHOICES, ROOM, CLUE_EVERY, LEVELS, SPEED, plan, far, cpuTime, cluesAt };
  if (typeof module !== 'undefined') module.exports = api; else root.Trip = api;
})(this);
