import { defineConfig } from 'vite';

const pages = ['index', 'backhand', 'volley', 'slice', 'dropshot', 'serve'];

// GitHub Pages serves the site from /tennis-training/.
export default defineConfig(({ command, isPreview }) => ({
  base: command === 'build' || isPreview ? '/tennis-training/' : '/',
  build: { rollupOptions: { input: Object.fromEntries(pages.map((p) => [p, `${p}.html`])) } },
}));
