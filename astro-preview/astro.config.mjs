import { defineConfig } from 'astro/config';
import { cp, readFile, writeFile } from 'node:fs/promises';

const pagesUrl = process.env.ASTRO_PAGES_URL;
const base = pagesUrl ? new URL(pagesUrl).pathname.replace(/\/$/, '') : '';

const legacyFiles = ['images', 'css', 'js', 'data'];
const legacyAssets = {
  name: 'jktlug-legacy-assets',
  hooks: {
    'astro:build:done': async ({ dir }) => {
      await Promise.all(legacyFiles.map((name) => cp(
        new URL(`../docroot/${name}`, import.meta.url), new URL(name, dir), { recursive: true },
      )));
      await cp(new URL(import.meta.resolve('@fontsource-variable/plus-jakarta-sans/LICENSE')),
        new URL('plus-jakarta-sans-license.txt', dir));

      if (pagesUrl) {
        const nginxMap = await readFile(new URL('../nginx-legacy.map', import.meta.url), 'utf8');
        const rules = [...nginxMap.matchAll(/^\s+(\/\S+)\s+(\/\S+);$/gm)]
          .map(([, from, to]) => `${base}${from} ${base}${to} 301`);
        await writeFile(new URL('_redirects', dir), `${rules.join('\n')}\n`);
      }
    },
  },
};

export default defineConfig({
  site: pagesUrl ?? 'https://jktlug.id',
  base: base || '/',
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' },
  vite: { server: { fs: { allow: ['.', '../docroot/images'] } } },
  integrations: [legacyAssets],
});
