// Jointed SVG paper puppets moved by springs, used by the landing page and by the app (src/components/Character.tsx).
// Units: feet at y 0, a child is about 245 tall, Didi about 275.
window.Puppet = (() => {
const NS = 'http://www.w3.org/2000/svg', TAU = Math.PI * 2, { sin, cos, abs, hypot, min, max, atan2, sqrt, random } = Math;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x)), lerp = (a, b, t) => a + (b - a) * t, f = (x) => x.toFixed(1);
const PAPER = '#fffaf0', LINE = '#2a1712', HAIR = '#241712', SHINE = '#57392c';
let ids = 0;

/* Every body shape is drawn three times: hard shadow, white paper rim, colour. */
function mk(parent, tag, attrs = {}, rim = true) {
  const els = parent.els.map((p, i) => {
    if (!p || (i < 2 && !rim)) return null;
    const el = document.createElementNS(NS, tag), a = { ...attrs };
    if (i < 2 && tag !== 'g') {
      const ink = i ? PAPER : '#2a0a12'; if (a.fill !== 'none') a.fill = ink;
      if (i) { a.stroke = ink; a['stroke-width'] = +(attrs.stroke ? attrs['stroke-width'] : 0) + 8; a['stroke-linejoin'] = 'round'; } else if (a.stroke) a.stroke = ink;
      delete a.opacity;
    }
    for (const k in a) el.setAttribute(k, a[k]); p.append(el); return el;
  });
  const had = {}; return { els, set(k, v) { if (had[k] !== v) { had[k] = v; for (const e of els) e?.setAttribute(k, v); } return this; } };
}
const line = (color, w) => ({ fill: 'none', stroke: color, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });

function limb(sx, sy, hx, hy, a, b, bend) {
  let dx = hx - sx, dy = hy - sy, d = hypot(dx, dy) || 1; const m = (a + b) * 0.985;
  if (d > m) { hx = sx + (dx * m) / d; hy = sy + (dy * m) / d; dx = hx - sx; dy = hy - sy; d = m; }
  const p = (a * a - b * b + d * d) / (2 * d), q = sqrt(max(0, a * a - p * p)) * bend, ex = sx + (dx / d) * p - (dy / d) * q, ey = sy + (dy / d) * p + (dx / d) * q;
  return { hx, hy, ex, ey, cx: 2 * ex - (sx + hx) / 2, cy: 2 * ey - (sy + hy) / 2 };
}
const curve = (sx, sy, l, t = 1) => {
  if (t === 1) return `M${f(sx)} ${f(sy)}Q${f(l.cx)} ${f(l.cy)} ${f(l.hx)} ${f(l.hy)}`;
  const ax = lerp(sx, l.cx, t), ay = lerp(sy, l.cy, t), bx = lerp(l.cx, l.hx, t), by = lerp(l.cy, l.hy, t); return `M${f(sx)} ${f(sy)}Q${f(ax)} ${f(ay)} ${f(lerp(ax, bx, t))} ${f(lerp(ay, by, t))}`;
};

/* top/bot: eyelids, by/ba/bd: brow height, worry tilt, one brow up, w/o/s: mouth width, opening, smile. */
const FACE = {
  calm: { top: -12, bot: 11, by: 0, ba: 0, bd: 0, w: 8, o: 0, s: 3, mx: 0, pu: 1, bl: 0.25, tg: 0, wk: 0, dz: 0, sw: 0 },
  curious: { top: -13.5, bot: 12, by: -4, bd: 5, w: 6, o: 2, s: 1 },
  think: { top: -8, bot: 9, by: -1, ba: 4, bd: 9, w: 6, s: -2, mx: 4 },
  smile: { top: -12, bot: 8.5, by: -3, w: 12, o: 3.5, s: 6, bl: 0.7 },
  joy: { top: -7, bot: -7, by: -6, w: 14, o: 12, s: 6, bl: 1 },
  wow: { top: -16, bot: 14, by: -11, w: 7, o: 13, s: -2, pu: 0.72 },
  scared: { top: -16, bot: 14, by: -8, ba: -16, w: 13, o: 7, s: -6, pu: 0.5, bl: 0, sw: 1 },
  cheeky: { top: -11, bot: 8, by: -4, bd: 4, w: 11, o: 5, s: 5, tg: 1, wk: 1, bl: 0.8 },
  dizzy: { top: -14, bot: 13, by: -5, ba: -8, w: 10, o: 4, s: -3, dz: 1, bl: 0.5 },
};
const SOFT = { top: [520, 34], bot: [520, 34], lx: [130, 20], ly: [130, 20], gx: [420, 34], gy: [420, 34], ho: [150, 11], flip: [190, 11], umb: [70, 8], lean: [90, 13], tilt: [110, 13], sk: [60, 7], st: [70, 12], lxh: [120, 15], lyh: [120, 15], rxh: [120, 15], ryh: [120, 15] };

function make(svg, kind, calm) {
  const girl = kind !== 'boy' && kind !== 'pal', kite = kind === 'kite', didi = kind === 'didi', tall = didi ? 30 : 0, skin = girl ? '#d39a68' : '#bd8153', dark = girl ? '#b0764a' : '#995f3a', id = 'pup' + ids++;
  svg.textContent = ''; const root = { els: [0, 1, 2].map((i) => { const g = document.createElementNS(NS, 'g'); if (!i) { g.setAttribute('opacity', '.2'); g.setAttribute('transform', 'translate(10 9)'); } svg.append(g); return g; }) };
  const all = mk(root, 'g'), fill = (p, d, c, rim, extra) => mk(p, 'path', { d, fill: c, ...extra }, rim);

  /* legs */
  const legs = [-1, 1].map((side) => {
    const long = mk(all, 'path', line(didi ? '#7a1f4f' : girl ? skin : '#27407f', girl ? 13 : 17)), sock = girl && !didi && mk(all, 'path', line('#fff', 13.5)), shoe = mk(all, 'g');
    if (girl) { fill(shoe, 'M-9 1C-10 -11 -3 -12 4 -10Q16 -8 17 1Z', didi ? '#8a4b2a' : '#2b1f2b'); fill(shoe, 'M-6 -9Q0 -5 7 -9', 'none', false, line('#54405a', 3)); }
    else { fill(shoe, 'M-10 1C-11 -13 -3 -14 4 -11Q18 -9 19 1Z', '#f4f1ea'); fill(shoe, 'M-10 1L19 1', 'none', false, line('#d92413', 4)); fill(shoe, 'M1 -10L5 -6M5 -10L9 -5', 'none', false, line('#8c8a96', 1.8)); }
    return { side, long, sock, shoe, lift: 0 };
  });
  const up = mk(all, 'g');

  /* what sits behind the head */
  let bag, brolly, dome, ribs, rim2;
  if (!girl) {
    bag = mk(up, 'g'); fill(bag, 'M-36 -132Q-42 -142 -24 -142L24 -142Q42 -142 36 -132L38 -92Q38 -82 26 -82L-26 -82Q-38 -82 -38 -92Z', '#c9361f');
  }
  if (kind === 'boy') {
    brolly = mk(up, 'g'); mk(brolly, 'path', { d: 'M0 20Q0 32 -8 32Q-15 32 -14 24M0 22L0 -152', ...line('#5b3b2a', 4.5) });
    dome = fill(brolly, '', '#f0b41c'); ribs = [0, 1].map(() => fill(brolly, '', '#d92413', false)); rim2 = fill(brolly, '', 'none', false, line('#8c2413', 2));
  }
  const backHair = mk(up, 'g'); fill(backHair, girl ? 'M-47 -34C-56 -100 56 -100 47 -34Q44 -14 26 -10L-26 -10Q-44 -14 -47 -34Z' : 'M-45 -40C-52 -94 52 -94 45 -40Q42 -20 28 -18L-28 -18Q-42 -20 -45 -40Z', HAIR);

  /* clothes */
  const scarf = didi && fill(up, '', '#c22a63'), fringe = didi && fill(up, '', 'none', false, { ...line('#ffd977', 3) });
  fill(up, 'M-8 -156L8 -156L9 -134L-9 -134Z', dark);
  if (didi) {
    fill(up, 'M-20 -147Q-30 -143 -28 -128L-21 -90L21 -90L28 -128Q30 -143 20 -147Q0 -130 -20 -147Z', '#ffb52e');
    fill(up, 'M-28 -128L-21 -90L-10 -90Q-18 -112 -16 -145Q-30 -143 -28 -128Z', '#ee9a17', false);
  } else if (girl) {
    fill(up, 'M-21 -146Q-29 -143 -28 -130L-22 -84Q0 -78 22 -84L28 -130Q29 -143 21 -146Q0 -134 -21 -146Z', '#fffdf8');
    fill(up, 'M-28 -130L-22 -84Q-14 -81 -9 -81Q-19 -110 -17 -144Q-29 -143 -28 -130Z', '#cfd9ee', false);
  } else {
    fill(up, 'M-22 -146Q-30 -143 -29 -130L-27 -70Q0 -62 27 -70L29 -130Q30 -143 22 -146Q0 -134 -22 -146Z', '#fffdf8');
    fill(up, 'M-29 -130L-27 -70Q-18 -66 -11 -66Q-20 -108 -17 -144Q-30 -143 -29 -130Z', '#cfd9ee', false);
    fill(up, 'M0 -132L1 -66', 'none', false, line('#c2cbe0', 1.8)); for (const y of [-116, -99, -82]) mk(up, 'circle', { cx: 0.6, cy: y, r: 2, fill: '#9aa6c4' }, false);
    fill(up, 'M9 -112h13v11q-6.500 5 -13 0Z', 'none', false, line('#c2cbe0', 1.8)); fill(up, 'M18 -116L18 -103', 'none', false, line('#1f53d6', 3));
    for (const s of [-1, 1]) fill(up, `M${s * 17} -145Q${s * 24} -118 ${s * 24} -86`, 'none', false, line('#c9361f', 7));
  }
  const skirt = girl && fill(up, '', didi ? '#ffb52e' : '#27407f'), pleats = girl && fill(up, '', 'none', false, line(didi ? '#ee9a17' : '#1a2c5e', 2.4)), hem = girl && fill(up, '', 'none', false, line(didi ? '#c22a63' : '#6f8bd6', didi ? 5 : 2.6));
  if (didi) {
    fill(up, 'M-21 -96L21 -96L22 -84L-22 -84Z', '#ffb52e', false); fill(up, 'M-12 -143Q0 -122 12 -143M0 -130L0 -104', 'none', false, line('#c22a63', 3.4)); for (const y of [-122, -113, -104]) mk(up, 'circle', { cx: 0, cy: y, r: 2.3, fill: '#fff6dc' }, false);
    fill(up, 'M-25 -146Q-12 -118 25 -92L26 -106Q6 -124 -9 -149Z', '#c22a63', false); fill(up, 'M-22 -139Q-8 -116 24 -97', 'none', false, line('#ffd977', 2));
  } else if (girl) { fill(up, 'M-23 -88Q0 -82 23 -88L23 -81Q0 -75 -23 -81Z', '#1a2c5e', false); fill(up, 'M0 -134L-6 -127L-3 -97L0 -91L4 -97L6 -127Z', '#d92413', false); }
  if (!didi) { fill(up, 'M0 -133L-18 -147Q-21 -137 -15 -126Z', '#fff', false, { stroke: '#c2cbe0', 'stroke-width': 1.5 }); fill(up, 'M0 -133L18 -147Q21 -137 15 -126Z', '#fff', false, { stroke: '#c2cbe0', 'stroke-width': 1.5 }); }

  /* two plaits with red ribbons, or the boy's tuft */
  const plaits = girl ? (didi ? [1] : [-1, 1]).map((side) => {
    const g = mk(up, 'g'), lobes = [0, 1, 2, 3, 4].map((i) => { const l = mk(g, 'g'); mk(l, 'ellipse', { rx: 9.6 - i * 0.7, ry: 8.6, fill: HAIR }); fill(l, 'M-5 -3.500Q-1 3 0 4Q1 3 5 -3.500', 'none', false, line(SHINE, 1.7)); return l; });
    const bow = mk(g, 'g'); fill(bow, 'M-3 5Q0 18 -4 21Q3 23 5 19Q4 12 3 5Z', HAIR); fill(bow, 'M0 0C-7 -11 -19 -10 -17 0C-18 9 -7 9 0 0C7 -11 19 -10 17 0C18 9 7 9 0 0Z', didi ? '#ff8a1f' : '#e3261a'); mk(bow, 'circle', { r: 4, fill: didi ? '#ffe27a' : '#a81710' }, false);
    return { side, lobes, bow, p: Array.from({ length: 7 }, (_, i) => ({ x: side * 42, y: -166 + i * 10, ox: side * 42, oy: -166 + i * 10 })) };
  }) : [];

  /* head */
  const head = mk(up, 'g'), strands = Array.from({ length: girl ? 11 : 9 }, (_, i, n = girl ? 11 : 9) => ({ a: -Math.PI + ((i + 0.9) / (n + 0.8)) * Math.PI, l: 0.65 + random() * 0.5, w: random() * TAU, el: fill(head, '', 'none', !girl, line(HAIR, girl ? 2.6 : 8)) }));
  const ears = mk(head, 'g'); for (const s of [-1, 1]) { mk(ears, 'ellipse', { cx: s * 43, cy: -37, rx: 7, ry: 9.5, fill: skin }); fill(ears, `M${s * 45} -42Q${s * 40} -38 ${s * 44} -33`, 'none', false, line(dark, 2)); if (girl) mk(ears, 'circle', { cx: s * 45, cy: -26, r: 2.8, fill: '#ffc62e' }, false); if (didi) fill(ears, `M${s * 45 - 5} -14Q${s * 45} -27 ${s * 45 + 5} -14Z`, '#ffc62e', false); }
  fill(head, 'M-42.500 -50C-44 -90 44 -90 42.500 -50C44 -28 35 -8 14 0Q0 5 -14 0C-35 -8 -44 -28 -42.500 -50Z', skin);
  const face = mk(head, 'g', {}, false), defs = document.createElementNS(NS, 'defs'); svg.append(defs);
  const clip = (n) => { const c = document.createElementNS(NS, 'clipPath'), p = document.createElementNS(NS, 'path'); c.id = id + n; c.append(p); defs.append(c); return p; };
  const plain = (p, d, c, extra) => fill(p, d, c, false, extra), dot = (p, a) => mk(p, 'circle', a, false);
  const blush = [-1, 1].map((s) => mk(face, 'ellipse', { cx: s * 28, cy: -23, rx: 8, ry: 5, fill: '#e2553f' }, false));
  const eyes = [-1, 1].map((s) => {
    const g = mk(face, 'g', { transform: `translate(${s * 17.5} -40)` }, false), white = plain(g, '', '#fff'), cp = clip('e' + s), in2 = mk(g, 'g', { 'clip-path': `url(#${id}e${s})` }, false), ball = mk(in2, 'g', {}, false);
    const iris = dot(ball, { r: 8, fill: '#6a3b1f' }), pupil = dot(ball, { r: 5, fill: '#150a08' }); dot(ball, { cx: -2.8, cy: -3.4, r: 2.7, fill: '#fff' }); dot(ball, { cx: 2.8, cy: 2.8, r: 1.3, fill: '#fff' });
    const curl = plain(g, 'M0 0C2 -2 4 1 2 3C-1 6 -6 3 -5 -2C-4 -8 5 -9 8 -2C10 6 2 11 -5 9', 'none', line(LINE, 2.2)), lash = plain(g, '', 'none', line(LINE, 3.4)), tip = girl && plain(g, '', 'none', line(LINE, 2.4)), brow = plain(face, 'M-10 2Q-1 -5 10 1', 'none', line(HAIR, girl ? 3.8 : 5.4));
    return { s, white, cp, ball, iris, pupil, curl, lash, tip, brow };
  });
  plain(face, 'M-4 -27Q0 -22.500 5 -27', 'none', line(dark, 2.8));
  const mouth = mk(face, 'g', {}, false), hole = plain(mouth, '', '#7d1a26'), mp = clip('m'), inside = mk(mouth, 'g', { 'clip-path': `url(#${id}m)` }, false), tongue = mk(inside, 'ellipse', { rx: 8, ry: 6, fill: '#ee6a72' }, false), teeth = mk(inside, 'rect', { x: -20, width: 40, height: 10, fill: '#fff' }, false), lips = plain(mouth, '', 'none', line(LINE, 2.7)), lick = mk(mouth, 'g', {}, false);
  plain(lick, 'M-5.500 0L5.500 0Q7 11 0 12Q-7 11 -5.500 0Z', '#ee6a72', { stroke: '#b8404a', 'stroke-width': 1.5 }); plain(lick, 'M0 1L0 7', 'none', line('#b8404a', 1.5));
  let specs;
  if (!girl) { specs = mk(head, 'g', {}, false); for (const s of [-1, 1]) dot(specs, { cx: s * 17.5, cy: -40, r: 16.2, fill: '#bfe6ff', 'fill-opacity': 0.14, stroke: '#2c3350', 'stroke-width': 3 }); plain(specs, 'M-2 -42Q0 -45 2 -42M-34 -43L-43 -46M34 -43L43 -46', 'none', line('#2c3350', 3)); plain(specs, 'M-26 -46L-21 -51M9 -46L14 -51', 'none', { ...line('#fff', 2.6), opacity: 0.8 }); }
  const front = mk(head, 'g');
  if (girl) { fill(front, 'M3 -87C-34 -93 -54 -66 -46 -32C-40 -50 -24 -63 4 -71Z', HAIR); fill(front, 'M1 -87C38 -93 54 -66 46 -32C42 -50 28 -64 1 -72Z', HAIR); fill(front, 'M-36 -62Q-27 -76 -10 -80M35 -63Q27 -75 14 -79', 'none', false, line(SHINE, 3)); fill(front, 'M2 -87L3 -72', 'none', false, line(dark, 2)); if (didi) { mk(head, 'circle', { cx: 0, cy: -61, r: 3, fill: '#d92413' }, false); fill(head, 'M34 -66L58 -86', 'none', true, { ...line('#2f9e6e', 6), 'stroke-linecap': 'butt' }); fill(head, 'M58 -86L64 -91', 'none', false, line('#ee6a72', 6)); } }
  else { fill(front, 'M-46 -40C-54 -84 -26 -100 -6 -94Q-2 -106 10 -104Q4 -98 8 -95C38 -98 54 -72 46 -40Q43 -52 38 -60Q32 -56 26 -66Q18 -58 8 -68Q-2 -57 -14 -67Q-24 -56 -33 -60Q-42 -53 -46 -40Z', HAIR); fill(front, 'M-34 -74Q-24 -86 -10 -86M16 -86Q28 -84 34 -74', 'none', false, line(SHINE, 3)); }
  const sweat = plain(head, 'M0 -7Q7 3 0 5Q-7 3 0 -7Z', '#8fdcff', { stroke: '#fff', 'stroke-width': 1.4 });

  /* arms last: hands may cover the face */
  const arms = [-1, 1].map((side) => {
    const g = mk(up, 'g'), edge = mk(g, 'path', line(dark, 14.6), false), skinLine = mk(g, 'path', line(skin, 12)), sleeve = mk(g, 'path', line(didi ? '#ffb52e' : '#fffdf8', 20)), cuff = mk(g, 'path', line(didi ? '#c22a63' : '#c2cbe0', didi ? 4 : 2.4), false), tool = kite && side < 0 && mk(up, 'g'), hand = mk(up, 'g'), edge2 = mk(hand, 'path', line(dark, 8), false), edge3 = mk(hand, 'circle', { r: 8.9, fill: dark }, false), fingers = mk(hand, 'path', line(skin, 5.4)), palm = mk(hand, 'circle', { r: 7.6, fill: skin }), crease = mk(hand, 'path', line(dark, 1.4), false);
    return { side, edge, edge2, skinLine, sleeve, cuff, hand, fingers, palm, crease, tool, x: 0, y: 0 };
  });
  let reelLines;
  if (kite) { const g = arms[0].tool; mk(g, 'path', { d: 'M-30 0L30 0', ...line('#7a4a26', 5) }); fill(g, 'M-17 -13L17 -13L17 13L-17 13Z', '#fff1c9'); reelLines = fill(g, '', 'none', false, line('#e0a526', 2)); for (const s of [-1, 1]) mk(g, 'rect', { x: s * 19 - 3, y: -17, width: 6, height: 34, rx: 2.5, fill: '#d92413' }); }

  const pop = document.createElementNS(NS, 'g'), words = document.createElementNS(NS, 'text'), puff = document.createElementNS(NS, 'path'); pop.setAttribute('class', 'pop'); pop.append(puff, words); puff.setAttribute('fill', PAPER); words.setAttribute('text-anchor', 'middle'); svg.append(pop);

  /* ---------- life ---------- */
  const want = { ...FACE.calm, gx: 0, gy: 0, lx: 0, ly: 0, ho: 0, lean: 0, tilt: 0, hb: 0, lxh: -31, lyh: -92, rxh: 31, ryh: -92, lbend: 1, rbend: 1, lsp: 0.4, rsp: 0.4, lpt: 0, rpt: 0, st: 0, flip: 1, umb: -7, sk: 0, walk: 0, kick: 0, talk: 0 }, now = { ...want }, vel = Object.fromEntries(Object.keys(want).map((k) => [k, 0]));
  let y = 0, vy = 0, squash = 0, vs = 0, t = random() * 9, blink = 2, talkTo = 0, spin = 0, walkT = 0, rect = null, box = svg.viewBox.baseVal, lastY = 0;
  const P = {
    want, now, svg, side: 1,
    read() { rect = svg.getBoundingClientRect(); return rect.bottom > -60 && rect.top < innerHeight + 60; },
    local: (cx, cy) => [((cx - rect.left) / rect.width) * box.width + box.x, ((cy - rect.top) / rect.height) * box.height + box.y],
    screen: (x, yy) => [rect.left + ((x - box.x) / box.width) * rect.width, rect.top + ((yy - box.y) / box.height) * rect.height],
    hand: (i) => P.screen(arms[i].x, arms[i].y + y + now.hb - tall),
    get air() { return y < -1; },
    face(n) { Object.assign(want, FACE.calm, FACE[n]); },
    look(x, yy, strength = 1) { const dx = x - now.tilt * 0.6, dy = yy + 190 + tall - y, d = hypot(dx, dy) || 1, m = (d / (d + 70)) * strength; want.lx = (dx / d) * m; want.ly = (dy / d) * m; P.eye = [x, yy - y]; },
    hop(v) { if (y > -2 && !calm) { vy = -v; vs -= v * 0.012; } },
    poke() { vs += 4.2; },
    say(text) { words.textContent = text; const w = text.length * 6.4 + 22, s = P.side; puff.setAttribute('d', `M${-w} -24Q${-w} -40 ${-w + 16} -40L${w - 16} -40Q${w} -40 ${w} -24L${w} -8Q${w} 8 ${w - 16} 8L${s * 4 + 12} 8L${-s * 14} 26L${s * 4 - 12} 8L${-w + 16} 8Q${-w} 8 ${-w} -8Z`); words.setAttribute('y', -8); pop.dataset.w = w; pop.classList.add('on'); talkTo = performance.now() + 1700; },
    tick(dt, pull) {
      t += dt; const n = now, u = want;
      for (const k in u) { const [s, d] = SOFT[k] || [190, 24]; if (calm) n[k] = u[k]; else { for (let h = 0; h < 2; h++) { vel[k] += ((u[k] - n[k]) * s - vel[k] * d) * dt * 0.5; n[k] += vel[k] * dt * 0.5; } } }
      if (!calm) { vy += 1500 * dt; y += vy * dt; if (y > 0) { if (vy > 90) vs += vy * 0.011; y = 0; vy = 0; } vs += (-squash * 260 - vs * 13) * dt; squash = clamp(squash + vs * dt, -0.22, 0.26); }
      const breathe = calm ? 0 : sin(t * 2.3) * 1.3, hb = (u.hbExtra || 0) + n.hb + breathe - tall, air = -y;
      all.set('transform', `translate(0 ${f(y)}) rotate(${f(n.lean)}) scale(${(1 + squash * 0.7).toFixed(3)} ${(1 - squash).toFixed(3)})`); up.set('transform', `translate(0 ${f(hb)})`);

      walkT += dt * 9 * n.walk;
      for (const l of legs) {
        const ph = walkT + (l.side > 0 ? Math.PI : 0), k = n.kick * clamp(air / 18), fx = l.side * 12 + sin(ph) * 15 * n.walk + sin(t * 17 + l.side) * 13 * k, fy = -9 - max(0, cos(ph)) * 17 * n.walk - k * (9 + 9 * cos(t * 17 + l.side)), hy = -60 + hb, q = limb(l.side * 10, hy, fx, fy, 26 + tall / 2, 26 + tall / 2, -l.side * 0.6);
        l.long.set('d', curve(l.side * 10, hy, q)); if (l.sock) l.sock.set('d', `M${f(lerp(q.cx, q.hx, 0.62))} ${f(lerp(q.cy, q.hy, 0.62))}L${f(q.hx)} ${f(q.hy)}`);
        l.shoe.set('transform', `translate(${f(q.hx)} ${f(q.hy + 8)}) scale(${l.side} 1) rotate(${f(-max(0, sin(ph)) * 16 * n.walk + k * 22)})`);
      }
      if (skirt) { const s = n.sk + (calm ? 0 : sin(t * 1.7) * 1.4), w = clamp(air * 0.12, 0, 9), h = (didi ? -20 : -44) - w * 0.7; skirt.set('d', `M-23 -86L23 -86L${f(38 + s + w)} ${f(h)}Q${f(s)} ${f(h + 8)} ${f(-38 + s - w)} ${f(h)}Z`); pleats.set('d', [-0.62, -0.22, 0.22, 0.62].map((c) => `M${f(c * 21)} -80L${f(c * (38 + w) + s)} ${f(h + 3)}`).join('')); hem.set('d', `M${f(-36 + s - w)} ${f(h - 4)}Q${f(s)} ${f(h + 4)} ${f(36 + s + w)} ${f(h - 4)}`); }
      if (scarf) { const s = n.sk * 1.6 + (calm ? 0 : sin(t * 1.3) * 3), b = -42; scarf.set('d', `M-27 -146L-10 -147Q-18 -96 ${f(-24 + s)} ${b}L${f(-50 + s)} ${b - 4}Q-40 -100 -27 -146Z`); fringe.set('d', `M${f(-25 + s)} ${b - 7}L${f(-49 + s)} ${b - 11}`); }

      /* head */
      const lx = n.lx, ly = n.ly, hr = n.tilt + lx * 5, hx = lx * 2.5; head.set('transform', `translate(${f(hx)} -148) rotate(${f(hr)})${didi ? ' scale(.94)' : ''}`); backHair.set('transform', `translate(${f(hx - lx * 3)} -148) rotate(${f(hr)})`);
      face.set('transform', `translate(${f(lx * 9)} ${f(ly * 6)})`); front.set('transform', `translate(${f(lx * 3)} ${f(ly * 2.5)})`); ears.set('transform', `translate(${f(-lx * 4)} ${f(-ly * 3)})`);
      blink -= dt; if (blink < 0) blink = random() < 0.2 ? 0.28 : 1.8 + random() * 3; const bk = calm || blink > 0.15 ? 0 : sin((blink / 0.15) * Math.PI);
      const ca = cos((hr * Math.PI) / 180), sa = sin((hr * Math.PI) / 180); spin += dt * 420;
      for (const e of eyes) {
        const w = e.s < 0 ? n.wk : 0, top = lerp(lerp(n.top, 6, bk), -6, w), bot = max(top, lerp(lerp(n.bot, 6, bk), -6, w)), shut = clamp(1 - (bot - top) / 14), side = lerp(-1, 4, shut), k1 = side + (top - side) / 0.75, k2 = side + (bot - side) / 0.75, upper = `M-12.500 ${f(side)}C-12 ${f(k1)} 12 ${f(k1)} 12.500 ${f(side)}`, d = `${upper}C12 ${f(k2)} -12 ${f(k2)} -12.500 ${f(side)}Z`;
        e.white.set('d', d); e.cp.setAttribute('d', d); e.lash.set('d', upper); if (e.tip) e.tip.set('d', `M${e.s * 12} ${f(side)}l${e.s * 5} ${f(-3 - 2 * (1 - shut))}`);
        const ex = hx + (e.s * 17.5 + lx * 9) * ca + 40 * sa, ey = -148 + hb - 40 * ca + e.s * 17.5 * sa; let gx = lx, gy = ly;
        if (P.eye) { const vx = P.eye[0] - ex, vy2 = P.eye[1] - ey, m = hypot(vx, vy2) + 26; gx = vx / m; gy = vy2 / m; }
        e.gx = calm ? gx : lerp(e.gx || 0, gx, min(1, dt * 16)); e.gy = calm ? gy : lerp(e.gy || 0, gy, min(1, dt * 16)); e.ball.set('transform', `translate(${f(e.gx * 5.4)} ${f(e.gy * 5.6)})`);
        const dz = n.dz > 0.5; e.ball.set('opacity', dz ? 0 : 1); e.curl.set('opacity', dz && shut < 0.8 ? 1 : 0); if (dz) e.curl.set('transform', `rotate(${f(spin * e.s)})`); e.pupil.set('r', f(5 * clamp(n.pu, 0.3, 1.3))); e.iris.set('r', f(lerp(6, 8, clamp(n.pu))));
        e.brow.set('transform', `translate(${f(e.s * 18)} ${f(-61 + n.by - (e.s > 0 ? n.bd : 0))}) scale(${e.s} 1) rotate(${f(n.ba * 1.1)})`);
      }
      blush.forEach((b) => b.set('opacity', f(clamp(n.bl) * 0.5 + 0.04)));
      const mw = max(3, n.w), o = max(0, n.o + n.talk * (2 + 4.5 * (1 + sin(t * 13) * sin(t * 5.3 + 1)))), um = n.s * 0.5 - 2.5, c0 = -n.s, uq = um + (um - c0) / 3, lq = um + o + (um + o - c0) / 3, md = `M${f(-mw)} ${f(c0)}C${f(-mw * 0.85)} ${f(uq)} ${f(mw * 0.85)} ${f(uq)} ${f(mw)} ${f(c0)}C${f(mw * 0.95)} ${f(lq)} ${f(-mw * 0.95)} ${f(lq)} ${f(-mw)} ${f(c0)}Z`;
      mouth.set('transform', `translate(${f(n.mx)} -15)`); hole.set('d', md); mp.setAttribute('d', md); lips.set('d', md); tongue.set('cy', f(um + o + 1)); teeth.set('y', f(um - 8)).set('opacity', o > 2.5 && mw > 9 ? 1 : 0); lick.set('transform', `translate(2 ${f(um + o * 0.55)}) scale(1 ${f(clamp(n.tg))})`).set('opacity', n.tg > 0.1 ? 1 : 0);
      if (specs) specs.set('transform', `translate(${f(lx * 8)} ${f(ly * 5 - clamp(air * 0.14, 0, 8) - squash * 24)}) rotate(${f(vs * 0.9)} 0 -40)`);
      sweat.set('opacity', n.sw > 0.3 ? 1 : 0); if (n.sw > 0.3) sweat.set('transform', `translate(-38 ${f(-70 + ((t * 34) % 26))})`);

      /* loose hairs stand up towards the charged thing */
      const st = clamp(n.st, 0, 1.15), [tx, ty] = pull || [0, -400];
      for (const s of strands) {
        if (st < 0.04) { if (s.on !== 0) { s.on = 0; s.el.set('d', ''); } continue; } s.on = 1;
        const r0 = girl ? 41 : 38, bx = cos(s.a) * r0 * 1.05, by = -46 + sin(s.a) * (girl ? 41 : 44), wx = hx + bx, wy = -148 + by, dd = hypot(tx - wx, ty - wy) || 1, mix = girl ? 0.5 : 0.15, L = (girl ? 46 : 34) * s.l * st, ux = lerp(cos(s.a), (tx - wx) / dd, mix), uy = lerp(sin(s.a), (ty - wy) / dd, mix), q = hypot(ux, uy) || 1, wob = calm ? 0 : sin(t * 13 + s.w) * 4 * st;
        s.el.set('d', `M${f(bx)} ${f(by)}Q${f(bx + cos(s.a) * L * 0.6 + wob)} ${f(by + sin(s.a) * L * 0.6)} ${f(bx + (ux / q) * L + wob * 0.5)} ${f(by + (uy / q) * L)}`);
      }
      const jolt = (y - lastY) * 0.5; lastY = y;
      for (const b of plaits) {
        const ax = hx + b.side * 41 * ca + 24 * sa - lx * 3, ay = -148 - 24 * ca + b.side * 41 * sa, rest = 10.2;
        b.p.forEach((p, i) => { if (!i) { p.x = ax; p.y = ay; return; } const vx2 = (p.x - p.ox) * 0.93, vy2 = (p.y - p.oy) * 0.93; p.ox = p.x; p.oy = p.y; let fx = b.side * 0.018, fy = 0.36; if (n.st > 0.03) { const dx = tx - p.x, dy = ty - p.y, d = hypot(dx, dy) || 1; fx += (dx / d) * n.st * 0.75; fy += (dy / d) * n.st * 0.75; } p.x += vx2 + fx; p.y += vy2 + fy - jolt; });
        for (let k = 0; k < 4; k++) b.p.forEach((p, i) => { if (!i) return; const a = b.p[i - 1], dx = p.x - a.x, dy = p.y - a.y, d = hypot(dx, dy) || 1, m = (d - rest) / d, w = i === 1 ? 1 : 0.5; p.x -= dx * m * w; p.y -= dy * m * w; if (i > 1) { a.x += dx * m * 0.5; a.y += dy * m * 0.5; } const c = hypot(p.x - hx, p.y + 192); if (c < 47) { p.x = hx + ((p.x - hx) / (c || 1)) * 47; p.y = -192 + ((p.y + 192) / (c || 1)) * 47; } });
        b.lobes.forEach((l, i) => { const p = b.p[i], q = b.p[i + 1]; l.set('transform', `translate(${f((p.x + q.x) / 2)} ${f((p.y + q.y) / 2)}) rotate(${f((atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI - 90)})`); });
        const e = b.p[6], g = b.p[5]; b.bow.set('transform', `translate(${f((e.x + g.x) / 2)} ${f((e.y + g.y) / 2 + 2)}) rotate(${f((atan2(e.y - g.y, e.x - g.x) * 180) / Math.PI - 90)})`);
      }

      arms.forEach((a, i) => {
        const s = a.side, sx = s * 23, sy = -133, X = i ? n.rxh : n.lxh, Y = i ? n.ryh : n.lyh, l = limb(sx, sy, X, Y, 36, 35, -s * (i ? n.rbend : n.lbend)); a.x = l.hx; a.y = l.hy;
        a.skinLine.set('d', curve(sx, sy, l)); a.edge.set('d', curve(sx, sy, l)); a.sleeve.set('d', curve(sx, sy, l, 0.36)); const e = curve(sx, sy, l, 0.36).match(/-?[\d.]+/g).map(Number), ang = atan2(e[5] - e[3], e[4] - e[2]), nx = -sin(ang) * 9, ny = cos(ang) * 9, ox = e[4] + cos(ang) * 6, oy = e[5] + sin(ang) * 6; a.cuff.set('d', `M${f(ox + nx)} ${f(oy + ny)}L${f(ox - nx)} ${f(oy - ny)}`);
        const dir = atan2(l.hy - l.cy, l.hx - l.cx), sp = i ? n.rsp : n.lsp, pt = i ? n.rpt : n.lpt; let d = '';
        for (let k = 0; k < 4; k++) { const g = (k - 1.5) * 0.34 * sp, len = lerp(7 + 8 * sp, k === 1 ? 18 : 6, pt); d += `M${f(cos(g) * 3)} ${f((k - 1.5) * 3.2)}L${f(cos(g) * len)} ${f((k - 1.5) * 3.2 + sin(g) * len)}`; }
        const th = -s * 1.05; d += `M0 0L${f(cos(th) * 12)} ${f(sin(th) * 12)}`; a.fingers.set('d', d); a.edge2.set('d', d); a.crease.set('d', `M4 -1.500L8 -1.500M4 2L8 2`); a.hand.set('transform', `translate(${f(l.hx)} ${f(l.hy)}) rotate(${f((dir * 180) / Math.PI)})`);
      });
      if (kite) { const a = arms[0]; a.tool.set('transform', `translate(${f(a.x)} ${f(a.y)}) rotate(${f(-14 + n.sk)})`); const r = (t * (3 + abs(vel.rxh) * 0.2)) % 6; reelLines.set('d', [0, 1, 2, 3, 4].map((i) => `M${f(-15 + i * 6 + r)} -12L${f(-18 + i * 6 + r)} 12`).join('')); }
      if (brolly) {
        const a = arms[1], F = clamp(n.flip, -1.15, 1.15), top = -152, e = top + 38 * F, c = top - 22 * F, x = 86 - abs(1 - abs(F)) * 6; brolly.set('transform', `translate(${f(a.x)} ${f(a.y)}) rotate(${f(n.umb)})`);
        const arc = (w) => `M${f(-x * w)} ${f(e)}C${f(-x * w * 0.8)} ${f(c)} ${f(-x * w * 0.3)} ${f(top - 10 * F)} 0 ${f(top - 10 * F)}C${f(x * w * 0.3)} ${f(top - 10 * F)} ${f(x * w * 0.8)} ${f(c)} ${f(x * w)} ${f(e)}`, sc = 9 * F;
        dome.set('d', `${arc(1)}Q${f(x * 0.75)} ${f(e - sc)} ${f(x * 0.5)} ${f(e)}Q${f(x * 0.25)} ${f(e - sc)} 0 ${f(e)}Q${f(-x * 0.25)} ${f(e - sc)} ${f(-x * 0.5)} ${f(e)}Q${f(-x * 0.75)} ${f(e - sc)} ${f(-x)} ${f(e)}Z`);
        const tp = top - 10 * F, seg = (p, q) => `M${f(x * p)} ${f(e)}Q${f((x * (p + q)) / 2)} ${f(e - sc)} ${f(x * q)} ${f(e)}C${f(x * q * 0.86)} ${f(c)} ${f(x * q * 0.4)} ${f(tp)} 0 ${f(tp)}C${f(x * p * 0.4)} ${f(tp)} ${f(x * p * 0.86)} ${f(c)} ${f(x * p)} ${f(e)}Z`; ribs[0].set('d', seg(-1, -0.5)); ribs[1].set('d', seg(0, 0.5)); rim2.set('d', [-0.5, 0, 0.5].map((q) => `M0 ${f(tp)}C${f(x * q * 0.4)} ${f(tp)} ${f(x * q * 0.86)} ${f(c)} ${f(x * q)} ${f(e)}`).join(''));
      }
      if (talkTo) { if (performance.now() > talkTo) { talkTo = 0; pop.classList.remove('on'); } else pop.setAttribute('transform', `translate(${f(P.side * ((girl ? 46 : 104) + +pop.dataset.w * 0.6))} ${f((girl ? -262 - tall : -206) + y)})`); }
    },
  };
  return P;
}
return { make, clamp, lerp };
})();
