/* bars 27 to 36: PASS, the mentor, the wall of chapters, the kite */
const DESK_POS = cut([-3.6, -0.5, 0.94], [-0.6, 0.2, 0.52]), BACK = bar(28, 3), ZOOM = [bar(30, 2.8), bar(31, 1.8)], WIDE = cut(6.2, 8.4), FOLD = bar(32, 3);
const deep = (t) => smooth(part(t, ...ZOOM));

shot(bar(26, 4.4), bar(29, 1.5), (L) => {
  const did = L.type(cut('She did it|herself.', 'নিজেই পেরেছে!'), cut('left:1492px;top:384px;font-size:106px', `${MID}top:195px;font-size:158px`), 'light'), riya = L.pup('girl', ...cut([300, 40, 660], [540, -190, 640])), throwAll = confetti(L, 130, 1500), HOPS = [bar(27, 3), bar(28, 1)];
  let hit = false, hops = 0;
  cue(STAMP, 'slam', { g: 0.7 }); cue(STAMP, 'scraps', { d: 1.8, n: 120, at: 0.15, g: 0.8 }); cue(STAMP + 0.3, 'whoosh', { d: 1.3, at: 0.35, g: 0.8 }); [0, 2, 4, 5].forEach((n) => cue(STAMP + 0.015 * n, 'note', { n, g: 0.8 })); cue(bar(27, 1.8), 'check', { pan: 0 }); [5, 7, 9].forEach((n, i) => cue(bar(27, 2) + i * BEAT / 4, 'note', { n, g: 0.8, pan: 0.1 * i }));
  for (let i = 0; i < 8; i++) cue(bar(27, 3) + i * 0.04, 'note', { n: 2 + (i % 5), g: 0.35, pan: 0.5 }); cue(BACK + 0.5, 'whoosh', { d: 1.4, at: 0.45, g: 0.8, sweep: 1 });

  return (t) => {
    const n = t - STAMP; riya.svg.style.visibility = n > 0 ? 'visible' : 'hidden';
    if (n < 0) return;
    if (!hit) { hit = true; Object.assign(S, { a: 6, b: 6, f: 0, rigid: true, write: 1, red: FIRST_TICK, skyA: 6, skyB: 12 }); }
    S.red = mix(FIRST_TICK, BOTH_TICKS, smooth(part(t, bar(27, 1.4), bar(27, 2.4))));
    if (t < BACK) { const on = n * part(n, 0, 0.8); S.pos.g = PASS_POS; S.lean = [PASS_LEAN[0] + 0.04 * on, PASS_LEAN[1]]; S.cam = [0.1 * on, 0, PASS_CAM[2] + on * 0.2, PASS_CAM[3] + 0.022 * on]; S.glow = [0.52, 0.5]; ride(L); }

    /* the red of the pass spreads from under the stamp */
    const [x, y] = pageAt(610, 1150), wave = part(n, 0, 0.95); if (wave < 1) { S.gap = [x, H - y, pow(wave, 1.5) * 1500, 1]; S.mix = wave; } else if (t < BACK) { S.skyA = 12; S.gap = null; S.mix = 0; }
    throwAll(n, W / 2, cut(700, 1200));
    const come = ease(part(n, 0.05, 1.05)), go = pow(part(t, BACK - 0.1, BACK + 0.75), 2.2); riya.svg.style.transform = `translate(${-go * 500}px,${(1 - come) * 800 + go * 600}px) rotate(${(-go * 8 + sin(n * 2.6) * 1.2).toFixed(2)}deg)`;
    riya.face('joy'); cheer(riya, t, 6); riya.want.kick = 1; if (hops < 2 && t > HOPS[hops]) { hops++; riya.hop(330); }
    rise(did, t, bar(27, 2.6), 0.035, BACK - 0.3);
  };
});

shot(BACK, ZOOM[1], (L) => {
  const line1 = L.head(cut('A mentor sees every page.', 'মেন্টর সব খাতা দেখেন।'), cut('left:996px;bottom:84px;font-size:86px', `${MID}top:215px;font-size:106px`), 'light'), PASSED = cut('passed just now', 'এইমাত্র পাশ করল');
  const list = L.add(`<div class="paper" style="--p:#0d6b60;color:#fffaf0;${cut('left:1000px;top:52px;width:640px', 'left:412px;top:432px;width:620px')};padding:34px 50px 20px"><div style="font-weight:800;font-size:50px;margin-bottom:14px">${cut('My students', 'আমার ছাত্রছাত্রী')}</div>${cut([['Riya', PASSED], ['Soumya', 'stuck on pie charts'], ['Ayesha', '1 question left']], [['রিয়া', PASSED], ['সৌম্য', 'পাই চিত্রে আটকে আছে'], ['আয়েশা', '১টা প্রশ্ন বাকি']]).map(([n, q]) => `<div class="row" style="display:grid;grid-template-columns:160px 1fr;align-items:center;gap:4px 18px;margin-bottom:12px;transform-origin:0 50%"><b style="font-size:38px">${n}</b><span class="track" style="margin:0;height:17px"></span><span></span><small style="font-size:29px">${q}</small></div>`).join('')}</div>`);
  const ask = L.add(`<div class="paper" style="--p:#ffcf33;${cut('left:1210px;top:566px;width:620px', 'left:340px;top:1340px;width:680px')};padding:34px 44px 36px"><div style="font-weight:650;font-size:${cut(42, 46)}px;line-height:1.22">${cut('AI said no, but the answer is right?', 'উত্তর ঠিক, তবু AI ভুল বলেছে?')}</div><div class="go" style="display:inline-grid;margin-top:16px;color:#fff;font-weight:800;font-size:44px;padding:16px 36px 20px;border-radius:14px 9px 14px 8px;overflow:hidden;white-space:nowrap"><span style="grid-area:1/1;justify-self:start">${cut('You decide', 'আপনি ঠিক করুন')}</span><span style="grid-area:1/1;justify-self:start">${cut('Counted as right ✓', 'ঠিক ধরা হলো ✓')}</span></div></div>`);
  const tracks = [...list.querySelectorAll('.track')], rows = [...list.querySelectorAll('.row')], button = ask.querySelector('.go'), answers = [...button.children], widths = answers.map((e) => e.offsetWidth + 72), TAP = bar(30, 1), pointer = L.add('<svg class="at" style="overflow:visible;width:1px;height:1px"><path d="M10 14V112L36 88L54 130L76 120L58 80H94Z" fill="#2a0a12" opacity=".22"/><path d="M0 0V98L26 74L44 116L66 106L48 66H84Z" fill="#fffaf0" stroke="#2a0a12" stroke-width="7" stroke-linejoin="round"/></svg>', L.over);
  const lean0 = [...S.lean], cam0 = [...S.cam], FILL = [bar(29, 2), bar(29, 2.5), bar(29, 3)];
  cue(bar(29, 1.4), 'card', { pan: 0.4, g: 0.8 }); FILL.forEach((at, i) => { cue(at, 'note', { n: 3 + i, g: 0.6, pan: 0.4 }); cue(at, 'slide', { d: 0.7, g: 0.4, pan: 0.4 }); }); cue(bar(29, 3.5), 'card', { pan: 0.5, g: 0.8 }); cue(TAP, 'tap', { g: 1, pan: 0.45 }); [4, 6, 9].forEach((n, i) => cue(TAP + 0.08 + i * BEAT / 4, 'note', { n, g: 0.9, pan: 0.4 }));
  cue(bar(30, 2), 'slide', { d: 0.6, g: 0.5, pan: 0.4 }); cue(bar(30, 4.4), 'whoosh', { d: 1.9, at: 0.5, g: 1, deep: 1 });

  return (t) => {
    const j = smooth(part(t, BACK, bar(29, 1.4))), z = deep(t), k = pow(WIDE, 1 - z), [cx, cy] = proj(S.pos.g[0], S.pos.g[1]), since = max(0, t - bar(29)), live = ((since * since) / (since + 0.6)) * (1 - z);
    S.pos.g = PASS_POS.map((v, i) => mix(v, DESK_POS[i], j)); S.lean = [mix(lean0[0], 0.1 + 0.03 * sin(t * 1.1), j), mix(lean0[1], -0.12, j)];
    S.cam = [mix(cam0[0], live * cut(0.16, 0.03), j) * (1 - z), mix(cam0[1], 0, j) * (1 - z), mix(cam0[2], 0, j) + live * 0.26, mix(cam0[3], cut(0.09, 0.05) - live * cut(0.026, 0.014), j) * (1 - z)];
    S.skyA = 0; S.skyB = 12; S.mix = 1 - j; S.gap = [cx, H - cy, (1 - smooth(part(t, BACK - 0.1, bar(29, 1.2)))) * 1500, 1]; S.glow = [0.4, 0.5]; if (j === 1) { S.gap = null; S.skyB = 0; }
    if (z > 0) { const [tx, ty] = spotOf(1), x = mix(DESK_POS[0], (tx - W / 2) / U, z), y = mix(DESK_POS[1], (H / 2 - ty) / U + cut(0.03, 0.18), z); S.pos.g = [x, y, DESK_POS[2] * (k / WIDE)]; S.lean = [S.lean[0] * (1 - z), mix(-0.12, 0, z)]; }

    const out1 = (d) => pow(part(t, ZOOM[0] - 0.25 + d, ZOOM[0] + 0.55 + d), 2.2), a = ease(part(t, bar(29, 0.6), bar(29, 2.6))), b = ease(part(t, bar(29, 2.7), bar(29, 4.7)));
    list.style.transform = `translate(${((1 - a) * 1000 + out1(0) * 1000).toFixed(2)}px,${(sin(t * 1.3) * 6).toFixed(2)}px) rotate(${(-3 + sin(t * 0.9) * 0.5 + (1 - a) * 4 + out1(0) * 4).toFixed(3)}deg)`; ask.style.transform = `translate(${((1 - b) * 900 + out1(0.08) * 900).toFixed(2)}px,${(sin(t * 1.2 + 2) * 6).toFixed(2)}px) rotate(${(2.5 + sin(t + 1) * 0.5 - (1 - b) * 4 + out1(0.08) * 4).toFixed(3)}deg)`;
    const done = bar(30, 2); [100, 46, 88].forEach((p, i) => { const q = p * ease(part(t, FILL[i], FILL[i] + 1)) + (i === 2 ? 12 * smooth(part(t, done - 0.2, done + 0.4)) : 0); tracks[i].style.background = `linear-gradient(90deg,#ffcf33 ${q}%,#ffffff33 ${q}%)`; rows[i].style.transform = `scale(${pop(t, FILL[i] - 0.15) + (i === 2 ? 0.05 * bump(t, done - 0.2, 0.9) : 0)})`; });
    const status = rows[2].querySelector('small'); status.style.opacity = 1 - bump(t, done - 0.2, 0.4); if (t > done && status.textContent !== PASSED) status.textContent = PASSED;
    const press = bump(t, TAP - 0.22, 0.5), sure = smooth(part(t, TAP - 0.02, TAP + 0.45)); button.style.transform = `scale(${1 - 0.06 * press})`; button.style.width = `${mix(...widths, sure)}px`; button.style.background = `color-mix(in srgb, #0d6b60 ${(sure * 100).toFixed(1)}%, #d92413)`;
    answers.forEach((e, i) => { e.style.transform = `translateY(${((i ? 1 - sure : -sure) * 150).toFixed(2)}%)`; });
    const [px, py] = flow((x) => track(x, cut([[bar(29, 3.4), [1990, 1120]], [TAP - 0.1, [1420, 742]], [TAP + 0.25, [1420, 742]], [bar(30, 3.4), [2050, 700]]], [[bar(29, 3.4), [1160, 1900]], [TAP - 0.1, [600, 1518]], [TAP + 0.25, [600, 1518]], [bar(30, 3.4), [1220, 1600]]])), t, 0.25); pointer.style.transform = `translate(${px.toFixed(2)}px,${py.toFixed(2)}px) rotate(${-8 + 4 * press}deg) scale(${1 - 0.12 * press})`;
    rise(line1, t, bar(29, 1.6), 0.08, ZOOM[0] - 0.3);
  };
});

const stampShape = '<svg class="at" style="overflow:visible;width:1px;height:1px"><g transform="rotate(-9)"><rect x="-330" y="-150" width="660" height="300" rx="34" fill="#fffaf0" opacity=".94"/><rect x="-330" y="-150" width="660" height="300" rx="34" fill="none" stroke="#d92413" stroke-width="22"/><rect x="-298" y="-118" width="596" height="236" rx="18" fill="none" stroke="#d92413" stroke-width="7"/><text text-anchor="middle" y="' + cut('76', '82') + '" font-family="Anek Bangla" font-weight="800" font-size="' + cut('226', '236') + '" fill="#d92413" letter-spacing="4">' + cut('PASS', LANG.now.sheet.pass) + '</text></g></svg>';
shot(bar(26, 2.4), bar(31, 2), (L) => {
  const shade = L.add(stampShape.replace(/#fffaf0|#d92413/g, '#2a0a12')), stamp = L.add(stampShape);
  return (t) => {
    /* it glides in and is pressed down in one move */
    const come = ease(part(t, bar(26, 2.4), STAMP - 0.12)), up = 1 - pow(part(t, bar(26, 3), STAMP), 2.6), near = smooth(part(t, bar(26, 2.6), STAMP));
    const a = pageAt(610, 1150), b = pageAt(710, 1150), c = pageAt(610, 1250), m = [(b[0] - a[0]) / 100, (b[1] - a[1]) / 100, (c[0] - a[0]) / 100, (c[1] - a[1]) / 100, a[0], a[1]].map((v, i) => mix(cut([1.02, -0.05, 0.05, 1.02, 1000, 760], [0.9, -0.05, 0.05, 0.9, 560, 1180])[i], i < 4 ? v * 1.25 : v, near));
    stamp.style.transform = `translate(${(1 - come) * 700}px,${(1 - come) * -1400 - up * 120}px) rotate(${(1 - come) * 12}deg) matrix(${m.join()}) scale(${1 + up * 0.75})`;
    shade.style.transform = `translate(${(1 - come) * 900 + up * 110}px,${(1 - come) * -900 + up * 170}px) matrix(${m.join()}) scale(${1 + up * 0.62})`; shade.style.opacity = t < STAMP ? 0.2 * come * min(1, up * 4) : 0;
  };
});

const READY = { science: [0, 1], math: [0, 1], english: [1, 2] }, SHELF = { science: '#ffc83a', math: '#ff8b63', english: '#7fd0c0' }, KITE = ['#f2331f', '#fff8ea', '#1f53d6', '#ffcf33'];
const CHAPTERS = BOOKS.flatMap((b) => b.c.map(([, bn, en], i) => ({ name: cut(en, bn) || bn, color: SHELF[b.id], on: READY[b.id].includes(i) })));
const COLUMNS = cut(11, 5);
let spotOf = null;

shot(bar(29), bar(33, 2), (L) => {
  const zoom = L.add(`<div class="at" style="width:${W}px;height:${H}px;transform-origin:0 0;visibility:hidden"></div>`), tilt = (d) => `perspective(2600px) rotateX(${16 - d * 6}deg) rotate(${-3 + d * 2.6}deg) scale(${1 + d * 0.03})`;
  const wall = L.add(`<div class="wall" style="${cut('left:76px;top:48px;width:1768px', 'left:54px;top:520px;width:972px')};transform:${tilt(0)};transform-origin:50% 40%">${CHAPTERS.map((c) => `<div class="cell"><div class="off">${c.name}</div>${c.on ? `<div class="on" style="background:${c.color};box-shadow:0 0 0 7px #fffaf0,14px 20px 0 rgb(10 10 60/.35);transform:scale(0)">${c.name}</div>` : ''}</div>`).join('')}</div>`, zoom);
  const shade = L.add(`<div class="at" style="top:auto;bottom:0;width:100%;height:340px;opacity:0;background:linear-gradient(transparent,#0c2688 58%)"></div>`), css = 'bottom:76px;font-size:112px', ready = L.head(cut('6 chapters ready.', '৬টা অধ্যায় তৈরি।'), cut(css, `${MID}top:180px;font-size:126px`), 'light'), rest = L.head(cut('49 on the way.', 'আরও ৪৯টা আসছে।'), cut(css, `${MID}top:328px;font-size:126px`), 'light');
  const [six, many] = [ready, rest].map((h, i) => { const b = h.querySelectorAll('b')[cut(0, i)]; b.style.width = cut(`${i + 1}ch`, `${b.offsetWidth}px`); b.className = 'count'; return b; }), left = (W - ready.offsetWidth - rest.offsetWidth - 34) / 2; if (!TALL) { ready.style.left = `${left}px`; rest.style.left = `${left + ready.offsetWidth + 34}px`; }
  const cells = [...wall.children], spots = cells.map((c) => { const r = c.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }), lit = cells.map((c, i) => [c.querySelector('.on'), i]).filter(([e]) => e).sort((a, b) => (a[1] === 1 ? -1 : b[1] === 1 ? 1 : a[1] - b[1])).map(([e, i], n) => ({ e, i, at: ZOOM[1] - 0.05 + n * BEAT * 0.45 }));
  const COUNT = [bar(31, 4.4), bar(32, 1.6)]; spotOf = (i) => spots[i]; let folded = null;
  lit.forEach(({ at, i }, n) => { cue(at, 'note', { n: n + 2, g: 1, pan: panAt(spots[i][0]) }); }); cue(COUNT[0], 'ticks', { d: COUNT[1] - COUNT[0], g: 0.6 }); cue(FOLD, 'scraps', { d: 1.6, n: 170, at: 0.45 }); cue(FOLD + 0.7, 'whoosh', { d: 1.8, at: 0.45, g: 0.9, sweep: 1 });

  return (t) => {
    const z = deep(t); if (z === 0) return;
    const k = pow(WIDE, 1 - z), from = [W / 2 + DESK_POS[0] * U, H / 2 + (0.2 - DESK_POS[1]) * U], [tx, ty] = spots[1], drift = smooth(part(t, ZOOM[0] + 0.5, FOLD));
    zoom.style.visibility = 'visible'; zoom.style.opacity = smooth(part(t, ZOOM[0] + 0.35, ZOOM[0] + 0.8)); zoom.style.transform = `translate(${mix(from[0], tx, z)}px,${mix(from[1], ty, z)}px) scale(${k}) translate(${-tx}px,${-ty}px)`;
    shade.style.opacity = cut(1, 0) * smooth(part(t, ZOOM[1] - 0.4, ZOOM[1] + 0.2)) * (1 - smooth(part(t, FOLD - 0.1, FOLD + 0.5)));
    if (!folded) wall.style.transform = tilt(drift);
    lit.forEach(({ e, at }, i) => { e.style.transform = `scale(${1.1 * pop(t, at)}) rotate(${(i % 2 ? 1 : -1) * 2.5}deg)`; });
    six.textContent = digits(max(1, lit.filter(({ at }) => t >= at).length)) + cut('', 'টা'); many.textContent = digits(max(1, Math.round(49 * ease(part(t, ...COUNT))))) + cut('', 'টা');
    rise(ready, t, ZOOM[1] - 0.15, 0.12, FOLD - 0.1); rise(rest, t, COUNT[0] - 0.2, 0.08, FOLD - 0.04); if (t > ZOOM[1] + 0.25 && t < FOLD) S.pos.g = [0, 60, 1];

    /* the wall turns over and folds itself into a kite */
    if (t >= FOLD) {
      if (!folded) { folded = cells.map((c, i) => { const r = c.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; return { x, y, w: r.width, h: r.height, d: hypot(x - W / 2, y - cut(480, 1150)) / 1700, e: L.add(`<div class="at" style="width:${r.width}px;height:${r.height}px;margin:${-r.height / 2}px 0 0 ${-r.width / 2}px;border-radius:9px;background:${KITE[(i * 7 + (i >> 2)) % 4]}"></div>`) }; }); }
      const [kx, ky] = proj(...S.kite);
      folded.forEach((f, i) => { const a = smooth(part(t, FOLD + f.d * 0.6, FOLD + f.d * 0.6 + 0.5)), b = smooth(part(t, FOLD + 0.25 + f.d * 0.6, FOLD + 1.15 + f.d * 0.6)), row = floor(i / COLUMNS) - cut(2, 5), col = (i % COLUMNS) - cut(5, 2), sway = sin(b * PI) * 90 * (i % 2 ? 1 : -1); f.e.style.visibility = a > 0.5 && b < 1 ? 'visible' : 'hidden'; cells[i].style.transform = `scaleX(${max(0, cos(a * PI))})`; f.e.style.transform = `translate(${mix(f.x, kx + col * cut(24, 60) * (1 - abs(row) * cut(0.3, 0.17)), b) + sway}px,${mix(f.y, ky + row * cut(90, 38), b) - abs(sway) * 0.8}px) rotate(${-3 + b * (45 + (i % 5) * 18)}deg) scale(${abs(cos(a * PI)) * mix(1, 0.12, b)},${mix(1, 0.12, b)})`; });
    }
  };
});

const HIT = bar(35), SPELL = cut({ step: BEAT / 4, notes: [0, 2, 3, 4, 2, 3, 4, 5, 7, 10] }, { step: BEAT / 2, notes: [0, 2, 4, 7, 10] }), LETTERS = bar(34) - (SPELL.notes.length - 1) * SPELL.step;
const KITE_PATH = cut(
  [[0.3, -0.5, 1.15], [1.4, -1.2, 1.1], [5.9, 0.4, 0.92], [5.5, 1.3, 0.95], [5.1, 0.65, 1.12], [5.35, 0.85, 1.16], [5.15, 0.7, 1.17]],
  [[0, -1.4, 0.72], [0.15, -1.9, 0.7], [0.8, -0.5, 0.58], [0.7, -1.4, 0.62], [0.45, -2.1, 0.66], [0.52, -1.95, 0.67], [0.46, -2.05, 0.68]]);
shot(FOLD, 90, (L) => {
  const far = cut([[1290, 150, 46, '#1f53d6', 0], [1130, 300, 30, '#0f7d70', 2], [905, 118, 36, '#ff7fae', 4]], [[150, 1010, 46, '#1f53d6', 0], [290, 1190, 30, '#0f7d70', 2], [975, 850, 36, '#ff7fae', 4]]).map(([x, y, s, c, p]) => ({ x, y, p, e: L.add(`<svg class="at" style="overflow:visible;width:1px;height:1px"><path d="M0 ${s * 1.2}Q${-s * 0.9} ${s * 3} ${s * 0.3} ${s * 4.4}T${-s * 0.6} ${s * 7.4}" fill="none" stroke="#fffaf0" stroke-width="4" stroke-linecap="round"/><path d="M0 ${-s * 1.2}L${s * 0.9} 0L0 ${s * 1.2}L${-s * 0.9} 0Z" fill="${c}" stroke="#fffaf0" stroke-width="7" stroke-linejoin="round"/></svg>`) }));
  const ink = L.ink(), riya = L.pup('kite', ...cut([930, -6, 340], [215, -6, 560])), name = L.type(cut('Pathshala 8', 'পাঠশালা ৮'), cut('left:108px;top:204px;font-size:204px', `${MID}top:180px;font-size:212px`)), motto = L.head(cut('Get the picture.', 'ছবিতে দেখো।'), cut('left:114px;top:430px;font-size:82px;font-weight:650', `${MID}top:440px;font-size:100px;font-weight:650`)), throwAll = confetti(L, 60, 950);
  const link = L.add(`<div class="tag" style="${cut('left:114px;top:560px', 'top:600px')};background:#d92413;color:#fff;font-size:${cut(54, 62)}px;padding:16px 38px 22px;transform-origin:0 50%">pathsala-bay.vercel.app</div>`, L.over), small = L.head(cut('An independent study app, not an official Board site.', 'স্বাধীন পড়ার অ্যাপ, পর্ষদের সরকারি সাইট নয়।'), cut('left:114px;bottom:44px;font-size:30px;font-weight:600;letter-spacing:0', `${MID}top:738px;font-size:38px;font-weight:600`));
  if (TALL) link.style.left = `${(W - link.offsetWidth) / 2}px`;
  const glow0 = [...S.glow], HOPS = [HIT, bar(36, 1)]; let thrown = false, hops = 0; riya.svg.style.transform = 'translateX(-1400px)';
  cue(bar(33, 0.8), 'steps', { d: 1.7, pan: -0.3 }); cue(bar(33, 2.6), 'whoosh', { d: 1.6, at: 0.5, g: 0.6, pan: 0.5 }); SPELL.notes.forEach((n, i) => cue(LETTERS + i * SPELL.step, 'note', { n, g: i === SPELL.notes.length - 1 ? 1.2 : 0.8, pan: -0.6 + i * 0.05 }));
  cue(bar(34, 3), 'slide', { d: 0.85, pan: -0.4, g: 0.6 }); cue(HIT, 'boom', { g: 0.6 }); [0, 2, 4, 5, 7].forEach((n) => cue(HIT + n * 0.02, 'note', { n, g: 0.7 })); cue(HIT, 'scraps', { d: 1.8, n: 80, at: 0.15 });

  return (t) => {
    S.pos.h = flow((x) => track(x, [FOLD, bar(32, 4.8), bar(33, 3), bar(34, 1.4), bar(35, 1), bar(36, 1), 68].map((at, i) => [at, KITE_PATH[i]])), t, 0.6);
    if (t > FOLD + 0.42) { if (!thrown) { thrown = true; Object.assign(S, { a: 7, b: 7, f: 0, rigid: false, st: null }); S.scatter(15, -3.4, 7, 0, true); } }
    const g = smooth(part(t, FOLD + 0.1, bar(33, 2.4))); S.skyA = 0; S.skyB = 7; S.edge = mix(1.15, -0.15, g); S.mix = g; if (g === 1) { S.skyA = 7; S.edge = 2; } S.glow = [mix(glow0[0], cut(0.72, 0.6), g), mix(glow0[1], cut(0.62, 0.42), g)]; S.cam = [0, 0, 0.7 * smooth(part(t, bar(33), 68)), 0.03 * bump(t, FOLD + 0.2, bar(34, 3) - FOLD)];

    const run = part(t, bar(32, 4.6), bar(33, 4.8)), x = cut(-1400, -560) * (1 - run) ** 1.8; riya.svg.style.transform = `translateX(${x}px)`; riya.want.walk = run < 1 ? 1.2 * (1 - part(run, 0.85, 1)) : 0;
    const [kx, ky] = proj(...S.kite); riya.pull = riya.local(kx, ky); riya.look(...riya.pull); riya.face('joy'); arm(riya, 1, 50, -176 + sin(t * 3) * 5, 0.3); arm(riya, 0, -14, -104, 0); riya.want.lean = -5 + sin(t * 1.4) * 3;
    if (hops < HOPS.length && t > HOPS[hops]) { hops++; riya.hop(250); }
    const [hx, hy] = riya.hand(1), pull = part(t, FOLD + 0.8, bar(33, 1.5)); ink.innerHTML = pull > 0 ? line(`M${f1(hx)} ${f1(hy)}Q${f1((hx + kx) / 2 + 60)} ${f1(max(hy, ky) + 10 + sin(t * 2.2) * 26)} ${f1(kx)} ${f1(ky)}`, 6) : '';
    far.forEach(({ x: fx, y: fy, p, e }, i) => { const k = ease(part(t, bar(34, 1 + i * 0.6), bar(34, 4 + i * 0.6))); e.style.transform = `translate(${f1(fx + sin(t * 0.9 + p) * 26)}px,${f1(fy + (1 - k) * cut(-500, -1500) + cos(t * 1.3 + p) * 16)}px) rotate(${f1(14 + sin(t * 1.6 + p) * 9)}deg)`; });

    rise(name, t, LETTERS - 0.12, SPELL.step); rise(motto, t, bar(34, 1.9), BEAT / 2); rise(small, t, bar(35, 2), 0.03); throwAll(t - HIT, ...cut([520, 620], [540, 660]));
    /* the red line runs along and opens as the address */
    const run1 = smooth(part(t, bar(34, 2.8), HIT - 0.03)), open = pop(t, HIT - 0.12); link.style.transform = `scale(${run1.toFixed(4)},${mix(0.09, 1, open).toFixed(4)})`; link.style.color = `rgb(255 255 255/${smooth(open).toFixed(3)})`;
  };
});
