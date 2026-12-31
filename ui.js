// The Rambunctious Road Trip screen. Clues are in countries.js and places.js, the trip is planned in trip.js, and globe.js draws the world.
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const COLORS = [['Red', '#f04438'], ['Blue', '#3b82f6'], ['Purple', '#9b51e0'], ['Orange', '#ff8a1f'],
    ['Pink', '#ff7ac0'], ['Teal', '#14b8a6'], ['Green', '#2e9e3f'], ['Yellow', '#ffd21f']];
  // What the family says when you find them.
  const QUOTES = ['👨 "I am NOT lost! This is a shortcut!"', '👩 "Who put a fish in my purse?"', '🧒 "Are we there yet? Are we there yet?"', '👶 "BLAAAAARP!"',
    '👵 "Turn the music UP!"', '🐶 "WOOF! WOOF WOOF WOOF!"', '🧒 "I need to pee. Again."', '👨 "Everybody back in the car!"', '👩 "Stop licking the window!"',
    '👵 "I packed 40 sandwiches!"', '🧒 "The dog ate the map!"', '👶 "Vroom vroom!"', '👨 "Who honked? It wasn\'t me!"', '👩 "No wrestling in the back seat!"'];
  const FREEZE = 3, BUZZ = 12, SHOW = 4;   // seconds: after a wrong tap, to answer after pressing your colour, and showing where they were

  const { FAMILY, USES, LOUD } = Family;
  let setup = [{ color: 0, cpu: -1, who: 0 }], localSetup = setup;   // cpu: -1 is a person, 0-4 is a computer level
  const TIMES = [0, 2, 3, 5];   // minutes on the clock for Out of Time. 0 is the race to 10
  let mins = 0;
  let net = null;   // online: { st, me, game }
  let run = 0, S = null;

  const name = i => COLORS[setup[i].color][0], hex = i => COLORS[setup[i].color][1];
  const member = i => FAMILY[setup[i].who] || FAMILY[0];
  const people = () => setup.filter(s => s.cpu < 0).length;
  const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const later = (secs, fn) => { const id = run; setTimeout(() => { if (id === run) fn(); }, secs * 1000); };
  function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function btn(text, fn, cls) { const b = el('button', cls, text); b.onclick = fn; return b; }
  function dot(color) { const d = el('span', 'dot'); d.style.background = color; return d; }

  // ---------- Best time (1 player) ----------
  // Out of Time keeps the most finds for each clock instead.
  const bestKey = m => 'roadtrip-best' + (m ? '-' + m : '');
  const getBest = m => { try { return +localStorage.getItem(bestKey(m)) || 0; } catch (e) { return 0; } };
  const setBest = (m, t) => { try { localStorage.setItem(bestKey(m), t); } catch (e) { /* no saving here */ } };

  // ---------- Menu ----------
  function freeColor(from) { let c = from; do c = (c + 1) % COLORS.length; while (setup.some(s => s.color === c)); return c; }
  const times = n => `${n} ${n === 1 ? 'time' : 'times'}`;
  function modeButtons(now, pick) {
    return [['Race to 10', !now, () => pick(0)], ['Out of Time ⏳', !!now, () => pick(now || 3)]].map(([t, on, fn]) => btn(t, fn, on ? 'on' : ''))
      .concat(now ? TIMES.slice(1).map(m => btn(m + ' min', () => pick(m), now === m ? 'on' : '')) : []);
  }
  const aboutPower = k => `“${FAMILY[k].power}” ${FAMILY[k].about}`;
  function drawSetup() {
    $('mode').replaceChildren(...modeButtons(mins, m => { mins = m; drawSetup(); }));
    $('count').replaceChildren(...[1, 2, 3, 4].map(n => btn(n, () => {
      while (setup.length < n) setup.push({ color: freeColor(setup.length - 1), cpu: 2, who: setup.length });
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
      const who = el('select', 'who'), about = el('div', 'about', aboutPower(s.who)); who.setAttribute('aria-label', name(i) + ' plays as');
      FAMILY.forEach((f, k) => { const o = el('option', '', `${f.pic} ${f.name}`); o.value = k; who.append(o); });
      who.value = s.who; who.onchange = () => { s.who = +who.value; about.textContent = aboutPower(s.who); }; row.append(who, about);
      return row;
    }));
    const best = getBest(mins);
    $('best').textContent = mins ? `Find them the most times in ${mins} minutes!` + (setup.length === 1 && best ? ` Your best: ${times(best)}` : '')
      : setup.length > 1 ? 'The first to find them 10 times wins!' : 'Find them 10 times as fast as you can!' + (best ? ` Your best time: ${clock(best)}` : '');
  }

  // ---------- Starting and stopping ----------
  function screen(which) { ['setup', 'lobby', 'game'].forEach(s => { $(s).hidden = s !== which; }); $('over').hidden = true; }
  function start() { begin(Math.floor(Math.random() * 4294967296)); }
  function begin(seed) {
    run++;
    S = { mode: net ? 'net' : people() > 1 ? 'share' : 'solo', trip: Trip.plan(seed), n: 0, scores: setup.map(() => 0), total: 0, mins: net ? (TIMES.includes(net.st.mins) ? net.st.mins : 0) : mins, phase: '', last: performance.now() };
    // Whoever is tapping when there's only one person on this device.
    S.me = net ? net.me : S.mode === 'solo' ? setup.findIndex(s => s.cpu < 0) : -1;
    screen('game'); $('quit').textContent = net ? 'Leave the room' : 'Back to menu';
    S.uses = setup.map(() => USES); S.heard = new Set(); S.armed = new Set();
    S.trail = []; Globe.show({ trail: S.trail, arrow: null, selected: null, found: null, region: null, wrong: new Set() });
    drawBuzz(); drive();
    const id = run, timer = setInterval(() => { if (id !== run) clearInterval(timer); else tick(); }, 100);
  }
  function menu(error) {
    run++; S = null;
    if (net) { net = null; Online.leave(); setup = localSetup; }
    screen('setup'); $('neterror').textContent = typeof error === 'string' ? error : ''; drawSetup();
  }

  // ---------- A round: the car drives off, clues come in, somebody finds it ----------
  let parked = null;   // the place the car is at, or null when nobody knows
  function parkCar(place) { parked = place; $('car').classList.toggle('hide', !place); Globe.redraw(); }
  Globe.onDraw(() => {
    if (!parked) return;
    const p = Globe.where(parked.lat, parked.lon);
    $('car').style.left = p.x + 'px'; $('car').style.top = p.y + 'px'; $('car').classList.toggle('hide', !p.front);
  });
  function say(big, small) {
    $('say').hidden = false; $('say').replaceChildren(el('b', '', big), document.createTextNode(small || ''));
  }

  function drive() {
    S.phase = 'drive'; S.stop = S.trip.stop(S.n);
    S.out = new Set(); S.pick = null; S.buzz = null; Globe.show({ selected: null, found: null, region: null, arrow: null, wrong: S.out }); drawPick(); drawPower(); $('cluelist').replaceChildren(); $('wait').textContent = ''; $('msg').textContent = '';
    drawRound();
    drawScores(); setBuzz();
    const from = PLACES[S.stop.from];
    parkCar(from); Globe.fly(from.lat, from.lon, 1.6, S.n ? 0.6 : 0.01);
    say('VROOOOM!', S.n ? `They're leaving ${from.name}...` : `The trip starts in ${from.name}!`);
    later(1.6, () => { parkCar(null); Globe.fly(from.lat, from.lon, 1, 0.6); });
    later(2.2, hunt);
  }

  function drawRound() {
    const left = S.mins * 60 - S.total;
    $('round').textContent = `Stop number ${S.n + 1}` + (S.mins ? ` · ⏳ ${clock(Math.max(0, Math.ceil(left)))}` : setup.length === 1 ? ` · ⏱️ ${clock(S.total)}` : '');
    $('round').classList.toggle('hurry', !!S.mins && left <= 15);
  }

  function hunt() {
    Object.assign(S, { phase: 'hunt', t: 0, shown: 0, frozen: 0, buzz: null, quiet: null, hold: 0, locked: new Set(), last: performance.now() });
    S.bots = setup.map(s => s.cpu >= 0 ? Trip.cpuTime(s.cpu) : Infinity);
    // Computers sometimes use their power too.
    S.botPower = S.bots.map((t, i) => t < Infinity && S.uses[i] && Math.random() < 0.35 ? Math.random() * t : Infinity);
    $('say').hidden = true;
    setChoices(); setBuzz(); tick(); hearLoud(); caughtUp();
  }

  const canTap = () => S.phase === 'hunt' && (S.mode === 'share' ? !!S.buzz : S.frozen <= 0);
  function setChoices() { drawPick(); drawPower(); }
  // The bar under the globe: the country that's picked, and the button to look there.
  function drawPick() {
    const c = S.pick, can = canTap(), hunting = S.phase === 'hunt';
    $('pick').classList.toggle('empty', !c);
    $('pickname').textContent = !hunting ? '' : c ? c.name + (c.real ? '' : " isn't on this trip") : 'Tap any country!';
    $('look').hidden = !hunting || !c || !c.real; $('look').disabled = !can || (c && S.out.has(c.name));
    $('look').textContent = c && S.out.has(c.name) ? 'Not here!' : can ? "They're here!" : S.mode === 'share' ? 'Press your colour first' : `Wait ${Math.max(1, Math.ceil(S.frozen))}...`;
  }
  Globe.onTap((country, real) => {
    if (!S || S.phase !== 'hunt') return;
    // Tapping a picked country again is the same as pressing the button.
    if (country && real && S.pick && S.pick.name === country && canTap()) { guess(country); return; }
    S.pick = country ? { name: country, real } : null;
    Globe.show({ selected: country }); drawPick();
  });

  function addClue() {
    const list = PLACES[S.stop.at].clues;
    $('cluelist').append(el('div', 'clue', `${S.shown === list.length - 1 ? '🌍' : ['🔍', '📸', '📣'][S.shown]} ${list[S.shown]}`)); S.shown++;
    if (S.shown === list.length) Globe.show({ region: PLACES[S.stop.at].region });
    if (S.locked.size) { S.locked.clear(); setBuzz(); }
    drawPower();
  }

  function tick() {
    const now = performance.now(), dt = (now - S.last) / 1000;
    S.last = now;
    if (S.phase !== 'hunt') return;
    if (S.buzz) {   // somebody pressed their colour: the clock waits for them
      S.buzz.left -= dt;
      $('msg').textContent = `${name(S.buzz.who)}, ${S.buzz.note ? 'go again! ' + S.buzz.note : 'where are they?'} ${Math.max(1, Math.ceil(S.buzz.left))}`;
      if (S.buzz.left <= 0) wrong(null);
      return;
    }
    S.t += dt;
    if (S.hold > 0) S.hold -= dt; else S.total += dt;
    if (S.quiet) { S.quiet.left -= dt; if (S.quiet.left <= 0) { S.quiet = null; setBuzz(); } }
    const list = PLACES[S.stop.at].clues, clues = Trip.cluesAt(S.t, list.length);
    while (S.shown < clues) addClue();
    $('wait').textContent = S.shown < list.length ? `Next clue in ${Math.ceil(S.shown * Trip.CLUE_EVERY - S.t)}` : "That's all the clues!";
    drawRound();
    if (S.frozen > 0) {
      S.frozen -= dt; if (S.frozen <= 0) S.frozen = 0;
      drawPick();
    }
    if (net && !Online.isHost()) return;   // online, the room maker's device plays for the computers
    const user = S.botPower.findIndex(t => t <= S.t);
    if (user >= 0) { S.botPower[user] = Infinity; botPower(user); }
    if (S.mins && S.total >= S.mins * 60) { found(-1); return; }   // -1 means the time ran out
    const bot = S.bots.findIndex(t => t <= S.t);
    if (bot >= 0) { S.bots[bot] = Infinity; found(bot); }
  }

  function guess(c) {
    if (!canTap() || S.out.has(c)) return;
    if (c === PLACES[S.stop.at].country) found(S.mode === 'share' ? S.buzz.who : S.me); else wrong(c);
  }
  function wrong(c) {
    if (c != null) { S.out.add(c); S.pick = null; Globe.show({ selected: null }); }
    const hint = c == null ? '' : `Not ${c}! ${Trip.hint(c, PLACES[S.stop.at].country)}`;
    const again = c != null && S.armed.delete(S.mode === 'share' ? S.buzz.who : S.me);   // Dad's shortcut
    if (again) {
      $('msg').textContent = hint + ' 👨 Go again!'; if (S.buzz) { S.buzz.left = BUZZ; S.buzz.note = hint; }
    } else if (S.mode === 'share') {
      $('msg').textContent = c == null ? `Time's up, ${name(S.buzz.who)}!` : hint;
      S.locked.add(S.buzz.who); S.buzz = null;
      // Everybody's out? Bring the next clue right away, or let everybody try again if there aren't any more.
      if (setup.every((s, i) => s.cpu >= 0 || S.locked.has(i))) {
        if (S.shown < PLACES[S.stop.at].clues.length) S.t = S.shown * Trip.CLUE_EVERY; else S.locked.clear();
      }
      setBuzz();
    } else { S.frozen = FREEZE; $('msg').textContent = hint; }
    setChoices();
  }

  // This seat got it right. Online, the room decides who was really first.
  function found(who) {
    if (!net) { show(who); return; }
    const id = run, n = S.n;
    S.phase = 'asking'; setChoices(); $('msg').textContent = who < 0 ? 'Time is up!' : 'Checking who was first...';
    Online.claim(n, who).then(ok => {
      if (id !== run || S.n !== n || S.phase !== 'asking') return;
      caughtUp();
      // If it didn't send, let them try again.
      if (!ok) later(1.5, () => { if (S.n === n && S.phase === 'asking') { S.phase = 'hunt'; S.last = performance.now(); if (who >= 0 && setup[who].cpu >= 0) S.bots[who] = S.t; $('msg').textContent = ''; setChoices(); } });
    });
  }
  // Online: has somebody already won this round?
  function caughtUp() {
    if (!net || !(S.phase === 'hunt' || S.phase === 'asking')) return;
    const w = (net.st.wins || {})[S.n];
    if (w === -1 || (Number.isInteger(w) && setup[w])) show(w);
  }

  function show(who) {
    const place = PLACES[S.stop.at];
    S.phase = 'found'; S.buzz = null; if (who >= 0) S.scores[who]++;
    setChoices(); setBuzz(); drawScores(); $('wait').textContent = ''; $('msg').textContent = '';
    const a = PLACES[S.stop.from];
    S.trail.push([Globe.unit(a.lon, a.lat), Globe.unit(place.lon, place.lat)]); if (S.trail.length > 10) S.trail.shift();
    Globe.show({ selected: null, found: place.country, region: null, arrow: null }); parkCar(place); Globe.fly(place.lat, place.lon, 2.6, 1);
    const lines = QUOTES.filter(q => who < 0 || !q.startsWith(member(who).pic));   // you can't be in the car if you're chasing it
    say(`${who < 0 ? "⏰ Out of time! They were" : (setup.length > 1 ? name(who) : 'You') + ' found them'} in ${place.name}! ${place.pic}${place.name.includes(place.country) || place.name.endsWith(', USA') ? '' : ` That's in ${place.country}!`}`, lines[(S.n * 5 + S.stop.at) % lines.length]);
    later(SHOW, () => { if (who < 0 || (!S.mins && S.scores[who] >= Trip.GOAL)) finish(); else { S.n++; drive(); } });
  }

  function finish() {
    S.phase = 'over';
    const row = el('div', 'row mid'), parts = [el('div', 'family', '👨👩🧒👶👵🐶')];
    if (setup.length === 1) {
      const best = getBest(S.mins), score = S.scores[0], won = S.mins ? score > best : !best || S.total < best;
      if (won) setBest(S.mins, S.mins ? score : S.total);
      if (S.mins) parts.push(el('h2', '', '⏰ Out of time!'), el('div', '', `You found them ${times(score)} in ${S.mins} minutes!`), el('div', '', won ? '🏆 That\'s your best ever!' : `Your best: ${times(best)}`));
      else parts.push(el('h2', '', 'You found them 10 times!'), el('div', '', `Your time: ${clock(S.total)}`), el('div', '', won ? '🏆 That\'s your best time ever!' : `Your best time: ${clock(best)}`));
    } else {
      const top = Math.max(...S.scores), tops = S.scores.map((n, i) => i).filter(i => S.scores[i] === top);
      parts.push(el('h2', '', !top ? 'Nobody found them!' : tops.length > 1 ? `🏆 It's a tie! ${tops.map(name).join(' and ')} win!` : `🏆 ${name(tops[0])} wins!`));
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
      r.append(dot(hex(i)), member(i).pic + ' ' + name(i) + (net && i === net.me ? ' (you)' : s.cpu >= 0 ? ' 🤖' : seatGone(i) ? ' (left)' : ''), el('b', '', S.mins ? S.scores[i] : `${S.scores[i]}/${Trip.GOAL}`)); return r;
    }));
  }
  function drawBuzz() {
    $('buzz').replaceChildren(...(S.mode !== 'share' ? [] : setup.map((s, i) => {
      if (s.cpu >= 0) return null;
      const b = btn(`${member(i).pic} ${name(i)}!`, () => { if (S.phase !== 'hunt' || S.buzz || S.locked.has(i)) return; if (S.quiet && S.quiet.who !== i) return; S.buzz = { who: i, left: BUZZ }; setBuzz(); setChoices(); });
      b.style.background = hex(i); b.dataset.who = i; return b;
    }).filter(Boolean)));
  }
  function setBuzz() { document.querySelectorAll('#buzz button').forEach(b => { b.disabled = S.phase !== 'hunt' || !!S.buzz || S.locked.has(+b.dataset.who) || !!(S.quiet && S.quiet.who !== +b.dataset.who); }); drawPower(); }

  // ---------- Family powers ----------
  const powerSeat = () => S.phase !== 'hunt' ? -1 : S.mode === 'share' ? (S.buzz ? S.buzz.who : -1) : S.me;
  function canPower(i) {
    if (i < 0 || !S.uses[i]) return false;
    const id = member(i).id;
    return !((id === 'mom' && S.shown >= PLACES[S.stop.at].clues.length) || (id === 'dad' && S.armed.has(i)) || (id === 'dog' && S.sniffed === S.n) || (id === 'kid' && S.spied === S.n));
  }
  function drawPower() {
    const i = powerSeat(), seat = i >= 0 ? i : S.mode === 'share' ? -1 : S.me, b = $('power');
    b.disabled = !canPower(i);
    if (seat < 0) { b.textContent = 'Press your colour to use your power'; return; }
    const f = member(seat);
    b.replaceChildren(el('span', 'face', f.pic), el('span', '', f.id === 'dad' && S.armed.has(seat) ? 'Shortcut ready! Guess away!' : f.power), el('span', 'uses', '⭐'.repeat(S.uses[seat]) || 'All used up'));
  }
  const note = text => { $('cluelist').append(el('div', 'clue', text)); };
  function usePower() {
    const i = powerSeat(); if (!canPower(i)) return;
    const right = PLACES[S.stop.at].country, id = member(i).id;
    S.uses[i]--;
    if (id === 'dad') { if (S.frozen > 0) { S.frozen = 0; $('msg').textContent = '👨 Shortcut! Go again!'; } else S.armed.add(i); }
    else if (id === 'mom') addClue();
    else if (id === 'grandma') { if (net) Online.loud(`${S.n}-${i}-${S.uses[i]}`); else loud(i); }
    else if (id === 'kid') { S.spied = S.n; note(`🧒 I spy with my little eye, a country that starts with ${right[0]}!`); }
    else if (id === 'baby') {
      const wrong = COUNTRIES.map(c => c.name).filter(c => c !== right && !S.out.has(c));
      for (let k = Math.floor(wrong.length / 2); k > 0; k--) S.out.add(wrong.splice(Math.floor(Math.random() * wrong.length), 1)[0]);
      Globe.redraw(); note('👶 BLAAAAARP! Half of the wrong countries turned grey!');
    } else if (id === 'dog') {
      S.sniffed = S.n;
      const from = PLACES[S.stop.from], to = WORLD.countries[right], a = Globe.unit(from.lon, from.lat), far = Trip.far(from, to);
      Globe.show({ arrow: [a, Globe.between(a, Globe.unit(to.lon, to.lat), Math.min(0.6, 14 / far))] }); Globe.fly(from.lat, from.lon, far < 20 ? 3 : 1.3, 0.6);
      note(`🐶 Sniff sniff! They left ${from.name} and went THAT way!`);
    }
    setChoices(); setBuzz();
  }
  // Grandma turned the music up: everybody else has to wait.
  function loud(who) {
    S.bots = S.bots.map((t, i) => i === who ? t : t + LOUD);
    if (S.mode === 'share') S.quiet = { who, left: LOUD };
    else if (setup.length === 1) S.hold = LOUD;
    else if (who !== S.me) S.frozen = Math.max(S.frozen, LOUD);
    $('msg').textContent = setup.length === 1 ? '👵 LA LA LAAA! The clock stopped for 5 seconds!' : who === S.me ? '👵 LA LA LAAA! Nobody else can guess!' : `👵 ${name(who)} turned the music UP! Too loud to think!`;
    setChoices(); setBuzz();
  }
  // Online: did somebody turn the music up on this stop?
  function hearLoud() {
    if (!net || !(S.phase === 'hunt' || S.phase === 'asking')) return;
    Object.keys(net.st.loud || {}).forEach(key => {
      const [n, seat] = key.split('-').map(Number);
      if (n !== S.n || S.heard.has(key) || !setup[seat]) return;
      S.heard.add(key); loud(seat);
    });
  }
  function botPower(i) {
    S.uses[i]--;
    if (member(i).id === 'grandma') { if (net) Online.loud(`${S.n}-${i}-${S.uses[i]}`); else loud(i); return; }
    S.bots[i] -= (S.bots[i] - S.t) * 0.35;   // the other powers help a computer find them sooner
    if (!net) $('msg').textContent = `${member(i).pic} ${name(i)} used “${member(i).power}”`;
  }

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
      setup = st.seats.map(s => ({ color: COLORS[s.color] ? s.color : 0, cpu: s.id ? -1 : s.cpu, who: FAMILY[s.who] ? s.who : 0 }));
      begin(st.seed); return;
    }
    if (S) { drawScores(); hearLoud(); caughtUp(); }
  }
  function drawLobby() {
    const st = net.st, ids = Object.keys(st.players || {}), bots = Online.list(st.bots), host = Online.isHost(), total = ids.length + bots.length;
    if ($('lobby').hidden) screen('lobby');
    $('code').textContent = Online.code();
    const m = TIMES.includes(st.mins) ? st.mins : 0;
    $('lobbymode').replaceChildren(...(host ? modeButtons(m, Online.setMins) : [el('b', '', m ? `Out of Time ⏳ ${m} minutes` : 'Race to 10')]));
    const whoOf = id => FAMILY[(st.who || {})[id]] ? st.who[id] : 0, mine = whoOf(Online.myId);
    $('lobbywho').replaceChildren(...FAMILY.map((f, k) => { const b = btn(f.pic, () => Online.setWho(k), mine === k ? 'on' : ''); b.title = f.name; b.setAttribute('aria-label', 'Play as ' + f.name); return b; }), el('div', 'about', `${FAMILY[mine].name}: ${aboutPower(mine)}`));
    $('here').replaceChildren(...ids.map(id => {
      const me = id === Online.myId, [label, color] = COLORS[st.players[id]] || COLORS[0], row = el('div', 'row'), d = me ? btn('', Online.nextColor, 'dot') : dot(color);
      d.style.background = color;
      if (me) { d.title = 'Change colour'; d.setAttribute('aria-label', label + ', change colour'); }
      row.append(d, el('b', '', FAMILY[whoOf(id)].pic + ' ' + label + (me ? ' (you! tap to change colour)' : ''))); return row;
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

  $('make').onclick = () => connect(() => Online.create(mins, setup[0].who, onRoom));
  $('joinform').onsubmit = e => {
    e.preventDefault();
    const code = $('joincode').value.trim().toUpperCase();
    if (!/^[A-Z2-9]{4}$/.test(code)) { $('neterror').textContent = 'Type the 4-letter room code first.'; return; }
    connect(() => Online.join(code, setup[0].who, onRoom));
  };
  $('lobbyleave').onclick = () => menu();
  $('look').onclick = () => { if (S && S.pick) guess(S.pick.name); };
  $('power').onclick = usePower;
  $('zoomin').onclick = () => Globe.zoomBy(1.6); $('zoomout').onclick = () => Globe.zoomBy(1 / 1.6);
  $('start').onclick = start; $('quit').onclick = () => menu();
  drawSetup();
})();
