// Ties the page to the paper world in scene.js: scroll position, lesson controls, small type motion.
(() => {
const $ = (id) => document.getElementById(id), all = (q, el = document) => [...el.querySelectorAll(q)], S = window.Scene;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), calm = S.calm;
if (!calm) document.documentElement.classList.add('js');

/* ---------- fixed pieces ---------- */
$('combG').innerHTML = '<rect x="-47" y="-11" width="94" height="15" rx="6" fill="#0d6b60"/><rect x="-42" y="-8" width="84" height="3" rx="1.5" fill="#5cc4b4"/>' + Array.from({ length: 16 }, (_, i) => `<rect x="${-44 + i * 5.65}" y="2" width="3.1" height="19" rx="1.5" fill="#0d6b60"/>`).join('');

const READY = { science: 2, math: 2, english: [1, 2] }, BAND = { science: '#0d6b60', math: '#1f53d6', english: '#d92413' };
const bandsHtml = () => BOOKS.map((b) => {
  const ok = (i) => (Array.isArray(READY[b.id]) ? READY[b.id].includes(i) : i < READY[b.id]);
  const en = LANG.id === 'en', no = (n) => (en ? n.replace(/[০-৯]/g, (d) => d.charCodeAt(0) - 0x9e6) : n);
  const ul = (hid) => `<ul${hid ? ' aria-hidden="true"' : ''}><li class="name">${en ? b.en : b.t}</li>${b.c.map(([n, t, e = t], i) => `<li${ok(i) ? ' class="ready"' : ''}>${no(n)} ${en ? e : t}</li>`).join('')}</ul>`;
  return `<div class="band" style="--k:${BAND[b.id]}"><div>${ul()}${ul(1)}</div></div>`;
}).join('');
const kidsHtml = () => LANG.now.kids.map(([n, s], i) => `<li>${n}<i><b style="--p:${[72, 46, 88][i]}%"></b></i><small>${s}</small></li>`).join('');

function split(el) {
  let i = 0;
  const wrap = (node) => [...node.childNodes].forEach((c) => {
    if (c.nodeType === 3) c.replaceWith(...c.textContent.split(/(\s+)/).filter(Boolean).map((t) => { if (!t.trim()) return t; const w = document.createElement('span'), s = document.createElement('span'); w.className = 'w'; w.style.setProperty('--i', i++); s.textContent = t; w.append(s); return w; }));
    else if (c.nodeName !== 'BR') wrap(c);
  });
  wrap(el);
}
const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('seen'); seen.unobserve(e.target); } }), { threshold: 0.2 });
all('[data-split], .desk').forEach((e) => seen.observe(e));
new IntersectionObserver(([e]) => e.target.classList.toggle('away', !e.isIntersecting)).observe($('top'));

function tear(drop) {
  const pts = [], row = (base, sign) => { const a = []; let d = 0; for (let x = 0; x <= 100; x += 0.7) { d = d * 0.82 + (Math.random() - 0.5) * 9; a.push(`${(x > 99 ? 100 : x).toFixed(1)}% calc(${base} + ${(sign * (12 + d + Math.random() * 4)).toFixed(1)}px)`); } return a; };
  pts.push(...row('0%', 1), ...row('100%', -1).reverse()); return `polygon(${pts.join(',')})`;
}
all('.solid').forEach((s) => { s.style.setProperty('--tear1', tear()); s.style.setProperty('--tear2', tear()); });

/* ---------- lesson controls ---------- */
let threw = false, speed = $('speed'); if (calm) speed.value = S.throwV;
speed.addEventListener('input', () => { threw = true; S.throwV = +speed.value; });

const HOBBY = [[7, '#2746e0', '#fff'], [5, '#fff3d6', '#1d0c12'], [5, '#0c8f7f', '#fff'], [6, '#ffcf33', '#1d0c12'], [7, '#3a0f2e', '#fff']];
let picked = false, pieAt = 0;
$('hobbies').innerHTML = HOBBY.map(([, bg, fg], i) => `<button id="hobby${i}" style="--bg:${bg};--fg:${fg}"></button>`).join('');
$('pieTags').innerHTML = HOBBY.map(([, bg, fg]) => `<span style="color:${fg};--bg:${bg}"></span>`).join('');
const tags = all('#pieTags span');
function pick(i) { S.pullTo = i; all('#hobbies button').forEach((b, j) => b.setAttribute('aria-pressed', j === i)); $('pieSum').textContent = LANG.now.sum(LANG.now.hobbies[i], HOBBY[i][0]); }
all('#hobbies button').forEach((b, i) => b.addEventListener('click', () => { picked = true; pick(i); }));

const WORDS = ['The', 'boy', 'walked', 'all', 'day,', 'searching', 'for', 'the', 'clouds.'], bare = (w) => w.replace('.', ''), known = WORDS.map((w, i) => (LANG.bn.mean[bare(w)] ? i : -1)).filter((i) => i >= 0); let word = 8;
$('words').innerHTML = WORDS.map((w, i) => (known.includes(i) ? `<button id="word${i}">${w}</button>` : w)).join(' ');
function say(i) { word = i; const w = bare(WORDS[i]); all('#words button').forEach((b) => b.setAttribute('aria-pressed', b.id === 'word' + i)); $('mean').textContent = LANG.now.meaning(w, LANG.now.mean[w]); }
known.forEach((i) => $('word' + i).addEventListener('click', () => { say(i); Kids.word(WORDS[i]); }));
let boom = 0; $('thunder').addEventListener('click', () => { const n = performance.now(); if (n - boom > 900 && !calm) { boom = n; S.flash = 0.9; } });

let passed = 0; const judge = () => { $('verdict').textContent = LANG.now.verdict[passed]; $('accept').textContent = LANG.now.accept[passed]; };
$('accept').addEventListener('click', () => { passed = 1 - passed; judge(); });

/* ---------- language ---------- */
const texts = all('[data-t]').map((el) => [el, el.innerHTML, LANG.en.page[el.dataset.t]]);
function speak(first) {
  const L = LANG.now, en = LANG.id === 'en'; document.documentElement.lang = LANG.id;
  for (const [el, bn, english] of texts) { if (en || !first) el.innerHTML = en ? english : bn; if ('split' in el.dataset) split(el); }
  $('bands').innerHTML = bandsHtml(); bands = all('.band > div'); $('kids').innerHTML = kidsHtml();
  all('#hobbies button').forEach((b, i) => { b.textContent = L.hobbies[i]; }); tags.forEach((t, i) => { t.innerHTML = `${L.hobbies[i]}<br>${L.count(HOBBY[i][0])}`; }); pick(S.pullTo ?? 4); say(word); judge();
  $('chargeText').textContent = L.charge[full]; $('orbitText').textContent = L.fate[fate];
  $('hobbies').setAttribute('aria-label', L.hobbyLabel); document.querySelector('nav').setAttribute('aria-label', L.nav);
  $('lang').setAttribute('aria-label', L.swap); $('lang').title = L.swap; if (!first) measure();
}
$('lang').addEventListener('click', () => {
  const here = all('main > section').find((e) => e.getBoundingClientRect().bottom > H / 2), r = here.getBoundingClientRect(), part = (H / 2 - r.top) / r.height;
  LANG.id = LANG.id === 'en' ? 'bn' : 'en'; LANG.now = LANG[LANG.id];
  const heads = all('.seen[data-split]'); heads.forEach((h) => h.classList.remove('seen')); speak();
  const n = here.getBoundingClientRect(); scrollTo({ top: scrollY + n.top + part * n.height - H / 2, behavior: 'instant' }); py = scrollY; heads.forEach((h) => h.classList.add('seen'));
  if (S.ok) S.relang();
  history.replaceState(null, '', LANG.id === 'en' ? '?lang=en' : location.pathname);
});

/* ---------- scroll ---------- */
const scenes = all('.scene'), solids = all('.solid'), chat = all('#chat li'), steps = all('#steps li');
let T = [], B = [], bands = [], bw = [], H = S.vh;
function measure() { H = S.vh; const y = scrollY, box = (e) => { const r = e.getBoundingClientRect(); return [r.top + y, r.height]; }; T = scenes.map(box); B = solids.map(box); bw = bands.map((b) => b.scrollWidth / 2); }

const within = (k, y) => clamp((y - T[k][0]) / Math.max(1, T[k][1] - H)), stickTop = (k, y) => (y < T[k][0] ? T[k][0] - y : Math.min(0, T[k][0] + T[k][1] - H - y));
const bx = [0, 0, 0]; let py = scrollY, vel = 0, fate = 'near', full = 0;
function scroll(y) {
  let k = 0; while (k + 1 < T.length && T[k + 1][0] - y < H) k++;
  const top = T[k][0] - y;
  if (k && top > 0) { S.a = k - 1; S.b = k; S.f = 1 - top / H; S.edge = top / H; } else { S.a = S.b = k; S.f = 0; }
  S.s = S.a + S.f; S.paused = S.intro >= 1 && B.some(([t, h]) => t - y < -30 && t + h - y > H + 30);
}
S.onframe = (now, dt) => {
  const y = scrollY; scroll(y); vel += ((y - py) / dt - vel) * Math.min(1, dt * 8); py = y; const s = S.s, near = (k) => Math.abs(s - k) < 0.999;

  const px = (x, yy) => [(x / S.W + 0.5) * S.vw, (0.5 - yy / 10) * H];
  if (!S.paused && (near(1) || near(4) || near(7))) Kids.update(s, dt, { t: S.t, comb: px(S.comb.x, S.comb.y), ptr: px(S.ptr.x, S.ptr.y), live: now - S.ptr.at < 2600, kite: S.project(S.kite), charge: S.charge, stuck: S.stuck, flash: S.flash });
  const cb = $('comb'); cb.style.opacity = s < 1.55 && S.intro >= 1 && !calm ? (near(1) && s > 0.5 && Kids.hides((S.comb.x / S.W + 0.5) * S.vw, (0.5 - S.comb.y / 10) * H) ? 0.12 : 1) : 0;
  cb.style.transform = `translate3d(${((S.comb.x / S.W + 0.5) * S.vw).toFixed(1)}px,${((0.5 - S.comb.y / 10) * H).toFixed(1)}px,0) rotate(${S.comb.rot.toFixed(1)}deg)`;

  if (near(1)) {
    $('chargeBar').style.transform = `scaleX(${S.charge.toFixed(3)})`; const c = S.charge < 0.22 ? 0 : S.stuck > 60 ? 2 : 1;
    if (c !== full) { full = c; $('chargeText').textContent = LANG.now.charge[c]; }
  }
  if (near(2)) {
    if (!threw && !calm) { S.throwV = 0.6 + 0.4 * clamp(within(2, y) * 1.5); speed.value = S.throwV; }
    if (S.orbit !== fate) { fate = S.orbit; $('orbitText').textContent = LANG.now.fate[fate]; }
    const o = stickTop(2, y), [x, yy] = S.project(S.sat), [ex, ey] = S.project(S.earth), g = Math.hypot(ex - x, ey - yy) || 1, [dx, dy] = S.satDir, u = H / 900, lv = (40 + 70 * S.throwV) * u, lg = 74 * u;
    $('arrows').style.opacity = S.satDead || Math.abs(s - 2) > 0.35 ? 0 : 1;
    const line = (l, t, ux, uy, n) => { const gap = 24 * u, X = x + ux * (gap + n), Y = yy - o + uy * (gap + n); for (const [a, v] of [['x1', x + ux * gap], ['y1', yy - o + uy * gap], ['x2', X], ['y2', Y]]) l.setAttribute(a, v.toFixed(1)); t.setAttribute('x', Math.min(X + ux * 16 + 8, S.vw - 62).toFixed(1)); t.setAttribute('y', (Y + uy * 18 + 4).toFixed(1)); };
    line($('aV'), $('tV'), dx, -dy, lv); line($('aG'), $('tG'), (ex - x) / g, (ey - yy) / g, lg);
  }
  if (near(3)) {
    if (!picked && !calm && now - pieAt > 2600 && Math.abs(s - 3) < 0.2) { pieAt = now; pick((S.pullTo + 1) % 5); }
    const o = stickTop(3, y), vis = Math.abs(s - 3) < 0.25 ? 1 : 0; tags.forEach((t, i) => { const [x, yy] = S.project(S.pieLabel(i)); t.style.opacity = vis; t.style.transform = `translate(${x.toFixed(1)}px,${(yy - o).toFixed(1)}px) translate(-50%,-50%)`; });
  }
  if (Math.abs(s - 4) < 0.3 && !calm && now - boom > 8000) { boom = now; S.flash = 0.5; }
  if (near(5)) {
    const p = clamp((y - T[5][0] + H * 0.35) / (T[5][1] - H * 0.75)), n = calm ? 4 : Math.ceil(p * 4.6); chat.forEach((c, i) => c.classList.toggle('on', i < n));
    S.ampTo = n === 2 || n === 3 ? 1 : n ? 0.5 : 0.22;
  }
  if (near(6)) {
    const p = calm ? 1 : within(6, y); S.write = 0.2 + 0.5 * clamp(p / 0.55); S.red = clamp((p - 0.62) / 0.28);
    steps.forEach((l, i) => l.style.setProperty('--p', clamp((p - [0, 0.52, 0.62][i]) / [0.5, 0.1, 0.25][i]).toFixed(3)));
  }
  if (near(7)) {
    const o = stickTop(7, y), [x, yy] = S.project(S.kite), [hx, h0] = Kids.string(), [rx, r0] = Kids.reel(), hy = h0 - o, ky = yy - o;
    $('string').style.opacity = s > 6.8 ? 1 : 0; $('thread').setAttribute('d', `M${rx.toFixed(1)} ${(r0 - o).toFixed(1)}L${hx.toFixed(1)} ${hy.toFixed(1)}Q${((hx + x) / 2 + 30).toFixed(1)} ${(Math.max(hy, ky) + 20).toFixed(1)} ${x.toFixed(1)} ${ky.toFixed(1)}`);
  }
  const b0 = B[0]; if (b0[0] - y < H && b0[0] + b0[1] > y && !calm) bands.forEach((b, i) => { const dir = i % 2 ? 1 : -1; bx[i] = (bx[i] + dir * (42 + Math.abs(vel) * 0.28) * dt) % bw[i]; const x = dir > 0 ? bx[i] - bw[i] : bx[i]; b.style.transform = `translate3d(${x.toFixed(1)}px,0,0) skewX(${clamp(vel * -0.006, -14, 14).toFixed(2)}deg)`; });
};

speak(true); new ResizeObserver(measure).observe(document.body); addEventListener('resize', measure);
const fonts = Promise.all([document.fonts.load('800 100px "Anek Bangla"', '৮ক6W'), document.fonts.load('500 60px "Atma"', 'ক6W')]);
Kids.first({ t: 1, comb: [S.vw * 0.6, H * 0.6], ptr: [0, 0], live: false, kite: [S.vw * 0.8, H * 0.2], charge: 0, stuck: 0, flash: 0 });
const lettersIn = () => { measure(); if (S.ok) S.fontsReady(); };
const timer = setTimeout(lettersIn, 3000);
fonts.then(() => { clearTimeout(timer); lettersIn(); });
if (S.ok) S.start();

/* The login page's files are fetched while this page is idle, so the tap opens it at once. */
async function fetchLogin() {
  if (navigator.connection?.saveData) return;
  const html = await (await fetch('/')).text();
  for (const [, href] of html.matchAll(/(?:src|href)="\.?(\/assets\/[^"]+)"/g)) { const l = document.createElement('link'); l.rel = 'prefetch'; l.href = href; l.crossOrigin = ''; document.head.append(l); }
}
fonts.then(() => setTimeout(() => fetchLogin().catch((err) => console.warn('The login page will load when it is opened.', err)), 2500));
})();
