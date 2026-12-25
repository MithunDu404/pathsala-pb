import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

// node render.mjs <from> <to> [--step n] [--dir name] [--scale k] [--quality q] [--cues file.json] [--blur n] [--tall]   frames from..to-1 at 60 fps, and the cues met on the way
// --blur n: every frame is the average of n pictures taken while it lasts, like the open shutter of a camera
// --tall: the Bengali cut, 1080 x 1920
const video = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), site = path.join(video, 'build/site');
const [from, to] = process.argv.slice(2, 4).map(Number);
const option = (name, usual) => { const i = process.argv.indexOf(`--${name}`); return i < 0 ? usual : process.argv[i + 1]; };
const cues = option('cues', null), step = +option('step', 1), scale = +option('scale', 1), quality = +option('quality', 95), blur = +option('blur', 1), dir = path.join(video, 'out', option('dir', 'frames'));
const tall = process.argv.includes('--tall'), [WIDTH, HEIGHT] = tall ? [1080, 1920] : [1920, 1080], CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json' };
fs.mkdirSync(dir, { recursive: true });

const server = http.createServer((q, r) => {
  const file = path.join(site, decodeURIComponent(q.url.split('?')[0]));
  if (!file.startsWith(site) || !fs.existsSync(file)) { r.writeHead(404); r.end(); return; }
  r.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(r);
}).listen(0, '127.0.0.1');
await new Promise((ok) => server.once('listening', ok));

const profile = path.join(video, 'build', `chrome-${process.pid}`), chrome = spawn(CHROME, [
  '--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--use-angle=d3d11',
  '--hide-scrollbars', '--no-first-run', '--force-color-profile=srgb', `--window-size=${WIDTH},${HEIGHT}`, 'about:blank',
], { stdio: ['ignore', 'ignore', 'pipe'] });
const address = await new Promise((ok, no) => {
  let log = '';
  chrome.once('exit', () => no(new Error(`Chrome stopped: ${log}`)));
  chrome.stderr.on('data', (d) => { log += d; const m = log.match(/ws:\/\/([^/\s]+)\//); if (m) ok(m[1]); });
});
const tab = (await (await fetch(`http://${address}/json`)).json()).find((t) => t.type === 'page');
const socket = new WebSocket(tab.webSocketDebuggerUrl);
await new Promise((ok) => { socket.onopen = ok; });

let id = 0, broken = null;
const waiting = new Map();
socket.onmessage = (e) => {
  const m = JSON.parse(e.data);
  if (waiting.has(m.id)) { const [ok, no] = waiting.get(m.id); waiting.delete(m.id); if (m.error) no(new Error(m.error.message)); else ok(m.result); }
  else if (m.method === 'Runtime.exceptionThrown') broken = m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text;
};
const send = (method, params = {}) => new Promise((ok, no) => { waiting.set(++id, [ok, no]); socket.send(JSON.stringify({ id, method, params })); });
const run = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description);
  if (broken) throw new Error(broken);
  return r.result.value;
};

let failed = null;
try {
  await send('Page.enable'); await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: WIDTH, height: HEIGHT, deviceScaleFactor: scale, mobile: false });
  await send('Page.addScriptToEvaluateOnNewDocument', { source: `window.HZ = ${60 * blur};${fs.readFileSync(path.join(site, 'clock.js'), 'utf8')}` });
  await send('Page.navigate', { url: `http://127.0.0.1:${server.address().port}/film.html?lang=${tall ? 'bn' : 'en'}` });
  for (let i = 0; i < 400 && !(await run('!!window.READY')); i++) { await new Promise((ok) => setTimeout(ok, 30)); await run('window.__tick && !window.READY && __tick()'); }
  if (!(await run('!!window.READY'))) throw new Error('The film page never got ready.');
  await run('begin()');
  const started = Date.now();
  await run(`Scene.mute = true; __tick(${Math.max(0, from - 2) * blur}); Scene.mute = false; __tick(${Math.min(from, 2) * blur})`);
  console.log(`wound to frame ${from} in ${Date.now() - started} ms`);
  const picture = async () => Buffer.from((await send('Page.captureScreenshot', { format: 'jpeg', quality, optimizeForSpeed: true })).data, 'base64');
  if (blur === 1) for (let f = from; f < to; f += step) { await run(`__tick(${f === from ? 1 : step})`); fs.writeFileSync(path.join(dir, `${String(f).padStart(5, '0')}.jpg`), await picture()); }
  else {
    const mixer = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(60 * blur), '-i', '-', '-vf', `format=yuvj444p,tmix=frames=${blur},select=not(mod(n+1\\,${blur}))`, '-fps_mode', 'passthrough', '-q:v', '2', '-start_number', String(from), path.join(dir, '%05d.jpg')], { stdio: ['pipe', 'inherit', 'inherit'] });
    const mixed = new Promise((ok, no) => mixer.once('error', no).once('exit', (code) => (code ? no(new Error(`ffmpeg stopped with code ${code}`)) : ok())));
    for (let i = from * blur; i < to * blur; i++) { await run('__tick(1)'); const p = await picture(); if (!mixer.stdin.write(p)) await new Promise((ok) => mixer.stdin.once('drain', ok)); }
    mixer.stdin.end(); await mixed;
  }
  if (cues) fs.writeFileSync(path.resolve(cues), JSON.stringify(await run('CUES')));
} catch (e) { failed = e; }
if (chrome.exitCode === null) { const gone = new Promise((ok) => chrome.once('exit', ok)); socket.send(JSON.stringify({ id: ++id, method: 'Browser.close' })); await gone; }
server.close();
fs.rmSync(profile, { recursive: true, force: true, maxRetries: 20, retryDelay: 200 });
if (failed) console.error(failed.stack);
process.exit(failed ? 1 : 0);
