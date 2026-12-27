import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  // tailwindcss: src/kasirku/kasirku.css (Kasirku's theme)
  plugins: [react(), tailwindcss()],
  resolve: {
    // Kasirku's files import each other as "@/components/ui/…", "@/lib/utils", "@/hooks/…"
    alias: { '@': fileURLToPath(new URL('./src/kasirku', import.meta.url)) },
  },
  server: {
    port: 5173,
    host: true,
    proxy: { '/api': 'http://localhost:5001', '/uploads': 'http://localhost:5001' },
  },
});
