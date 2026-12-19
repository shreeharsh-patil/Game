import { defineConfig } from 'vite';

// The game ships as pre-built, content-hashed chunks under public/assets
// (mirrored from the latest live build). Vite serves them as-is in dev and
// copies public/ verbatim into dist/ on build — the chunk filenames must not
// be rewritten because lazy imports and __vite__mapDeps depend on them.
export default defineConfig({
  base: '/',
  build: {
    // Pre-built chunks — no modulepreload polyfill needed.
    modulePreload: { polyfill: false },
    // Don't warn about the large vendored chunks — they are intentional.
    chunkSizeWarningLimit: 2000,
  },
});
