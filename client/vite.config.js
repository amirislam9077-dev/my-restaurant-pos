import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath } from 'node:url';
import scopeCss from './scripts/scope-css.js';

export default defineConfig({
  // tailwindcss: only for src/chronicle/chronicle.css (the "New design" switch) — the old index.css has no Tailwind in it
  plugins: [react(), tailwindcss()],
  resolve: {
    // Chronicle's files import each other as "@/components/ui/…", "@/kit/…" (brief 2.4)
    alias: { '@': fileURLToPath(new URL('./src/chronicle', import.meta.url)) },
  },
  // keeps the new design off the old pages and the old styles off the new parts (MIGRATION_PLAN.md §3)
  css: { postcss: { plugins: [scopeCss()] } },
  server: {
    port: 5173,
    host: true,
    proxy: { '/api': 'http://localhost:5001', '/uploads': 'http://localhost:5001' },
  },
});
