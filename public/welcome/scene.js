// One notebook sheet torn into scraps. Every scene is a set of targets for the same scraps:
// springs (CPU) move them, WebGL2 draws them over a grainy sky that tears at section boundaries.
(() => {
const canvas = document.getElementById('gl');
let gl, skyP, fieldP, noiseP, papP, page, field, noise, vao, empty, inst;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = Math.min(innerWidth, innerHeight) < 620;
const COLS = small ? 48 : 60, ROWS = small ? 64 : 80, N = COLS * ROWS;
const CAM = 15.86, TAU = Math.PI * 2;
const { sin, cos, sqrt, abs, min, max, PI, floor, random } = Math;
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const ease = (x) => x * x * (3 - 2 * x);
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

const S = {
  ok: !!window.WebGL2RenderingContext, calm, vw: innerWidth, vh: innerHeight, t: 0, W: 10, s: 0, f: 0, a: 0, b: 1, edge: 2, intro: calm ? 1 : 0, paused: false, q: 1,
  charge: 0, stuck: 0, throwV: 1, orbit: 'orbit', pull: [0, 0, 0, 0, 0], pullTo: 4, amp: 0.35, ampTo: 0.35,
  write: 0, red: 0, flash: 0, comb: { x: 3, y: 0, vx: 0, rot: 0 }, ptr: { x: 0, y: 0, px: 0, py: 0, at: -1e9 },
  onframe: null, sat: [0, 0, 0], satDir: [1, 0, 0], earth: [0, 0, 0], kite: [0, 0, 0],
};
window.Scene = S;

/* ---------- shared per-scrap randomness and output registers of at(i) ---------- */
const wide = () => S.W > 10.5;
function place(x, wideScale, tallY, tallScale, tallMax = 0.8) {
  return wide() ? [S.W * x, 0, min(wideScale, (S.W / 15) * wideScale)] : [0, tallY, min(S.W * tallScale, wideScale * tallMax)];
}
const seed = new Float32Array(N), seed2 = new Float32Array(N), seed3 = new Float32Array(N), rank = new Int32Array(N);
for (let i = 0; i < N; i++) { seed[i] = random(); seed2[i] = random(); seed3[i] = random(); rank[i] = i; }
for (let i = N - 1; i > 0; i--) { const j = floor(random() * (i + 1)); [rank[i], rank[j]] = [rank[j], rank[i]]; }

let X = 0, Y = 0, Z = 0, NX = 0, NY = 0, NZ = 1, SIZE = 0.2, STR = 1, TORN = 1, TEX = 0, SNAP = false, ROLL = 0;
const K = N / 4800, big = 1 / sqrt(K);

function painter(fn) {
  const c = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { const k = fn(i), v = 1 + (seed2[i] - 0.5) * 0.16; for (let j = 0; j < 3; j++) c[i * 3 + j] = k[j] * v; }
  return c;
}
const mix3 = (a, b, f) => [0, 1, 2].map((j) => a[j] + (b[j] - a[j]) * f);
function turn(yaw, pitch) {
  const a = cos(yaw), b = sin(yaw), c = cos(pitch), d = sin(pitch);
  return (x, y, z) => { const z1 = -x * b + z * a; X = x * a + z * b; Y = y * c - z1 * d; Z = y * d + z1 * c; };
}

/* ---------- 0: the numeral ৮, inflated ---------- */
function glyphPoints(ch) {
  const w = 420, c = document.createElement('canvas'); c.width = c.height = w;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.font = '800 400px "Anek Bangla", "Noto Sans Bengali", "Nirmala UI", sans-serif';
  const m = g.measureText(ch), up = m.actualBoundingBoxAscent, dn = m.actualBoundingBoxDescent, lf = m.actualBoundingBoxLeft, rt = m.actualBoundingBoxRight;
  const k = 372 / max(up + dn, lf + rt);
  g.setTransform(k, 0, 0, k, w / 2, w / 2); g.fillText(ch, (lf - rt) / 2, (up - dn) / 2);
  const d = g.getImageData(0, 0, w, w).data, solid = new Uint8Array(w * w);
  let A = new Float32Array(w * w), B = new Float32Array(w * w), area = 0;
  for (let i = 0; i < w * w; i++) { solid[i] = d[i * 4 + 3] > 128 ? 1 : 0; A[i] = solid[i]; area += solid[i]; }
  for (let pass = 0; pass < 3; pass++) for (let dir = 0; dir < 2; dir++) {
    const st = dir ? w : 1, ln = dir ? 1 : w, r = 11;
    for (let l = 0; l < w; l++) {
      let sum = 0;
      for (let j = -r; j < w; j++) { const p = j + r, q = j - r - 1; if (p < w) sum += A[l * ln + p * st]; if (q >= 0) sum -= A[l * ln + q * st]; if (j >= 0) B[l * ln + j * st] = sum / (2 * r + 1); }
    }
    [A, B] = [B, A];
  }
  const hgt = (i) => sqrt(max(0, A[i] - 0.42)) * 1.5, pts = [], step = sqrt(area / N);
  for (let y = step / 2; y < w; y += step) for (let x = step / 4; x < w; x += step) {
    const xi = clamp(floor(x + (random() - 0.5) * step * 0.7), 2, w - 3), yi = clamp(floor(y + (random() - 0.5) * step * 0.7), 2, w - 3), i = yi * w + xi;
    if (solid[i]) pts.push([(xi / w - 0.5) * 8.6, (0.5 - yi / w) * 8.6, hgt(i), (hgt(i - 2) - hgt(i + 2)) * 9, (hgt(i + 2 * w) - hgt(i - 2 * w)) * 9]);
  }
  for (let i = pts.length - 1; i > 0; i--) { const j = floor(random() * (i + 1)); [pts[i], pts[j]] = [pts[j], pts[i]]; }
  return pts;
}
const Eight = {
  init() {
    this.pts = glyphPoints(LANG.now.glyph);
    const r = hex('#f2331f'), o = hex('#ff6a2b'), p = hex('#c9163a');
    this.col = painter((i) => { const k = clamp((this.pts[i % this.pts.length][1] + 4) / 8); return seed3[i] > 0.965 ? [1, 0.97, 0.9] : k > 0.5 ? mix3(r, o, k * 2 - 1) : mix3(p, r, k * 2); });
  },
  pre(t) {
    const [x, y, s] = place(0.235, 0.98, -2.4, 0.115, 0.6);
    this.o = [x, y - 0.25, s]; this.r = turn(-0.22 + sin(t * 0.55) * 0.16 + S.ptr.px * 0.22, 0.06 + cos(t * 0.43) * 0.05 - S.ptr.py * 0.12);
  },
  at(i) {
    const q = this.pts[i % this.pts.length], o = this.o, back = i % 7 === 0 ? -0.5 : 1;
    this.r(q[3] + (seed[i] - 0.5) * 0.5, q[4] + (seed2[i] - 0.5) * 0.5, 1); NX = X; NY = Y; NZ = Z;
    this.r(q[0] * o[2], q[1] * o[2], q[2] * o[2] * back + seed3[i] * 0.08); X += o[0]; Y += o[1];
    SIZE = 0.2 * o[2] * big * (0.8 + seed[i] * 0.5); ROLL = seed2[i] * 6;
  },
};

/* ---------- 1: a heap on the floor ---------- */
const Pile = {
  init() { const p = ['#fffaf0', '#fffaf0', '#f2331f', '#1f53d6', '#0f7d70', '#fffaf0', '#ff7fae'].map(hex); this.col = painter((i) => p[floor(seed3[i] * p.length)]); },
  pre() { this.n = min(1, S.W / 13); this.x = wide() ? S.W * 0.1 : 0; },
  at(i) {
    const u = (seed[i] + seed2[i] + seed3[(i * 7) % N]) / 3 - 0.5, hump = max(0, 1 - abs(u) * 2.5);
    X = this.x + u * S.W * 1.25; Z = (seed2[(i * 3) % N] - 0.4) * 3; Y = -4.75 + hump * hump * 2.4 * this.n * seed3[(i * 5) % N] - Z * 0.06;
    NX = (seed[i] - 0.5) * 1.1; NY = 0.75; NZ = 0.75; SIZE = 0.2 * big * (0.7 + seed2[i] * 0.8) * (0.6 + 0.4 * this.n); ROLL = seed[i] * 6;
  },
};

/* ---------- 2: earth and a thrown satellite (lon, lat outlines, rough) ---------- */
const LAND = [
  [-17, 15, -13, 28, -6, 35, 10, 37, 20, 32, 33, 31, 43, 12, 51, 11, 40, -4, 40, -16, 33, -27, 26, -34, 18, -34, 12, -17, 9, 2, -8, 4],
  [-9, 37, -9, 43, -1, 44, -4, 48, 8, 54, 10, 63, 20, 70, 30, 71, 45, 67, 70, 73, 105, 77, 140, 73, 178, 69, 162, 60, 142, 59, 135, 45, 127, 37, 121, 30, 108, 20, 109, 12, 103, 2, 99, 8, 97, 16, 91, 22, 87, 21, 80, 14, 77, 8, 73, 17, 70, 22, 62, 25, 57, 27, 55, 17, 44, 13, 35, 29, 36, 36, 27, 37, 22, 38, 14, 41, 3, 42],
  [114, -22, 122, -18, 131, -12, 136, -13, 142, -11, 146, -19, 153, -27, 150, -37, 140, -38, 131, -32, 116, -34],
  [-166, 66, -156, 71, -125, 70, -95, 72, -80, 64, -62, 58, -56, 51, -67, 44, -76, 35, -81, 25, -84, 30, -97, 26, -97, 19, -88, 16, -83, 9, -79, 8, -92, 14, -106, 21, -118, 33, -124, 42, -130, 54, -150, 60],
  [-78, 8, -62, 10, -50, 0, -35, -6, -39, -18, -48, -27, -58, -37, -66, -46, -70, -54, -74, -45, -71, -20, -81, -5],
  [-55, 60, -42, 61, -22, 70, -20, 81, -60, 82, -70, 77], [95, 5, 106, -6, 103, -6, 97, 2], [109, 1, 117, 6, 118, -2, 111, -3],
  [131, -1, 147, -6, 150, -10, 138, -8], [44, -16, 50, -15, 47, -25, 44, -22], [130, 32, 136, 35, 141, 41, 141, 36], [-6, 50, 1, 52, -3, 58, -6, 56],
];
const inside = (p, lo, la) => {
  let hit = false;
  for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if (p[i + 1] > la !== p[j + 1] > la && lo < ((p[j] - p[i]) * (la - p[i + 1])) / (p[j + 1] - p[i + 1]) + p[i]) hit = !hit;
  return hit;
};
const ER = 2.35, R0 = 2.9;
const Earth = {
  nt: floor(300 * K), ns: floor(300 * K), ang: 0, dead: 0,
  init() {
    const n = (this.n = N - this.nt - this.ns), kind = new Array(n); this.p = new Float32Array(n * 3);
    const sea = ['#1769e0', '#2387f2', '#0f54c4'].map(hex), land = ['#37a34a', '#5fb043', '#e0b54b'].map(hex);
    for (let k = 0; k < n; k++) {
      const y = 1 - (2 * (k + 0.5)) / n, r = sqrt(1 - y * y), a = k * 2.399963, x = cos(a) * r, z = sin(a) * r;
      this.p.set([x, y, z], k * 3);
      const la = Math.asin(y) * 57.3, lo = Math.atan2(x, z) * 57.3, dry = la > 14 && la < 31 && lo > -18 && lo < 58;
      kind[k] = la > 79 || la < -70 ? [1, 1, 1] : LAND.some((p) => inside(p, lo, la)) ? land[dry ? 2 : k % 2] : sea[k % 3];
    }
    const trail = hex('#ffd43b'), red = hex('#ff4f7b'), pale = hex('#fff6da');
    this.col = painter((i) => { const k = rank[i]; return k < n ? kind[k] : k < n + this.nt ? trail : k % 3 ? red : pale; });
  },
  pre(t, dt) {
    const [x, y, s] = place(0.22, 1.12, -1.95, 0.142), p = S.throwV * S.throwV, e = 1 - p;
    this.o = [x, y - 0.1, s]; this.spin = turn(-1.35 + t * 0.12, 0.3); this.flat = turn(0, 0.2); this.p2 = p; this.e = e;
    const q = p < 1 ? (1 - (p * R0) / ER) / e : 2, end = (this.end = q > -1 && q < 1 ? Math.acos(q) : TAU), rad = (a) => (p * R0) / (1 - e * cos(a));
    if (this.dead > 0) { this.dead -= dt; if (this.dead <= 0) this.ang = 0; }
    else {
      this.ang += ((0.85 * R0 * R0 * S.throwV) / rad(this.ang) ** 2) * dt;
      if (end < TAU && this.ang >= end) { this.ang = end; this.dead = 1.1; }
      else if (this.ang > TAU) this.ang -= TAU;
    }
    S.orbit = end === TAU ? 'orbit' : end > 1.2 ? 'far' : 'near';
    const a = this.ang, r1 = rad(a), r2 = rad(a + 0.01), hx = sin(a + 0.01) * r2 - sin(a) * r1, hy = cos(a + 0.01) * r2 - cos(a) * r1, l = Math.hypot(hx, hy);
    this.h = [hx / l, hy / l]; this.flat(sin(a) * r1 * s, cos(a) * r1 * s, 0);
    S.sat = [X + x, Y + y - 0.1, Z]; S.satDir = this.h; S.earth = [x, y - 0.1, 0]; S.satDead = this.dead > 0;
  },
  at(i) {
    const k = rank[i], o = this.o, q = o[2];
    if (k < this.n) {
      const p = this.p, j = k * 3, r = ER * q * (1 + seed3[i] * 0.025); this.spin(p[j], p[j + 1], p[j + 2]);
      NX = X + (seed[i] - 0.5) * 0.35; NY = Y + (seed2[i] - 0.5) * 0.35; NZ = Z; X = X * r + o[0]; Y = Y * r + o[1]; Z *= r;
      SIZE = 0.235 * q * big; ROLL = seed2[i] * 6; return;
    }
    if (k < this.n + this.nt) {
      const a = ((k - this.n) / this.nt) * this.end, r = (this.p2 * R0) / (1 - this.e * cos(a)); this.flat(sin(a) * r * q, cos(a) * r * q, 0);
      X += o[0]; Y += o[1]; NX = NY = 0; NZ = 1; SIZE = 0.06 * q * (k % 2 ? 1 : 1.5); ROLL = a; return;
    }
    const j = k - this.n - this.nt, part = j % 3, u = ((j * 0.618) % 1) - 0.5, v = ((j * 0.387) % 1) - 0.5, b = this.dead > 0 ? 1 + (1.1 - this.dead) * 1.1 : 1, hx = this.h[0], hy = this.h[1];
    const lx = (part === 0 ? u * 0.3 : (part === 1 ? 0.47 : -0.47) + u * 0.5) * b, ly = v * (part === 0 ? 0.36 : 0.28) * b;
    X = S.sat[0] + (lx * hx - ly * hy) * q; Y = S.sat[1] + (lx * hy + ly * hx) * q; Z = S.sat[2] + (part === 0 ? 0.22 : 0.12) * b;
    NX = 0; NY = 0.2; NZ = 1; SIZE = 0.085 * q * big; ROLL = Math.atan2(hy, hx); SNAP = this.dead <= 0;
  },
};

/* ---------- 3: the pie chart of 30 friends ---------- */
const HOB = [7, 5, 5, 6, 7], PIE = ['#2746e0', '#fff3d6', '#0c8f7f', '#ffcf33', '#3a0f2e'].map(hex), PR = 3.25;
const Pie = {
  init() {
    this.d = new Float32Array(N * 4); this.k = new Uint8Array(N);
    const a0 = [0]; for (const h of HOB) a0.push(a0[a0.length - 1] + h / 30);
    for (let i = 0; i < N; i++) {
      const r = rank[i] / N; let a = (rank[i] * 0.6180339) % 1, rad = PR, z = 0.4, w = 0;
      if (r < 0.64) rad = sqrt(r / 0.64) * PR;
      else if (r < 0.82) { z = seed[i] * 0.8 - 0.4; w = 1; }
      else { const c = floor(seed2[i] * 5), side = seed3[i] > 0.5; a = side ? a0[c] + 0.0015 : a0[c + 1] - 0.0015; rad = sqrt(seed[i]) * PR; z = seed3[(i * 3) % N] * 0.8 - 0.4; w = side ? 2 : 3; }
      let c = 0; while (c < 4 && a >= a0[c + 1]) c++;
      this.k[i] = c; this.d.set([a * TAU, rad, z, w], i * 4);
    }
    this.col = painter((i) => PIE[this.k[i]]); this.mid = HOB.map((h, c) => (a0[c] + h / 60) * TAU);
  },
  pre(t, dt) {
    const [x, y, s] = place(0.215, 1.02, -2.1, 0.128);
    this.o = [x, y - 0.1, s]; this.r = turn(sin(t * 0.5) * 0.1 + S.ptr.px * 0.16, -0.72 + cos(t * 0.4) * 0.05 - S.ptr.py * 0.1);
    for (let c = 0; c < 5; c++) S.pull[c] += ((S.pullTo === c ? 1 : 0) - S.pull[c]) * min(1, dt * 6);
  },
  label(c) { const m = this.mid[c], r = 2.1 + S.pull[c] * 0.85, o = this.o; this.r(sin(m) * r * o[2], cos(m) * r * o[2], (0.55 + S.pull[c] * 0.5) * o[2]); return [X + o[0], Y + o[1], Z]; },
  at(i) {
    const j = i * 4, d = this.d, a = d[j], c = this.k[i], p = S.pull[c], m = this.mid[c], w = d[j + 3], q = this.o[2], px = sin(m) * p * 0.85, py = cos(m) * p * 0.85, jx = (seed[i] - 0.5) * 0.3, jy = (seed2[i] - 0.5) * 0.3;
    if (w === 0) this.r(jx, jy, 1); else if (w === 1) this.r(sin(a) + jx, cos(a) + jy, 0.1); else this.r(w === 2 ? -cos(a) : cos(a), w === 2 ? sin(a) : -sin(a), 0.1);
    NX = X; NY = Y; NZ = Z;
    this.r((sin(a) * d[j + 1] + px) * q, (cos(a) * d[j + 1] + py) * q, (d[j + 2] + p * 0.5 + seed3[i] * 0.04) * q); X += this.o[0]; Y += this.o[1];
    SIZE = (w ? 0.27 : 0.185) * q * big; ROLL = w ? 0 : a + seed[i] * 0.7;
  },
};

/* ---------- 4: a cloud that rains ---------- */
const PUFF = [[-2.1, -0.15, 0, 1.05], [-1, 0.65, -0.1, 1.35], [0.55, 0.95, 0, 1.45], [1.75, 0.2, 0, 1.2], [2.7, -0.3, 0, 0.8], [0.2, -0.1, 0.7, 1.25], [-1.1, -0.35, 0.6, 1], [1.3, -0.35, 0.6, 0.95]];
const Cloud = {
  init() {
    const n = (this.n = N - floor(N * 0.24)), tot = PUFF.reduce((a, p) => a + p[3] * p[3], 0), p = (this.p = new Float32Array(n * 6));
    for (let k = 0; k < n;) {
      let r = random() * tot, c = 0; while (c < 7 && (r -= PUFF[c][3] ** 2) > 0) c++;
      const u = random() * 2 - 1, a = random() * TAU, h = sqrt(1 - u * u), v = [h * cos(a), u, h * sin(a)], P = PUFF[c];
      const q = [P[0] + v[0] * P[3], max(-1.05 + random() * 0.12, P[1] + u * P[3]), P[2] + v[2] * P[3]];
      if ((q[2] < -0.6 && random() < 0.8) || PUFF.some((o, j) => j !== c && (q[0] - o[0]) ** 2 + (q[1] - o[1]) ** 2 + (q[2] - o[2]) ** 2 < o[3] ** 2 * 0.94)) continue;
      p.set([...q, ...v], k * 6); k++;
    }
    const w = hex('#fffdf6'), m = hex('#a9bdc6'), d = hex('#4d6473'), drop = hex('#d8f4ff');
    this.col = painter((i) => { const k = rank[i]; if (k >= n) return drop; const h = clamp((p[k * 6 + 1] + 1.05) / 2.7); return h > 0.45 ? mix3(m, w, (h - 0.45) / 0.55) : mix3(d, m, h / 0.45); });
  },
  pre(t) {
    const [x, y, s] = place(0.2, 1.22, -2.5, 0.145);
    this.o = [x + sin(t * 0.3) * 0.25, (wide() ? 1.75 : y) + sin(t * 0.7) * 0.08, s]; this.t = t; this.r = turn(sin(t * 0.35) * 0.18 + S.ptr.px * 0.2, 0.05);
  },
  at(i) {
    const k = rank[i], o = this.o, q = o[2];
    if (k >= this.n) {
      const H = o[1] + 6.2, y = (this.t * (6 + seed[i] * 3) + seed2[i] * H) % H;
      X = o[0] + ((((k - this.n) * 0.618) % 1) - 0.48) * 5.4 * q - y * 0.07; Y = o[1] - 0.9 * q - y; Z = seed3[i] * 1.4 - 0.7;
      NX = 0.25; NY = 0; NZ = 1; SIZE = 0.05; STR = 5; ROLL = -0.07; SNAP = true; return;
    }
    const p = this.p, j = k * 6, br = (1 + sin(this.t * 1.1 + p[j] * 2) * 0.018) * q;
    this.r(p[j + 3] + (seed[i] - 0.5) * 0.4, p[j + 4] + (seed2[i] - 0.5) * 0.4, p[j + 5]); NX = X; NY = Y; NZ = Z;
    this.r(p[j] * br, p[j + 1] * br, p[j + 2] * q); X += o[0]; Y += o[1]; SIZE = 0.25 * q * big * (0.8 + seed[i] * 0.5); ROLL = seed2[i] * 6;
  },
};

/* ---------- 5: the tutor's voice ---------- */
const Wave = {
  nz: 34, nx: floor(N / 34),
  init() { const a = hex('#ffd43b'), b = hex('#ff7a3d'), c = hex('#fff1e0'); this.col = painter((i) => { const v = (rank[i] % this.nz) / this.nz; return v < 0.5 ? mix3(a, b, v * 2) : mix3(b, c, v * 2 - 1); }); },
  pre(t, dt) { S.amp += (S.ampTo - S.amp) * min(1, dt * 5); this.t = t; this.w = S.W * 0.62; this.y = wide() ? -3.35 : -3.5; this.syl = 0.65 + 0.35 * sin(t * 9) * sin(t * 5.3); },
  h(x, v) { const t = this.t; return (sin(x * 0.9 + t * 1.6 + v * 2.2) * 0.45 + (sin(x * 2.1 - t * 2.7 + v * 4) * 0.5 + sin(x * 4.3 + t * 5.1) * 0.28) * this.syl) * S.amp * Math.exp(-((x / this.w) ** 2) * 2.2) * (wide() ? 1.75 : 1.4); },
  at(i) {
    const k = rank[i], v = (k % this.nz) / this.nz, x = ((floor(k / this.nz) / this.nx) * 2 - 1) * this.w, h = this.h(x, v);
    X = x; Y = this.y + h + (v - 0.5) * 1.7; Z = 1.5 - v * 4; NX = (h - this.h(x + 0.1, v)) * 8; NY = 0.75; NZ = 0.8;
    SIZE = 0.19 * big * (wide() ? S.W / 16 : 0.75) * (0.75 + abs(h) * 0.35); ROLL = seed[i] * 0.5;
  },
};

/* ---------- 6: the sheet itself ---------- */
const SW = 7.2, SH = 9.6;
const Sheet = {
  init() { this.col = painter(() => [1, 0.98, 0.93]); },
  pre(t) {
    const [x, y, s] = place(0.225, 0.93, -2.05, 0.118), opening = !wide() && S.s < 1; this.o = [x, y - (opening ? 1.35 : 0.2), opening ? s * 0.72 : s];
    this.r = turn(-0.16 + sin(t * 0.5) * 0.04 + S.ptr.px * 0.14, -0.05 - S.ptr.py * 0.08); this.r(0, 0, 1); this.n = [X, Y, Z];
  },
  at(i) {
    const q = this.o[2], u = ((i % COLS) + 0.5) / COLS - 0.5, v = 0.5 - (floor(i / COLS) + 0.5) / ROWS;
    this.r(u * SW * q, v * SH * q, u * u * 0.9 * q); X += this.o[0]; Y += this.o[1]; NX = this.n[0]; NY = this.n[1]; NZ = this.n[2];
    SIZE = (SW / COLS) * q * 1.05; ROLL = 0; TORN = 0; TEX = 1;
  },
};

/* ---------- 7: a kite ---------- */
const Kite = {
  init() {
    this.nt = floor(N * 0.1); this.q = new Float32Array(N * 2);
    const r = hex('#f2331f'), w = hex('#fff8ea'), b = hex('#1f53d6'), y = hex('#ffcf33'), stick = [0.32, 0.18, 0.08];
    this.col = painter((i) => {
      const k = rank[i]; if (k < this.nt) return k % 2 ? r : w;
      let a, c; do { a = random() * 2 - 1; c = random() * 2 - 1; } while (abs(a) + abs(c) > 1);
      const px = a * 2.7, py = c > 0 ? c * 2.3 : c * 2.9, d = Math.hypot(px, py - 0.2); this.q[i * 2] = px; this.q[i * 2 + 1] = py;
      if (abs(px) < 0.07 || abs(py - 0.55 + px * px * 0.16) < 0.07) return stick;
      return d < 0.75 ? y : px > 0 === py > 0.1 ? r : d > 1.75 ? b : w;
    });
  },
  pre(t) {
    const [x, y, s] = place(0.2, 1.05, -0.9, 0.135);
    this.o = [x + sin(t * 0.8) * 0.45, y + 0.95 + sin(t * 1.3) * 0.28, s]; this.a = 0.38 + sin(t * 0.8 + 0.7) * 0.16; this.ca = cos(this.a); this.sa = sin(this.a);
    this.t = t; this.r = turn(-0.3 + sin(t * 0.9) * 0.2, -0.15); S.kite = [this.o[0], this.o[1], 0];
  },
  at(i) {
    const k = rank[i], o = this.o, q = o[2], a = this.ca, b = this.sa, t = this.t; let x, y, z;
    if (k < this.nt) {
      const u = k / this.nt; x = sin(u * 7 - t * 4) * 0.5 * u + b * u * 2.4 + (k % 5 ? 0 : (seed[i] - 0.5) * 0.6); y = -2.8 - u * 3.6; z = cos(u * 6 - t * 3) * 0.3 * u;
      SIZE = 0.15 * q * big; NX = sin(u * 9 - t * 4); NY = 0; NZ = 1; ROLL = seed[i] * 2;
    } else {
      x = this.q[i * 2]; y = this.q[i * 2 + 1]; z = -0.1 * x * x + sin(y * 2 + t * 6) * 0.04;
      SIZE = 0.16 * q * big; this.r(x * 0.18 + (seed[i] - 0.5) * 0.16, (seed2[i] - 0.5) * 0.16, 1); NX = X; NY = Y; NZ = Z; ROLL = this.a + seed[i] * 0.4;
    }
    this.r((x * a - y * b) * q, (x * b + y * a) * q, z * q); X += o[0]; Y += o[1];
  },
};

const SHAPES = [Eight, Pile, Earth, Pie, Cloud, Wave, Sheet, Kite];
SHAPES.forEach((s, i) => { s.name = 'abcdefgh'[i]; });
S.pieLabel = (c) => Pie.label(c);
S.project = (p) => { const k = CAM / (CAM - p[2]); return [((p[0] * k) / S.W + 0.5) * S.vw, (0.5 - (p[1] * k) / 10) * S.vh]; };

/* ---------- skies: a top, b middle, c horizon, g glow behind the object ---------- */
const SKY = [
  { a: '#1237b8', b: '#2f78ee', c: '#ffab3d', g: '#a5dcff', r: 0.6, i: 0.8 },
  { a: '#ffd23d', b: '#ffbd2b', c: '#ff8a1f', g: '#fff0a6', r: 0.5, i: 0.6 },
  { a: '#040a24', b: '#0b1c52', c: '#1c4db0', g: '#3f8dff', r: 0.46, i: 0.75, stars: 1 },
  { a: '#ff6f4e', b: '#ff8b63', c: '#ffb48a', g: '#ffd9b0', r: 0.5, i: 0.75 },
  { a: '#12343d', b: '#2f6670', c: '#9fc4b4', g: '#d8efe0', r: 0.45, i: 0.5 },
  { a: '#3d0a33', b: '#8e1b4e', c: '#ff6b45', g: '#ff9a5c', r: 0.55, i: 0.55 },
  { a: '#06322f', b: '#0d5a53', c: '#14786c', g: '#ffe3a1', r: 0.6, i: 0.5 },
  { a: '#58b4ff', b: '#b5dcff', c: '#ffc59a', g: '#fff3cf', r: 0.55, i: 0.8 },
].map((s) => ({ ...s, a: hex(s.a), b: hex(s.b), c: hex(s.c), g: hex(s.g) }));

const rest = () => new Promise((r) => setTimeout(r, 0));
function program(vs, fs) {
  const p = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const o = gl.createShader(type); gl.shaderSource(o, '#version 300 es\nprecision highp float;\n' + src); gl.compileShader(o);
    gl.attachShader(p, o);
  }
  gl.linkProgram(p); return p;
}
/* Asked too early, the link status stops the page until the phone has finished building. */
async function built(p) {
  const ext = gl.getExtension('KHR_parallel_shader_compile');
  while (ext && !gl.getProgramParameter(p, ext.COMPLETION_STATUS_KHR) && !gl.isContextLost()) await rest();
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error([gl.getProgramInfoLog(p), ...gl.getAttachedShaders(p).map((o) => gl.getShaderInfoLog(o))].join('\n'));
  const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const k = gl.getActiveUniform(p, i).name; u[k] = gl.getUniformLocation(p, k); }
  return { p, u };
}
const NOISE = `
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
`;
const FULL = `const vec2 v[3]=vec2[](vec2(-1,-1),vec2(3,-1),vec2(-1,3));void main(){gl_Position=vec4(v[gl_VertexID],0,1);}`;
/* The sky's clouds are soft, so they are drawn small and stretched; the grain and paper fibres are drawn once and reused. */
const FIELD = `
out vec4 o;uniform vec2 R;uniform float T;${NOISE}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+17.;a*=.5;}return s;}
void main(){vec2 uv=gl_FragCoord.xy/R,q=vec2(uv.x*R.x/R.y,uv.y),w=vec2(fbm(q*1.3+T*.025),fbm(q*1.3+9.-T*.02));o=vec4(fbm(q*1.1+w*1.6),w.x,0,1);}`;
const GRAIN = `
out vec4 o;${NOISE}
void main(){vec2 px=gl_FragCoord.xy;o=vec4(h(floor(px)+.5),n(vec2(px.x*.9+n(px*.06)*9.,px.y*.14)),n(px/8.),1);}`;
const SKIES = `
out vec4 o;uniform sampler2D FT,NT;uniform vec2 R,ST;uniform float T,E,FL,D;uniform vec3 A0,B0,C0,G0,A1,B1,C1,G1;uniform vec4 P0,P1;${NOISE}
vec3 sky(vec3 a,vec3 b,vec3 c,vec3 g,vec4 P,float st,vec2 uv,float gr,vec2 F){
  float as=R.x/R.y;vec2 q=vec2(uv.x*as,uv.y);
  float y=uv.y+(F.x-.47)*.62-(uv.x-.5)*.12+(gr-.5)*.2;
  float m=smoothstep(-.12,.34,y);vec3 k=mix(c,b,m)+vec3(.3,-.04,.1)*4.*m*(1.-m)*clamp((b.b-c.b)*1.5-.3,0.,1.);k=mix(k,a,smoothstep(.36,1.,y));
  float d=length((uv-P.xy)*vec2(as,1.))+(gr-.5)*.22+(F.y-.5)*.18;k=mix(k,g,smoothstep(P.z,0.,d)*P.w);
  if(st>.5){vec2 s=q*34.,c2=floor(s);float r=h(c2);vec2 f=fract(s)-.5-(vec2(h(c2+3.),h(c2+7.))-.5)*.7;k+=step(.86,r)*smoothstep(.1,.02,length(f))*(.55+.45*sin(T*1.5+r*90.))*vec3(1.,.95,.8)*uv.y;}
  return k;}
void main(){
  vec2 px=gl_FragCoord.xy/D,uv=gl_FragCoord.xy/R,F=texture(FT,uv).xy;float gr=texture(NT,(floor(px)+.5)/512.).x,x=px.x,d=(1.-E)*R.y/D-px.y,fib=0.;vec3 k;
  if(abs(d)<130.){
  float jag=(n(vec2(x*.018,2.))-.5)*44.+(n(vec2(x*.09,5.))-.5)*15.+(n(vec2(x*.5,8.))-.5)*5.;
  d+=jag;fib=8.+n(vec2(x*.05,20.))*13.+n(vec2(x*.7,3.))*3.;}
  if(d<0.){k=sky(A0,B0,C0,G0,P0,ST.x,uv,gr,F)*(1.-.34*exp(d/26.));}
  else if(d<fib)k=vec3(.99,.97,.92)-(gr-.5)*.1-n(px*.35)*.06;
  else k=sky(A1,B1,C1,G1,P1,ST.y,uv,gr,F);
  k+=FL*vec3(.75,.85,1.)*.7;
  float fb=texture(NT,px/512.).y-.5;k*=1.+fb*.045+(gr-.5)*.035;o=vec4(k,1);}`;

const PAPER = [`
layout(location=0) in vec2 q;layout(location=1) in vec3 iP;layout(location=2) in vec4 iN;layout(location=3) in vec3 iC;layout(location=4) in vec4 iS;layout(location=5) in vec3 iU;
uniform float W;uniform vec2 CELL;out vec2 vq,vu;out vec3 vn,vc,vs;
void main(){
  vec3 m=normalize(iN.xyz),up=abs(m.y)>.985?vec3(0,0,-1):vec3(0,1,0),t=normalize(cross(up,m)),b=cross(m,t);
  float c=cos(iN.w),s=sin(iN.w);vec3 t2=t*c+b*s,b2=b*c-t*s;float bend=iS.z*(iU.z-.35)*1.5;
  vec3 p=iP+t2*q.x*iS.x+b2*q.y*iS.x*iS.y+m*bend*(q.x*q.x-.08)*iS.x;
  vn=normalize(m-t2*2.*bend*q.x);vq=q;vu=iU.xy+vec2(q.x,-q.y)*CELL;vc=iC;vs=vec3(iS.z,iS.w,iU.z);
  float w=${CAM}-p.z;gl_Position=vec4(p.x*${CAM}*2./W,p.y*${CAM}/5.,(w*41.-80.)/39.,w);}`, `
in vec2 vq,vu;in vec3 vn,vc,vs;out vec4 o;uniform sampler2D TX,NT;uniform float WR,RD,FL;uniform vec3 TINT;
float n(vec2 p){return texture(NT,p/64.).z;}
void main(){
  float torn=vs.x,e=max(abs(vq.x),abs(vq.y)),a=atan(vq.y,vq.x);
  float lim=.5-torn*(.05+.17*n(vec2(a*2.2+vs.z*60.,vs.z*31.))+.05*n(vec2(a*9.,vs.z*77.)));
  float al=torn<.02?1.:clamp((lim-e)/max(fwidth(e),1e-4)+.5,0.,1.);if(al<.05)discard;
  vec4 t=texture(TX,vu);float at=(floor(vu.y*18.)+vu.x)/18.,wr=smoothstep(0.,.004,WR-at);
  float rd=smoothstep(0.,.06,RD*1.6-vu.x*.35-vu.y-.02);
  vec3 sc=mix(vec3(.992,.982,.945),vec3(.12,.16,.3),t.b);sc=mix(sc,vec3(.07,.2,.72),t.r*wr);sc=mix(sc,vec3(.9,.1,.13),t.g*(vu.x<.14?1.:rd));
  vec3 c=vc*(1.-.2*t.b*torn),N=normalize(vn);if(!gl_FrontFacing){N=-N;c=mix(c,vec3(1.,.98,.93),.62);}
  c=mix(c,sc,vs.y);c=mix(c,vec3(1.,.985,.95),torn*.75*smoothstep(lim-.09,lim-.02,e));
  float l=dot(N,normalize(vec3(-.35,.75,.65))),lit=mix(.52,1.1,smoothstep(-.35,.95,l));lit=mix(lit,1.,vs.y);
  float sp=pow(max(0.,dot(N,normalize(vec3(-.2,.4,1.)))),18.)*.1;
  o=vec4(c*lit*mix(TINT,vec3(1),max(lit*.75,vs.y*.93))+sp*(1.-vs.y)+FL*.5,al);}`];

/* ---------- the written page: R blue ink, G red ink, B print and rules ---------- */
const TW = 1152, TH = 1536;
let opened = calm ? 1 : 0, ready = false;
function drawSheet(written) {
  const c = document.createElement('canvas'); c.width = TW; c.height = TH; const g = c.getContext('2d'), L = TH / 18;
  g.fillStyle = '#000'; g.fillRect(0, 0, TW, TH); g.globalCompositeOperation = 'lighter';
  g.fillStyle = 'rgb(0,0,62)'; for (let i = 2; i < 18; i++) g.fillRect(0, i * L, TW, 3);
  g.fillStyle = 'rgb(0,90,0)'; g.fillRect(150, 0, 4, TH);
  if (written) writeOn(g, L);
  gl.bindTexture(gl.TEXTURE_2D, page); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4);
}
function writeOn(g, L) {
  const print = (s, l, size, w) => { g.fillStyle = '#00f'; g.font = `${w} ${size}px "Anek Bangla", sans-serif`; g.fillText(s, 180, l * L - 22); };
  const hand = (s, x, l, size = 62, ink = '#f00') => { g.fillStyle = ink; g.font = `500 ${size}px "Atma", "Anek Bangla", cursive`; g.fillText(s, x, l * L - 16); };
  const T = LANG.now.sheet;
  print(T.title, 1.75, 40, 500); T.ask.forEach((s, i) => print(s, 3 + i, 50, 700));
  T.earth.forEach((s, i) => hand(s, 190, 6 + i)); T.moon.forEach((s, i) => hand(s, 190, 9 + i)); hand(T.end, 190, 12);
  g.strokeStyle = '#0f0'; g.lineCap = g.lineJoin = 'round'; g.lineWidth = 15;
  for (const y of [6.7, 9.7]) { g.beginPath(); g.moveTo(985, y * L - 40); g.lineTo(1018, y * L); g.lineTo(1100, y * L - 112); g.stroke(); }
  g.lineWidth = 8; g.beginPath(); g.ellipse(576, 11.72 * L, 396, 64, -0.02, 0.2, 6.75); g.stroke();
  hand(T.praise, 190, 14.1, 58, '#0f0'); hand(T.pass, 420, 16.7, 150, '#0f0');
  g.lineWidth = 12; g.beginPath(); for (let i = 0; i <= 5; i++) { const a = -PI / 2 + (i * 4 * PI) / 5; g.lineTo(860 + cos(a) * 110, 15.9 * L + sin(a) * 110); } g.stroke();
}

/* ---------- buffers: pos3 normal3 roll colour3 size stretch torn tex ---------- */
const F = 14, data = new Float32Array(N * F), vel = new Float32Array(N * 3), tum = new Float32Array(N), held = new Uint8Array(N), nrm = new Float32Array(N * 3);
function target(wrap) {
  const tex = gl.createTexture(), fbo = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, tex);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, wrap], [gl.TEXTURE_WRAP_T, wrap]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  return { tex, fbo, w: 0, h: 0 };
}
function paint(t, w, h, p) {
  if (t.w !== w || t.h !== h) {
    gl.bindTexture(gl.TEXTURE_2D, t.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, t.fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t.tex, 0); t.w = w; t.h = h;
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, t.fbo); gl.viewport(0, 0, w, h); gl.disable(gl.DEPTH_TEST); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE); gl.useProgram(p.p); gl.bindVertexArray(empty);
  gl.uniform2f(p.u.R ?? null, w, h); gl.uniform1f(p.u.T ?? null, calm ? 4 : S.t); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
}
function buffers() {
  vao = gl.createVertexArray(); empty = gl.createVertexArray(); inst = gl.createBuffer(); page = gl.createTexture(); field = target(gl.CLAMP_TO_EDGE); noise = target(gl.MIRRORED_REPEAT);
  gl.bindVertexArray(vao);
  const attr = (l, n, stride, off, div) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, stride, off); gl.vertexAttribDivisor(l, div); };
  const fixed = (arr) => { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STATIC_DRAW); };
  const q = [], u = []; for (let i = 0; i < 4; i++) q.push(i / 3 - 0.5, -0.5, i / 3 - 0.5, 0.5);
  for (let i = 0; i < N; i++) u.push(((i % COLS) + 0.5) / COLS, (floor(i / COLS) + 0.5) / ROWS, seed[i]);
  fixed(q); attr(0, 2, 0, 0, 0); fixed(u); attr(5, 3, 0, 0, 1);
  gl.bindBuffer(gl.ARRAY_BUFFER, inst); gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
  attr(1, 3, F * 4, 0, 1); attr(2, 4, F * 4, 12, 1); attr(3, 3, F * 4, 28, 1); attr(4, 4, F * 4, 40, 1);
}
let dpr = 1;
/* The canvas is as tall as the screen without the phone's address bar, so the bar sliding away changes nothing here. */
function resize() {
  S.vw = canvas.clientWidth || innerWidth; S.vh = canvas.clientHeight || innerHeight; S.W = (10 * S.vw) / S.vh; dpr = min(devicePixelRatio || 1, small ? 2 : 1.5) * S.q;
  const w = floor(S.vw * dpr), h = floor(S.vh * dpr); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
}
addEventListener('resize', resize); resize();

/* ---------- pointer and comb ---------- */
const move = (cx, cy) => { S.ptr.x = (cx / S.vw - 0.5) * S.W; S.ptr.y = (0.5 - cy / S.vh) * 10; S.ptr.at = performance.now(); };
addEventListener('pointermove', (e) => move(e.clientX, e.clientY), { passive: true });
addEventListener('touchmove', (e) => move(e.touches[0].clientX, e.touches[0].clientY), { passive: true });

function driveComb(now, dt) {
  const c = S.comb, auto = !calm && now - S.ptr.at > 2600, w = wide(), cx = w ? S.W * 0.2 : 0; let tx = S.ptr.x, ty = S.ptr.y + 0.2;
  if (auto && S.s < 0.5) { const k = S.t; tx = cx + cos(k * 0.9) * (w ? 3.4 : 1.6); ty = (w ? 0.2 : -1.6) + sin(k * 1.3) * 2.4; }
  else if (auto) {
    const k = S.t % 8, u = (k - 1.8) / 6.2;
    if (k < 1.8) { tx = cx + (w ? S.W * 0.18 : 1.3) + sin(k * 19) * 0.8; ty = w ? 0.6 : -0.6; }
    else { tx = cx + cos(u * TAU) * (w ? 3.6 : 1.4) - 0.6; ty = -2.4 + cos(u * TAU * 2) * 0.7 + (u > 0.75 ? (u - 0.75) * 9 : 0); }
  }
  const px = c.x, py = c.y, g = min(1, dt * (auto ? 7 : 16)); c.x += (tx - c.x) * g; c.y += (ty - c.y) * g; c.vx = (c.x - px) / dt;
  c.rot += (clamp(c.vx * -1.4, -26, 26) - c.rot) * min(1, dt * 9);
  S.charge = clamp(S.charge + min(Math.hypot(c.vx, (c.y - py) / dt), 24) * dt * 0.085 - dt * (0.05 + S.charge * 0.14));
}

/* ---------- simulation ---------- */
/* On a slow processor each scrap's target is worked out every second frame; the springs still move it in every frame. */
const G = 16, goal = new Float32Array(N * G); let busy = false, odd = 0, pair = null;
function step(now, dt) {
  const t = calm ? 3 : S.t; let f = S.f, A = SHAPES[S.a], B = SHAPES[S.b] || A;
  if (S.intro < 1) { A = Sheet; B = Eight; f = S.intro; }
  if (A === B) f = 0;
  A.pre(t, dt); if (f > 0) B.pre(t, dt);
  const heap = S.s > 0.5, combOn = S.s < 1.6 && S.intro >= 1 && !calm, cx = S.comb.x, cy = S.comb.y, reach = (heap ? 3.3 : 1.7) * sqrt(S.charge), cap = (heap ? 1000 : 420) * K;
  const k2 = min(1, dt * 7), breeze = S.s >= 1.6 && S.s < 5.6 && now - S.ptr.at < 900; let stuck = 0;
  const key = f > 0 ? A.name + B.name : A.name, keep = busy && pair === key; pair = busy ? key : null; odd ^= 1;
  for (let i = 0; i < N; i++) {
    const j = i * F, i3 = i * 3, m = i * G;
    let x, y, z, nx, ny, nz, sz, st, to, te, ro, r, g, b, fi = 0, snap = false;
    if (keep && (i & 1) === odd && goal[m + 15] === 0) {
      x = goal[m]; y = goal[m + 1]; z = goal[m + 2]; nx = goal[m + 3]; ny = goal[m + 4]; nz = goal[m + 5]; sz = goal[m + 6]; st = goal[m + 7]; to = goal[m + 8]; te = goal[m + 9]; ro = goal[m + 10]; r = goal[m + 11]; g = goal[m + 12]; b = goal[m + 13]; fi = goal[m + 14];
    } else {
    SNAP = false; STR = 1; TORN = 1; TEX = 0; A.at(i); let c = A.col;
    x = X; y = Y; z = Z; nx = NX; ny = NY; nz = NZ; sz = SIZE; st = STR; to = TORN; te = TEX; ro = ROLL; snap = SNAP; r = c[i3]; g = c[i3 + 1]; b = c[i3 + 2];
    if (f > 0 && (fi = ease(clamp(f * 1.75 - seed[i] * 0.75))) > 0) {
      SNAP = false; STR = 1; TORN = 1; TEX = 0; B.at(i); const e = 1 - fi; c = B.col;
      x = x * e + X * fi; y = y * e + Y * fi; z = z * e + Z * fi; nx = nx * e + NX * fi; ny = ny * e + NY * fi; nz = nz * e + NZ * fi;
      sz = sz * e + SIZE * fi; st = st * e + STR * fi; to = to * e + TORN * fi; te = te * e + TEX * fi; ro = ro * e + ROLL * fi;
      r = r * e + c[i3] * fi; g = g * e + c[i3 + 1] * fi; b = b * e + c[i3 + 2] * fi; snap = fi > 0.98 && SNAP;
      if (fi < 1 && !calm) {
        const w = sin(fi * PI), p = seed2[i] * TAU;
        x += (sin(p + y * 0.5) * 1.3 + sin(t * 1.7 + p)) * w; y += (cos(p * 2 + x * 0.4) * 1.1 + seed3[i] * 0.8) * w; z += (seed3[i] * 5.5 - 1) * w; to = max(to, w);
      }
    }
    if (busy) { goal[m] = x; goal[m + 1] = y; goal[m + 2] = z; goal[m + 3] = nx; goal[m + 4] = ny; goal[m + 5] = nz; goal[m + 6] = sz; goal[m + 7] = st; goal[m + 8] = to; goal[m + 9] = te; goal[m + 10] = ro; goal[m + 11] = r; goal[m + 12] = g; goal[m + 13] = b; goal[m + 14] = fi; goal[m + 15] = snap ? 1 : 0; }
    }
    let px = data[j], py = data[j + 1], pz = data[j + 2], vx = vel[i3], vy = vel[i3 + 1], vz = vel[i3 + 2], free = true;
    if (combOn && !held[i] && stuck < cap && S.charge > 0.18 + seed2[i] * 0.45) {
      const dx = px - cx, dy = py - cy + 0.4, rr = reach * (0.5 + seed3[i] * 0.7); if (dx * dx + dy * dy < rr * rr && random() < dt * (heap ? 5 : 9)) held[i] = 1;
    }
    if (held[i] && (!combOn || S.charge < 0.1 + seed2[i] * 0.32)) held[i] = 0;
    if (held[i]) {
      stuck++; free = false; const w = heap ? 1 : 0.8;
      const u = seed[i] * 2 - 1, tuft = (1 - u * u * 0.75) * (0.55 + 0.45 * sin(u * 8 + 1)) + 0.12;
      x = cx + u * 1.15 * w + sin(t * 7 + seed2[i] * 30) * 0.05; y = cy - 0.4 - (seed3[i] + seed2[i] * 0.4) * tuft * 1.5 * w; z = 0.4 + (seed2[i] - 0.5) * 0.9;
      vx += ((x - px) * 120 - vx * 15) * dt; vy += ((y - py) * 120 - vy * 15) * dt; vz += ((z - pz) * 120 - vz * 15) * dt;
    } else if (!calm && ((B === Pile && fi > 0.5) || (A === Pile && fi < 0.02))) {
      free = false; vx += ((x - px) * 3 - vx * 1.6 + (py > y + 0.3 ? sin(t * 5 + seed[i] * 40) * 5 : 0)) * dt; vz += ((z - pz) * 5 - vz * 2) * dt; vy += (-17 - vy * 1.5) * dt;
      if (py + vy * dt <= y) { py = y; vy = vy < -2.5 ? -vy * 0.22 : 0; vx *= 0.6; }
    } else if (snap && (fi === 0 || abs(y - py) > 2.5)) { free = false; px = x; py = y; pz = z; vx = vy = vz = 0; }
    if (free) {
      const k = calm ? 160 : 34 + seed3[i] * 34, d = 2 * sqrt(k) * (calm ? 1 : 0.78);
      if (breeze) { const dx = px - S.ptr.x, dy = py - S.ptr.y, d2 = dx * dx + dy * dy; if (d2 < 1.2) { const p = 1.2 - d2; x += dx * p; y += dy * p; z += p * 0.8 * seed[i]; } }
      vx += ((x - px) * k - vx * d) * dt; vy += ((y - py) * k - vy * d) * dt; vz += ((z - pz) * k - vz * d) * dt;
    }
    data[j] = px + vx * dt; data[j + 1] = py + vy * dt; data[j + 2] = min(11, pz + vz * dt); vel[i3] = vx; vel[i3 + 1] = vy; vel[i3 + 2] = vz;
    const sp = snap || calm ? 0 : min(1.5, sqrt(vx * vx + vy * vy + vz * vz) * 0.16), w = sp < 0.05 ? 0 : sp, q = (tum[i] += sp * dt * 9) + seed[i] * 20;
    nrm[i3] += (nx - nrm[i3]) * k2; nrm[i3 + 1] += (ny - nrm[i3 + 1]) * k2; nrm[i3 + 2] += (nz - nrm[i3 + 2]) * k2;
    data[j + 3] = nrm[i3] + w * sin(q); data[j + 4] = nrm[i3 + 1] + w * cos(q * 1.3); data[j + 5] = nrm[i3 + 2] + w * sin(q * 0.7) * 0.9 + 1e-3;
    data[j + 6] += (ro - data[j + 6]) * k2; data[j + 7] += (r - data[j + 7]) * k2; data[j + 8] += (g - data[j + 8]) * k2; data[j + 9] += (b - data[j + 9]) * k2;
    data[j + 10] += (sz - data[j + 10]) * k2; data[j + 11] += (st - data[j + 11]) * k2; data[j + 12] += (to - data[j + 12]) * k2; data[j + 13] += (te - data[j + 13]) * k2;
  }
  S.stuck = stuck;
}

const glowAt = (k) => { const o = SHAPES[k].o; return o ? [o[0] / S.W + 0.5, o[1] / 10 + 0.5] : k === 5 ? [0.5, 0.12] : [0.6, 0.15]; };
function draw() {
  const a = SKY[S.a], b = SKY[S.b] || a, u = skyP.u, p = papP.u, m = S.f;
  paint(field, max(1, floor(S.vw / 6)), max(1, floor(S.vh / 6)), fieldP); gl.viewport(0, 0, canvas.width, canvas.height); gl.disable(gl.DEPTH_TEST); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE); gl.useProgram(skyP.p);
  gl.uniform1i(u.FT, 0); gl.uniform1i(u.NT, 1); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, noise.tex); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, field.tex);
  gl.uniform2f(u.R, canvas.width, canvas.height); gl.uniform1f(u.D, dpr); gl.uniform1f(u.T, calm ? 4 : S.t); gl.uniform1f(u.E, m > 0 ? S.edge : 2); gl.uniform1f(u.FL, S.flash); gl.uniform2f(u.ST, a.stars || 0, b.stars || 0);
  [a, b].forEach((s, i) => { gl.uniform3fv(u['A' + i], s.a); gl.uniform3fv(u['B' + i], s.b); gl.uniform3fv(u['C' + i], s.c); gl.uniform3fv(u['G' + i], s.g); gl.uniform4f(u['P' + i], ...glowAt(i ? min(S.b, 7) : S.a), s.r, s.i); });
  gl.bindVertexArray(empty); gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.enable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE); gl.useProgram(papP.p); gl.uniform1i(p.TX, 0); gl.uniform1i(p.NT, 1); gl.bindTexture(gl.TEXTURE_2D, page);
  gl.uniform1f(p.W, S.W); gl.uniform2f(p.CELL, 1 / COLS, 1 / ROWS); gl.uniform1f(p.WR, S.s < 1 ? opened : S.write); gl.uniform1f(p.RD, S.red); gl.uniform1f(p.FL, S.flash);
  gl.uniform3f(p.TINT, ...[0, 1, 2].map((i) => 0.55 + 0.3 * ((a.a[i] + a.b[i]) * (1 - m) + (b.a[i] + b.b[i]) * m)));
  gl.frontFace(gl.CW); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, inst); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 8, N);
}

let last = 0, hold = 0, slow = 0, late = 0, frames = 0;
function advance(now, dt) {
  S.t += dt;
  if (S.intro < 1 && ready) { hold += dt; opened = clamp(hold / 1.1); if (hold > 1.35) S.intro = min(1, S.intro + dt / 1.5); }
  const g = min(1, dt * 3), k = calm ? 0 : 1; S.ptr.px += (k * clamp(S.ptr.x / (S.W / 2), -1, 1) - S.ptr.px) * g; S.ptr.py += (k * clamp(S.ptr.y / 5, -1, 1) - S.ptr.py) * g;
  S.flash = max(0, S.flash - dt * 3.2); driveComb(now, dt); S.onframe?.(now, dt);
}
function frame(now) {
  requestAnimationFrame(frame);
  const raw = (now - last) / 1000; last = now; const dt = clamp(raw, 0.001, 1 / 30); advance(now, dt);
  if (S.paused) return;
  step(now, dt); draw();
  // A slow GPU gets fewer pixels, never a slower animation. Frames late because of the processor would only get blurry for nothing.
  if (++frames > 20 && raw < 0.25) {
    const work = performance.now() - now; if (!busy) { late = max(0, late + (work > 7 ? 1 : -0.5)); busy = late > 20; }
    slow = max(0, slow + (raw > 0.026 && work < raw * 500 ? 1 : -0.5)); if (slow > 24 && S.q > 0.55) { S.q -= 0.2; slow = 0; resize(); }
  }
}
let booted = false, lettersIn = false;
S.fontsReady = () => { lettersIn = true; if (booted) { Eight.init(); drawSheet(true); ready = true; } };
S.relang = () => { if (ready) S.fontsReady(); };
S.start = async () => {
  await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));
  gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' });
  if (!gl) { S.ok = false; return; }
  const jobs = [program(FULL, SKIES), program(FULL, FIELD), program(FULL, GRAIN), program(...PAPER)]; await rest();
  for (const s of SHAPES) { if (s !== Eight || calm) s.init(); s.pre(0, 0.016); await rest(); }
  [skyP, fieldP, noiseP, papP] = [await built(jobs[0]), await built(jobs[1]), await built(jobs[2]), await built(jobs[3])];
  buffers(); paint(noise, 512, 512, noiseP); drawSheet(false); resize(); await rest();
  const first = calm ? Eight : Sheet;
  for (let i = 0; i < N; i++) { STR = TORN = 1; TEX = 0; first.at(i); const c = first.col, k = i * 3; data.set([X, Y, Z, NX, NY, NZ, ROLL, c[k], c[k + 1], c[k + 2], SIZE, STR, TORN, TEX], i * F); nrm.set([NX, NY, NZ], k); }
  step(performance.now(), 0.016); draw(); document.documentElement.classList.add('live'); last = performance.now(); requestAnimationFrame(frame);
  booted = true; if (lettersIn) { await rest(); S.fontsReady(); }
};
})();
