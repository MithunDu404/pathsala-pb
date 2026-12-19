import path from 'node:path';
import { defineConfig, mergeConfig, type Plugin } from 'vite';
import base from '../../vite.config.ts';

// Measurement only (authoring/PERF-AUDIT.md): a production build that runs in local (no-login) mode, so pages can be measured without a password.
const localMode: Plugin = {
  name: 'perf-local-mode',
  enforce: 'pre',
  transform(code, id) {
    if (!id.replace(/\\/g, '/').endsWith('src/lib/cloud/client.ts')) return null;
    return code.replace('import.meta.env.DEV ?', 'true ?');
  },
};
export default mergeConfig(base, defineConfig({ root: path.resolve(import.meta.dirname, '../..'), plugins: [localMode], build: { outDir: process.env.PERF_OUT! , emptyOutDir: true } }));
