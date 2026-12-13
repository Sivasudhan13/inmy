// Build marker: 2026-12-13T17:41:54.765Z — domain=https://inmy.dev
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, __dirname, '');
  const backendUrl = env.VITE_BACKEND_URL || 'http://localhost:4000';

  return {
    plugins: [react()],
    server: {
      proxy: {
        '/api': backendUrl,
        '/sitemap.xml': backendUrl,
        '/robots.txt': backendUrl,
      },
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            const p = id.replace(/\\/g, '/');
            // Raw three.js keeps its own vendor chunk; the React Three bindings
            // (fiber, drei) stay with the lazy CityPage chunk that uses them —
            // grouping them with three previously dragged the 477 kB
            // three-vendor chunk into the entry preload graph.
            if (p.includes('/node_modules/three/')) {
              return 'three-vendor';
            }
            if (
              p.includes('/node_modules/react/') ||
              p.includes('/node_modules/react-dom/') ||
              p.includes('/node_modules/react-router-dom/') ||
              p.includes('/node_modules/scheduler/')
            ) {
              return 'react-vendor';
            }
            if (
              p.includes('/node_modules/framer-motion/') ||
              p.includes('/node_modules/gsap/') ||
              p.includes('/node_modules/lenis/')
            ) {
              return 'motion-vendor';
            }
            return undefined;
          },
        },
      },
    },
  };
});
