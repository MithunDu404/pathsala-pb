/* bars 6 to 13: the comb, the thrown ball, the pie, the cloud */
const combShape = `<svg class="at" style="width:330px;height:125px;overflow:visible" viewBox="-50 -14 100 38"><rect x="-47" y="-11" width="94" height="15" rx="6" fill="#0d6b60"/><rect x="-42" y="-8" width="84" height="3" rx="1.5" fill="#5cc4b4"/>${Array.from({ length: 16 }, (_, i) => `<rect x="${-44 + i * 5.65}" y="2" width="3.1" height="19" rx="1.5" fill="#0d6b60"/>`).join('')}</svg>`;
const paperBall = `<svg class="at" style="width:200px;height:200px;margin:-100px 0 0 -100px;overflow:visible" viewBox="-50 -50 100 100"><path d="M-31 -37L6 -47L36 -32L47 3L35 36L3 47L-34 35L-47 -2Z" transform="translate(7 9)" fill="#2a0a12" opacity=".2"/>
<path d="M-31 -37L6 -47L36 -32L47 3L35 36L3 47L-34 35L-47 -2Z" fill="#fffaf0"/><path d="M-31 -37L-4 -14L-47 -2ZM6 -47L36 -32L18 -9ZM18 -9L47 3L22 19Z" fill="#fff"/><path d="M-4 -14L18 -9L22 19L-9 16Z" fill="#efe5cf"/><path d="M22 19L35 36L3 47ZM-9 16L3 47L-34 35Z" fill="#d9ccb0"/><path d="M-47 -2L-9 16L-34 35ZM22 19L47 3L35 36Z" fill="#e6dac0"/></svg>`;
const place = (e, x, y, r = 0, k = 1, kx = k) => { e.style.transform = `translate(${f1(x)}px,${f1(y)}px) rotate(${f1(r)}deg) scale(${kx.toFixed(4)},${k.toFixed(4)})`; };

const CLIMB = 16, CLIMBED = bar(8, 2.7), climb = (t) => CLIMB * smooth(part(t, bar(7, 3.1), CLIMBED));
let thrower;
// where the comb goes: beside her, on her hair, on the heap, up with the paper, to her hands
const COMB = cut([[14, 1.55], [5.75, 1.55], [0.4, -2.7], [0.9, 0.6], [3.7, 0.7]], [[5, 0.05], [1.2, 0.05], [-1.25, -2.5], [-1.05, -0.35], [0.15, -0.6]]);

shot(bar(6), CLIMBED, (L) => {
  Object.assign(S, { a: 1, b: 1, f: 0, mix: 0, st: null, gap: null, skyA: 1, skyB: 1, s: 1, pos: {} }); if (TALL) Object.assign(S, { heap: [-0.5, 1.25], tuft: 0.72 }); S.scatter(cut(24, 9), 3.4, 9, 17);
  const title = L.head(cut('A comb can|pick up paper!', 'চিরুনি দিয়ে|কাগজ তোলা যায়!'), cut('left:112px;top:120px;font-size:142px', `${MID}top:215px;font-size:142px`)), comb = L.add(combShape), riya = (thrower = L.pup('girl', ...cut([1560, -10, 640], [770, -10, 890]), -1)); let cx = COMB[0][0], cy = 2, hopped = 0;
  cue(bar(6), 'scraps', { d: 1.6, n: 170, at: 0.35 }); for (let i = 0; i < 4; i++) cue(bar(6, 2.5 + i * 0.5), 'comb', { pan: 0.4, g: 0.6 });
  cue(bar(7, 1.7), 'static', { d: 0.6, pan: 0.1 }); cue(bar(7, 2), 'note', { n: 5, g: 0.8 }); cue(bar(7, 2.9), 'crumple', { pan: 0.35, g: 0.7 }); cue(bar(7, 3.5), 'throw', { g: 0.8, pan: 0.3 }); cue(bar(8), 'whoosh', { d: 1.7, at: 0.45, g: 0.9 });
  const eye = (t) => track(t, [[bar(6, 1.2), [0, 0, 0, 0]], [bar(6, 4.4), cut([1.5, -0.2, 1.7, 0.02], [0.3, -0.35, 1.2, 0.02])], [bar(7, 1.8), cut([0.9, -0.5, 1.6, 0.005], [-0.1, -0.55, 1.2, 0.005])], [bar(7, 4.4), [0, 0, 0, 0]]]);

  return (t, dt) => {
    const glow = smooth(part(t, bar(6), bar(6, 3))), up = climb(t); S.glow = [mix(0.5, 0.6, glow), mix(0.55, 0.15, glow)];
    const land = pow(1 - part(t, bar(6) - 0.02, bar(6) + 1.5), 3), [ex, ey, ez, er] = flow(eye, t, 0.4);
    S.cam = [ex, up + ey, land * -4 + ez, DIVE_ROLL * land + er]; ride(L); L.over.style.transform = `translateY(${up * U}px)`;
    if (t > bar(7, 3.1)) { S.skyA = 2; S.skyB = 1; S.edge = (up - 1.5) / 10; }
    riya.svg.style.transform = `translateX(${(1 - ease(part(t, bar(6) + 0.05, bar(6) + 1.25))) * 700}px)`; rise(title, t, bar(6, 1.6), 0.08);
    const float = smooth(part(t, bar(7, 1.6), bar(7, 2.6))) * (1 - smooth(part(t, bar(7, 3.2), bar(7, 3.8)))); title.classList.toggle('free', t > bar(7)); title.querySelectorAll('b').forEach((b, i) => { if (float > 0 && i > cut(2, 1)) b.style.transform += ` translateY(${-float * (9 + sin(t * 3 + i) * 5)}%) rotate(${float * sin(t * 2.4 + i * 2) * 1.6}deg)`; });

    const enter = ease(part(t, bar(6, 1), bar(6, 2.6))), rub = part(t, bar(6, 2.4), bar(6, 4.6)), go = smooth(part(t, bar(6, 4.5), bar(7, 1.6))), lift = smooth(part(t, bar(7, 1.6), bar(7, 2.6))), give = smooth(part(t, bar(7, 2.5), bar(7, 3.2))), px = cx;
    cx = mix(mix(mix(mix(COMB[0][0], COMB[1][0], enter) + sin((t - bar(6)) * 11) * cut(0.7, 0.5) * sin(rub * PI), COMB[2][0], go), COMB[3][0], lift), COMB[4][0], give);
    cy = mix(mix(mix(COMB[1][1], COMB[2][1], go) + sin(go * PI) * 0.9, COMB[3][1], lift), COMB[4][1], give) + inn(part(t, bar(7, 3), bar(7, 4))) * 9;
    S.comb.x = cx; S.comb.y = cy; S.comb.vx = (cx - px) / dt; S.comb.rot += (clamp(S.comb.vx * -1.3, -22, 22) - S.comb.rot) * min(1, dt * 9); S.charge = rub * 0.98 * (1 - part(t, bar(7, 2.9), bar(7, 3.3)));
    if (t > bar(7, 4)) S.s = 3;
    const x = W / 2 + cx * U, y = H / 2 - cy * U; comb.style.transform = `translate(${x - 165}px,${y - 46}px) rotate(${S.comb.rot}deg) scale(${cut(1, 1.28)})`;

    const wind = part(t, bar(7, 2.9), bar(7, 3.35)), threw = t > bar(7, 3.5);
    riya.pull = riya.local(x, y + up * U); riya.look(...(t > bar(7, 3) ? [-60, -420] : riya.pull)); riya.want.st = rub * (1 - go * 0.55) * (1 - part(t, bar(7, 3), bar(7, 3.4)));
    riya.face(rub < 0.1 ? 'smile' : go < 0.6 ? 'joy' : lift < 0.4 ? 'wow' : wind > 0 && !threw ? 'cheeky' : 'joy'); riya.want.lean = threw ? -6 : wind * 8;
    if (threw) cheer(riya, t); else if (wind > 0) { arm(riya, 0, -40, -118, 0.6); arm(riya, 1, -8, -106, 0.6); } else if (lift > 0.15) cheer(riya, t, 5); else { arm(riya, 0, -32, -92); arm(riya, 1, 32, -92); }
    if (threw && hopped < 1) { hopped = 1; riya.hop(300); }
  };
});

/* where the edge of the globe is, seen from the camera, at angle a from the top */
const GLOBE = 2.35;
const limb = (a) => {
  const [x, y0, q] = S.pos.c, y = y0 - 0.1, R = GLOBE * q, D = [S.cam[0] - x, S.cam[1] - y, CAM - S.cam[2]], l = hypot(...D), d = D.map((v) => v / l), c = (R * R) / l, r = R * sqrt(1 - (R * R) / (l * l));
  const h = hypot(d[0], d[2]), right = [d[2] / h, 0, -d[0] / h], top = [-(d[1] * d[0]) / h, h, -(d[1] * d[2]) / h];
  return proj(x + d[0] * c + (right[0] * sin(a) + top[0] * cos(a)) * r, y + d[1] * c + top[1] * cos(a) * r, d[2] * c + (right[2] * sin(a) + top[2] * cos(a)) * r);
};
const above = (a, h) => { const [x, y, q] = S.pos.c, r = (GLOBE + h) * q; return proj(x + sin(a) * r, y - 0.1 + cos(a) * r); };
const HANDS = 0.5, HEAD = 0.92, STAND = -0.2, FIRST = bar(8, 3.3), SECOND = bar(8, 4.7), THIRD = bar(9, 2.6), TOP = bar(10, 1.6), LAPS = [[THIRD, STAND + 0.03], [TOP, TAU], [bar(10, 3.2), TAU * 2], [bar(11), TAU * 3]];
const lap = (t) => track(t, LAPS);
// the globe under her feet, the globe with the whole orbit round it, the globe that becomes the pie, and the pie
const [NEAR, FAR, LAST_GLOBE, PIE] = cut([[0, -6.7, 2.55], [0, -5.6, 2.28], [3.9, 0.6, 1.66], [3.9, 0.6, 1.2]], [[0, -4.5, 1.7], [0, -0.95, 0.8], [0, -0.75, 1], [0, -0.75, 0.72]]);
const STANDING = cut(1, 420 / 236), BALL = cut((q) => q * 0.24, (q) => sqrt(q) * 0.44);

shot(bar(7, 3), bar(11, 1.6), (L) => {
  const ink = L.ink(), riya = L.pup('girl', 0, 0, 236 * STANDING); Object.assign(riya.svg.style, { left: `${-60 * STANDING}px`, bottom: 'auto', top: `${-224 * STANDING}px` });
  const balls = [0, 1, 2].map(() => L.add(paperBall)), wings = L.add('<svg class="at" style="overflow:visible;width:1px;height:1px"><g><rect x="-74" y="-15" width="44" height="30" rx="3" fill="#ffcf33"/><rect x="30" y="-15" width="44" height="30" rx="3" fill="#ffcf33"/><path d="M-52 -15V15M52 -15V15M-30 0H30" stroke="#c77f10" stroke-width="3"/></g></svg>');
  L.node.append(balls[2]);
  const css = `${MID}${cut('top:84px;font-size:150px', 'top:235px;font-size:164px')}`, say = cut(['Throw it.', 'Harder!', 'It never lands.'], ['ছুড়ে দাও!', 'আরও জোরে!', 'আর পড়ছেই না!']).map((x, i) => (i < 2 ? L.head(x, css, 'light') : L.type(x, css, 'light')));
  let arrived = false, hopped = false, from = null;
  cue(bar(8, 1), 'scraps', { d: 1.3, n: 90, g: 0.6 }); [[FIRST, 1], [SECOND, 1.25], [THIRD, 1.7]].forEach(([at, g], i) => { cue(at, 'throw', { g, pan: -0.1 }); cue(at + 0.02, 'note', { n: [2, 4, 7][i], g: 0.8 }); });
  cue(FIRST + 0.62, 'thump', { g: 0.5, pan: 0.2 }); cue(SECOND + 0.72, 'thump', { g: 0.55, pan: 0.45 });
  cue(TOP, 'whoosh', { d: 1.2, at: 0.5, g: 0.8, sweep: 1 }); cue(TOP, 'note', { n: 7, g: 0.7 }); cue(bar(10, 4.4), 'whoosh', { d: 1.4, at: 0.6, g: 0.9, sweep: 1 }); cue(bar(10, 3.2), 'rip', { d: 0.85, g: 0.6, pan: 0.2 });
  const view = (t) => track(t, [[bar(8, 2), [0, 0, 0, 0]], [bar(9, 2), cut([0.55, 0, 0.75, -0.03], [0.12, 0, 0.6, -0.025])], [bar(10, 2.6), [0, 0, 0, 0]]]);

  return (t) => {
    const throwAt = bar(7, 3.5), wide = smooth(part(t, bar(9, 2.4), bar(10, 1.4))), over = smooth(part(t, bar(10, 2.4), bar(11, 1.1)));
    if (t < CLIMBED) S.pos.c = [NEAR[0], CLIMB + NEAR[1], NEAR[2]];
    else {
      if (!arrived) { arrived = true; S.move(0, -CLIMB, 0); S.skyA = S.skyB = 2; S.edge = 2; }
      S.cam = flow(view, t, 0.4).map((v) => v * smooth(part(t, CLIMBED, CLIMBED + 0.5))); S.pos.c = NEAR.map((v, i) => mix(mix(v, FAR[i], wide), LAST_GLOBE[i], over));
    }
    S.glow = [mix(0.5, cut(0.72, 0.5), over), mix(0.3, cut(0.58, 0.42), over)]; S.globe = [-1.35 + (t - bar(8)) * 0.16, mix(0.3, 1.5, over)]; S.bare = true;
    if (t > bar(7, 3.8) && t < bar(10, 3.1)) { S.b = 2; S.f = part(t, bar(7, 3.8), bar(8, 2.8)); if (S.f === 1) { S.a = 2; S.f = 0; } }

    /* the throws: two arcs end on the ground, the third one meets itself */
    const arc = (at, len, end, high) => { const k = part(t, at, at + len), a = mix(STAND + 0.03, end, k); return [a, k < 1 ? HANDS + high * 4 * k * (1 - k) - HANDS * k * k : 0.045, k]; };
    const small = BALL(S.pos.c[2] / 2.55), hold = above(STAND + 0.035, HANDS), trail = [];
    const draw = (a0, a1, h, from = 0) => { const p = []; for (let i = 0; i <= 160; i++) { const k = mix(from, 1, i / 160); p.push(above(mix(a0, a1, k), h(k))); } if (from < 1) trail.push(line(points(p), cut(7 * (S.pos.c[2] / 2.55), 9), '#ff3b22')); };
    const wipe = smooth(part(t, bar(10, 1.8), bar(10, 2.9))), gone = 1 - wipe;

    const first = arc(FIRST, 0.62, cut(0.36, 0.22), 0.2), second = arc(SECOND, 0.72, cut(0.86, 0.56), 0.34);
    if (t < throwAt) { const grown = pop(t, bar(7, 3.05)), [hx, hy] = thrower.hand(0); from = [hx, hy - 34]; place(balls[0], ...from, t * 90, cut(0.62, 0.86) * grown); }
    else if (t < FIRST) {
      const k = part(t, throwAt, bar(8, 2.9)), x = mix(from[0], hold[0], smooth(k)), y = track(t, [[throwAt, from[1]], [bar(8, 1.5), cut(250, 560)], [bar(8, 2.9), hold[1]]]);
      place(balls[0], x, y, t * 420, mix(cut(0.62, 0.86), small, smooth(part(t, throwAt, bar(8, 2.6)))));
    } else { const [x, y] = above(first[0], first[1]); place(balls[0], x, y, first[2] * 500, small * gone); if (first[2] > 0) draw(STAND + 0.03, first[0], (i) => { const k = i * first[2]; return HANDS + 0.8 * k * (1 - k) - HANDS * k * k; }, wipe); }
    if (t < SECOND) place(balls[1], ...hold, 0, small * pop(t, bar(8, 4.1))); else { const [x, y] = above(second[0], second[1]); place(balls[1], x, y, second[2] * 700, small * gone); draw(STAND + 0.03, second[0], (i) => { const k = i * second[2]; return HANDS + 1.36 * k * (1 - k) - HANDS * k * k; }, wipe); }

    const orbit = mix(HEAD, 0.16, over), a = lap(t), height = (at) => mix(HANDS, orbit, smooth(part(at, STAND, STAND + 0.7)));
    if (t < THIRD) place(balls[2], ...hold, 0, small * pop(t, bar(9, 1.6)));
    else { const [x, y] = above(a, height(a)); place(balls[2], x, y, a * 200, small * 1.1 * (1 - part(t, bar(11), bar(11) + 0.15))); const tail = max(STAND + 0.03, a - TAU); draw(tail, a, (k) => height(mix(tail, a, k))); place(wings, x, y, a * 57.3, pop(t, TOP - 0.1) * 0.9 * (1 - over), pop(t, TOP - 0.1) * 0.9 * (1 - over)); }
    ink.innerHTML = t < bar(11) ? trail.join('') : '';
    if (t < THIRD) wings.style.transform = 'scale(0)';

    /* the sky turns coral behind the ball, like a clock hand */
    const sweep = a - TAU * 2; if (t >= bar(10, 3.2) && t < bar(11)) { const [x, y] = above(0, -GLOBE); S.skyA = 2; S.skyB = 3; S.gap = [x, H - y, min(sweep, 6.28), 4]; S.mix = sweep / TAU; }
    if (t >= bar(11)) { S.skyA = S.skyB = 3; S.gap = null; S.mix = 0; }

    /* Riya on top of the world */
    const [lx, ly] = limb(STAND), stand = pop(t, bar(8, 1.9)) * (S.pos.c[2] / 2.55) * cut(1, mix(1, 1.35, wide)), flat = 1 - smooth(part(t, bar(10, 2.4), bar(10, 3.5)));
    riya.svg.style.transform = `translate(${f1(lx)}px,${f1(ly + 5)}px) rotate(${STAND * 57}deg) scale(${stand},${stand * flat})`; riya.away = flat === 0 || t < bar(8, 1.8);
    const throwing = [FIRST, SECOND, THIRD].map((x) => t - x), last = throwing.filter((x) => x > 0).pop(), wait = throwing.find((x) => x < 0), windup = wait !== undefined && wait > -0.28;
    const duck = bump(t, TOP - 0.45, 0.9);
    riya.face(t < FIRST ? 'curious' : t < SECOND ? 'smile' : t < THIRD ? (windup ? 'cheeky' : 'curious') : abs(t - TOP) < 0.35 ? 'wow' : 'joy'); riya.want.lean = windup ? -11 : last !== undefined && last < 0.3 ? 11 : duck * 8; riya.want.hbExtra = duck * 20;
    const eye = t > THIRD ? above(a, height(a)) : t > SECOND ? above(second[0], second[1]) : t > FIRST ? above(first[0], first[1]) : [hold[0], hold[1] - 200]; riya.look(...riya.local(...eye));
    arm(riya, 0, -32, -92); arm(riya, 1, windup ? -20 : last !== undefined && last < 0.35 ? 62 : 40, windup ? -170 : last !== undefined && last < 0.35 ? -140 : -128, 0.7); if (t > bar(9, 4)) cheer(riya, t, 5);
    if (!hopped && t > THIRD) { hopped = true; riya.hop(260); }

    rise(say[0], t, bar(8, 2.2), 0.08, SECOND - 0.42); rise(say[1], t, SECOND - 0.06, 0.08, THIRD - 0.36); rise(say[2], t, THIRD + 0.04, 0.035, bar(10, 2.5));
    const adrift = smooth(part(t, bar(9, 4.6), bar(10, 1.6))); say[2].classList.toggle('free', adrift > 0 && t < bar(10, 2.5)); if (adrift > 0) say[2].querySelectorAll('b').forEach((b, i) => { b.style.transform += ` translateY(${(adrift * (1 - smooth(part(t, bar(10, 1.6), bar(10, 2.5)))) * sin(t * 2.6 - i * 0.5) * 9).toFixed(2)}%)`; });
  };
});

const SLICES = LANG.now.hobbies.map((name, i) => [name, [7, 5, 5, 6, 7][i]]), CUTS = [0, 7, 12, 17, 23].map((n) => (n / 30) * TAU);
const CLOUDS = bar(12, 2.4);

shot(bar(10, 3.1), CLOUDS, (L) => {
  const ink = L.ink(), count = L.head(cut('30 friends.', '৩০ জনের শখ,'), cut('left:112px;top:330px;font-size:176px', `${MID}top:200px;font-size:156px`)), look = L.head(cut('One look.', 'এক নজরে!'), cut('left:112px;top:520px;font-size:176px', `${MID}top:380px;font-size:156px`));
  const labels = SLICES.map(([name, n], i) => L.add(`<div class="at" style="text-align:center;font-weight:800;font-size:${i === 2 ? cut(62, 72) : cut(46, 58)}px;line-height:1.05;color:${i % 2 ? '#1d0c12' : '#fff'}">${name}<br>${cut(n, `${digits(n)} জন`)}</div>`));
  const cutAt = CUTS.map((_, i) => bar(11, 1 + i * 0.42)), STORY = bar(11, 3), LEAVE = bar(11, 3.6), number = count.querySelector('b'); S.pitch = -0.16; S.pulls = [0, 0, 0, 0, 0]; number.style.width = cut('2ch', `${number.offsetWidth}px`); number.className = 'count';
  cutAt.forEach((at, i) => { cue(at, 'slice', { pan: 0.25, g: 0.9 }); cue(at + 0.02, 'note', { n: i + 3, pan: 0.25 }); }); cue(bar(12, 1.4), 'whoosh', { d: 1.7, at: 0.6, g: 1.1, deep: 1 }); cue(bar(12), 'scraps', { d: 1.6, n: 170 });

  return (t) => {
    S.pos.d = PIE;
    if (t < bar(11, 2)) { S.a = 2; S.b = 3; S.f = part(t, bar(10, 3.1), bar(11, 1.3)); if (S.f === 1) { S.a = 3; S.f = 0; } }
    const leave = part(t, LEAVE, bar(12, 1.9)), story = t > STORY ? 1 : 0, push = smooth(part(t, bar(10, 4), bar(11, 4))) * (1 - smooth(leave));
    S.cam = [0, 0, 0.35 * push, 0.02 * push];
    number.textContent = digits(Math.round(30 * ease(part(t, bar(10, 4.2), bar(11, 2.8)))));
    S.pulls = SLICES.map((_, i) => (t < cutAt[i] ? 0 : i === 2 && story ? 1 : 0.2));
    S.fling = pow(leave, 2.4) * 1.02;

    /* the red line cuts the slices */
    const [cx, cy] = proj(PIE[0], PIE[1] - 0.1, 0.5); let d = '';
    CUTS.forEach((a, i) => { const k = ease(part(t, cutAt[i] - 0.2, cutAt[i] + 0.16)), z = ease(part(t, cutAt[i] + 0.06, cutAt[i] + 0.46)), r = 3.25 * PIE[2] * U * 1.12; if (k > 0 && z < 1) d += line(`M${cx + sin(a) * r * z} ${cy - cos(a) * r * z}L${cx + sin(a) * r * k} ${cy - cos(a) * r * k}`, 9, '#ff3b22'); });
    ink.innerHTML = d;

    labels.forEach((e, i) => {
      const [x, y, k] = proj(...S.pieLabel(i)), big = pop(t, cutAt[i] + 0.12) * (i === 2 ? 1 + 0.25 * smooth(part(t, STORY, STORY + 0.6)) : 1);
      e.style.transform = `translate(${f1(x)}px,${f1(y)}px) translate(-50%,-50%) scale(${big * mix(1, k * (1 + S.fling * 1.4), leave) * (i === 2 ? 1 : 1 - part(leave, 0, 0.5))})`;
    });
    rise(count, t, bar(10, 4.3), 0.1, LEAVE + 0.1); rise(look, t, bar(11, 1.8), 0.1, LEAVE + 0.16);

    if (t > bar(11, 3.9)) { const k = smooth(part(t, bar(11, 3.9), CLOUDS)); S.skyA = 3; S.skyB = 4; S.gap = [W / 2 + PIE[0] * U * (1 - smooth(leave)), H / 2, k * 1560, 1]; S.mix = k; }
    labels[2].style.opacity = 1 - smooth(part(t, bar(11, 4.3), bar(12, 1.2)));
  };
});

shot(bar(11, 4.4), bar(14), (L) => {
  const left = L.head('The boy walked all day,', cut('left:100px;bottom:64px;font-size:64px', `${MID}top:225px;font-size:84px`), 'light'), right = L.head('searching for the', cut('left:1130px;bottom:64px;font-size:64px', 'left:112px;top:336px;font-size:84px'), 'light');
  const chip = L.add(`<div class="h" style="${cut('left:1580px;bottom:58px;font-size:64px;width:236px', `left:${112 + right.offsetWidth + 26}px;top:334px;font-size:78px;width:270px`)};text-align:center;background:#ffcf33;padding:4px 0 12px;border-radius:12px 8px 13px 7px">clouds.</div>`, L.over), boy = L.pup('boy', ...cut([960, -8, 380], [540, -10, 720]));
  const meaning = TALL && L.head('ছেলেটা সারাদিন হাঁটল,|মেঘ খুঁজতে খুঁজতে।', `${MID}top:480px;font-size:72px;color:#ffcf33`);
  S.st = null; cue(bar(12, 1.6), 'steps', { d: 2.2, pan: -0.3 }); cue(bar(12, 3), 'note', { n: 4, g: 0.8, pan: 0.5 }); cue(bar(12, 4.4), 'scraps', { d: 1.3, n: 140, g: 0.8 }); cue(bar(13), 'note', { n: 6, g: 0.8, pan: 0.4 }); cue(bar(12, 4.6), 'rain', { d: bar(13, 4) - bar(12, 4.6) });
  const eye = (t) => { const k = smooth(part(t, CLOUDS, bar(13, 4.4))); return [0, k * -0.1, k * 1.3, 0.014 * sin(k * PI)]; };

  return (t, dt) => {
    if (t > CLOUDS) { S.cam = eye(t); ride(L); }
    [S.pos.i, S.pos.j] = cut([[0, 1.5, 1.5], [0, 1.45, 1.55]], [[0, 0.1, 0.6], [0, 0.05, 0.62]]); S.s = 3; if (meaning) rise(meaning, t, bar(12, 4.5), 0.08);
    if (t < bar(12, 4)) { S.a = 3; S.b = 8; S.f = part(t, bar(11, 4.6), bar(12, 3.4)); if (S.f === 1) { S.a = 8; S.f = 0; S.fling = 0; } }
    else { S.a = 8; S.b = 9; S.f = part(t, bar(12, 4), bar(13, 2)); if (S.f === 1) { S.a = 9; S.f = 0; } }
    if (t > CLOUDS) { S.skyA = S.skyB = 4; S.gap = null; S.mix = 0; }
    S.glow = [0.5, 0.62]; S.rain += dt * (1 - smooth(part(t, bar(13, 3.2), bar(13, 3.9))));

    rise(left, t, bar(12, 1.3), 0.07); rise(right, t, bar(12, 2.4), 0.07);
    const turn = smooth(part(t, bar(12, 4.2), bar(13, 1.8))), half = turn < 0.5; if (chip.dataset.word !== String(half)) { chip.dataset.word = half; chip.textContent = half ? 'clouds.' : 'মেঘ।'; }
    chip.style.transform = `scale(${pop(t, bar(12, 3))}) scaleY(${abs(cos(turn * PI)).toFixed(3)})`;

    const walk = part(t, bar(11, 4.8), bar(12, 4.3)), x = mix(-900, 0, 1 - pow(1 - walk, 1.6)); boy.svg.style.transform = `translateX(${x}px)`;
    boy.want.walk = 1 - part(walk, 0.8, 1); boy.look(walk < 1 ? 160 : 0, -700); boy.want.umb = -4 + sin(t * 2) * 3; boy.face(t < bar(12, 4.4) ? 'curious' : t < bar(13, 2.2) ? 'wow' : 'joy'); arm(boy, 0, -32, -92); arm(boy, 1, 38, -112); if (t > bar(13, 1)) arm(boy, 0, -60, -150 + sin(t * 5) * 4, 1);
  };
});
