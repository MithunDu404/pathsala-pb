// node authoring/perf/cloud-open.mjs <baseUrl> [rttMs]: cloud mode against the fake API of vite.cloud.config.ts. Time from
// opening the app until the student's Home shows "এবার পড়বে", first open (no saved login) and reopen (saved login).
import { sleep, launch, connect, setupPage, evaluate, load } from './cdp.mjs';

const BASE = process.argv[2] ?? 'http://localhost:4177/';
const READY = `(() => {
  const check = () => {
    if (window.__ready) return;
    const b = document.body && document.body.innerText;
    if (b && (b.includes('এবার পড়বে') || b.includes('আজকের কাজ') || b.includes('তৈরি হওয়া সব পাঠ শেষ'))) window.__ready = performance.now();
  };
  new MutationObserver(check).observe(document, { subtree: true, childList: true, characterData: true });
})();`;
async function main() {
  const rtt = Number(process.argv[3] ?? 0);
  const out = [];
  for (let run = 0; run < 5; run++) {
    const { proc } = await launch();
    try {
      const c = await connect();
      await setupPage(c, { cold: false });
      await c.send('Page.addScriptToEvaluateOnNewDocument', { source: READY });
      if (rtt) await c.send('Network.emulateNetworkConditions', { offline: false, latency: rtt, downloadThroughput: -1, uploadThroughput: -1 });
      await load(c, BASE + '#/', `window.__ready`);
      const first = await evaluate(c, 'window.__ready');
      await sleep(3000);
      await load(c, BASE + '#/', `window.__ready`);
      const again = await evaluate(c, 'window.__ready');
      out.push({ firstOpen: Math.round(first), reopen: Math.round(again) });
      c.close();
    } finally { proc.kill(); await sleep(300); }
  }
  const med = (k) => out.map((o) => o[k]).sort((x, y) => x - y)[2];
  console.log(JSON.stringify({ base: BASE, rtt, runs: out, medianFirst: med('firstOpen'), medianReopen: med('reopen') }));
}
main().catch((e) => { console.error(e); process.exit(1); });
