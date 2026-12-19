// node authoring/perf/perf.mjs <baseUrl> <label> [runs]: cold + warm loads of the main pages and the tap/scroll/typing
// interactions; writes perf-<label>.json to $PERF_RESULTS (default: the temp folder). SKIP_LOADS=1 runs only the interactions.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { sleep, launch, connect, setupPage, evaluate, load, BUTTON, tap, scroll, typeText, ROUTES, SEED } from './cdp.mjs';

const BASE = process.argv[2] ?? 'http://localhost:4174/';
const LABEL = process.argv[3] ?? 'run';
const RUNS = Number(process.argv[4] ?? 3);

const median = (xs) => { const s = [...xs].sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; };
function med(objs) {
  const out = {};
  for (const k of Object.keys(objs[0])) out[k] = typeof objs[0][k] === 'number' ? +median(objs.map((o) => o[k])).toFixed(1) : objs[0][k];
  return out;
}

async function freshContext() {
  const ctx = await connect();
  return ctx;
}

async function main() {
  const results = { label: LABEL, base: BASE, at: new Date().toISOString(), cold: {}, warm: {}, interactions: {} };
  for (const route of process.env.SKIP_LOADS ? [] : ROUTES) {
    const cold = [], warm = [];
    for (let i = 0; i < RUNS; i++) {
      const { proc, dir } = await launch();
      try {
        const c = await freshContext();
        await setupPage(c, { cold: true });
        await c.send('Network.setCacheDisabled', { cacheDisabled: false });
        cold.push(await load(c, BASE + route.hash, route.ready));
        // Second visit: service worker + HTTP cache in place, normal network (what the installed app sees).
        await c.send('Network.emulateNetworkConditions', { offline: false, latency: 20, downloadThroughput: -1, uploadThroughput: -1 });
        warm.push(await load(c, BASE + route.hash, route.ready));
        c.close();
      } finally { proc.kill(); await sleep(300); try { fs.rmSync(dir, { recursive: true, force: true }); } catch {} }
    }
    results.cold[route.name] = med(cold);
    results.warm[route.name] = med(warm);
    console.error(route.name, JSON.stringify(results.cold[route.name]), JSON.stringify(results.warm[route.name]));
  }

  // Interactions on a warm app (CPU 4x, no network throttle).
  const inter = [];
  for (let i = 0; i < RUNS; i++) {
    const { proc, dir } = await launch();
    try {
      const c = await freshContext();
      await setupPage(c, { cold: false });
      const r = {};
      await load(c, BASE + '#/', ROUTES[0].ready);
      await load(c, BASE + '#/', ROUTES[0].ready);
      r.homeScroll = await scroll(c);
      await sleep(2500);
      r.homeToLesson = await tap(c, 'পড়া শুরু করো', BUTTON('পরের পাতা'));
      await load(c, BASE + '#/', ROUTES[0].ready);
      await sleep(2500);
      r.homeToSubject = await tap(c, 'পরিবেশ ও বিজ্ঞান', `location.hash.includes('subject') && document.querySelector('main h1')`);
      await load(c, BASE + '#/lesson/sci-1-1-l1?c=0', ROUTES[1].ready);
      r.figureTab = await tap(c, 'বেগ কমে');
      r.lessonNext = [];
      for (let k = 0; k < 5; k++) r.lessonNext.push(await tap(c, 'পরের পাতা'));
      r.lessonPrev = await tap(c, 'আগের পাতা');
      r.lessonScroll = await scroll(c);
      r.openTutor = await tap(c, 'দিদিকে জিজ্ঞাসা করো', `document.querySelector('dialog[open]')`);
      await load(c, BASE + '#/lesson/math-1-l1', ROUTES[2].ready);
      r.mathNext = [];
      for (let k = 0; k < 4; k++) r.mathNext.push(await tap(c, 'পরের পাতা'));
      await load(c, BASE + '#/lesson/sci-1-1-l1/kaj', ROUTES[3].ready);
      r.assignmentScroll = await scroll(c);
      r.assignmentTyping = await typeText(c, 'textarea', 'বল প্রয়োগ করলে বস্তুর গতি বদলায় force pressure');
      r.seededBytes = await evaluate(c, SEED);
      r.seededHome = await load(c, BASE + '#/', ROUTES[0].ready);
      await load(c, BASE + '#/lesson/sci-1-1-l1/kaj', ROUTES[3].ready);
      r.seededTyping = await typeText(c, 'textarea', 'বল প্রয়োগ করলে বস্তুর গতি বদলায় force pressure');
      await evaluate(c, `localStorage.clear(); 0`);
      await load(c, BASE + '#/mentor', ROUTES[5].ready);
      r.mentorScroll = await scroll(c);
      inter.push(r);
      c.close();
    } finally { proc.kill(); await sleep(300); try { fs.rmSync(dir, { recursive: true, force: true }); } catch {} }
  }
  results.interactions = inter;
  const out = path.join(process.env.PERF_RESULTS ?? os.tmpdir(), `perf-${LABEL}.json`);
  fs.writeFileSync(out, JSON.stringify(results, null, 1));
  console.log(out);
}

main().catch((e) => { console.error(e); process.exit(1); });
