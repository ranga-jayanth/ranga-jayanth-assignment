import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// `base: './'` keeps asset URLs relative, so the production build works
// from a domain root, a GitHub Pages sub-path or the bundled Node server.
export default defineConfig({
  plugins: [react()],
  base: './',
  server: {
    port: 3100,
    strictPort: true,
    proxy: {
      // During `npm run dev`, forward API calls to the Node enquiry server.
      '/api': 'http://localhost:3101',
    },
  },
});
