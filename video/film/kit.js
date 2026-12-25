const S = window.Scene, TALL = innerHeight > innerWidth, W = TALL ? 1080 : 1920, H = TALL ? 1920 : 1080, U = H / 10, CAM = 15.86, TAU = Math.PI * 2;
// one film, two cuts: English on a wide screen, Bengali on a tall one
const cut = (wide, tall) => (TALL ? tall : wide), MID = 'left:0;right:0;text-align:center;';
const letters = (s) => [...new Intl.Segmenter('bn').segment(s)].map((x) => x.segment), digits = (n) => cut(String(n), n.toLocaleString('bn'));
document.documentElement.className = cut('', 'tall');
const { sin, cos, exp, PI, min, max, abs, pow, sqrt, hypot, atan2, floor } = Math;

/* ---------- time and curves ---------- */
const BEAT = 60 / 132, bar = (n, beat = 1) => 0.435 + ((n - 1) * 4 + beat - 1) * BEAT;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x)), mix = (a, b, k) => a + (b - a) * k, part = (t, a, b) => clamp((t - a) / (b - a));
const smooth = (x) => x * x * x * (x * (x * 6 - 15) + 10), out = (x) => 1 - pow(1 - x, 4), inn = (x) => x * x * x;
// a soft start and a long landing, never past the goal
const ease = (x) => smooth(1 - pow(1 - x, 1.7));
const pop = (t, at) => { const u = max(0, t - at) * 10; return 1 - exp(-u) * (1 + u); };
// out and back once, without a corner
const bump = (t, at, d) => sin(PI * part(t, at, at + d)) ** 2;
// the average of a path over the moments around t: rounds every corner and stays in time
const flow = (path, t, w = 0.3) => { const sum = path(t); let n = 1; for (let i = 1; i <= 4; i++) for (const s of [-1, 1]) { const v = path(t + (s * i * w) / 4), k = 1 - i / 5; n += k; v.forEach((x, c) => { sum[c] += x * k; }); } return sum.map((x) => x / n); };

/* what the sound follows: every event tells its time, its place and its size */
const cue = (at, name, more = {}) => CUES.push({ t: at, name, ...more, pan: (more.pan ?? 0) * cut(1, 0.5) }), panAt = (x) => clamp((x - W / 2) / (W / 1.6), -0.8, 0.8);

// a smooth path through [time, value or array] points, still before the first and after the last
function track(t, points) {
  const n = points.length, many = Array.isArray(points[0][1]), at = (i, c) => (many ? points[i][1][c] : points[i][1]);
  const one = (c) => {
    if (t <= points[0][0]) return at(0, c);
    if (t >= points[n - 1][0]) return at(n - 1, c);
    let i = 0; while (t > points[i + 1][0]) i++;
    const slope = (j) => {
      if (j === 0 || j === n - 1) return 0;
      const l = (at(j, c) - at(j - 1, c)) / (points[j][0] - points[j - 1][0]), r = (at(j + 1, c) - at(j, c)) / (points[j + 1][0] - points[j][0]);
      return l * r <= 0 ? 0 : (2 * l * r) / (l + r);
    };
    const d = points[i + 1][0] - points[i][0], x = (t - points[i][0]) / d, x2 = x * x, x3 = x2 * x;
    return (2 * x3 - 3 * x2 + 1) * at(i, c) + (x3 - 2 * x2 + x) * d * slope(i) + (3 * x2 - 2 * x3) * at(i + 1, c) + (x3 - x2) * d * slope(i + 1);
  };
  return many ? points[0][1].map((_, c) => one(c)) : one(0);
}

/* ---------- from the scraps' world to the screen ---------- */
const proj = (x, y, z = 0) => {
  const [cx, cy, cz, roll] = S.cam, X = x - cx, Y = y - cy, k = CAM / max(0.02, CAM - z - cz);
  return [W / 2 + (cos(roll) * X - sin(roll) * Y) * k * U, H / 2 - (sin(roll) * X + cos(roll) * Y) * k * U, k];
};
const sheetWorld = (u, v) => {
  const [x0, y0, q] = S.pos.g, [yaw, pitch] = S.lean, x = u * 7.2 * q, y = v * 9.6 * q, z = u * u * 0.9 * q, X = x * cos(yaw) + z * sin(yaw), z1 = -x * sin(yaw) + z * cos(yaw);
  return [X + x0, y * cos(pitch) - z1 * sin(pitch) + y0 - 0.2, y * sin(pitch) + z1 * cos(pitch)];
};
const sheetAt = (u, v) => proj(...sheetWorld(u, v));
const pageAt = (x, y) => sheetAt(x / 1152 - 0.5, 0.5 - y / 1536);

/* the camera moves a drawn layer together with the scraps */
const ride = (L) => { const [x, y, z, roll] = S.cam; L.node.style.transform = `scale(${CAM / (CAM - z)}) rotate(${-roll}rad) translate(${-x * U}px,${y * U}px)`; };

/* ---------- layers: what is drawn over the scraps ---------- */
const NS = 'http://www.w3.org/2000/svg', stage = document.getElementById('film');
class Layer {
  constructor() { this.pups = []; for (const k of ['node', 'over']) { this[k] = document.createElement('div'); this[k].className = 'layer'; stage.append(this[k]); } }
  remove() { this.node.remove(); this.over.remove(); }
  add(html, into = this.node) { const d = document.createElement('div'); d.innerHTML = html; const e = d.firstElementChild; into.append(e); return e; }
  ink(into = this.node) { const s = document.createElementNS(NS, 'svg'); s.setAttribute('class', 'ink'); into.append(s); return s; }
  head(text, css, cls = '') {
    const words = text.split('|').map((l) => l.split(' ').map((w) => `<span class="w"><b>${w}</b></span>`).join(' ')).join('<br>');
    const h = this.add(`<div class="h ${cls}" style="${css}">${words}</div>`, this.over); rise(h, 0, 9); return h;
  }
  type(text, css, cls = '') {
    const words = text.split('|').map((l) => l.split(' ').map((w) => `<span class="w">${letters(w).map((c) => `<b>${c}</b>`).join('')}</span>`).join(' ')).join('<br>');
    const h = this.add(`<div class="h ${cls}" style="${css}">${words}</div>`, this.over); rise(h, 0, 9); return h;
  }
  pup(kind, x, bottom, height, side = 1) {
    const s = document.createElementNS(NS, 'svg'); s.setAttribute('class', 'pup'); s.setAttribute('viewBox', '-70 -262 140 276');
    s.style.cssText = `width:${(height * 140) / 276}px;height:${height}px;left:${x - (height * 70) / 276}px;bottom:${bottom}px;transform-origin:50% 95%`;
    this.node.append(s); const p = Puppet.make(s, kind, false), look = p.look; p.side = side; p.read(); this.pups.push(p);
    p.look = (x, y) => { if (Number.isFinite(x) && Number.isFinite(y)) look(x, y); };
    return p;
  }
}
function rise(h, t, at, gap = 0.08, gone = 999) {
  h.querySelectorAll('b').forEach((b, i) => {
    const a = ease(part(t, at + i * gap, at + i * gap + 0.85)), z = pow(part(t, gone + i * gap * 0.3, gone + i * gap * 0.3 + 0.42), 2.4);
    b.style.transform = `translateY(${((1 - a) * 135 - z * 135).toFixed(2)}%)`;
  });
}
const CONFETTI = ['#fffaf0', '#ffcf33', '#1f53d6', '#fffaf0', '#0f7d70', '#ff7fae'];
function confetti(L, count, power) {
  const bits = Array.from({ length: count }, (_, i) => {
    const a = Math.random() * TAU, v = (0.26 + Math.random()) * power, size = 14 + Math.random() ** 2 * 50;
    return { vx: cos(a) * v * 1.25, vy: sin(a) * v - power * 0.37, r: Math.random() * 360, vr: (Math.random() - 0.5) * 420, wob: Math.random() * 9, e: L.add(`<i class="at" style="width:${size}px;height:${size}px;margin:${-size / 2}px;background:${CONFETTI[i % 6]};clip-path:polygon(8% 14%,52% 2%,94% 18%,88% 62%,97% 92%,44% 86%,6% 96%,14% 50%);visibility:hidden"></i>`, L.over) };
  });
  return (n, x0, y0) => {
    if (n < 0) return; const c = 2.1, d = (1 - exp(-c * n)) / c;
    for (const b of bits) { const x = x0 + b.vx * d + sin(n * 2 + b.wob) * 30, y = y0 + b.vy * d + (640 / c) * (n - d); b.e.style.visibility = y < H + 60 ? 'visible' : 'hidden'; b.e.style.transform = `translate(${x}px,${y}px) rotate(${b.r + b.vr * d}deg) scaleY(${cos(n * 2.6 + b.wob)})`; }
  };
}
const arm = (p, i, x, y, spread = 0.4, point = 0) => {
  const s = i ? 'r' : 'l', w = p.want; w[s + 'xh'] = x; w[s + 'yh'] = y; w[s + 'bend'] = y > -121 ? 1 : -1; w[s + 'sp'] = spread; w[s + 'pt'] = point;
};
const cheer = (p, t, wave = 0) => { arm(p, 0, -66, -186 + sin(t * 9) * wave, 1); arm(p, 1, 66, -186 - sin(t * 9) * wave, 1); };
const line = (d, w, c = '#d92413', extra = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const f1 = (x) => x.toFixed(1), points = (p) => p.map(([x, y], i) => `${i ? 'L' : 'M'}${f1(x)} ${f1(y)}`).join('');

/* ---------- the running order ---------- */
const shots = [];
const shot = (from, to, make) => shots.push({ from, to, make });
let start = 0;
const settle = () => {
  start = performance.now() / 1000; stage.innerHTML = ''; window.CUES = [];
  Object.assign(S, { cam: [0, 0, 0, 0], pos: {}, lean: [-0.12, -0.04], a: 6, b: 6, f: 0, mix: 0, s: 3, edge: 2, gap: null, glow: null, st: null, rigid: true, plain: true, write: 1, red: 0, charge: 0, sway: 1, ampTo: 0.3, skyA: 10, skyB: 10 });
  S.light = null; S.comb.x = 90; S.pull.fill(0); S.rain = 3; S.fling = 0; S.spin = 0; for (const s of shots) { s.layer = null; s.done = false; }
};
window.begin = () => { __reseed(); settle(); S.reset(); };
S.onframe = (now, dt) => {
  const t = now / 1000 - start;
  for (const s of shots) {
    if (!s.layer && !s.done && t >= s.from) { s.layer = new Layer(); s.tick = s.make(s.layer, t); }
    if (s.layer && t >= s.to) { s.layer.remove(); s.layer = null; s.done = true; }
    if (!s.layer) continue;
    s.tick(t, dt);
    for (const p of s.layer.pups) if (!p.away) { p.read(); p.tick(dt, p.pull); }
  }
  if (S.glow) S.light = S.light ? S.light.map((v, i) => v + (S.glow[i] - v) * (1 - exp(-dt * 4))) : [...S.glow];
};
