// The Rambunctious Road Trip screen. Places and clues are in places.js, the trip is planned in trip.js.
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const COLORS = [['Red', '#f04438'], ['Blue', '#3b82f6'], ['Purple', '#9b51e0'], ['Orange', '#ff8a1f'],
    ['Pink', '#ff7ac0'], ['Teal', '#14b8a6'], ['Green', '#2e9e3f'], ['Yellow', '#ffd21f']];
  // What the family says when you find them.
  const FAMILY = ['👨 "I am NOT lost! This is a shortcut!"', '👩 "Who put a fish in my purse?"', '🧒 "Are we there yet? Are we there yet?"', '👶 "BLAAAAARP!"',
    '👵 "Turn the music UP!"', '🐶 "WOOF! WOOF WOOF WOOF!"', '🧒 "I need to pee. Again."', '👨 "Everybody back in the car!"', '👩 "Stop licking the window!"',
    '👵 "I packed 40 sandwiches!"', '🧒 "The dog ate the map!"', '👶 "Vroom vroom!"', '👨 "Who honked? It wasn\'t me!"', '👩 "No wrestling in the back seat!"'];
  const FREEZE = 3, BUZZ = 8, SHOW = 4;   // seconds: after a wrong tap, to answer after pressing your colour, and showing where they were

  let setup = [{ color: 0, cpu: -1 }], localSetup = setup;   // cpu: -1 is a person, 0-4 is a computer level
  let net = null;   // online: { st, me, game }
  let run = 0, S = null;

  const name = i => COLORS[setup[i].color][0], hex = i => COLORS[setup[i].color][1];
  const people = () => setup.filter(s => s.cpu < 0).length;
  const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const later = (secs, fn) => { const id = run; setTimeout(() => { if (id === run) fn(); }, secs * 1000); };
  function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function btn(text, fn, cls) { const b = el('button', cls, text); b.onclick = fn; return b; }
  function dot(color) { const d = el('span', 'dot'); d.style.background = color; return d; }

  // ---------- Best time (1 player) ----------
  const getBest = () => { try { return +localStorage.getItem('roadtrip-best') || 0; } catch (e) { return 0; } };
  const setBest = t => { try { localStorage.setItem('roadtrip-best', t); } catch (e) { /* no saving here */ } };

  // ---------- Menu ----------
  function freeColor(from) { let c = from; do c = (c + 1) % COLORS.length; while (setup.some(s => s.color === c)); return c; }
  function drawSetup() {
    $('count').replaceChildren(...[1, 2, 3, 4].map(n => btn(n, () => {
      while (setup.length < n) setup.push({ color: freeColor(setup.length - 1), cpu: 2 });
      setup.length = n; if (n === 1) setup[0].cpu = -1; drawSetup();
    }, setup.length === n ? 'on' : '')));
    $('who').replaceChildren(...setup.map((s, i) => {
      const row = el('div', 'row'), d = btn('', () => { s.color = freeColor(s.color); drawSetup(); }, 'dot'), label = el('b', '', name(i));
      d.style.background = hex(i); d.title = 'Change colour'; d.setAttribute('aria-label', name(i) + ', change colour'); label.style.minWidth = '64px';
      row.append(d, label);
      if (setup.length > 1) {
        const pick = el('select'); pick.setAttribute('aria-label', name(i) + ' is played by');
        ['Person', ...Trip.LEVELS.map(l => 'Computer: ' + l)].forEach((t, k) => { const o = el('option', '', t); o.value = k - 1; pick.append(o); });
        pick.value = s.cpu; pick.onchange = () => { s.cpu = +pick.value; }; row.append(pick);
      }
      return row;
    }));
    const best = getBest();
    $('best').textContent = setup.length > 1 ? '' : 'Find them 10 times as fast as you can!' + (best ? ` Your best time: ${clock(best)}` : '');
  }

  // ---------- Starting and stopping ----------
  function screen(which) { ['setup', 'lobby', 'game'].forEach(s => { $(s).hidden = s !== which; }); $('over').hidden = true; }
  function start() { begin(Math.floor(Math.random() * 4294967296)); }
  function begin(seed) {
    run++;
    S = { mode: net ? 'net' : people() > 1 ? 'share' : 'solo', trip: Trip.plan(seed), n: 0, scores: setup.map(() => 0), total: 0, phase: '', last: performance.now() };
    // Whoever is tapping when there's only one person on this device.
    S.me = net ? net.me : S.mode === 'solo' ? setup.findIndex(s => s.cpu < 0) : -1;
    screen('game'); $('quit').textContent = net ? 'Leave the room' : 'Back to menu';
    $('land').setAttribute('d', WORLD); $('trail').replaceChildren();
    drawBuzz(); drive();
    const id = run, timer = setInterval(() => { if (id !== run) clearInterval(timer); else tick(); }, 100);
  }
  function menu(error) {
    run++; S = null;
    if (net) { net = null; Online.leave(); setup = localSetup; }
    screen('setup'); $('neterror').textContent = typeof error === 'string' ? error : ''; drawSetup();
  }

  // ---------- A round: the car drives off, clues come in, somebody finds it ----------
  function carAt(place, jump) {
    const c = $('car'), p = PLACES[place];
    c.classList.toggle('jump', !!jump); c.style.left = p.x / 10.8 + '%'; c.style.top = p.y / 4.26 + '%';
    if (jump) void c.offsetWidth;
  }
  function say(big, small) {
    $('say').hidden = false; $('say').replaceChildren(el('b', '', big), document.createTextNode(small || ''));
  }

  function drive() {
    S.phase = 'drive'; S.stop = S.trip.stop(S.n);
    $('pins').replaceChildren(); $('spots').replaceChildren(); $('cluelist').replaceChildren(); $('wait').textContent = ''; $('msg').textContent = '';
    $('round').textContent = `Stop number ${S.n + 1}`;
    drawScores(); setBuzz();
    carAt(S.stop.from, true); $('car').classList.remove('hide');
    say('VROOOOM!', S.n ? `They're leaving ${PLACES[S.stop.from].name}...` : `The trip starts in ${PLACES[S.stop.from].name}!`);
    later(1.6, () => { $('car').classList.add('hide'); });
    later(2.2, hunt);
  }

  function hunt() {
    Object.assign(S, { phase: 'hunt', t: 0, shown: 0, frozen: 0, buzz: null, locked: new Set(), out: new Set(), last: performance.now() });
    S.bots = setup.map(s => s.cpu >= 0 ? Trip.cpuTime(s.cpu) : Infinity);
    $('say').hidden = true;
    $('pins').replaceChildren(...S.stop.choices.map((c, i) => {
      const b = btn(i + 1, () => guess(c), 'pin'); b.dataset.c = c; b.title = PLACES[c].name; b.setAttribute('aria-label', PLACES[c].name);
      b.style.left = PLACES[c].x / 10.8 + '%'; b.style.top = PLACES[c].y / 4.26 + '%'; return b;
    }));
    $('spots').replaceChildren(...S.stop.choices.map((c, i) => {
      const b = btn('', () => guess(c), 'spot'); b.dataset.c = c; b.append(el('i', '', i + 1), PLACES[c].name); return b;
    }));
    setChoices(); setBuzz(); tick(); caughtUp();
  }

  const canTap = () => S.phase === 'hunt' && (S.mode === 'share' ? !!S.buzz : S.frozen <= 0);
  function setChoices() {
    const on = canTap();
    document.querySelectorAll('.pin, .spot').forEach(b => { const no = S.out.has(+b.dataset.c); b.disabled = !on || no; b.classList.toggle('no', no); });
  }

  function tick() {
    const now = performance.now(), dt = (now - S.last) / 1000;
    S.last = now;
    if (S.phase !== 'hunt') return;
    if (S.buzz) {   // somebody pressed their colour: the clock waits for them
      S.buzz.left -= dt;
      $('msg').textContent = `${name(S.buzz.who)}, where are they? ${Math.max(1, Math.ceil(S.buzz.left))}`;
      if (S.buzz.left <= 0) wrong(null);
      return;
    }
    S.t += dt; S.total += dt;
    const clues = Trip.cluesAt(S.t);
    while (S.shown < clues) {
      $('cluelist').append(el('div', 'clue', `${['🔍', '📸', '📣'][S.shown]} ${PLACES[S.stop.at].clues[S.shown]}`)); S.shown++;
      if (S.locked.size) { S.locked.clear(); setBuzz(); }
    }
    $('wait').textContent = S.shown < 3 ? `Next clue in ${Math.ceil(S.shown * Trip.CLUE_EVERY - S.t)}` : "That's all the clues!";
    if (S.mode === 'solo' && setup.length === 1) $('round').textContent = `Stop number ${S.n + 1} · ⏱️ ${clock(S.total)}`;
    if (S.frozen > 0) {
      S.frozen -= dt; $('msg').textContent = `Not there! Wait ${Math.max(1, Math.ceil(S.frozen))}...`;
      if (S.frozen <= 0) { $('msg').textContent = ''; setChoices(); }
    }
    if (net && !Online.isHost()) return;   // online, the room maker's device plays for the computers
    const bot = S.bots.findIndex(t => t <= S.t);
    if (bot >= 0) { S.bots[bot] = Infinity; found(bot); }
  }

  function guess(c) {
    if (!canTap() || S.out.has(c)) return;
    if (c === S.stop.at) found(S.mode === 'share' ? S.buzz.who : S.me); else wrong(c);
  }
  function wrong(c) {
    if (c != null) S.out.add(c);
    if (S.mode === 'share') {
      $('msg').textContent = c == null ? `Time's up, ${name(S.buzz.who)}!` : `Nope! Not in ${PLACES[c].name}!`;
      S.locked.add(S.buzz.who); S.buzz = null;
      // Everybody's out? Bring the next clue right away, or let everybody try again if there aren't any more.
      if (setup.every((s, i) => s.cpu >= 0 || S.locked.has(i))) {
        if (S.shown < 3) S.t = S.shown * Trip.CLUE_EVERY; else S.locked.clear();
      }
      setBuzz();
    } else S.frozen = FREEZE;
    setChoices();
  }

  // This seat got it right. Online, the room decides who was really first.
  function found(who) {
    if (!net) { show(who); return; }
    const id = run, n = S.n;
    S.phase = 'asking'; setChoices(); $('msg').textContent = 'Checking who was first...';
    Online.claim(n, who).then(ok => {
      if (id !== run || S.n !== n || S.phase !== 'asking') return;
      caughtUp();
      // If it didn't send, let them try again.
      if (!ok) later(1.5, () => { if (S.n === n && S.phase === 'asking') { S.phase = 'hunt'; S.last = performance.now(); if (setup[who].cpu >= 0) S.bots[who] = S.t; $('msg').textContent = ''; setChoices(); } });
    });
  }
  // Online: has somebody already won this round?
  function caughtUp() {
    if (!net || !(S.phase === 'hunt' || S.phase === 'asking')) return;
    const w = (net.st.wins || {})[S.n];
    if (Number.isInteger(w) && setup[w]) show(w);
  }

  function show(who) {
    const place = PLACES[S.stop.at];
    S.phase = 'found'; S.buzz = null; S.scores[who]++;
    setChoices(); setBuzz(); drawScores(); $('wait').textContent = ''; $('msg').textContent = '';
    document.querySelectorAll('.pin, .spot').forEach(b => { if (+b.dataset.c === S.stop.at) { b.classList.add('yes'); if (b.classList.contains('pin')) b.textContent = place.pic; } });
    const a = PLACES[S.stop.from], line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    line.setAttribute('d', `M${a.x} ${a.y}Q${(a.x + place.x) / 2} ${(a.y + place.y) / 2 - Math.abs(a.x - place.x) * 0.2} ${place.x} ${place.y}`);
    $('trail').append(line); while ($('trail').children.length > 10) $('trail').firstChild.remove();
    carAt(S.stop.at, true); $('car').classList.remove('hide');
    say(`${setup.length > 1 ? name(who) : 'You'} found them in ${place.name}! ${place.pic}`, FAMILY[(S.n * 5 + S.stop.at) % FAMILY.length]);
    later(SHOW, () => { if (S.scores[who] >= Trip.GOAL) finish(who); else { S.n++; drive(); } });
  }

  function finish(who) {
    S.phase = 'over';
    const row = el('div', 'row mid'), parts = [el('div', 'family', '👨👩🧒👶👵🐶')];
    if (setup.length === 1) {
      const best = getBest(), won = !best || S.total < best;
      if (won) setBest(S.total);
      parts.push(el('h2', '', 'You found them 10 times!'), el('div', '', `Your time: ${clock(S.total)}`), el('div', '', won ? '🏆 That\'s your best time ever!' : `Your best time: ${clock(best)}`));
    } else {
      parts.push(el('h2', '', `🏆 ${name(who)} wins!`));
      S.scores.map((n, i) => [n, i]).sort((a, b) => b[0] - a[0]).forEach(([n, i]) => { const r = el('div', 'score'); r.append(dot(hex(i)), `${name(i)} found them`, el('b', '', n), n === 1 ? 'time' : 'times'); parts.push(r); });
    }
    if (!net) row.append(btn('Play again', start, 'big'));
    else if (Online.isHost()) row.append(btn('Play again', () => Online.begin(net.st), 'big'));
    else parts.push(el('div', '', 'Waiting for the room maker to play again...'));
    row.append(btn(net ? 'Leave' : 'Menu', () => menu()));
    $('overbox').replaceChildren(...parts, row); $('over').hidden = false;
  }

  // ---------- Scores and colour buttons ----------
  const seatGone = i => { const s = net && net.st.seats[i]; return !!(s && s.id && !(s.id in (net.st.players || {}))); };
  function drawScores() {
    $('scores').replaceChildren(...setup.map((s, i) => {
      const r = el('div', 'score' + (seatGone(i) ? ' gone' : ''));
      r.append(dot(hex(i)), name(i) + (net && i === net.me ? ' (you)' : s.cpu >= 0 ? ' 🤖' : seatGone(i) ? ' (left)' : ''), el('b', '', `${S.scores[i]}/${Trip.GOAL}`)); return r;
    }));
  }
  function drawBuzz() {
    $('buzz').replaceChildren(...(S.mode !== 'share' ? [] : setup.map((s, i) => {
      if (s.cpu >= 0) return null;
      const b = btn(name(i) + '!', () => { if (S.phase !== 'hunt' || S.buzz || S.locked.has(i)) return; S.buzz = { who: i, left: BUZZ }; setBuzz(); setChoices(); });
      b.style.background = hex(i); b.dataset.who = i; return b;
    }).filter(Boolean)));
  }
  function setBuzz() { document.querySelectorAll('#buzz button').forEach(b => { b.disabled = S.phase !== 'hunt' || !!S.buzz || S.locked.has(+b.dataset.who); }); }

  // ---------- Online ----------
  async function connect(how) {
    const buttons = [...$('setup').querySelectorAll('button')]; buttons.forEach(b => { b.disabled = true; });
    $('neterror').textContent = 'Connecting...';
    try { localSetup = setup; await how(); $('neterror').textContent = ''; } catch (e) { $('neterror').textContent = e.message; }
    buttons.forEach(b => { b.disabled = false; });
  }
  function onRoom(st) {
    if (!st) { menu('The room closed.'); return; }
    if (!net) net = {};
    net.st = st;
    if (st.phase !== 'play') { drawLobby(); return; }
    if (net.game !== st.game) {
      const me = st.seats.findIndex(s => s.id === Online.myId);
      if (me < 0) { menu('The game started without you.'); return; }
      net.game = st.game; net.me = me;
      setup = st.seats.map(s => ({ color: COLORS[s.color] ? s.color : 0, cpu: s.id ? -1 : s.cpu }));
      begin(st.seed); return;
    }
    if (S) { drawScores(); caughtUp(); }
  }
  function drawLobby() {
    const st = net.st, ids = Object.keys(st.players || {}), bots = Online.list(st.bots), host = Online.isHost(), total = ids.length + bots.length;
    if ($('lobby').hidden) screen('lobby');
    $('code').textContent = Online.code();
    $('here').replaceChildren(...ids.map(id => {
      const me = id === Online.myId, [label, color] = COLORS[st.players[id]] || COLORS[0], row = el('div', 'row'), d = me ? btn('', Online.nextColor, 'dot') : dot(color);
      d.style.background = color;
      if (me) { d.title = 'Change colour'; d.setAttribute('aria-label', label + ', change colour'); }
      row.append(d, el('b', '', label + (me ? ' (you! tap to change colour)' : ''))); return row;
    }), ...bots.map((cpu, i) => {
      const row = el('div', 'row'); row.append(el('span', '', '🤖'));
      if (!host) { row.append(el('b', '', 'Computer: ' + Trip.LEVELS[cpu])); return row; }
      const pick = el('select'); pick.setAttribute('aria-label', 'Computer level');
      Trip.LEVELS.forEach((l, k) => { const o = el('option', '', 'Computer: ' + l); o.value = k; pick.append(o); });
      pick.value = cpu; pick.onchange = () => { const b = bots.slice(); b[i] = +pick.value; Online.setBots(b); };
      row.append(pick, btn('Remove', () => Online.setBots(bots.filter((_, k) => k !== i)))); return row;
    }));
    $('addbot').hidden = !host || total >= Online.MAX; $('addbot').onclick = () => Online.setBots(bots.concat(2));
    $('go').hidden = !host || total < 2; $('go').onclick = () => Online.begin(net.st);
    $('lobbymsg').textContent = !host ? 'Waiting for the room maker to press GO!' : total < 2 ? 'Tell your friends the code!' : 'Press GO when everybody is here!';
  }

  $('make').onclick = () => connect(() => Online.create(onRoom));
  $('joinform').onsubmit = e => {
    e.preventDefault();
    const code = $('joincode').value.trim().toUpperCase();
    if (!/^[A-Z2-9]{4}$/.test(code)) { $('neterror').textContent = 'Type the 4-letter room code first.'; return; }
    connect(() => Online.join(code, onRoom));
  };
  $('lobbyleave').onclick = () => menu();
  $('start').onclick = start; $('quit').onclick = () => menu();
  drawSetup();
})();
