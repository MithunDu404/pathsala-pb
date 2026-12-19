// Shared CDP helpers for the speed measurements in authoring/PERF-AUDIT.md (no npm packages: Node 22+ WebSocket + the
// installed Chrome). Phone viewport 390x844, CPU slowed 4x, "slow 4G" (150 ms, 1.6 Mbit/s) on cold loads.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const CHROME = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const PORT = 9333 + Math.floor(Math.random() * 500);
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export const OBSERVER = `(() => {
  const p = window.__perf = { lt: [], ev: [], lcp: 0, fcp: 0, cls: 0, frames: [] };
  const obs = (type, fn, extra = {}) => { try { new PerformanceObserver((l) => l.getEntries().forEach(fn)).observe({ type, buffered: true, ...extra }); } catch {} };
  obs('longtask', (e) => p.lt.push([e.startTime, e.duration]));
  obs('paint', (e) => { if (e.name === 'first-contentful-paint') p.fcp = e.startTime; });
  obs('largest-contentful-paint', (e) => { p.lcp = e.startTime; });
  obs('layout-shift', (e) => { if (!e.hadRecentInput) p.cls += e.value; });
  obs('event', (e) => p.ev.push([e.name, e.startTime, e.duration, e.processingStart - e.startTime, e.processingEnd - e.processingStart]), { durationThreshold: 16 });
  p.startFrames = () => { p.frames = []; let last = performance.now(); p.rec = true; const tick = (t) => { p.frames.push(t - last); last = t; if (p.rec) requestAnimationFrame(tick); }; requestAnimationFrame(tick); };
  p.stopFrames = () => { p.rec = false; return p.frames; };
})();`;

export async function launch() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'perfchrome-'));
  const proc = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${dir}`, '--no-first-run', '--no-default-browser-check', '--disable-extensions', 'about:blank'], { stdio: 'ignore' });
  for (let i = 0; i < 50; i++) {
    try { await (await fetch(`http://127.0.0.1:${PORT}/json/version`)).json(); break; } catch { await sleep(200); }
  }
  return { proc, dir };
}

export async function connect() {
  const t = await (await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: 'PUT' })).json();
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r));
  let id = 0;
  const pending = new Map();
  const listeners = [];
  ws.addEventListener('message', (m) => {
    const msg = JSON.parse(m.data);
    if (msg.id && pending.has(msg.id)) { const { res, rej } = pending.get(msg.id); pending.delete(msg.id); msg.error ? rej(new Error(JSON.stringify(msg.error))) : res(msg.result); }
    else if (msg.method) listeners.forEach((l) => l(msg));
  });
  const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
  return { send, on: (fn) => listeners.push(fn), close: () => ws.close(), targetId: t.id };
}

export async function setupPage(c, { cold }) {
  await c.send('Page.enable');
  await c.send('Network.enable');
  await c.send('Runtime.enable');
  await c.send('Performance.enable');
  await c.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 3, mobile: true });
  await c.send('Emulation.setTouchEmulationEnabled', { enabled: false });
  await c.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  if (cold) await c.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
  await c.send('Page.addScriptToEvaluateOnNewDocument', { source: OBSERVER });
}

export const evaluate = async (c, expr) => {
  const r = await c.send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(expr.slice(0, 80) + ': ' + JSON.stringify(r.exceptionDetails).slice(0, 300));
  return r.result.value;
};

export async function waitFor(c, expr, ms = 20000) {
  const t = Date.now();
  while (Date.now() - t < ms) { if (await evaluate(c, `!!(${expr})`)) return true; await sleep(50); }
  throw new Error('timeout waiting for ' + expr);
}

export async function load(c, url, readyExpr) {
  let bytes = 0, requests = 0;
  const off = (m) => { if (m.method === 'Network.loadingFinished') { bytes += m.params.encodedDataLength; requests++; } };
  c.on(off);
  await c.send('Page.navigate', { url: 'about:blank' });
  await sleep(200);
  const loaded = new Promise((r) => { c.on((m) => m.method === 'Page.loadEventFired' && r()); setTimeout(r, 30000); });
  await c.send('Page.navigate', { url });
  await loaded;
  console.error('  loaded', url);
  await waitFor(c, readyExpr);
  await sleep(2500);
  const p = await evaluate(c, `(() => { const p = window.__perf; const nav = performance.getEntriesByType('navigation')[0]; return { fcp: p.fcp, lcp: p.lcp, cls: p.cls, lt: p.lt, dcl: nav.domContentLoadedEventEnd, load: nav.loadEventEnd, heap: performance.memory?.usedJSHeapSize ?? 0, nodes: document.getElementsByTagName('*').length }; })()`);
  const tbt = p.lt.filter(([s]) => s >= p.fcp).reduce((a, [, d]) => a + Math.max(0, d - 50), 0);
  const longest = Math.max(0, ...p.lt.map(([, d]) => d));
  const metrics = Object.fromEntries((await c.send('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]));
  return { fcp: p.fcp, lcp: p.lcp, cls: +p.cls.toFixed(3), tbt, longest, longTasks: p.lt.length, dcl: p.dcl, bytes, requests, heapMB: +(p.heap / 1e6).toFixed(1), nodes: p.nodes, scriptS: +metrics.ScriptDuration.toFixed(3), layoutS: +metrics.LayoutDuration.toFixed(3), styleS: +metrics.RecalcStyleDuration.toFixed(3) };
}

export const BUTTON = (label) => `[...document.querySelectorAll('button,a,[role=tab]')].find((b) => (b.getAttribute('aria-label') ?? '').includes(${JSON.stringify(label)}) || b.textContent.trim().includes(${JSON.stringify(label)}))`;

export async function tap(c, label, doneExpr) {
  await waitFor(c, BUTTON(label));
  const box = await evaluate(c, `(() => { const b = ${BUTTON(label)}; b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()`);
  await sleep(150);
  await evaluate(c, `window.__perf.ev = []; window.__perf.lt = []; window.__tap = performance.now(); 0`);
  await c.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: box.x, y: box.y });
  await c.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: box.x, y: box.y, button: 'left', clickCount: 1 });
  await c.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: box.x, y: box.y, button: 'left', clickCount: 1 });
  if (doneExpr) await waitFor(c, doneExpr);
  const visual = await evaluate(c, `new Promise((r) => requestAnimationFrame(() => setTimeout(() => r(performance.now() - window.__tap), 0)))`);
  await sleep(600);
  const ev = await evaluate(c, `window.__perf.ev`);
  const lt = await evaluate(c, `window.__perf.lt`);
  const inp = Math.max(0, ...ev.filter((e) => ['pointerup', 'click', 'mouseup', 'pointerdown', 'mousedown'].includes(e[0])).map((e) => e[2]));
  return { label, inp, untilVisible: Math.round(visual), longTasks: lt.length, longest: Math.round(Math.max(0, ...lt.map((x) => x[1]))) };
}

export async function scroll(c) {
  await evaluate(c, `window.scrollTo(0, 0); window.__perf.startFrames(); window.__perf.lt = []; 0`);
  await c.send('Input.synthesizeScrollGesture', { x: 195, y: 600, yDistance: -2500, speed: 1800, gestureSourceType: 'touch' });
  await c.send('Input.synthesizeScrollGesture', { x: 195, y: 300, yDistance: 2500, speed: 1800, gestureSourceType: 'touch' });
  const frames = await evaluate(c, `window.__perf.stopFrames()`);
  const lt = await evaluate(c, `window.__perf.lt`);
  const f = frames.slice(1);
  const sorted = [...f].sort((a, b) => a - b);
  return { frames: f.length, p95: Math.round(sorted[Math.floor(sorted.length * 0.95)] ?? 0), worst: Math.round(sorted.at(-1) ?? 0), jank: f.filter((x) => x > 33.4).length, longTasks: lt.length };
}

export async function typeText(c, selector, text) {
  await evaluate(c, `(() => { const el = document.querySelector(${JSON.stringify(selector)}); el.scrollIntoView({ block: 'center' }); el.focus(); window.__perf.ev = []; window.__perf.lt = []; })()`);
  const t0 = Date.now();
  for (const ch of text) { await c.send('Input.dispatchKeyEvent', { type: 'keyDown', text: ch, key: ch, unmodifiedText: ch }); await c.send('Input.dispatchKeyEvent', { type: 'keyUp', key: ch }); }
  await sleep(800);
  const ev = await evaluate(c, `window.__perf.ev`);
  const keys = ev.filter((e) => ['keydown', 'keypress', 'input', 'keyup', 'beforeinput'].includes(e[0])).map((e) => e[2]);
  const lt = await evaluate(c, `window.__perf.lt`);
  return { chars: text.length, ms: Date.now() - t0, slowKeyEvents: keys.length, worstKey: Math.round(Math.max(0, ...keys)), longTasks: lt.length };
}

export const ROUTES = [
  { name: 'home', hash: '#/', ready: BUTTON('পড়া শুরু করো') + ` || document.querySelector('main h2')` },
  { name: 'lesson', hash: '#/lesson/sci-1-1-l1', ready: BUTTON('পরের পাতা') },
  { name: 'lesson-math', hash: '#/lesson/math-1-l1', ready: BUTTON('পরের পাতা') },
  { name: 'assignment', hash: '#/lesson/sci-1-1-l1/kaj', ready: `document.querySelector('textarea')` },
  { name: 'subject', hash: '#/subject/science', ready: `document.querySelector('main a, main button')` },
  { name: 'mentor', hash: '#/mentor', ready: `document.body.innerText.length > 40` },
];


export const SEED = `(() => {
  const bn = 'বল প্রয়োগ করলে বস্তুর গতি বদলায়, চাপ মানে একক ক্ষেত্রফলে লম্বভাবে প্রযুক্ত বল। ';
  const ev = [];
  const t = Date.parse('2026-06-01T10:00:00Z');
  for (let i = 0; i < 800; i++) ev.push({ type: 'study_session', id: crypto.randomUUID(), subjectId: 'science', chapterId: '1-1', lessonId: 'sci-1-1-l1', startedAt: new Date(t + i * 3600e3).toISOString(), durationSec: 600, completed: i % 3 === 0 });
  for (let i = 0; i < 400; i++) ev.push({ type: 'doubt_log', id: crypto.randomUUID(), subjectId: 'science', chapterId: '1-1', cardId: 'sci-1-1-l1-c1', questionText: bn + bn, topicSummary: 'বল ও চাপ', createdAt: new Date(t + i * 7200e3).toISOString() });
  for (let i = 0; i < 150; i++) ev.push({ type: 'assignment_submission', id: crypto.randomUUID(), subjectId: 'science', chapterId: '1-1', lessonId: 'sci-1-1-l1', attemptNumber: 1 + (i % 3), passed: i % 3 === 2, results: [1, 2, 3].map((q) => ({ questionId: 'sci-1-1-l1-q' + q, pass: q !== 2, answerText: bn + bn + bn, photos: 0 })), createdAt: new Date(t + i * 86400e3).toISOString() });
  localStorage.setItem('wbbse8_events_v1', JSON.stringify(ev));
  return JSON.stringify(ev).length;
})()`;

