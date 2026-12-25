// Turns a copy of the landing page's scene.js into the film's engine: more scraps, a real camera, new tears and hooks for the shots.
const PATCHES = [
  ['const COLS = small ? 48 : 60, ROWS = small ? 64 : 80', 'const COLS = 90, ROWS = 120'],
  ['dpr = min(devicePixelRatio || 1, small ? 2 : 1.5) * S.q', 'dpr = devicePixelRatio || 1'],
  ['step(now, dt); draw();', 'step(now, dt); if (!S.mute) draw();'],
  ['driveComb(now, dt); S.onframe', 'S.onframe'],

  ['function place(x, wideScale, tallY, tallScale, tallMax = 0.8) {', 'function place(x, wideScale, tallY, tallScale, tallMax = 0.8) {\n  const put = S.pos?.[S.cur]; if (put) return put;'],
  ['A.pre(t, dt); if (f > 0) B.pre(t, dt);', 'S.cur = A.name; A.pre(t, dt); if (f > 0) { S.cur = B.name; B.pre(t, dt); }'],
  ["'abcdefgh'[i]", "'abcdefghij'[i]"],
  ['fi = ease(clamp(f * 1.75 - seed[i] * 0.75))', 'fi = ease(clamp(f * 1.75 - (S.st ? S.st[i] : seed[i]) * 0.75))'],

  // the numeral
  ['this.r = turn(-0.22 + sin(t * 0.55) * 0.16 + S.ptr.px * 0.22, 0.06 + cos(t * 0.43) * 0.05 - S.ptr.py * 0.12);',
    'const w = S.sway ?? 1; this.r = turn((-0.22 + sin(t * 0.55) * 0.16) * w + S.spin, (0.06 + cos(t * 0.43) * 0.05) * w); this.r(...(S.eyelet || [0.02, -1.76]).map((v) => v * s), 0); S.hole = [X + x, Y + y - 0.25, Z];'],

  // the heap
  ['SIZE = 0.2 * big * (0.7 + seed2[i] * 0.8)', 'SIZE = 0.29 * big * (0.7 + seed2[i] * 0.8)'],
  ['this.x = wide() ? S.W * 0.1 : 0;', 'this.x = wide() ? S.W * 0.1 : 0; if (S.heap) [this.x, this.n] = S.heap;'],
  ['const w = heap ? 1 : 0.8;', 'const w = S.tuft ?? (heap ? 1 : 0.8);'],

  // the globe: turned by the film, no satellite
  ['this.spin = turn(-1.35 + t * 0.12, 0.3);', 'this.spin = turn(...(S.globe || [-1.35 + t * 0.12, 0.3]));'],
  ['const k = rank[i], o = this.o, q = o[2];\n    if (k < this.n) {\n      const p = this.p', 'let k = rank[i]; const o = this.o, q = o[2], spare = k >= this.n; if (spare) k -= this.n;\n    if (k < this.n) {\n      const p = this.p'],
  ['SIZE = 0.235 * q * big; ROLL = seed2[i] * 6; return;', 'SIZE = spare ? 0 : 0.235 * q * big; ROLL = seed2[i] * 6; return;'],

  // the pie: every slice has its own pull, and the third one can fly at the camera
  ['S.pull[c] += ((S.pullTo === c ? 1 : 0) - S.pull[c]) * min(1, dt * 6);', 'S.pull[c] += ((S.pulls ? S.pulls[c] : 0) - S.pull[c]) * min(1, dt * 6);'],
  ['-0.72 + cos(t * 0.4) * 0.05', '(S.pitch ?? -0.72) + cos(t * 0.4) * 0.03'],
  ['SIZE = (w ? 0.27 : 0.185) * q * big;', 'let grow = 1; if (c === 2 && S.fling > 0) { const e = S.fling, mx = this.o[0] + sin(m) * 2.6 * q, my = this.o[1] + cos(m) * 2.6 * q; grow = 1 + e * 1.6; X = (X - mx) * grow + mx * (1 - e); Y = (Y - my) * grow + my * (1 - e); Z = Z * (1 - e * 0.8) + e * 10; }\n    SIZE = (w ? 0.27 : 0.185) * q * big * grow;'],

  // the rain has its own clock, so it can stop in the air
  ['y = (this.t * (6 + seed[i] * 3) + seed2[i] * H) % H;', 'y = ((S.rain ?? this.t) * (6 + seed[i] * 3) + seed2[i] * H) % H;'],

  // the voice can go flat
  ['Y = this.y + h + (v - 0.5) * 1.7; Z = 1.5 - v * 4;', 'const flat = S.flat ?? 1; Y = (S.waveY ?? this.y) + h + (v - 0.5) * 1.7 * flat; Z = (1.5 - v * 4) * flat;'],

  // the sheet: sharper print, written by the film
  ['S.s < 1 ? opened : S.write', 'S.write'],
  ['c.width = TW; c.height = TH; const g', 'c.width = TW * 2; c.height = TH * 2; const g'],
  ["g.fillStyle = '#000'; g.fillRect(0, 0, TW, TH);", "g.scale(2, 2); g.fillStyle = '#000'; g.fillRect(0, 0, TW, TH);"],
  ['for (let i = 2; i < 18; i++) g.fillRect(0, i * L, TW, 3);', 'if (!S.plain) for (let i = 2; i < 18; i++) g.fillRect(0, i * L, TW, 3);'],
  ['if (written) writeOn(g, L);', 'if (written) (S.page || writeOn)(g, L, TW, TH);'],
  ['ROLL = 0; TORN = 0; TEX = 1;\n', 'ROLL = 0; TORN = 0; TEX = 1; SNAP = !!S.rigid;\n'],
  ['this.r = turn(-0.16 + sin(t * 0.5) * 0.04 + S.ptr.px * 0.14, -0.05 - S.ptr.py * 0.08);', 'this.r = turn(...(S.lean || [-0.16, -0.05]));'],

  ['wr=smoothstep(0.,.004,WR-at)', 'wr=smoothstep(0.,.0012,WR-at)'],

  // two paper words
  ['const SHAPES = [Eight, Pile, Earth, Pie, Cloud, Wave, Sheet, Kite];', `const paperWord = (text, lo, hi, wet) => ({
  init() {
    this.pts = glyphPoints(text); this.n = wet ? floor(N * 0.86) : N; const a = hex(lo), b = hex(hi);
    this.col = painter((i) => rank[i] >= this.n ? hex('#d8f4ff') : mix3(a, b, clamp((this.pts[i % this.pts.length][1] + 1.6) / 3.2)));
  },
  pre(t, dt) { const [x, y, s] = place(0, 1, 0, 0.1); this.o = [x, y, s]; this.r = turn(sin(t * 0.5) * 0.07, 0.05); if (wet) { Cloud.pre(t, dt); Cloud.o = [x, y + 1, s * 1.1]; } },
  at(i) {
    if (rank[i] >= this.n) { const c = Cloud.n; Cloud.n = this.n; Cloud.at(i); Cloud.n = c; return; }
    const q = this.pts[i % this.pts.length], o = this.o; this.r(q[3] + (seed[i] - 0.5) * 0.5, q[4] + (seed2[i] - 0.5) * 0.5, 1); NX = X; NY = Y; NZ = Z;
    this.r(q[0] * o[2], q[1] * o[2], q[2] * o[2] * 0.6 * (i % 6 ? 1 : -0.5) + seed3[i] * 0.06); X += o[0]; Y += o[1];
    SIZE = 0.13 * o[2] * big * (0.8 + seed[i] * 0.5); ROLL = seed2[i] * 6;
  },
});
const SHAPES = [Eight, Pile, Earth, Pie, Cloud, Wave, Sheet, Kite, paperWord('clouds', '#8fb0b8', '#ffffff', false), paperWord('মেঘ', '#7fa3ad', '#ffffff', true)];
S.scraps = { N, COLS, ROWS, seed };`],

  // skies 8 to 12: cloud, rain, a dull grey world, calm paper, the red of the pass
  ['].map((s) => ({ ...s, a: hex(s.a)', `  { a: '#8fa3ad', b: '#cddcdc', c: '#5d7f86', g: '#ffffff', r: 0.5, i: 0.3 }, { a: '#12343d', b: '#2f6670', c: '#9fc4b4', g: '#d8efe0', r: 0.6, i: 0.35 },
  { a: '#4f5a67', b: '#8d97a0', c: '#c4c3bd', g: '#e2e0d9', r: 0.6, i: 0.5 }, { a: '#efe0bd', b: '#f8f0de', c: '#fffaf0', g: '#ffffff', r: 0.6, i: 0.6 },
  { a: '#b80f33', b: '#ee2f1d', c: '#ff8a3d', g: '#ffb978', r: 0.62, i: 0.75 },
].map((s) => ({ ...s, a: hex(s.a)`],
  ['const a = SKY[S.a], b = SKY[S.b] || a, u = skyP.u, p = papP.u, m = S.f;', 'const a = SKY[S.skyA ?? S.a], b = SKY[S.skyB ?? S.skyA ?? S.b] || a, u = skyP.u, p = papP.u, m = S.mix ?? 0; gl.useProgram(skyP.p); gl.uniform4f(u.HO, ...(S.gap || [0, 0, 0, 0]));'],
  ['m > 0 ? S.edge : 2', 'S.edge'],
  ['glowAt(i ? min(S.b, 7) : S.a)', 'S.light || glowAt(i ? S.b : S.a)'],

  // tears in the sky: 1 a hole, 2 along an upright line, 3 along a level line, 4 round like a clock hand
  ['uniform float T,E,FL,D;', 'uniform float T,E,FL,D;uniform vec4 HO;'],
  ['x=px.x,d=(1.-E)*R.y/D-px.y,fib=0.;', `x=px.x,d=(1.-E)*R.y/D-px.y,fib=0.;
  if(HO.w>3.5){vec2 v=px-HO.xy;float a=atan(v.x,v.y),r=length(v);a=a<0.?a+6.28318:a;x=r;d=HO.z<=0.?-999.:HO.z>=6.283?999.:a<HO.z?min(a,HO.z-a)*r:-min(a-HO.z,6.28318-a)*r;}
  else if(HO.w>2.5){d=HO.z<=0.?-999.:HO.z-abs(px.y-HO.y);}
  else if(HO.w>1.5){float down=HO.y*1.7-(1.-uv.y)*.7;x=px.y;d=down<=0.?-999.:HO.z*clamp(down,0.,1.)-abs(px.x-HO.x-(n(vec2(px.y*.006,40.))-.5)*60.);}
  else if(HO.w>.5){x=abs(atan(px.y-HO.y,px.x-HO.x))*160.;d=HO.z<=0.?-999.:HO.z-length(px-HO.xy);}`],

  // the camera
  ['uniform float W;uniform vec2 CELL;', 'uniform float W;uniform vec2 CELL;uniform vec4 CM;'],
  ['+m*bend*(q.x*q.x-.08)*iS.x;', '+m*bend*(q.x*q.x-.08)*iS.x;p.xy=mat2(cos(CM.w),sin(CM.w),-sin(CM.w),cos(CM.w))*(p.xy-CM.xy);p.z+=CM.z;'],
  ['gl.uniform1f(p.W, S.W);', 'gl.uniform1f(p.W, S.W); gl.uniform4f(p.CM, ...(S.cam || [0, 0, 0, 0]));'],

  ['S.relang = () =>', `S.redraw = () => drawSheet(true);
S.move = (dx, dy, dz) => { for (let i = 0; i < N; i++) { data[i * F] += dx; data[i * F + 1] += dy; data[i * F + 2] += dz; } };
S.scatter = (wide, up, tall, fall, grow) => { for (let i = 0; i < N; i++) { data[i * F] = (seed[(i * 13 + 5) % N] - 0.5) * wide; data[i * F + 1] = up + seed2[(i * 11 + 3) % N] * tall; data[i * F + 2] = (seed[(i * 17 + 9) % N] - 0.5) * 3; vel[i * 3] = 0; vel[i * 3 + 1] = -fall * (0.45 + 1.1 * seed[(i * 7 + 1) % N]); vel[i * 3 + 2] = 0; if (grow) data[i * F + 10] = 0; } };
S.reset = () => { S.t = 0; S.settle(); };
S.settle = () => {
  vel.fill(0); tum.fill(0); held.fill(0); const s = SHAPES[S.a]; S.cur = s.name; s.pre(0, 0.016);
  for (let i = 0; i < N; i++) { STR = TORN = 1; TEX = 0; s.at(i); const c = s.col, k = i * 3; data.set([X, Y, Z, NX, NY, NZ, ROLL, c[k], c[k + 1], c[k + 2], SIZE, STR, TORN, TEX], i * F); nrm.set([NX, NY, NZ], k); }
};
S.relang = () =>`],
];

export function patchScene(source) {
  let s = source.replace(/\r\n/g, '\n');
  for (const [find, put] of PATCHES) {
    const n = s.split(find).length - 1;
    if (n !== 1) throw new Error(`scene.js changed: ${n} matches for "${find}"`);
    s = s.replace(find, () => put);
  }
  return s;
}
