// The globe: draws every country on a ball you can spin and zoom, and says which country was tapped.
(function (root) {
  'use strict';
  const RAD = Math.PI / 180, MAX_ZOOM = 16, SMALL = 2.2;   // countries smaller than SMALL degrees get a dot when they're too tiny to tap
  const SEA = '#5cc3ea', INK = '#17324d', PLAIN = '#d9d3bf', FILLS = ['#8ed16f', '#ffc15e', '#ff9d8a', '#c9a4f2', '#f7e27a', '#7fdcc0'];
  const canvas = document.getElementById('globe'), ctx = canvas.getContext('2d');
  const view = { lat: 20, lon: 0, zoom: 1 };
  let w = 0, h = 0, R = 1, dirty = false, flight = null, onTap = () => {}, onDraw = () => {};
  let look = { selected: null, wrong: new Set(), found: null, region: null, trail: [], arrow: null };

  // ---------- Getting the shapes ready ----------
  const unit = (lon, lat) => [Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD), Math.cos(lat * RAD) * Math.cos(lon * RAD)];
  function thin(p, tol) {   // fewer points for when the globe is zoomed out
    const keep = new Uint8Array(p.length), todo = [], end = p.length - 1; keep[0] = keep[end] = 1;
    if (p[0][0] === p[end][0] && p[0][1] === p[end][1]) { const m = p.length >> 1; keep[m] = 1; todo.push([0, m], [m, end]); } else todo.push([0, end]);
    while (todo.length) {
      const [a, b] = todo.pop(), dx = p[b][0] - p[a][0], dy = p[b][1] - p[a][1], len = Math.hypot(dx, dy) || 1e-9;
      let far = tol, at = -1;
      for (let i = a + 1; i < b; i++) { const d = Math.abs((p[i][0] - p[a][0]) * dy - (p[i][1] - p[a][1]) * dx) / len; if (d > far) { far = d; at = i; } }
      if (at > 0) { keep[at] = 1; todo.push([a, at], [at, b]); }
    }
    return p.filter((_, i) => keep[i]);
  }
  function ball(p) {   // long edges get extra points so they bend around the globe
    const out = [];
    p.forEach((q, i) => {
      if (i) { const o = p[i - 1], n = Math.ceil(Math.hypot(q[0] - o[0], q[1] - o[1]) / 3); for (let k = 1; k < n; k++) out.push(...unit(o[0] + (q[0] - o[0]) * k / n, o[1] + (q[1] - o[1]) * k / n)); }
      out.push(...unit(q[0], q[1]));
    });
    return { v: new Float32Array(out), xy: new Float32Array(out.length) };   // xy: x, y, and how far towards us
  }
  const flat = WORLD.arcs.split(',').map(s => {
    const n = s.split(' ').map(Number), out = []; let x = 0, y = 0;
    for (let i = 0; i < n.length; i += 2) { x += n[i]; y += n[i + 1]; out.push([x / WORLD.scale, y / WORLD.scale]); }
    return out;
  });
  // Where a shape crosses the date line, carry on past 180 instead of jumping to the other side.
  const smooth = pts => { let add = 0; return pts.map((p, i) => { if (i) { const j = p[0] - pts[i - 1][0]; if (j > 180) add -= 360; if (j < -180) add += 360; } return [p[0] + add, p[1]]; }); };
  const fine = flat.map(ball), rough = flat.map(p => ball(thin(p, 0.3)));
  const real = new Map(COUNTRIES.map(c => [c.name, c]));
  const shapes = Object.keys(WORLD.countries).map(name => {
    const c = WORLD.countries[name], polys = c.rings.map(poly => {
      const rings = poly.map(r => smooth(r.flatMap(i => i < 0 ? flat[~i].slice().reverse() : flat[i]))), xs = rings[0].map(p => p[0]), ys = rings[0].map(p => p[1]);
      const min = a => a.reduce((m, v) => Math.min(m, v)), max = a => a.reduce((m, v) => Math.max(m, v));
      return { rings, box: [min(xs), min(ys), max(xs), max(ys)] };
    });
    return { name, size: c.size, polys, arcs: c.rings.flat(), mid: unit(c.lon, c.lat), region: real.has(name) ? real.get(name).region : null, real: real.has(name) };
  });
  // Neighbours get different colours. Lines inside one country, and along the edge of the flat map, aren't drawn.
  const owners = flat.map(() => []);
  shapes.forEach((s, k) => s.arcs.flat().forEach(i => owners[i < 0 ? ~i : i].push(k)));
  const near = shapes.map(() => new Set());
  owners.forEach(o => o.forEach(a => o.forEach(b => { if (a !== b) near[a].add(b); })));
  shapes.forEach((s, k) => {
    const taken = new Set([...near[k]].map(n => shapes[n].color));
    for (let c = 0; c < FILLS.length; c++) { s.color = FILLS[(k + c) % FILLS.length]; if (!taken.has(s.color)) break; }
    if (!s.real) s.color = s.name === 'Antarctica' ? '#fff' : PLAIN;
  });
  const lines = owners.map(o => !(o.length > 1 && o.every(k => k === o[0])));
  const EDGE = Math.sin(0.05 * RAD);   // how close to the 180 degree line counts as the edge

  // ---------- Drawing ----------
  let m = [];
  function aim() {
    const a = view.lon * RAD, b = view.lat * RAD, sa = Math.sin(a), ca = Math.cos(a), sb = Math.sin(b), cb = Math.cos(b);
    m = [ca, 0, -sa, -sb * sa, cb, -sb * ca, cb * sa, sb, cb * ca];
    R = Math.min(w, h) / 2 * 0.94 * view.zoom;
  }
  function spot(v, o) {
    o = o || 0; const x = v[o], y = v[o + 1], z = v[o + 2];
    return [w / 2 + R * (m[0] * x + m[2] * z), h / 2 - R * (m[3] * x + m[4] * y + m[5] * z), m[6] * x + m[7] * y + m[8] * z];
  }
  function turn(arc) {
    const v = arc.v, q = arc.xy, cx = w / 2, cy = h / 2; let front = false;
    for (let i = 0; i < v.length; i += 3) {
      const x = v[i], y = v[i + 1], z = v[i + 2], d = m[6] * x + m[7] * y + m[8] * z;
      let px = m[0] * x + m[2] * z, py = m[3] * x + m[4] * y + m[5] * z;
      if (d < 0) { const l = Math.hypot(px, py) || 1; px /= l; py /= l; } else front = true;   // behind the globe: push it to the edge
      q[i] = cx + R * px; q[i + 1] = cy - R * py; q[i + 2] = d;
    }
    arc.front = front;
  }
  function trace(arcs, ring) {
    if (!ring.some(i => arcs[i < 0 ? ~i : i].front)) return false;
    let first = true;
    ring.forEach(i => {
      const q = arcs[i < 0 ? ~i : i].xy, n = q.length;
      if (i < 0) for (let k = n - 3; k >= 0; k -= 3) { first ? ctx.moveTo(q[k], q[k + 1]) : ctx.lineTo(q[k], q[k + 1]); first = false; }
      else for (let k = 0; k < n; k += 3) { first ? ctx.moveTo(q[k], q[k + 1]) : ctx.lineTo(q[k], q[k + 1]); first = false; }
    });
    ctx.closePath(); return true;
  }
  const isDot = s => s.real && s.size < SMALL && s.size * RAD * R < 16;
  const dotSize = () => Math.min(9, 3.2 + view.zoom * 0.6);
  function color(s) {
    if (s.name === look.found || s.name === look.selected) return s.name === look.found ? '#ff5b45' : '#fff200';
    if (look.wrong.has(s.name)) return '#6f8791';
    return look.region && s.region !== look.region ? '#b9d3cf' : s.color;
  }
  function draw() {
    dirty = false; aim();
    const dpr = Math.min(2, root.devicePixelRatio || 1);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
    const cx = w / 2, cy = h / 2, arcs = view.zoom < 2.5 ? rough : fine;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fillStyle = SEA; ctx.fill();
    arcs.forEach(turn);
    ctx.lineJoin = 'round';
    shapes.forEach(s => { ctx.beginPath(); let any = false; s.arcs.forEach(r => { any = trace(arcs, r) || any; }); if (any) { ctx.fillStyle = color(s); ctx.fill('evenodd'); } });
    ctx.beginPath();
    arcs.forEach((a, k) => {
      if (!a.front || !lines[k]) return;
      const q = a.xy, v = a.v; let pen = false;
      for (let i = 0; i < q.length; i += 3) {
        const edge = v[i + 2] < 0 && Math.abs(v[i]) < EDGE;
        if (q[i + 2] < 0) { pen = false; continue; }
        if (pen && !(edge && Math.abs(v[i - 3]) < EDGE && v[i - 1] < 0)) ctx.lineTo(q[i], q[i + 1]); else ctx.moveTo(q[i], q[i + 1]);
        pen = true;
      }
    });
    ctx.strokeStyle = 'rgba(23,50,77,.7)'; ctx.lineWidth = Math.min(1.6, 0.6 + view.zoom * 0.15); ctx.stroke();
    shapes.forEach(s => {
      if (!isDot(s)) return;
      const [x, y, z] = spot(s.mid); if (z < 0) return;
      const chosen = s.name === look.selected || s.name === look.found;
      ctx.beginPath(); ctx.arc(x, y, dotSize() + (chosen ? 3 : 0), 0, 7); ctx.fillStyle = color(s); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke();
    });
    ctx.setLineDash([7, 6]); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath();
    look.trail.forEach(([a, b]) => { let pen = false; for (let k = 0; k <= 30; k++) { const [x, y, z] = spot(between(a, b, k / 30)); if (z < 0) pen = false; else { pen ? ctx.lineTo(x, y) : ctx.moveTo(x, y); pen = true; } } });
    ctx.stroke(); ctx.setLineDash([]);
    if (look.arrow) {   // the dog's arrow
      const [from, to] = look.arrow, a = spot(from), b = spot(to), c = spot(between(from, to, 0.9));
      if (a[2] > 0 && b[2] > 0) {
        const t = Math.atan2(b[1] - c[1], b[0] - c[0]), arrow = () => { ctx.beginPath(); ctx.moveTo(a[0], a[1]); for (let k = 1; k <= 10; k++) { const p = spot(between(from, to, k / 10)); ctx.lineTo(p[0], p[1]); }
          [2.5, -2.5].forEach(s => { ctx.moveTo(b[0], b[1]); ctx.lineTo(b[0] + 20 * Math.cos(t + s), b[1] + 20 * Math.sin(t + s)); }); ctx.stroke(); };
        ctx.lineCap = 'round'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 12; arrow(); ctx.strokeStyle = '#e0301e'; ctx.lineWidth = 6; arrow(); ctx.lineCap = 'butt';
      }
    }
    // A little shade makes it look round.
    const g = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R);
    g.addColorStop(0, 'rgba(255,255,255,.22)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(10,30,70,.42)');
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    onDraw();
  }
  function redraw() { if (!dirty) { dirty = true; requestAnimationFrame(frame); } }
  function between(a, b, t) {   // the way along the globe from a to b
    const dot = Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])), o = Math.acos(dot);
    if (o < 1e-4) return b;
    const p = Math.sin((1 - t) * o) / Math.sin(o), q = Math.sin(t * o) / Math.sin(o);
    return [a[0] * p + b[0] * q, a[1] * p + b[1] * q, a[2] * p + b[2] * q];
  }
  function frame() {
    if (flight) {
      const t = Math.min(1, (performance.now() - flight.start) / flight.ms), e = t * t * (3 - 2 * t), v = between(flight.a, flight.b, e);
      view.lat = Math.asin(Math.max(-1, Math.min(1, v[1]))) / RAD; view.lon = Math.atan2(v[0], v[2]) / RAD; view.zoom = flight.za + (flight.zb - flight.za) * e;
      if (t >= 1) flight = null;
    }
    draw(); if (flight) redraw();
  }
  function resize() {
    const box = canvas.getBoundingClientRect(); if (!box.width) return;
    const dpr = Math.min(2, root.devicePixelRatio || 1); w = box.width; h = box.height; canvas.width = w * dpr; canvas.height = h * dpr; redraw();
  }
  new ResizeObserver(resize).observe(canvas);

  // ---------- Which country is there? ----------
  function inside(p, x, y) {
    if (x < p.box[0] || x > p.box[2] || y < p.box[1] || y > p.box[3]) return false;
    let hit = false;
    p.rings.forEach(r => { for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [ax, ay] = r[i], [bx, by] = r[j]; if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) hit = !hit; } });
    return hit;
  }
  function countryAt(px, py) {
    aim();
    let best = null, close = dotSize() + 7;
    shapes.forEach(s => { if (!isDot(s)) return; const [x, y, z] = spot(s.mid), d = Math.hypot(x - px, y - py); if (z > 0 && d < close) { close = d; best = s; } });
    if (best) return best;
    const x = (px - w / 2) / R, y = (h / 2 - py) / R, q = 1 - x * x - y * y; if (q < 0) return null;
    const z = Math.sqrt(q), v = [m[0] * x + m[3] * y + m[6] * z, m[4] * y + m[7] * z, m[2] * x + m[5] * y + m[8] * z];
    const lat = Math.asin(v[1]) / RAD, lon = Math.atan2(v[0], v[2]) / RAD;
    return shapes.find(s => s.polys.some(p => inside(p, lon, lat) || inside(p, lon + 360, lat) || inside(p, lon - 360, lat))) || null;
  }

  // ---------- Spinning, zooming and tapping ----------
  const clampZoom = z => Math.max(1, Math.min(MAX_ZOOM, z));
  function zoomBy(f) { flight = null; view.zoom = clampZoom(view.zoom * f); redraw(); }
  function spin(dx, dy) {
    flight = null; aim(); view.lon -= dx / R / RAD / Math.max(0.3, Math.cos(view.lat * RAD)); view.lat = Math.max(-85, Math.min(85, view.lat + dy / R / RAD));
    view.lon = ((view.lon + 540) % 360 + 360) % 360 - 180; redraw();
  }
  const fingers = new Map(); let moved = 0;
  const gap = () => { const [a, b] = [...fingers.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  const at = e => { const b = canvas.getBoundingClientRect(); return { x: e.clientX - b.left - canvas.clientLeft, y: e.clientY - b.top - canvas.clientTop }; };
  canvas.addEventListener('pointerdown', e => { try { canvas.setPointerCapture(e.pointerId); } catch (_) { /* fine without it */ } if (!fingers.size) moved = 0; else moved = 99; fingers.set(e.pointerId, at(e)); });
  canvas.addEventListener('pointermove', e => {
    const old = fingers.get(e.pointerId); if (!old) return;
    const now = at(e), before = fingers.size === 2 ? gap() : 0; fingers.set(e.pointerId, now);
    moved += Math.hypot(now.x - old.x, now.y - old.y); if (moved < 7) return;
    if (before) zoomBy(gap() / before);
    spin((now.x - old.x) / fingers.size, (now.y - old.y) / fingers.size);
  });
  canvas.addEventListener('pointerup', e => { const p = fingers.get(e.pointerId); fingers.delete(e.pointerId); if (p && moved < 7) { const s = countryAt(p.x, p.y); onTap(s && s.name !== 'Antarctica' ? s.name : null, !!(s && s.real)); } });
  canvas.addEventListener('pointercancel', e => fingers.delete(e.pointerId));
  canvas.addEventListener('wheel', e => { e.preventDefault(); zoomBy(Math.exp(-Math.max(-100, Math.min(100, e.deltaY)) * 0.003)); }, { passive: false });
  canvas.addEventListener('keydown', e => {
    const k = { ArrowLeft: [40, 0], ArrowRight: [-40, 0], ArrowUp: [0, 40], ArrowDown: [0, -40] }[e.key];
    if (k) { e.preventDefault(); spin(k[0], k[1]); } else if (e.key === '+' || e.key === '=') zoomBy(1.4); else if (e.key === '-') zoomBy(1 / 1.4);
  });

  root.Globe = {
    unit, zoomBy, redraw, between,
    // Change what's lit up: selected, wrong, found, region, trail
    show(o) { Object.assign(look, o); redraw(); },
    fly(lat, lon, zoom, secs) { flight = { a: unit(view.lon, view.lat), b: unit(lon, lat), za: view.zoom, zb: clampZoom(zoom), start: performance.now(), ms: Math.max(1, secs * 1000) }; redraw(); },
    where(lat, lon) { aim(); const [x, y, z] = spot(unit(lon, lat)); return { x, y, front: z > 0 && x > 0 && y > 0 && x < w && y < h }; },
    onTap(fn) { onTap = fn; }, onDraw(fn) { onDraw = fn; }
  };
})(this);
