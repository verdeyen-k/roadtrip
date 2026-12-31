// Plans the family's trip. The same seed always makes the same trip, so online friends all chase the same car.
(function (root) {
  'use strict';
  const PLACES = typeof module !== 'undefined' ? require('./places.js') : root.PLACES;
  const WORLD = typeof module !== 'undefined' ? require('./world.js') : root.WORLD;
  const GOAL = 10, NEAR = 45, RAD = Math.PI / 180;   // finds to win, and how many of the nearest places the car picks from
  const CLUE_EVERY = 10;                      // seconds until the next clue
  const LEVELS = ['Very Easy', 'Easy', 'Medium', 'Hard', 'Insane'];
  const SPEED = [[50, 85], [36, 60], [26, 42], [17, 30], [9, 18]];   // how many seconds each computer takes

  function seeded(s) {
    return () => {
      s = (s + 0x6D2B79F5) >>> 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  // How far apart two spots on the globe are, in degrees (180 is the other side of the world).
  const far = (a, b) => Math.acos(Math.max(-1, Math.min(1, Math.sin(a.lat * RAD) * Math.sin(b.lat * RAD) + Math.cos(a.lat * RAD) * Math.cos(b.lat * RAD) * Math.cos((a.lon - b.lon) * RAD)))) / RAD;

  // Gives a function: stop(n) -> { at, from }, both numbers of places in PLACES.
  function plan(seed) {
    const rng = seeded(seed), stops = [], all = PLACES.map((_, i) => i);
    let from = Math.floor(rng() * all.length);
    const start = from;
    function next() {
      // The car goes to a country it hasn't been to lately, and doesn't cross the whole world in one go.
      const recent = stops.slice(-20).map(s => PLACES[s.at].country).concat(PLACES[start].country);
      const near = all.filter(i => !recent.includes(PLACES[i].country)).sort((a, b) => far(PLACES[from], PLACES[a]) - far(PLACES[from], PLACES[b])).slice(0, NEAR);
      const at = near[Math.floor(rng() * near.length)];
      stops.push({ at, from }); from = at;
    }
    return { start, stop(n) { while (stops.length <= n) next(); return stops[n]; } };
  }

  // Tapped the wrong country? Say which way to go, and how far.
  const ARROWS = ['⬆️ north', '↗️ north-east', '➡️ east', '↘️ south-east', '⬇️ south', '↙️ south-west', '⬅️ west', '↖️ north-west'];
  function hint(guess, right) {
    const a = WORLD.countries[guess], b = WORLD.countries[right], d = far(a, b);
    const east = ((b.lon - a.lon + 540) % 360 - 180) * Math.cos((a.lat + b.lat) / 2 * RAD), north = b.lat - a.lat;
    const way = ARROWS[(Math.round(Math.atan2(east, north) / RAD / 45) + 8) % 8];
    return `${d < 12 ? 'SO close! A bit' : d < 40 ? 'Getting warm! Go' : d < 90 ? 'Far away! Go' : 'Other side of the world! Go'} ${way}`;
  }

  const cpuTime = (level, rng) => { const [a, b] = SPEED[level]; return a + (rng || Math.random)() * (b - a); };
  const cluesAt = (secs, count) => Math.min(count, 1 + Math.floor(secs / CLUE_EVERY));

  const api = { GOAL, CLUE_EVERY, LEVELS, SPEED, plan, far, hint, cpuTime, cluesAt };
  if (typeof module !== 'undefined') module.exports = api; else root.Trip = api;
})(this);
