import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://devicedecode.in',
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
