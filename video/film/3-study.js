/* bars 13 to 26: the lesson on the phone, the written answer, Didi, the last line */
const PAR = ['মাঠে স্থির ফুটবলে লাথি মারলে সেটি', 'চলতে শুরু করে। চলন্ত বলকে একই দিকে', 'ধাক্কা দিলে বেগ বাড়ে, উলটো দিকে ধাক্কা', 'দিলে বেগ কমে।'];
const TAPS = [[bar(15), 1], [bar(15, 2), 2], [bar(15, 3), 3], [bar(15, 4), 0]], KICK = bar(16);
const football = (r) => `<svg class="at" style="overflow:visible;width:1px;height:1px"><circle class="shade" cx="16" cy="22" r="150" fill="#2a0a12" opacity=".18"/><circle r="156" fill="#fffaf0"/><circle r="143" fill="#fffdf6" stroke="#374151" stroke-width="7"/><g class="seams">${line('M0 -50V-134M47 -15L126 -42M29 40L80 112M-29 40L-80 112M-47 -15L-126 -42', 6, '#475569')}</g><polygon class="dot" points="0,-50 47,-15 29,40 -29,40 -47,-15" fill="#334155"/></svg>`;

shot(bar(13, 2.6), bar(17, 1.8), (L) => {
  const idea = L.head(cut('One idea.|One picture.', 'একটা কথা,|একটা ছবি।'), cut('left:88px;top:84px;font-size:112px', `${MID}top:172px;font-size:126px`)), steps = L.head(cut('Step|by step.', 'ধাপে ধাপে।'), `${cut('right:72px;bottom:72px;font-size:126px', `${MID}top:250px;font-size:176px`)};color:#0d6b60`), ink = L.ink();
  const phone = L.add(`<div class="phone at"><i class="fringe"></i><div class="screen"><div class="bar">বল ও তার পরিমাপ<div class="track"></div></div><div class="tear"></div><div class="body"><div class="page-no">পাতা ১ / ৯</div><div class="title">বল যা যা করতে পারে</div><div class="fig"></div><div class="steps">${['গতি শুরু', 'বেগ কমে', 'দিক বদল', 'আকার বদল'].map((x) => `<div>${x}</div>`).join('')}</div><div class="para">${PAR.map((x) => `<div>${x}</div>`).join('')}</div></div></div></div>`);
  const fig = phone.querySelector('.fig'), buttons = [...phone.querySelectorAll('.steps div')], para = phone.querySelector('.para'), lines = [...para.children];
  const spot = L.add('<i class="at" style="width:0;height:0"></i>', fig), tap = L.add('<i class="at" style="width:92px;height:92px;margin:-46px;border-radius:50%;background:#1d0c12"></i>', phone.querySelector('.body'));
  const ruler = document.createElement('canvas').getContext('2d'); ruler.font = '500 35px "Anek Bangla"'; const widths = PAR.map((x) => ruler.measureText(x).width);
  const drops = lines.flatMap((e, l) => { const n = l === 3 ? 2 : 5, w = widths[l]; return Array.from({ length: n }, (_, i) => ({ l, x: (w / n) * i, w: w / n - 12, air: [cut(120, 60) + (((l * 5 + i) * 0.618) % 1) * cut(1680, 960), cut(420, 860) + Math.random() * cut(560, 800)], at: bar(13, 3.75) + l * 0.07 + Math.random() * 0.22, e: L.add('<i class="at" style="height:9px;border-radius:9px;transform-origin:0 50%"></i>', para) })); });
  const SLOTS = cut([[318, 560, -7], [420, 868, 5], [1640, 214, 6], [1572, 548, -5]], [[212, 1540, -10], [430, 1508, -3.5], [650, 1508, 3.5], [868, 1540, 10]]), CARD = cut(1, 0.84), cards = STEPS.map((svg) => L.add(`<div class="card at">${svg}</div>`)), leaving = [0, 1, 2, 3].map(() => null);
  let shown = -1, ball = null, first = null;
  cue(bar(13, 3.7), 'page', { g: 0.8 }); drops.filter((_, i) => i % 2 === 0).forEach((d, i) => cue(d.at + 0.35, 'pop', { n: 2 + (i % 5), g: 0.3, pan: -0.4 + i * 0.09 })); cue(bar(14, 2.3), 'whoosh', { d: 1.6, at: 0.5, g: 0.8 });
  TAPS.forEach(([at], i) => { cue(at, 'tap', { pan: -0.1 + i * 0.08 }); cue(at, 'note', { n: [2, 3, 4, 6][i], g: 0.9 }); cue(at + 0.06, 'card', { pan: i < 2 ? -0.5 : 0.5 }); });
  cue(KICK, 'kick', { g: 0.65 }); cue(KICK + 0.35, 'whoosh', { d: 0.9, at: 0.4, g: 0.6, pan: 0.4 }); cue(bar(16, 3.8), 'whoosh', { d: 1.5, at: 0.7, g: 1.1, deep: 1 });
  const pick = (i) => { if (i === shown) return; shown = i; spot.insertAdjacentHTML('beforebegin', STEPS[i]); };
  const turns = [[-9, 0], ...TAPS], lit = (t, i) => turns.reduce((sum, [at, j], n) => sum + (i === j ? smooth(part(t, at, at + 0.35)) - smooth(part(t, turns[n + 1]?.[0] ?? 99, (turns[n + 1]?.[0] ?? 99) + 0.35)) : 0), 0);
  pick(0); lines.forEach((e) => { e.style.whiteSpace = 'nowrap'; });
  const focusY = para.offsetTop + 130, [CLOSEUP, WHOLE, IN, TEXT, REST, SIDE] = cut([3.1, 1.02, -1180, 560, 610, 1046], [1.62, 0.86, -700, 1440, 1125, 548]);

  return (t) => {
    /* the raindrops lie down as lines of text on a page that turns out to be a phone */
    const up = smooth(part(t, bar(13, 2.6), bar(13, 4.9))), away = smooth(part(t, bar(14, 0.8), bar(14, 3.8))), k = CLOSEUP * pow(WHOLE / CLOSEUP, away), midY = mix(mix(IN, TEXT, up), REST, away), turn = smooth(part(t, bar(14, 0.8), bar(16, 4)));
    phone.style.transform = `translate(${mix(W / 2, SIDE, away)}px,${midY + sin(t * 1.5) * 6 * away}px) perspective(2600px) rotateY(${mix(-16, 12, turn) * away}deg) rotateX(${6 * away}deg) rotate(${mix(3.5, 1, turn) * away}deg) scale(${k}) translate(-400px,${-mix(focusY, 750, away)}px)`;
    phone.classList.toggle('sheet', away === 0); phone.style.transformOrigin = '0 0'; phone.style.boxShadow = `${44 * away}px ${58 * away}px 0 rgb(42 10 18/.17)`;
    if (up === 1 && t < bar(16, 4)) Object.assign(S, { a: 1, b: 1, f: 0, skyA: 11, skyB: 11, cam: [0, 40, 0, 0], glow: [0.5, 0.5], gap: null });
    for (const d of drops) {
      const j = smooth(part(t, d.at, d.at + 0.58)), read = smooth(part(t, bar(14, 0.8) + d.l * 0.07, bar(14, 2.3) + d.l * 0.07)), start = clamp((read * 660 - d.x) / d.w);
      const ax = (d.air[0] - W / 2) / CLOSEUP + 400 - para.offsetLeft, ay = (d.air[1] - midY) / CLOSEUP + focusY - para.offsetTop;
      const x = mix(ax, d.x, j), y = mix(ay - max(0, d.at - t) * 620, d.l * 60 + 32, j) - sin(j * PI) * 40, long = mix(38 * part(t, bar(13, 2.7), bar(13, 3.5)), d.w, inn(j)) * (1 - start);
      d.e.style.transform = `translate(${x + start * d.w}px,${y}px) rotate(${mix(86, 0, j)}deg)`; Object.assign(d.e.style, { width: `${long}px`, height: `${mix(5, 9, j)}px`, background: '#5aa9c9', visibility: start < 1 ? 'visible' : 'hidden' });
      lines[d.l].style.clipPath = `inset(-20px ${(100 - read * 104).toFixed(1)}% -20px -10px)`;
    }

    rise(idea, t, bar(14, 3), 0.12, cut(bar(16, 2.4), bar(15, 3) - 0.42)); rise(steps, t, bar(15, cut(1, 3)) - 0.05, BEAT, bar(16, 2.4));

    /* every finished step leaves the phone as a card */
    cards.forEach((e, i) => {
      const at = TAPS[i][0], n = t - at; if (n < 0) return;
      if (!leaving[i]) { const r = fig.getBoundingClientRect(); leaving[i] = [r.left + r.width / 2, r.top + r.height / 2, r.width / 460]; }
      const [x0, y0, k0] = leaving[i], [x1, y1, r1] = SLOTS[i], far = part(n, 0, 0.95), j = ease(far), gust = pow(part(t, bar(16, 2.2) + i * 0.05, bar(16, 3.9) + i * 0.05), 2.4), side = x1 < W / 2 ? -1 : 1;
      e.style.visibility = gust < 1 ? 'visible' : 'hidden'; e.style.opacity = smooth(part(n, 0, 0.18));
      e.style.transform = `translate(${f1(mix(x0, x1, j) + side * gust * 1300)}px,${f1(mix(y0, y1, j) - sin(j * PI) * 80 + sin(t * 1.5 + i) * 5 * j - gust * 160)}px) perspective(1400px) rotateY(${f1(side * (sin(j * PI) * 28 + gust * 25))}deg) rotate(${(r1 * j + side * gust * 22).toFixed(2)}deg) scale(${mix(k0, CARD, j).toFixed(3)})`;
    });

    const [since, now] = turns.findLast(([at]) => t >= at), fresh = smooth(part(t, since, since + 0.35)); pick(now);
    const pictures = [...fig.querySelectorAll(':scope > svg')]; pictures.at(-1).style.opacity = fresh; if (fresh === 1) pictures.slice(0, -1).forEach((e) => e.remove());
    buttons.forEach((b, i) => { const on = (lit(t, i) * 100).toFixed(1); b.style.background = `color-mix(in srgb,#0d6b60 ${on}%,#fffefa)`; b.style.borderColor = `color-mix(in srgb,#0d6b60 ${on}%,#e8dcc2)`; b.style.color = `color-mix(in srgb,#fff ${on}%,#1d0c12)`; });
    let press = 0; for (const [at, i] of TAPS) { const b = buttons[i], n = t - at; if (n > -0.3 && n < 0.35) { press = 1; const s = n < 0 ? 1 + inn(-n / 0.3) * 0.6 : 1 + smooth(n / 0.35) * 0.4; tap.style.transform = `translate(${b.offsetLeft + b.offsetWidth / 2}px,${b.offsetTop + b.offsetHeight / 2}px) scale(${s})`; tap.style.opacity = n < 0 ? 0.3 * (1 + n / 0.3) : 0.3 * (1 - n / 0.35); b.style.transform = `scale(${1 - 0.05 * bump(t, at - 0.2, 0.5)})`; } }
    if (!press) tap.style.opacity = 0;

    /* the ball leaves the phone, comes to the lens, and its dark patch shrinks to the tip of her pencil */
    spot.style.transform = 'translate(257px,283px)';
    if (t >= KICK) {
      if (!ball) { ball = L.add(football()); const r = spot.getBoundingClientRect(); first = [r.left, r.top]; fig.querySelector('circle[cx="130"]').closest('g').setAttribute('visibility', 'hidden'); }
      const rest = cut([1560, 340], [800, 640]), e = ease(part(t, KICK - 0.04, KICK + 0.86)), come = part(t, bar(16, 1.9), bar(16, 4)), z = pow(come, 2.7), pos = [mix(mix(first[0], rest[0], e), DOT, smooth(come)), mix(mix(first[1], rest[1], e) - sin(e * PI) * 130, H / 2, smooth(come))];
      const size = mix(mix(0.26, 1, e), 11, z), turn = e * 330 + smooth(part(t, bar(16, 1.5), bar(17))) * 60, tiny = smooth(part(t, bar(16, 3.1), bar(17, 1.1)));
      ball.style.transform = `translate(${pos[0]}px,${pos[1]}px) rotate(${turn}deg) scale(${size})`; ball.querySelector('.dot').setAttribute('transform', `scale(${mix(1, 0.017, tiny)})`); ball.querySelector('.dot').setAttribute('fill', '#12338f');
      ball.querySelector('.seams').style.opacity = 1 - part(size, 1.5, 4); ball.querySelector('.shade').style.opacity = 0.18 * (1 - come);
      const p = []; for (let i = 0; i <= 30; i++) { const q = mix(e * smooth(part(t, KICK + 0.2, KICK + 0.9)), e, i / 30); p.push([mix(first[0], rest[0], q), mix(first[1], rest[1], q) - sin(q * PI) * 130]); } ink.innerHTML = t < KICK + 0.9 ? line(points(p), 9 * (1 - part(t, KICK + 0.6, KICK + 0.9))) : '';
      if (t > bar(17)) ball.style.opacity = 1 - smooth(part(t, bar(17, 1.1), bar(17, 1.8)));
      if (come === 1) phone.style.visibility = 'hidden';
    }
  };
});

/* ---------- the answer page ---------- */
const DOT = cut(690, 300), { title: TITLE, ask: QUESTION, earth, moon } = LANG.now.sheet;
const ANSWER = { 6: earth[0], 7: earth[1], 9: moon[0], 10: moon[1] }, HAND = '500 66px Atma', LEFT = 190, ROW = 1536 / 18;
const answerPage = (g) => {
  const print = (s, l, size, weight) => { g.fillStyle = '#00f'; g.font = `${weight} ${size}px "Anek Bangla"`; g.fillText(s, 180, l * ROW - 22); };
  print(TITLE, 1.75, 40, 500); QUESTION.forEach((s, i) => print(s, 3 + i, 50, 700));
  g.fillStyle = '#f00'; g.font = HAND; for (const l in ANSWER) g.fillText(ANSWER[l], LEFT, l * ROW - 16);
  g.strokeStyle = '#0f0'; g.lineCap = g.lineJoin = 'round'; g.lineWidth = 15;
  for (const y of [6.7, 9.7]) { g.beginPath(); g.moveTo(985, y * ROW - 40); g.lineTo(1018, y * ROW); g.lineTo(1100, y * ROW - 112); g.stroke(); }
};
const FIRST_TICK = 0.51, BOTH_TICKS = 0.72;
let lengths;
const penTip = (l, k) => {
  if (!lengths) { const g = document.createElement('canvas').getContext('2d'); g.font = HAND; lengths = Object.fromEntries(Object.entries(ANSWER).map(([n, s]) => [n, g.measureText(s).width])); }
  const x = LEFT + 4 + k * lengths[l]; return [x, l * ROW - 34 + sin(k * lengths[l] * 0.075) * 9 + sin(k * lengths[l] * 0.031) * 5, (l - 1 + x / 1152) / 18 + 0.0012];
};
const pencil = `<svg class="at" style="overflow:visible;width:1px;height:1px"><g class="shadow" transform="translate(16 22)" opacity=".2" fill="#2a0a12"><path d="M0 0L-24 -70V-560H24V-70Z"/></g><path d="M0 0L-24 -70L24 -70Z" fill="#fffaf0"/><path d="M0 0L-8 -24L8 -24Z" fill="#12338f"/><rect x="-24" y="-560" width="48" height="490" fill="#1f53d6"/><rect x="-24" y="-560" width="16" height="490" fill="#5f8af0"/><rect x="-24" y="-130" width="48" height="26" fill="#ffcf33"/></svg>`;

// handwriting: how far along the line the pencil is after u of its time, with a short lift at every space
const paces = {};
const pace = (l, u) => {
  if (!paces[l]) {
    const g = document.createElement('canvas').getContext('2d'), s = letters(ANSWER[l]); g.font = HAND; const all = g.measureText(ANSWER[l]).width, at = [...s, ''].map((_, i) => g.measureText(s.slice(0, i).join('')).width / all);
    const weight = s.map((c, i) => (c === ' ' ? 1.1 : 0.55 + (at[i + 1] - at[i]) * s.length * 0.45)), sum = weight.reduce((a, b) => a + b); let run = 0; const when = [0, ...weight.map((w) => (run += w / sum))];
    paces[l] = { at, when, words: ANSWER[l].split(' ').map((w, i, a) => { const n = letters(a.slice(0, i).join(' ')).length + (i ? 1 : 0); return [when[n], when[n + letters(w).length]]; }) };
  }
  const { at, when } = paces[l]; if (u >= 1) return 1; if (u <= 0) return 0;
  let i = 0; while (u > when[i + 1]) i++; const v = (u - when[i]) / (when[i + 1] - when[i]); return mix(at[i], at[i + 1], v - (sin(v * TAU) / TAU) * 0.4);
};
const lifted = (l, u) => paces[l].words.slice(1).reduce((sum, [a], i) => sum + bump(u, paces[l].words[i][1] - 0.03, a - paces[l].words[i][1] + 0.06), 0);
const cueWriting = (lines, g, pan) => { for (const [a, b, l] of lines) { pace(l, 0); for (const [from, to] of paces[l].words) cue(mix(a, b, from), 'write', { d: (b - a) * (to - from), g, pan }); } };

const PAGE = cut([-3.75, -1.7, 1.4], [0, -1.05, 0.74]), PAGE_LEAN = cut([0.13, -0.05], [0.06, -0.05]), MISSING = { x: 580, y: 9.1 * ROW, rx: 440, ry: 92 };
const WRITE = [[bar(17, 1.4), bar(17, 4), 6], [bar(18), bar(18, 2.9), 7]], SHUTTER = bar(18, 4), SCAN = [bar(19), bar(19, 4.2)], AI = [bar(19, 2.4), bar(19, 2.9)], TICK = bar(19, 3.5), CIRCLE = bar(19, 4.2), DOOR = bar(20, 3), OPEN = bar(21, 1.6);
// one long push towards the page, which fades out while the next scene is already there
const nearing = (t) => { const k = smooth(part(t, bar(18), bar(21))), hold = 1 - smooth(part(t, bar(20, 3), bar(21, 4))); return cut([-0.7 * k, -0.4 * k, 1.35 * k, 0.03 - 0.04 * k], [0, -0.12 * k, 0.45 * k, 0.02 - 0.03 * k]).map((v) => v * hold); };
const ring = (part1) => { const p = []; for (let i = 0; i <= 90; i++) { const a = -2.2 + (i / 90) * part1 * (TAU + 0.25); p.push(pageAt(MISSING.x + cos(a) * MISSING.rx * (1 + a * 0.004), MISSING.y + sin(a) * MISSING.ry)); } return p; };

shot(bar(16, 4), OPEN, (L) => {
  Object.assign(S, { a: 6, b: 6, f: 0, st: null, plain: false, page: answerPage, rigid: true, write: 5 / 18, red: 0, skyA: 6, skyB: 6, edge: 2, gap: null, mix: 0, lean: PAGE_LEAN, glow: cut([0.72, 0.5], [0.5, 0.62]) }); S.pos.g = PAGE; S.redraw(); S.settle();
  const css = 'left:1236px;bottom:104px;font-size:116px', one = `${MID}top:255px;font-size:164px`, says = [['She writes|on paper.', 'খাতায় লেখো।', bar(17, 4.2), bar(18, 2.4)], ['Takes|a photo.', 'ছবি তোলো।', bar(18, 2.9), bar(19, 0.8)], ['AI reads it,|line by line.', 'AI খাতা দেখে,|লাইন ধরে ধরে।', bar(19, 1.3), DOOR]].map(([en, bn, a, b], i) => [L.head(cut(en, bn), cut(css, i < 2 ? one : `${MID}top:168px;font-size:120px`), 'light'), a, b]);
  const light = L.ink(), frame = L.ink(L.over), ink = L.ink(), pen = L.add(pencil);
  const note = L.add(`<div class="paper" style="${cut('right:66px;top:150px;width:620px;padding:50px 50px 46px', 'left:170px;top:1345px;width:740px;padding:38px 50px 30px')}"><div style="font-weight:800;font-size:46px;color:#0d6b60">${cut('Right so far.', 'এই পর্যন্ত ঠিক।')}</div><div class="hand" style="font-size:76px;line-height:1.08;margin-top:12px;color:#d92413">${cut('The Moon part is missing.', 'চাঁদের অংশটা বাদ গেছে।')}</div></div>`, L.over);
  let door = null;
  cueWriting(WRITE, 1, -0.3); cue(bar(17, 4), 'whoosh', { d: 1.7, at: 0.5, g: 0.45 }); cue(bar(18, 3), 'focus', { pan: -0.2 }); cue(SHUTTER, 'shutter', { g: 0.7 }); cue(SCAN[0], 'scan', { d: SCAN[1] - SCAN[0] + 0.2, pan: -0.3 });
  AI.forEach((at, i) => { cue(at, 'underline', { pan: -0.3 }); cue(at + 0.3, 'note', { n: 4 + i * 2, g: 0.7, pan: -0.3 }); }); cue(TICK, 'check', { pan: -0.1 }); cue(CIRCLE, 'ring', { d: 0.75, pan: -0.3 }); cue(CIRCLE + 0.45, 'card', { pan: 0.5, g: 0.9 }); cue(CIRCLE + 0.5, 'note', { n: 1, g: 0.8, pan: 0.4 }); cue(bar(20, 4.4), 'whoosh', { d: 1.7, at: 0.55, g: 1, deep: 1 }); cue(DOOR, 'scraps', { d: 1.4, n: 180 });

  return (t) => {
    /* writing */
    let l = 6, u = 0; for (const [a, b, n] of WRITE) if (t >= a) { l = n; u = part(t, a, b); }
    const [px, py, ink1] = penTip(l, pace(l, u)); if (t >= WRITE[0][0]) S.write = ink1;

    /* the camera sits at the tip of the pencil, then swings out to the whole page */
    const along = track(t, [[WRITE[0][0], 0], [mix(WRITE[0][0], WRITE[0][1], 0.5), 0.4], [WRITE[0][1] + 0.2, 1]]), home = sheetWorld((LEFT + 4 + along * lengths[6]) / 1152 - 0.5, 0.5 - (6 * ROW - 34) / 1536), open = smooth(part(t, bar(17, 2.2), bar(18, 2.4))), far = CAM - home[2] - 3.9 - 0.8 * smooth(part(t, bar(17), bar(17, 3)));
    const whole = nearing(t), dist = CAM - far, wide = CAM - whole[2]; S.cam = [mix(home[0] + ((W / 2 - DOT) / U) * (3.9 / CAM), whole[0], open), mix(home[1], whole[1], open), CAM - dist * pow(wide / dist, open), mix(0.03 * smooth(part(t, bar(17), bar(17, 2.4))), whole[3], open)];

    const next = part(t, WRITE[0][1], WRITE[1][0]), to = penTip(7, 0), jump = l === 6 && next > 0 ? smooth(next) : 0, [sx, sy, sk] = pageAt(mix(px, to[0], jump), mix(py, to[1], jump));
    const grow = ease(part(t, bar(17) - 0.05, bar(17, 2.2))), leave = pow(part(t, WRITE[1][1] - 0.02, WRITE[1][1] + 0.68), 2.4), lift = sin(jump * PI) * 50 + lifted(l, u) * 12;
    place(pen, sx + leave * 1300, sy - lift - leave * 900, 36 + sin(t * 5) * 1.5 + leave * 14, (sk / 1.35) * 0.95 * grow); pen.style.visibility = grow > 0 && leave < 1 ? 'visible' : 'hidden';

    /* the photo */
    const aim = ease(part(t, bar(18, 2.4), bar(18, 4))), snapped = smooth(part(t, SHUTTER + 0.2, SHUTTER + 0.7)), c = pageAt(576, 7.2 * ROW), hw = cut(500, 478) * mix(1.3, 1, aim), hh = cut(440, 420) * mix(1.3, 1, aim), arm1 = 90, light1 = 0.55 * smooth(part(t, SHUTTER - 0.03, SHUTTER + 0.09)) * (1 - smooth(part(t, SHUTTER + 0.09, SHUTTER + 0.8)));
    frame.innerHTML = aim > 0 && t < SHUTTER + 0.8 ? `<g transform="translate(${c[0]} ${c[1]})"><rect x="${-hw}" y="${-hh}" width="${hw * 2}" height="${hh * 2}" fill="#fff" opacity="${light1}"/></g><g transform="translate(${c[0]} ${c[1]})" opacity="${min(1, aim * 1.6) * (1 - snapped)}">${line([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => `M${x * hw} ${y * (hh - arm1)}V${y * hh}H${x * (hw - arm1)}`).join(''), 13, '#ffcf33')}</g>` : '';


    /* the check: a band of light goes down the page, underlines what is right and stops where something is missing */
    const row = track(t, [[SCAN[0], 3.4], [SCAN[1], 9.1]]), glow = smooth(part(t, SCAN[0], SCAN[0] + 0.4)) * (1 - smooth(part(t, SCAN[1], SCAN[1] + 0.6)));
    const bandAt = (a, b) => points([...[0, 0.25, 0.5, 0.75, 1].map((k) => pageAt(24 + k * 1104, a * ROW)), ...[1, 0.75, 0.5, 0.25, 0].map((k) => pageAt(24 + k * 1104, b * ROW))]) + 'Z';
    light.innerHTML = glow > 0 ? `<path d="${bandAt(row - 0.98, row + 0.12)}" fill="#ffcf33" opacity="${0.34 * glow}"/><path d="${bandAt(row + 0.06, row + 0.16)}" fill="#ff9d1f" opacity="${0.9 * glow}"/>` : '';
    let marks = ''; AI.forEach((at, i) => { const n = 6 + i, q = smooth(part(t, at, at + 0.5)); if (q > 0) marks += line(points([0, 0.25, 0.5, 0.75, 1].map((j) => { const [x] = penTip(n, j * q); return pageAt(x, n * ROW + 4 + sin(j * 9) * 3); })), 8, '#e61a21'); });
    S.red = mix(0.4, FIRST_TICK, smooth(part(t, TICK - 0.06, TICK + 0.34)));
    const q = smooth(part(t, CIRCLE, CIRCLE + 0.8)); if (q > 0) marks += line(points(ring(q)), 11, '#e61a21', `stroke-dasharray="34 26" stroke-dashoffset="${-t * 30}"`);
    ink.innerHTML = marks; ink.style.opacity = 1 - smooth(part(t, DOOR, DOOR + 0.5));
    const come = ease(part(t, CIRCLE + 0.05, CIRCLE + 0.95)), go = pow(part(t, DOOR + 0.1, DOOR + 0.85), 2.4); note.style.transform = `translate(${(1 - come) * cut(800, 1000) + go * cut(900, 1100)}px,${go * -120 + sin(t * 1.6) * 5}px) rotate(${(2.4 + (1 - come) * 4 + go * 6).toFixed(2)}deg)`;
    for (const [h, a, b] of says) rise(h, t, a, 0.08, b);

    /* the empty ring opens like a door */
    if (t >= DOOR) {
      if (!door) { door = pageAt(MISSING.x, MISSING.y); const { N, COLS, ROWS } = S.scraps; S.st = new Float32Array(N); for (let i = 0; i < N; i++) S.st[i] = clamp(hypot(((i % COLS) / COLS) * 1152 - MISSING.x, (floor(i / COLS) / ROWS) * 1536 - MISSING.y) / 1050); }
      const j = part(t, DOOR, OPEN); S.rigid = false; S.b = 5; S.f = j; S.skyB = 5; S.gap = [door[0], H - door[1], pow(j, 2) * 2300, 1]; S.mix = j;
    }
  };
});

/* ---------- Didi ---------- */
const ASK = bar(21, 3), TELL = bar(22, 1.4), TURN = bar(23, 1), SOLVE = bar(23, 3.3), SETTLE = bar(24, 1.4), MOON = bar(22, 4);
const ARROW = 'M0 0L36 -36V-17H100V17H36V36Z', PULLS = [0, 1, 2, 3, 4, 5].map((i) => bar(22, 2.25 + i * 0.25));
const EARTH = '<circle r="92" fill="#fffaf0"/><circle r="82" fill="#1f6fe0"/><path d="M-58 -30Q-40 -66 -8 -62Q14 -50 -2 -34Q-22 -30 -24 -10Q-44 4 -58 -30ZM16 -22Q44 -40 66 -16Q74 14 52 36Q36 30 34 10Q14 2 16 -22ZM-30 26Q-10 16 4 34Q6 58 -12 66Q-34 54 -30 26Z" fill="#35b04a"/>', LUNA = '<circle r="54" fill="#fffaf0"/><circle r="45" fill="#d9d2c0"/><circle cx="-14" cy="-12" r="11" fill="#bfb7a2"/><circle cx="16" cy="10" r="14" fill="#c7bfab"/><circle cx="-10" cy="22" r="7" fill="#bfb7a2"/>';

const STAMP = bar(27), PASS_POS = cut([0.2, -0.1, 1.06], [0, 0.02, 0.62]), PASS_LEAN = [-0.1, -0.03], PASS_CAM = [0, 0, 0.2, -0.04];
// one camera path from Didi to the stamp
const TALK = cut(
  [[-0.25, 0.15, 0.55, 0], [-0.2, 0.1, 1, 0.01], [-0.3, 0.12, 1.3, 0], [-1, 0.3, 2.4, -0.03], [0.7, 0.15, 3, -0.01], [0.2, -0.25, 3.1, 0.01]],
  [[0, 0, 0.25, 0], [0, 0, 0.5, 0.008], [-0.05, 0.03, 0.7, 0], [-0.28, 0.15, 1.6, -0.03], [0.1, 0.1, 1.9, -0.01], [0, -0.15, 1.9, 0.01]]);
const talking = (t) => flow((x) => track(x, [[bar(21), [0, 0, 0, 0]], ...[bar(22, 2), bar(23, 4), bar(24, 2), bar(25, 1.6), bar(25, 3.8), bar(26, 2)].map((at, i) => [at, TALK[i]]), [bar(26, 4), PASS_CAM]]), t, 0.5);

shot(bar(20, 3.8), bar(25), (L) => {
  const title = L.type(cut('Stuck? Ask Didi.', 'আটকে গেলে|দিদিকে বলো।'), cut('left:112px;top:92px;font-size:158px', `${MID}top:200px;font-size:150px`), 'light'), solve = L.type(cut('You solve it.', 'কষবে তুমিই।'), cut('left:112px;top:92px;font-size:178px', `${MID}top:255px;font-size:176px`), 'light'), tag = L.add(`<div class="tag" style="${cut('left:118px;top:282px;font-size:44px', 'top:596px;font-size:54px')}">${cut('Your AI tutor', 'দিদি আসলে AI')}</div>`, L.over), sky = L.ink(L.over), didi = L.pup('didi', ...cut([1500, -420, 1330], [640, -400, 1140]));
  if (TALL) tag.style.left = `${(W - tag.offsetWidth) / 2}px`;
  const say = (text, x, y, w, me) => L.add(`<div class="bubble hand ${me ? 'me' : ''}" style="left:${x}px;top:${y}px;width:${w}px;${cut('', 'font-size:56px;')}transform-origin:${me ? '8% 100%' : '100% 70%'}">${text.split('|').map((l) => l.split(' ').map((s) => `<span style="display:inline-block">${s}</span>`).join(' ')).join('<br>')}</div>`);
  const bubbles = cut([['Didi, what about the Moon?', 150, 420, 668], ['The Moon pulls only 1/6 as hard as Earth.', 330, 540, 720], ['So what will you do with 58.8?', 430, 722, 760]], [['দিদি, চাঁদের বেলায় কী হবে?', 70, 700, 730], ['চাঁদের টান পৃথিবীর|ছয় ভাগের এক ভাগ।', 480, 830, 530], ['তাহলে 58.8 নিয়ে কী করবে?', 270, 1026, 740]]).map((b, i) => { const e = say(...b, i === 0); return [e, [ASK, TELL, TURN][i], i ? 0.075 : 0.05, [...e.querySelectorAll('span')]]; });
  for (let i = 0; i < 14; i++) cue(bar(21) + i * 0.045, 'note', { n: i % 8, g: 0.32, pan: -0.5 + i * 0.05 });
  cue(bar(21, 2.4), 'pop', { n: 3, g: 0.7, pan: -0.5 }); bubbles.forEach(([, at, gap, words], i) => { cue(at, 'bubble', { up: i ? 0 : 1, pan: i ? -0.1 : -0.4 }); if (i) words.forEach((_, w) => cue(at + 0.1 + w * gap, 'murmur', { n: [0, 2, 1, 3, 2, 4, 3, 1, 0][w], last: w === words.length - 1 ? 1 : 0, pan: 0.35 })); });
  cue(bar(22, 1.9), 'pop', { n: 1, pan: -0.6 }); PULLS.forEach((at, i) => cue(at, 'note', { n: i, g: 0.75, pan: -0.5 + i * 0.12 })); cue(MOON, 'pop', { n: 6, pan: -0.6 }); cue(bar(22, 4.5), 'note', { n: 9, g: 0.95, pan: -0.45 });
  for (let i = 0; i < 4; i++) cue(SOLVE + i * 0.07, 'note', { n: 4 + i, g: 0.6, pan: -0.4 }); cue(bar(24, 3), 'whoosh', { d: 1.7, at: 0.5, g: 0.8, deep: 1 }); cue(bar(24, 2.4), 'scraps', { d: 1.3, n: 180, g: 0.8 });

  return (t) => {
    const talk = (t > TELL && t < TURN - 0.25) || (t > TURN && t < bar(23, 4)), calm = smooth(part(t, SETTLE - 0.4, bar(24, 2.8)));
    if (t >= OPEN) {
      Object.assign(S, { skyA: 5, skyB: 5, gap: null, mix: 0, st: null }); S.rigid = false; if (t < SETTLE) Object.assign(S, { a: 5, b: 5, f: 0 });
      S.glow = cut([0.6, 0.35], [0.5, 0.4]);
    }
    const rest = nearing(t); S.cam = talking(t).map((v, i) => v + rest[i]); ride(L); S.ampTo = calm > 0 ? 0 : talk ? 1.2 : 0.32; S.flat = 1 - calm; S.waveY = mix(cut(-3.35, -3), 0, calm);

    const come = ease(part(t, bar(20, 3.8), bar(21, 2.8))), sink = pow(part(t, SETTLE, SETTLE + 0.85), 2.2); didi.svg.style.transform = `translateY(${(1 - come) * 1100 + sink * 1300 - 26 * bump(t, ASK + 0.1, 0.9) - 26 * bump(t, SOLVE - 0.15, 0.9)}px)`;
    didi.face(t < ASK ? 'smile' : t < TELL ? 'curious' : t < TURN ? 'smile' : t < bar(23, 4) ? 'curious' : 'smile'); didi.want.wk = t > SOLVE + 0.25 && t < SOLVE + 0.75 ? 1 : 0; didi.want.talk = talk ? 1 : 0; didi.want.tilt = (t > TURN ? 6 : -5) + sin(t * 1.6) * 1.5; didi.want.lean = sin(t * 1.2) * 1.2;
    didi.look(-300, t > ASK && t < TELL ? -190 : t > bar(22, 2) && t < TURN ? -330 : -240);
    if (t < TELL) arm(didi, 0, -70, -168 + sin(t * 5) * 6, 1); else if (t < TURN) arm(didi, 0, -72, -186 + sin(t * 3) * 4, 0.3, 1); else if (t < SOLVE) arm(didi, 0, -64, -128 + sin(t * 3) * 4, 1); else arm(didi, 0, -76, -112, 0.2, 1); arm(didi, 1, 31, -92);

    rise(title, t, bar(21) - 0.05, 0.03, bar(22, 0.8)); rise(solve, t, SOLVE - 0.05, 0.035, SETTLE);
    tag.style.transform = `scale(${pop(t, bar(21, 2.4)) * (1 - smooth(part(t, bar(22, 0.8), bar(22, 1.8))))})`; tag.style.transformOrigin = '0 50%';
    bubbles.forEach(([e, at, gap, words], i) => {
      const away = pow(part(t, SETTLE + (2 - i) * 0.07, SETTLE + 0.75 + (2 - i) * 0.07), 2.4); e.style.transform = `translateY(${away * cut(1100, 1600) + sin(t * 1.4 + i * 1.7) * 4}px) rotate(${((1 - pop(t, at)) * -2 + away * (i - 1) * 4).toFixed(2)}deg) scale(${pop(t, at)})`;
      words.forEach((s, w) => { const p = pop(t, at + 0.03 + w * gap); s.style.transform = `translateY(${(1 - p) * 26}px) scale(${p})`; });
    });

    /* six pulls on Earth, one on the Moon */
    const gone = pow(part(t, SOLVE - 0.5, SOLVE + 0.1), 2.2), item = (x, y, at, svg) => { const k = pop(t, at); return k > 0.001 ? `<g transform="translate(${f1(x - (1 - k) * 30)} ${f1(y - gone * cut(480, 800))}) scale(${k.toFixed(4)})">${svg}</g>` : ''; }, [ex, ey, my, ax, gap] = cut([214, 164, 326, 332, 118], [166, 350, 560, 290, 122]);
    sky.innerHTML = t > bar(22) && gone < 1 ? item(ex, ey, bar(22, 1.9), EARTH) + PULLS.map((at, i) => item(ax + i * gap, ey, at, `<path d="${ARROW}" fill="#ffcf33"/>`)).join('') + item(ex, my, MOON, LUNA) + item(ax, my, bar(22, 4.5), `<path d="${ARROW}" fill="#ffcf33"/>`) : '';

    /* the voice becomes one flat line, and that line is the empty line on her page */
    if (t >= bar(24, 2.2)) {
      const j = part(t, bar(24, 2.3), LINES), { N, ROWS, COLS } = S.scraps;
      if (!S.st) { S.st = new Float32Array(N); for (let i = 0; i < N; i++) S.st[i] = clamp(abs(floor(i / COLS) / ROWS - 0.49) * 2.6); S.pos.g = CLOSE; S.lean = CLOSE_LEAN; S.write = 7 / 18; S.red = FIRST_TICK; }
      S.a = 5; S.b = 6; S.f = part(t, bar(24, 2.2), bar(24, 4)); S.skyB = 6; S.gap = [0, H / 2, pow(j, 2.2) * cut(760, 1200), 3]; S.mix = j;
    }
  };
});

const LINES = bar(24, 4.4), CLOSE = cut([1.2, 0.2, 2.5], [0.42, 0.4, 1.1]), CLOSE_LEAN = [0.06, -0.12], LAST = [[bar(25, 1), bar(25, 3.6), 9], [bar(25, 4.6), bar(26, 2.4), 10]];

shot(bar(24, 4), STAMP, (L) => {
  const pen = L.add(pencil), dim = L.add('<div class="at" style="width:100%;height:100%;background:radial-gradient(ellipse at 50% 55%,transparent 38%,#0a1f1c 120%);opacity:0"></div>', L.over); cueWriting(LAST, 1.25, 0); cue(STAMP - 0.05, 'riser', { d: STAMP - 0.05 - bar(25) });

  return (t) => {
    if (t >= LINES) Object.assign(S, { a: 6, b: 6, f: 0, st: null, gap: null, skyA: 6, skyB: 6, mix: 0, rigid: t > bar(25, 2.5), flat: 1 });
    S.glow = [0.42, 0.45];
    let l = 9, u = 0; for (const [a, b, n] of LAST) if (t >= a) { l = n; u = part(t, a, b); }
    const [px, py, w] = penTip(l, pace(l, u)); if (t >= LAST[0][0]) S.write = w;
    const up = smooth(part(t, bar(26, 1.6), STAMP)); S.pos.g = CLOSE.map((v, i) => mix(v, PASS_POS[i], up)); S.lean = CLOSE_LEAN.map((v, i) => mix(v, PASS_LEAN[i], up));
    S.cam = talking(t);
    const jump = smooth(part(t, LAST[0][1], LAST[1][0])), on = l === 9 ? jump : 0, to = penTip(10, 0), [sx, sy, sk] = pageAt(mix(px, to[0], on), mix(py, to[1], on));
    const come = 1 - ease(part(t, bar(24, 4), LAST[0][0] + 0.04)), go = pow(part(t, LAST[1][1], LAST[1][1] + 0.75), 2.4);
    place(pen, sx + (come + go) * 900, sy - sin(on * PI) * 70 - lifted(l, u) * 14 - (come + go) * 900, 37 + sin(t * 5) * 1.5 + (come + go) * 12, sk * cut(0.66, 0.56)); dim.style.opacity = 0.7 * smooth(part(t, bar(25), bar(26))) * (1 - smooth(part(t, bar(26, 2.6), STAMP)));
  };
});
