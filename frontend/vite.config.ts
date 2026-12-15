/// <reference types="vitest/config" />
import { existsSync } from 'node:fs';
import { extname, resolve } from 'node:path';
import { fileURLToPath, URL } from 'node:url';

import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

/**
 * Make `vite preview` route like production (vercel.json): a prerendered page
 * (`dist/<route>.html`, see scripts/prerender.mjs) is served at `/<route>`;
 * every other HTML request gets the empty SPA shell `spa.html` — not the
 * prerendered home page that `index.html` now is.
 */
function previewSpaFallback(): Plugin {
  return {
    name: 'kpearl:preview-spa-fallback',
    configurePreviewServer(server) {
      const outDir = resolve(server.config.root, server.config.build.outDir);
      server.middlewares.use((req, _res, next) => {
        const pathname = (req.url ?? '/').split('?')[0] ?? '/';
        const wantsHtml = req.headers.accept?.includes('text/html') ?? false;
        if (req.method === 'GET' && wantsHtml && extname(pathname) === '') {
          const file = pathname === '/' ? 'index.html' : `${pathname.replace(/^\/|\/$/g, '')}.html`;
          if (!existsSync(resolve(outDir, file))) req.url = '/spa.html';
        }
        next();
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react(), tailwindcss(), previewSpaFallback()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    rollupOptions: {
      // Vendor chunking applies to the browser build only. The SSR build
      // (`--ssr src/entry-server.tsx`, used by scripts/prerender.mjs) leaves
      // dependencies external, and rollup rejects external modules in
      // manualChunks.
      output: isSsrBuild
        ? {}
        : {
            manualChunks: {
              'vendor-react': ['react', 'react-dom', 'react-router-dom'],
              'vendor-supabase': ['@supabase/supabase-js'],
              'vendor-query': ['@tanstack/react-query'],
              'vendor-radix': ['@radix-ui/react-dialog'],
            },
          },
    },
  },
  test: {
    environment: 'jsdom',
    globals: false,
    setupFiles: ['./src/test/setup.ts'],
    css: true,
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
    restoreMocks: true,
  },
}));
