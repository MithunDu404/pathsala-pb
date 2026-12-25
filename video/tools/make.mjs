import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { patchScene } from './patch-scene.mjs';

const video = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const app = path.resolve(video, '..'), welcome = path.join(app, 'public/welcome'), site = path.join(video, 'build/site');

fs.mkdirSync(site, { recursive: true });
fs.cpSync(path.join(video, 'film'), site, { recursive: true });
fs.cpSync(path.join(app, 'authoring/welcome-fonts'), path.join(site, 'fonts'), { recursive: true });
for (const f of ['lang.js', 'data.js', 'puppet.js']) fs.copyFileSync(path.join(welcome, f), path.join(site, f));
for (const f of ['torn.svg', 'torn-b.svg']) fs.copyFileSync(path.join(app, 'src/assets/paper', f), path.join(site, f));
fs.writeFileSync(path.join(site, 'scene.js'), patchScene(fs.readFileSync(path.join(welcome, 'scene.js'), 'utf8')));

const figures = path.join(site, 'figures.json');
if (process.argv.includes('--figures') || !fs.existsSync(figures)) {
  const firstStep = '[stage, setStage] = useState(0)', kit = 'components/figures/kit.tsx';
  const vite = await createServer({
    root: app, configFile: false, cacheDir: path.join(video, 'build/vite'), appType: 'custom', logLevel: 'error',
    server: { middlewareMode: true, watch: null, hmr: false }, optimizeDeps: { noDiscovery: true },
    plugins: [{
      name: 'start-at-step', enforce: 'pre',
      transform(code, id) {
        if (!id.split('?')[0].endsWith(kit)) return null;
        if (code.split(firstStep).length !== 2) throw new Error(`${kit}: expected one ${firstStep}`);
        return code.replace(firstStep, '[stage, setStage] = useState(globalThis.figureStep)');
      },
    }],
  });
  const { default: Fig } = await vite.ssrLoadModule('/src/components/figures/FigForceEffects.tsx');
  const steps = [0, 1, 2, 3].map((step) => {
    globalThis.figureStep = step;
    return renderToStaticMarkup(React.createElement(Fig)).match(/<svg[\s\S]*?<\/svg>/)[0].replaceAll(/\b(id="|url\(#)/g, `$1s${step}`);
  });
  fs.writeFileSync(figures, JSON.stringify(steps));
  await vite.close();
}
console.log('built', path.relative(app, site));
