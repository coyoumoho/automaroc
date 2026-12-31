import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' makes the static export work from any sub-directory:
// GitHub Pages project sites (username.github.io/automaroc/) and
// Hostinger public_html alike. The app uses a HashRouter, so no
// server-side rewrite rules are needed for static hosting.
export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});
