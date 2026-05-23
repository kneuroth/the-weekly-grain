// @ts-check
import { defineConfig } from 'astro/config';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

import mdx from '@astrojs/mdx';
import tailwindcss from '@tailwindcss/vite';

// After build, write dist/_redirects so Netlify serves an instant 302
// from / to the latest article (instead of the 2-second meta-refresh).
function netlifyLatestRedirect() {
  return {
    name: 'netlify-latest-redirect',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const articlesDir = new URL('./src/content/articles/', import.meta.url);
        const files = await readdir(articlesDir);
        let latest = { slug: null, time: 0 };
        for (const file of files) {
          if (!file.endsWith('.mdx')) continue;
          const text = await readFile(new URL(file, articlesDir), 'utf8');
          const slugMatch = text.match(/^slug:\s*["']?([^"'\n]+?)["']?\s*$/m);
          const dateMatch = text.match(/^date:\s*["']?(\d{4}-\d{2}-\d{2})["']?\s*$/m);
          if (slugMatch && dateMatch) {
            const t = Date.parse(dateMatch[1]);
            if (t > latest.time) latest = { slug: slugMatch[1].trim(), time: t };
          }
        }
        if (latest.slug) {
          const out = join(fileURLToPath(dir), '_redirects');
          await writeFile(out, `/  /${latest.slug}  302\n`);
          logger.info(`wrote _redirects → /${latest.slug}`);
        }
      },
    },
  };
}

// https://astro.build/config
export default defineConfig({
  integrations: [mdx(), netlifyLatestRedirect()],

  vite: {
    plugins: [tailwindcss()]
  }
});
