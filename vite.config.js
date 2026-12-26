import { defineConfig } from 'vite';

// For GitHub Pages:
// - Set VITE_BASE="/<repo-name>/" when deploying to https://iamdeathgod.github.io/<repo-name>/
// - Leave unset ("./") for relative paths or custom root domains.
export default defineConfig({
  base: process.env.VITE_BASE || './',
  build: {
    target: 'es2020',
    assetsInlineLimit: 4096,
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three'],
        },
      },
    },
  },
});
