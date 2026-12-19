/// <reference types="vitest/config" />
import fs from 'node:fs';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
import { load as loadYaml } from 'js-yaml';
import { ChapterContentSchema } from './src/schemas/curriculum.ts';
import { aiProxyPlugin } from './aiProxy.ts';

function lessonYamlPlugin(): Plugin {
  return {
    name: 'pathshala-lesson-yaml',
    transform(_code, id) {
      if (!id.endsWith('lessons.yaml')) return null;
      const check = ChapterContentSchema.safeParse(loadYaml(fs.readFileSync(id, 'utf8')));
      if (!check.success) {
        const issues = check.error.issues
          .slice(0, 8)
          .map((i) => `  ${i.path.join('.')}: ${i.message}`)
          .join('\n');
        throw new Error(`Lesson content does not match the schema: ${id}\n${issues}`);
      }
      // The examiner's model answers live only on the server (server/generated/rubrics.ts); the student's phone never gets them.
      const forBrowser = {
        ...check.data,
        lessons: check.data.lessons.map((l) => ({
          ...l,
          assignment: { ...l.assignment, questions: l.assignment.questions.map((q) => ({ ...q, modelAnswerBn: '', keyPointsBn: [] })) },
        })),
      };
      return { code: `export default ${JSON.stringify(forBrowser)};`, map: null };
    },
  };
}

/** `vite preview` sends the same security headers as vercel.json, so the CSP is tested before deploying. */
function productionHeaders(): Record<string, string> {
  const config = JSON.parse(fs.readFileSync('vercel.json', 'utf8')) as { headers: { source: string; headers: { key: string; value: string }[] }[] };
  const all = config.headers.find((h) => h.source === '/(.*)');
  if (!all) throw new Error('vercel.json has no headers for /(.*)');
  return Object.fromEntries(all.headers.map((h) => [h.key, h.key === 'Content-Security-Policy' ? h.value.replace(/; upgrade-insecure-requests/, '') : h.value]));
}

export default defineConfig({
  base: './',
  preview: { headers: productionHeaders() },
  test: { environment: 'node' },
  plugins: [
    lessonYamlPlugin(),
    aiProxyPlugin(),
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/pathshala.svg'],
      manifest: {
        name: 'পাঠশালা ৮',
        short_name: 'পাঠশালা ৮',
        description: 'WBBSE অষ্টম শ্রেণির বাংলা মাধ্যম পড়ার অ্যাপ',
        lang: 'bn',
        theme_color: '#FAF8F3',
        background_color: '#FAF8F3',
        display: 'standalone',
        icons: [{ src: 'icons/pathshala.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,woff2}', 'assets/grain-*.png'],
        globIgnores: ['book-pages/**', 'welcome/fonts/**', 'welcome/!(puppet).*', '**/KaTeX_*.woff2'],
        navigateFallback: null,
        runtimeCaching: [
          {
            urlPattern: /\/book-pages\/.*\.webp$/i,
            handler: 'CacheFirst',
            options: { cacheName: 'pathshala-book-pages', expiration: { maxEntries: 60, maxAgeSeconds: 60 * 60 * 24 * 180 } },
          },
          {
            urlPattern: /\/book-art\/.*\.webp$/i,
            handler: 'CacheFirst',
            options: { cacheName: 'pathshala-book-art', expiration: { maxEntries: 60, maxAgeSeconds: 60 * 60 * 24 * 180 } },
          },
          {
            urlPattern: /\/assets\/KaTeX_[^/]+\.woff2$/i,
            handler: 'CacheFirst',
            options: { cacheName: 'pathshala-katex-fonts', expiration: { maxEntries: 40, maxAgeSeconds: 60 * 60 * 24 * 365 } },
          },
        ],
      },
    }),
  ],
});
