import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';
import { copyFileSync, mkdirSync } from 'node:fs';

// https://vitejs.dev/config/
//
// Multi-page setup:
//   /                                      -> index.html                                       (the painterly home)
//   /projects/super-chess/                 -> projects/super-chess/index.html                  (short landing)
//   /projects/stickers-from-roblox/        -> projects/stickers-from-roblox/index.html         (long-form landing)
//   /projects/working-with-coding-agents/  -> projects/working-with-coding-agents/index.html   (short opinion piece)
//
// Every project landing — short, long-form, or opinion-piece — shares
// src/projects/main.jsx + ProjectLanding.jsx. ProjectLanding picks its
// renderer based on whether the project entry in data.js has
// `content: ContentBlock[]` (long-form) or `body: string[]` + `screenshots`
// (short).
//
// Adding a new project = "copy a projects/<slug>/ folder, add a data.js
// entry, add an input here".
// The home page's sections answer to their own addresses (/about, /tooling,
// /projects, /skills, /contact; see SECTIONS in src/App.jsx). GitHub Pages
// only serves files, so the build writes the home page at each of them, and
// the dev server hands those paths the home page too.
const SECTION_PATHS = ['about', 'tooling', 'projects', 'skills', 'contact'];
const sectionPages = {
  name: 'section-pages',
  configureServer(server) {
    server.middlewares.use((req, _res, next) => {
      const path = (req.url || '').split('?')[0].replace(/\/+$/, '');
      if (SECTION_PATHS.includes(path.slice(1))) req.url = '/index.html' + (req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '');
      next();
    });
  },
  closeBundle() {
    for (const p of SECTION_PATHS) {
      mkdirSync(resolve(__dirname, 'dist', p), { recursive: true });
      copyFileSync(resolve(__dirname, 'dist/index.html'), resolve(__dirname, 'dist', p, 'index.html'));
    }
  },
};

export default defineConfig({
  plugins: [react(), sectionPages],
  server: {
    port: 8000,
    open: true,
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        'projects-super-chess': resolve(__dirname, 'projects/super-chess/index.html'),
        'projects-stickers-from-roblox': resolve(__dirname, 'projects/stickers-from-roblox/index.html'),
        'projects-working-with-coding-agents': resolve(__dirname, 'projects/working-with-coding-agents/index.html'),
        'projects-privacy': resolve(__dirname, 'projects/privacy/index.html'),
        'projects-oklahoma-land-maps': resolve(__dirname, 'projects/oklahoma-land-maps/index.html'),
        'projects-terms': resolve(__dirname, 'projects/terms/index.html'),
      },
    },
  },
});
