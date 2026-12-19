// node authoring/perf/trace.mjs <baseUrl> [route]: second (service-worker) load of a page with a Chrome trace; prints where
// the renderer main thread spent its time (layout, text shaping, script evaluation) and a timeline of the big tasks.
import { sleep, launch, connect, setupPage, load } from './cdp.mjs';

const BASE = process.argv[2] ?? 'http://localhost:4175/';
async function main() {
  const route = process.argv[3] ?? '#/';
  const { proc } = await launch();
  try {
    const c = await connect();
    await setupPage(c, { cold: false });
    await load(c, BASE + route, `document.body.innerText.length > 40`);
    await sleep(3000);
    await c.send('Page.navigate', { url: 'about:blank' });
    await sleep(300);
    const events = [];
    c.on((m) => { if (m.method === 'Tracing.dataCollected') events.push(...m.params.value); });
    const done = new Promise((r) => c.on((m) => m.method === 'Tracing.tracingComplete' && r()));
    await c.send('Tracing.start', { traceConfig: { includedCategories: ['devtools.timeline', 'v8', 'v8.execute', 'blink', 'loading', 'disabled-by-default-devtools.timeline'] }, transferMode: 'ReportEvents' });
    await c.send('Page.navigate', { url: BASE + route });
    await sleep(3500);
    await c.send('Tracing.end');
    await done;
    // renderer main thread = thread with most RunTask time
    const byThread = new Map();
    for (const e of events) if (e.name === 'RunTask' && e.dur) byThread.set(`${e.pid}:${e.tid}`, (byThread.get(`${e.pid}:${e.tid}`) ?? 0) + e.dur);
    const mains = new Set(events.filter((e) => e.ph === 'M' && e.name === 'thread_name' && e.args?.name === 'CrRendererMain').map((e) => `${e.pid}:${e.tid}`));
    const mainThread = [...byThread].filter(([k]) => mains.has(k)).sort((a, b) => b[1] - a[1])[0][0];
    const sums = new Map();
    for (const e of events) {
      if (`${e.pid}:${e.tid}` !== mainThread || !e.dur || e.ph !== 'X') continue;
      sums.set(e.name, (sums.get(e.name) ?? 0) + e.dur / 1000);
    }
    console.log('main thread RunTask total', (byThread.get(mainThread) / 1000).toFixed(0), 'ms');
    [...sums].sort((a, b) => b[1] - a[1]).slice(0, 28).forEach(([k, v]) => console.log(v.toFixed(1).padStart(8), k));
    const scripts = new Map();
    for (const e of events) if (`${e.pid}:${e.tid}` === mainThread && e.dur && (e.name === 'v8.compile' || e.name === 'v8.parseOnBackground' || e.name === 'EvaluateScript' || e.name === 'v8.run' || e.name === 'V8.CompileCode' || e.name === 'v8.compileModule' || e.name === 'v8.evaluateModule')) { const u = (e.args?.data?.url ?? e.args?.fileName ?? '').split('/').pop(); const k = e.name + ' ' + u; scripts.set(k, (scripts.get(k) ?? 0) + e.dur / 1000); }
    const t0 = Math.min(...events.filter((e) => e.ts > 0 && `${e.pid}:${e.tid}` === mainThread).map((e) => e.ts));
    const fonts = new Map();
    for (const e of events) { const u = e.args?.data?.url ?? ''; if (e.name === 'ResourceSendRequest' && /woff2|\.js$|\.css$/.test(u)) fonts.set(e.args.data.requestId, { u: u.split('/').pop().slice(0, 40), start: e.ts }); if (e.name === 'ResourceFinish' && fonts.has(e.args?.data?.requestId)) fonts.get(e.args.data.requestId).end = e.ts; }
    const timeline = [];
    for (const e of events) if (`${e.pid}:${e.tid}` === mainThread && e.dur && e.dur > 3000 && ['Layout', 'v8.evaluateModule', 'UpdateLayoutTree', 'Paint', 'FunctionCall', 'v8.produceModuleCache', 'ParseHTML'].includes(e.name)) timeline.push([((e.ts - t0) / 1000).toFixed(0), e.name, (e.dur / 1000).toFixed(1), (e.args?.data?.url ?? e.args?.beginData?.url ?? '').split('/').pop()]);
    for (const f of fonts.values()) timeline.push([((f.end ?? f.start) - t0) / 1000 | 0, 'loaded', f.u]);
    timeline.sort((a, b) => a[0] - b[0]).forEach((r) => console.log(r.join(' ')));
    console.log('--- per script');
    [...scripts].sort((a, b) => b[1] - a[1]).slice(0, 20).forEach(([k, v]) => console.log(v.toFixed(1).padStart(8), k));
    c.close();
  } finally { proc.kill(); }
}
main().catch((e) => { console.error(e); process.exit(1); });
