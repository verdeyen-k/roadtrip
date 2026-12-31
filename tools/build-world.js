// Makes world.js from the free Natural Earth map (public domain), as packed by the world-atlas project.
// node tools/build-world.js countries-50m.json   (from https://cdn.jsdelivr.net/npm/world-atlas@2/countries-50m.json)
const fs = require('fs'), path = require('path'), COUNTRIES = require('../countries.js');
const t = JSON.parse(fs.readFileSync(process.argv[2])), [sx, sy] = t.transform.scale, [tx, ty] = t.transform.translate;
const NAMES = { 'United States of America': 'United States', Vatican: 'Vatican City', 'Marshall Is.': 'Marshall Islands', eSwatini: 'Eswatini', 'S. Sudan': 'South Sudan', Somaliland: 'Somalia',
  'Solomon Is.': 'Solomon Islands', 'São Tomé and Principe': 'Sao Tome and Principe', 'St. Vin. and Gren.': 'Saint Vincent and the Grenadines', 'St. Kitts and Nevis': 'Saint Kitts and Nevis',
  Macedonia: 'North Macedonia', 'Eq. Guinea': 'Equatorial Guinea', 'Dominican Rep.': 'Dominican Republic', 'N. Cyprus': 'Cyprus', "Côte d'Ivoire": 'Ivory Coast', 'Dem. Rep. Congo': 'DR Congo',
  Congo: 'Republic of the Congo', 'Central African Rep.': 'Central African Republic', 'Cabo Verde': 'Cape Verde', 'Bosnia and Herz.': 'Bosnia and Herzegovina', 'Antigua and Barb.': 'Antigua and Barbuda',
  'W. Sahara': 'Western Sahara', 'Falkland Is.': 'Falkland Islands', 'Fr. Polynesia': 'French Polynesia', 'Faeroe Is.': 'Faroe Islands', 'Cayman Is.': 'Cayman Islands', 'Cook Is.': 'Cook Islands' };
const SCALE = 50;   // points are kept as whole numbers of 1/50 degree
// Where a shape crosses the date line, carry on past 180 instead of jumping to the other side.
const smooth = pts => { let add = 0; return pts.map((p, i) => { if (i) { const j = p[0] - pts[i - 1][0]; if (j > 180) add -= 360; if (j < -180) add += 360; } return [p[0] + add, p[1]]; }); };
const raw = t.arcs.map(a => { let x = 0, y = 0; return smooth(a.map(p => { x += p[0]; y += p[1]; return [x * sx + tx, y * sy + ty]; })); });
// Drop points that hardly change the shape. Neighbours share arcs, so borders still fit together.
function thin(p, tol) {
  const keep = new Set([0, p.length - 1]), todo = [[0, p.length - 1]];
  if (String(p[0]) === String(p[p.length - 1])) { const m = p.length >> 1; keep.add(m); todo[0] = [0, m]; todo.push([m, p.length - 1]); }
  while (todo.length) {
    const [a, b] = todo.pop(), [ax, ay] = p[a], dx = p[b][0] - ax, dy = p[b][1] - ay, len = Math.hypot(dx, dy) || 1e-9;
    let far = tol, at = -1;
    for (let i = a + 1; i < b; i++) { const d = Math.abs((p[i][0] - ax) * dy - (p[i][1] - ay) * dx) / len; if (d > far) { far = d; at = i; } }
    if (at > 0) { keep.add(at); todo.push([a, at], [at, b]); }
  }
  return p.filter((_, i) => keep.has(i));
}
const ringOf = r => smooth(r.flatMap((i, k) => (i < 0 ? raw[~i].slice().reverse() : raw[i]).slice(k ? 1 : 0)));
function area(pts) {   // [square degrees, middle lon, middle lat]
  let s = 0, cx = 0, cy = 0; const [ox, oy] = pts[0];
  for (let i = 1; i < pts.length; i++) { const ax = pts[i - 1][0] - ox, ay = pts[i - 1][1] - oy, bx = pts[i][0] - ox, by = pts[i][1] - oy, c = ax * by - bx * ay; s += c; cx += (ax + bx) * c; cy += (ay + by) * c; }
  const lat = oy + cy / (3 * s); return [Math.abs(s / 2) * Math.cos(lat * Math.PI / 180), ox + cx / (3 * s), lat];
}
// If the middle of a bendy country isn't inside it, use the middle of its widest part on that line instead.
function middle(rings, lon, lat) {
  const xs = rings.flatMap(r => r.slice(1).flatMap((b, i) => { const a = r[i]; return (a[1] > lat) !== (b[1] > lat) ? [a[0] + (b[0] - a[0]) * (lat - a[1]) / (b[1] - a[1])] : []; })).sort((a, b) => a - b);
  let best = lon, wide = 0;
  for (let i = 0; i + 1 < xs.length; i += 2) { if (lon > xs[i] && lon < xs[i + 1]) return lon; if (xs[i + 1] - xs[i] > wide) { wide = xs[i + 1] - xs[i]; best = (xs[i] + xs[i + 1]) / 2; } }
  return best;
}
const shapes = {};
t.objects.countries.geometries.forEach(g => {
  const name = NAMES[g.properties.name] || g.properties.name;
  (g.type === 'Polygon' ? [g.arcs] : g.arcs).forEach(poly => {
    // Natural Earth draws Crimea with Russia. The United Nations counts it as Ukraine.
    const [x, y] = ringOf(poly[0])[0], owner = name === 'Russia' && x > 32 && x < 36.7 && y > 44 && y < 46.3 ? 'Ukraine' : name;
    (shapes[owner] = shapes[owner] || []).push(poly);
  });
});
const used = new Map(), arcs = [], num = i => { const k = i < 0 ? ~i : i; if (!used.has(k)) { used.set(k, arcs.length); arcs.push(thin(raw[k], 0.04)); } return i < 0 ? ~used.get(k) : used.get(k); };
const countries = {};
Object.keys(shapes).forEach(name => {
  const big = shapes[name].map(p => [...area(ringOf(p[0])), p]).sort((a, b) => b[0] - a[0])[0];
  big[1] = (middle(big[3].map(ringOf), big[1], big[2]) + 540) % 360 - 180;
  countries[name] = { lat: +big[2].toFixed(2), lon: +big[1].toFixed(2), size: +Math.sqrt(big[0]).toFixed(2), rings: shapes[name].map(p => p.map(r => r.map(num))) };
});
countries.Tuvalu = { lat: -8.52, lon: 179.2, size: 0.05, rings: [] };   // too tiny for the free map
Object.assign(countries.Kiribati, { lat: 1.4, lon: 173 });              // where its capital is
Object.assign(countries.Haiti, { lat: 19.1, lon: -72.2 });               // its middle is in a bay
const text = arcs.map(a => { let x = 0, y = 0; return a.flatMap(p => { const X = Math.round(p[0] * SCALE), Y = Math.round(p[1] * SCALE), d = [X - x, Y - y]; x = X; y = Y; return d; }).join(' '); }).join(',');
const missing = COUNTRIES.filter(c => !countries[c.name]).map(c => c.name);
if (missing.length) throw new Error('Not on the map: ' + missing);
fs.writeFileSync(path.join(__dirname, '../world.js'), `// Every country's shape, made by tools/build-world.js from Natural Earth, which is free for anybody to use.
(function (root) {
  const WORLD = { scale: ${SCALE}, countries: ${JSON.stringify(countries)}, arcs: '${text}' };
  if (typeof module !== 'undefined') module.exports = WORLD; else root.WORLD = WORLD;
})(this);
`);
console.log(COUNTRIES.length, 'countries,', arcs.length, 'arcs,', arcs.reduce((n, a) => n + a.length, 0), 'points. Just for looks:', Object.keys(countries).filter(n => !COUNTRIES.some(c => c.name === n)).join(', '));
