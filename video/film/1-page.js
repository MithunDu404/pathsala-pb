/* bars 1 to 5: the heavy page, the red line, the 8 */
const TEXTBOOK = [
  'দুটি বস্তুর মধ্যে ক্রিয়াশীল আকর্ষণ বল তাদের ভরের গুণফলের', 'সমানুপাতিক এবং দূরত্বের বর্গের ব্যস্তানুপাতিক। বলের মান', 'F = G × m₁m₂ ÷ d², এখানে G হলো মহাকর্ষীয় ধ্রুবক। অভিকর্ষজ',
  'ত্বরণ g = GM ÷ R², তাই ওজন W = mg। ভর ও ওজন এক নয়।', 'স্থানভেদে ওজন বদলায় কিন্তু ভর বদলায় না। তড়িৎ আধানের', 'ক্ষেত্রে সমজাতীয় আধান পরস্পরকে বিকর্ষণ করে, বিপরীত', 'আধান পরস্পরকে আকর্ষণ করে। F = k × q₁q₂ ÷ r², যেখানে',
];
const textbookPage = (g, L) => {
  g.fillStyle = '#00f'; g.font = '800 58px "Anek Bangla"'; g.fillText('মহাকর্ষ, অভিকর্ষ, ভর ও ওজন', 180, 1.5 * L);
  g.font = '500 33px "Anek Bangla"'; for (let i = 0; i < 31; i++) g.fillText(TEXTBOOK[(i * 3 + (i >> 2)) % 7], 180, 2.35 * L + i * 43, 930);
};
const LAND = bar(1), PULL = [bar(1, 3), bar(2, 0.6)], LETGO = bar(2), RIP = bar(2, 1.6), OPENED = bar(3, 1.4), NAME = bar(4), DIVE = [bar(5, 1.7), bar(6)], DIVE_ROLL = 0.26;

const PAGE1 = cut([3.1, 0.1, 1.02], [0.65, -1.25, 0.6]), NUMBER = cut([0.25, 0.95], [0.66, 0.58]);

shot(0, DIVE[1], (L) => {
  const { N, COLS, ROWS, seed } = S.scraps;
  S.page = textbookPage; S.redraw(); if (TALL) S.eyelet = [-0.24, -0.95]; S.glow = [0.5, 0.55]; S.skyB = 0; S.b = 0; S.pos = { g: [PAGE1[0], 9, PAGE1[2]], a: [0, 0, 1.3] };
  S.st = new Float32Array(N); for (let i = 0; i < N; i++) S.st[i] = clamp((floor(i / COLS) / ROWS) * 0.55 + abs((i % COLS) / COLS - 0.13) * 0.3 + seed[i] * 0.22);
  const ask = L.head(cut('Lessons not|sinking in?', 'পড়া মাথায়|ঢুকছে না?'), cut('left:112px;top:130px;font-size:136px', `${MID}top:215px;font-size:150px`));
  const get = L.head(cut('Get the', 'ছবিতে'), cut('right:1282px;top:462px;font-size:150px', `${MID}top:225px;font-size:176px`), 'light'), picture = L.head(cut('picture!', 'দেখো!'), cut('left:1290px;top:462px;font-size:150px', `${MID}top:1316px;font-size:176px`), 'light');
  const name = L.type(cut('Pathshala', 'পাঠশালা'), cut('right:1298px;top:468px;font-size:140px', `${MID}top:215px;font-size:190px`), 'light'), what = L.head(cut('The Class 8 study app|for West Bengal', 'পশ্চিমবঙ্গের|ক্লাস এইটের পড়ার অ্যাপ'), cut('left:1300px;top:440px;font-size:54px;line-height:1.2;letter-spacing:0', `${MID}top:1316px;font-size:64px`), 'light');
  const SUBJECTS = [bar(4, 3), bar(4, 4), bar(5)], row = L.add(`<div class="h" style="${cut('left:1300px;top:596px;font-size:40px', `${MID}top:1492px;font-size:50px`)};letter-spacing:0;white-space:nowrap">${[[cut('Science', 'বিজ্ঞান'), '#ffc83a'], [cut('Maths', 'অঙ্ক'), '#ff8b63'], [cut('English', 'ইংরেজি'), '#7fd0c0']].map(([s, c]) => `<i style="display:inline-block;font-style:normal;margin-right:14px;padding:6px 20px 12px;background:${c};border-radius:11px 7px 12px 6px;transform:scale(0)">${s}</i>`).join('')}</div>`, L.over);
  const ink = L.ink(L.over), riya = L.pup('girl', ...cut([760, -6, 400], [150, 50, 480]), -1);

  cue(0.32, 'page', { pan: 0.25 }); cue(PULL[0], 'stretch', { d: LETGO - PULL[0] }); cue(LETGO, 'string', { g: 0.7 }); cue(RIP, 'rip', { d: 1.2 }); cue(bar(3), 'whoosh', { d: 1.9, at: 0.55, g: 1.1, deep: 1 }); cue(bar(3), 'boom', { g: 0.75 }); cue(bar(2, 4), 'scraps', { d: 1.3, n: 120 });
  [0, 2, 4, 5].forEach((n, i) => cue(NAME + i * BEAT / 2, 'note', { n, g: 0.7, pan: -0.4 + i * 0.1 })); cue(NAME, 'whoosh', { d: 1.7, at: 0.5, g: 0.7, sweep: 1 }); SUBJECTS.forEach((at, i) => cue(at, 'note', { n: 4 + i, g: 0.8, pan: 0.3 + i * 0.12 })); cue(DIVE[1], 'whoosh', { d: 1.9, at: 0.72, g: 1.3, deep: 1 });

  let base = null;
  const eye = (t) => track(t, [[0.3, [0, 0, 0, 0]], [LETGO, cut([0.8, -0.3, 1.9, -0.05], [0.1, -0.25, 1, -0.035])], [bar(3, 2), [0, 0, 0, 0.01]], [bar(4, 1), cut([0.12, 0, 0.45, 0], [0.03, 0, 0.35, 0])], [bar(6), cut([-0.04, 0, 0.85, -0.008], [-0.02, 0, 0.7, -0.008])]]);
  return (t) => {
    const go = t - LETGO, pull = smooth(part(t, ...PULL));
    S.pos.g = [PAGE1[0], mix(9.4, PAGE1[1], ease(part(t, -0.2, bar(1, 2.1)))), PAGE1[2]]; S.lean = [-0.12 - 0.04 * sin(t * 1.2) - pull * 0.05, -0.04]; S.cam = flow(eye, t, 0.4);
    rise(ask, t, bar(1, 1.6), 0.07, RIP + 0.1); const sink = smooth(part(t, bar(1, 3.4), RIP + 0.3)); ask.querySelectorAll('b').forEach((b, i) => { if (i > 1) b.style.transform = `translateY(${((1 - ease(part(t, bar(1, 1.6) + i * 0.07, bar(1, 1.6) + i * 0.07 + 0.85)) + sink) * 135).toFixed(2)}%)`; });

    const [ax, ay, k] = sheetAt(-0.3698, 0.5), [bx, by] = sheetAt(-0.3698, -0.5), hand = cut(mix(760, 850, pull), mix(1590, 1680, pull)), bow = pull * cut(170, 160) * (go < 0 ? 1 : cos(go * 13) * exp(-go * 8)), held = mix(ax, bx, (hand - ay) / (by - ay)) - bow;
    const d = pull === 0 ? `M${ax} ${ay}L${bx} ${by}` : `M${ax} ${ay}Q${held} ${hand - 60} ${held} ${hand}Q${held} ${hand + 40} ${bx} ${by}`;
    ink.innerHTML = t < RIP + 0.5 ? line(d, 5 * k + (go < 0 ? pull * 3 : 3 * exp(-go * 6)), '#d92413', `opacity="${1 - part(t, RIP + 0.2, RIP + 0.5)}"`) : '';

    /* the page comes apart along the red line and its scraps become the 8, in one move */
    const open = part(t, RIP, OPENED); S.gap = t < OPENED ? [ax + 6, ease(part(t, RIP, RIP + 0.85)), 14 + smooth(part(t, RIP + 0.15, OPENED)) * 1560, open > 0 ? 2 : 0] : null; S.mix = open; S.f = part(t, RIP + 0.06, OPENED);
    if (S.f > 0) S.rigid = false;
    if (t >= OPENED) { S.skyA = 0; S.mix = 0; S.a = S.b = 0; S.f = 0; }
    S.sway = 1 - 0.75 * smooth(part(t, DIVE[0] - 0.9, DIVE[0] + 0.3)); S.pos.a = [0, NUMBER[0], mix(1.25, 0.95, ease(part(t, RIP + 0.4, bar(3, 3)))) * (NUMBER[1] / 0.95)];
    S.spin = 0.85 * bump(t, NAME - 1.25, 2.5);

    riya.face(t < LAND + 0.15 ? 'smile' : t < PULL[0] ? 'think' : go < 0 ? 'curious' : 'wow'); riya.pull = riya.local(ax, cut(380, 900)); riya.look(...riya.pull); riya.want.lean = go < 0 ? -pull * 11 : 0;
    arm(riya, 0, -32, -92); arm(riya, 1, 32, -92); if (t > bar(1, 1.8) && t < PULL[0]) arm(riya, 0, -17, -143, 0.1);
    if (t > PULL[0] - 0.1 && go < 0) arm(riya, 1, mix(72, 24, pull), -104, 0.1); if (go > 0) cheer(riya, t);
    const fly = smooth(part(t, RIP + 0.1, RIP + 1.05)); riya.svg.style.transform = `translate(${-fly * 160}px,${fly * 560}px)`; riya.away = fly === 1; ride(L);

    rise(get, t, bar(3) - 0.1, 0.09, NAME - 0.42); rise(picture, t, bar(3, 1.7), 0.09, NAME - 0.36); rise(name, t, NAME - 0.02, 0.035); rise(what, t, bar(4, 1.6), 0.05);
    [...row.children].forEach((e, i) => { e.style.transform = `rotate(${i % 2 ? 2 : -2.5}deg) scale(${pop(t, SUBJECTS[i])})`; });

    const dive = part(t, ...DIVE);
    if (dive > 0) {
      const e = pow(dive, 2.3), w = CAM * pow(0.42 / CAM, e), [hx, hy, hz] = S.hole, aim = smooth(clamp(dive * 1.35)), roll = mix(S.cam[3], DIVE_ROLL, pow(dive, 1.8));
      S.cam = [mix(S.cam[0], hx, aim), mix(S.cam[1], hy, aim), mix(S.cam[2], CAM - hz - w + hz * (1 - e), smooth(clamp(dive * 2.2))), roll];
      const [sx, sy, z] = proj(hx, hy, hz); S.skyB = 1; S.gap = [sx, H - sy, z * U * 1.24 * (NUMBER[1] / 0.95) * smooth(part(t, DIVE[0] - 0.05, DIVE[0] + 0.75)), 1];
    }
    /* the words move with the 8 */
    if (t > NAME - 0.5) { base ??= [...S.cam]; const near = CAM - base[2]; L.over.style.transform = `scale(${near / (CAM - S.cam[2])}) rotate(${base[3] - S.cam[3]}rad) translate(${((base[0] - S.cam[0]) * U * CAM) / near}px,${((S.cam[1] - base[1]) * U * CAM) / near}px)`; }
  };
});
