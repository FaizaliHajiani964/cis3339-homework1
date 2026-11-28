import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  plugins: [vue()],
  resolve: {
    // Lets source files import from '@/...' instead of long relative paths.
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    port: 5173,
    // During development (`npm run dev:client`) forward API calls to the Express server.
    // In production Express serves both the API and the built frontend, so no proxy is needed.
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
});
