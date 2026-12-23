import { readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';

// Read the single canonical site URL from src/config/site.ts
const siteConfigSource = readFileSync(new URL('./src/config/site.ts', import.meta.url), 'utf8');
const urlMatch = siteConfigSource.match(/\burl:\s*['"]([^'"]+)['"]/);
if (!urlMatch) {
  throw new Error('Could not read SITE_CONFIG.url from src/config/site.ts');
}
const siteUrl = urlMatch[1];

export default defineConfig({
  site: siteUrl,
  output: 'static',
  trailingSlash: 'ignore',
  compressHTML: true,
  build: {
    format: 'directory',
  },
  vite: {
    build: {
      assetsInlineLimit: 4096,
    },
  },
});
