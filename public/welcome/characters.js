/* What each child does in their scene. `point(s)` arguments are in screen pixels. */
window.Kids = (() => {
const { make, clamp, lerp } = Puppet, { sin, cos, hypot, abs, random } = Math, $ = (id) => document.getElementById(id), calm = Scene.calm;
const girl = make($('girl'), 'girl', calm), boy = make($('boy'), 'boy', calm), flyer = make($('flyer'), 'kite', calm), list = [girl, boy, flyer];
girl.side = -1;

const JOKES = [['giggle', 'tickle'], ['wow', 'whoa'], ['cheeky', 'catchMe'], ['giggle', 'laugh']];
for (const k of list) {
  k.act = null; k.pokes = 0; k.last = 0; k.stir = 0;
  k.svg.addEventListener('click', () => {
    const n = performance.now(); k.run = n - k.last < 900 ? (k.run || 0) + 1 : 0; k.last = n; k.poke();
    if (k.run >= 5) { k.run = 0; return start(k, 'dizzy', 2.6, 'dizzy'); }
    if (k === flyer && k.pokes % 2 === 0) { k.pokes++; return start(k, 'fly', 1.7, 'fly'); }
    const [a, text] = JOKES[k.pokes++ % JOKES.length]; start(k, a, 1.6, text);
  });
}
function start(k, name, secs, text) { k.act = { name, t: 0, secs }; if (text) k.say(LANG.now[text]); if (name === 'wow') k.hop(330); if (name === 'giggle') k.hop(210); if (name === 'fly') k.hop(560); if (name === 'shock') k.hop(400); if (calm) k.still = true; }

const arm = (k, i, x, y, spread = 0.4, point = 0) => { const p = i ? 'r' : 'l', w = k.want; w[p + 'xh'] = x; w[p + 'yh'] = y; w[p + 'bend'] = y > -121 ? 1 : -1; w[p + 'sp'] = spread; w[p + 'pt'] = point; };
const toward = (k, i, x, y, len, ...a) => { const sx = i ? 23 : -23, d = hypot(x - sx, y + 133) || 1; arm(k, i, sx + ((x - sx) / d) * len, -133 + ((y + 133) / d) * len, ...a); };
const rest = (k) => Object.assign(k.want, { lean: 0, tilt: 0, hb: 0, st: 0, walk: 0, kick: 0, sk: 0 });

/* Poses shared by all three. Returns true while one is playing. */
function playing(k, dt) {
  const a = k.act; if (!a) return false; a.t += dt; if (a.t > a.secs) { k.act = null; return false; }
  const w = k.want, t = a.t;
  if (a.name === 'giggle') { k.face('joy'); w.lean = sin(t * 22) * 2.4; w.tilt = sin(t * 11) * 7; if (k !== boy && k !== flyer) { arm(k, 0, -14, -104, 0.3); arm(k, 1, 16, -100, 0.3); } else arm(k, 0, k === boy ? -12 : -18, -104, 0.3); }
  else if (a.name === 'wow') { k.face('wow'); arm(k, 0, -72, -176 + sin(t * 20) * 4, 1); if (k === girl) arm(k, 1, 72, -176 - sin(t * 20) * 4, 1); }
  else if (a.name === 'cheeky') { k.face('cheeky'); w.tilt = -9; w.lean = 3; if (k !== flyer) arm(k, 0, -60, -184 + sin(t * 14) * 3, 1); }
  else if (a.name === 'dizzy') { k.face('dizzy'); w.lean = sin(t * 5) * 7; w.tilt = cos(t * 5) * 10; arm(k, 0, -54, -126 + sin(t * 5) * 12, 0.9); if (k === girl) arm(k, 1, 54, -126 - sin(t * 5) * 12, 0.9); }
  else return a.name;
  return true;
}
/* Spinning the cursor round and round a child makes them dizzy. */
function stir(k, p, dt) {
  const a = Math.atan2(p[1] + 190, p[0]), near = hypot(p[0], p[1] + 190) < 210; let d = a - (k.ang ?? a); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; k.ang = a;
  k.stir = near ? (k.stir + d) * (1 - dt * 0.35) : 0; if (abs(k.stir) > 15 && !k.act) { k.stir = 0; start(k, 'dizzy', 2.6, 'dizzy'); }
}

function girlScene(dt, e) {
  const w = girl.want, comb = girl.local(...e.comb), d = hypot(comb[0], comb[1] + 190), c = clamp((e.charge - 0.12) * 1.7), near = clamp(1 - (d - 70) / 330); rest(girl); w.st = c * near; girl.look(...comb);
  const p = playing(girl, dt); w.st = c * near; if (p) return girl.tick(dt, comb);
  if (d < 92) { girl.face(c > 0.3 ? 'scared' : 'curious'); w.lean = comb[0] < 0 ? 5 : -5; arm(girl, 0, -50, -150, 1); arm(girl, 1, 50, -150, 1); }
  else if (e.stuck > 60) {
    e.joy = girl.joy = (girl.joy || 0) + dt;
    if (girl.joy % 5 < 1.5) { girl.face('wow'); arm(girl, 0, -45, -160, 0.9); arm(girl, 1, 45, -160, 0.9); } else { girl.face('joy'); const b = sin(girl.joy * 9) * 6; arm(girl, 0, -70, -184 + b, 1); arm(girl, 1, 70, -184 - b, 1); if (!girl.air && random() < dt * 2.2) girl.hop(210); }
  } else {
    girl.joy = 0;
    if (e.charge > 0.22) { girl.face('smile'); toward(girl, comb[0] < 0 ? 0 : 1, comb[0], comb[1], 60, 0.2, 1); arm(girl, comb[0] < 0 ? 1 : 0, comb[0] < 0 ? 32 : -32, -92, 0.3); w.tilt = comb[0] < 0 ? -4 : 4; }
    else { girl.face('think'); arm(girl, 1, 17, -143, 0.1, 0.5); arm(girl, 0, -30, -92, 0.3); w.tilt = 6; }
  }
  girl.tick(dt, comb);
}
/* The comb would hide her face just when someone points at it. */
const hides = (cx, cy) => { const p = girl.local(cx, cy); return hypot(p[0], p[1] + 190) < 78; };

let flashed = 0, lastFlash = 0;
function boyScene(dt, e) {
  const w = boy.want, p = boy.local(...e.ptr), t = e.t; rest(boy); flashed -= dt; w.umb = -7 + sin(t * 0.8) * 2; w.flip = 1; arm(boy, 1, 42, -116, 0); arm(boy, 0, -54, -124 + sin(t * 2.3) * 2, 0.9);
  if (e.flash > 0.4 && lastFlash <= 0.4 && !calm) { boy.act = null; start(boy, 'shock', 2.1, 'yikes'); } lastFlash = e.flash;
  if (e.live) { boy.look(...p); stir(boy, p, dt); } else boy.look(sin(t * 0.7) * 120 + 60, -420);
  const a = playing(boy, dt);
  if (a === 'shock') { const k = boy.act.t; boy.face('scared'); w.st = k < 1.5 ? 1 : 0; w.flip = k < 1.35 ? -1 : 1; arm(boy, 0, -38, -190, 1); w.lean = sin(k * 34) * 2.2 * clamp(1.6 - k); if (k > 1.4) boy.face('dizzy'); }
  else if (a === 'boy') { boy.face('smile'); arm(boy, 0, -9, -112, 0.1, 1); w.tilt = 5; }
  else if (a === 'walked') { boy.face('smile'); w.walk = 1; w.lean = 4; arm(boy, 0, -32 + sin(t * 9) * 20, -94, 0.2); boy.look(260, -190); }
  else if (a === 'searching') { boy.face('curious'); arm(boy, 0, -30, -202, 0.1); boy.look(sin(boy.act.t * 3.4) * 400, -230); w.lean = sin(boy.act.t * 3.4) * 5; }
  else if (a === 'clouds.') { boy.face('wow'); w.umb = 24; arm(boy, 0, -34, -192, 0.2, 1); boy.look(60, -460); }
  else if (!a) { const d = hypot(p[0], p[1] + 190); if (e.live && d < 110) { boy.face('curious'); w.lean = p[0] < 0 ? 5 : -5; w.umb = p[0] < 0 ? -20 : 8; } else boy.face(e.live && d < 300 ? 'smile' : 'curious'); }
  boy.tick(dt);
}

function flyerScene(dt, e) {
  const w = flyer.want, k = flyer.local(...e.kite), p = flyer.local(...e.ptr), t = e.t, tug = calm ? 0 : Math.max(0, sin(t * 1.1)) ** 6; rest(flyer);
  const close = e.live && hypot(p[0], p[1] + 190) < 190; flyer.look(...(close ? p : k)); if (e.live) stir(flyer, p, dt);
  w.lean = clamp(k[0] / 90, -5, 5) * (0.4 + tug); w.sk = 3 + sin(t * 2.1) * 3 + tug * 5; toward(flyer, 1, k[0], k[1], 58 + tug * 10, 0.1); arm(flyer, 0, -14, -104 + sin(t * 3) * 2, 0);
  const a = playing(flyer, dt);
  if (a === true && flyer.act.name !== 'dizzy') arm(flyer, 0, -14, -104, 0);
  if (a === 'fly') { flyer.face(flyer.act.t < 0.9 ? 'wow' : 'joy'); w.kick = 1; toward(flyer, 1, k[0], k[1], 70, 0.1); }
  else if (!a) flyer.face(close ? 'smile' : tug > 0.5 ? 'wow' : 'joy');
  flyer.tick(dt);
}

const DO = [girlScene, boyScene, flyerScene], AT = [1, 4, 7];
return {
  update(s, dt, e) { list.forEach((k, i) => { if (Math.abs(s - AT[i]) < 1.02 && k.read() && (!calm || !k.drawn || k.still)) { DO[i](dt, e); k.drawn = true; k.still = false; } }); },
  word: (w) => start(boy, w, 2.6), hides, string: () => flyer.hand(1), reel: () => flyer.hand(0),
  first(e) { list.forEach((k, i) => { k.read(); DO[i](0.016, e); }); },
};
})();
