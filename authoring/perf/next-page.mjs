// node authoring/perf/next-page.mjs <baseUrl> [route]: six "পরের পাতা" taps on a lesson; per tap "input/ms until the new page
// is drawn with its figure (no grey placeholder)" and the main-thread time it cost.
import { sleep, launch, connect, setupPage, load, BUTTON, tap } from './cdp.mjs';

const BASE = process.argv[2] ?? 'http://localhost:4175/';
async function main() {
  const { proc } = await launch();
  const route = process.argv[3] ?? '#/lesson/sci-1-1-l1?c=0';
  try {
    const c = await connect();
    await setupPage(c, { cold: false });
    await load(c, BASE + '#/', `document.body.innerText.length > 40`);
    await sleep(2000);
    await load(c, BASE + route, BUTTON('পরের পাতা'));
    await sleep(1500);
    const m = async () => Object.fromEntries((await c.send('Performance.getMetrics')).metrics.map((x) => [x.name, x.value]));
    const rows = [];
    for (let i = 0; i < 6; i++) {
      const a = await m();
      const t = await tap(c, 'পরের পাতা', `!document.querySelector('main .animate-pulse')`);
      const b = await m();
      const d = (k) => +((b[k] - a[k]) * 1000).toFixed(0);
      rows.push(`${t.inp}/${t.untilVisible} task=${d('TaskDuration')} script=${d('ScriptDuration')} layout=${d('LayoutDuration')} style=${d('RecalcStyleDuration')} nodes=${b.Nodes}`);
    }
    console.log(rows.join('\n'));
    c.close();
  } finally { proc.kill(); }
}
main().catch((e) => { console.error(e); process.exit(1); });
