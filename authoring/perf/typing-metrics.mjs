// node authoring/perf/typing-metrics.mjs <baseUrl> [seed]: main-thread time per typed character in an assignment answer.
// "seed" first saves ~490 kB of study history (about a school year), as on a phone that has been used for months.
import { sleep, launch, connect, setupPage, evaluate, load, SEED } from './cdp.mjs';

const BASE = process.argv[2] ?? 'http://localhost:4175/';
async function main() {
  const { proc } = await launch();
  try {
    const c = await connect();
    await setupPage(c, { cold: false });
    await load(c, BASE + '#/lesson/sci-1-1-l1/kaj', `document.querySelector('textarea')`);
    if (process.argv[3] === 'seed') { await evaluate(c, SEED); await load(c, BASE + '#/lesson/sci-1-1-l1/kaj', `document.querySelector('textarea')`); }
    await evaluate(c, `document.querySelector('textarea').focus(); 0`);
    const m = async () => Object.fromEntries((await c.send('Performance.getMetrics')).metrics.map((x) => [x.name, x.value]));
    const a = await m();
    const text = 'বল প্রয়োগ করলে বস্তুর গতি বদলায়';
    for (const ch of text) { await c.send('Input.dispatchKeyEvent', { type: 'keyDown', text: ch, key: ch, unmodifiedText: ch }); await c.send('Input.dispatchKeyEvent', { type: 'keyUp', key: ch }); }
    await sleep(500);
    const b = await m();
    const per = (k) => ((b[k] - a[k]) / text.length);
    console.log(JSON.stringify({ chars: text.length, layoutsPerChar: per('LayoutCount').toFixed(2), styleRecalcsPerChar: per('RecalcStyleCount').toFixed(2), layoutMsPerChar: (per('LayoutDuration') * 1000).toFixed(2), styleMsPerChar: (per('RecalcStyleDuration') * 1000).toFixed(2), scriptMsPerChar: (per('ScriptDuration') * 1000).toFixed(2), taskMsPerChar: (per('TaskDuration') * 1000).toFixed(2) }));
    c.close();
  } finally { proc.kill(); }
}
main().catch((e) => { console.error(e); process.exit(1); });
