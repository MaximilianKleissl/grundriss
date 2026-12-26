import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const coreSource = fileURLToPath(new URL('./packages/house3d-core/src', import.meta.url));

export default defineConfig({
  root: fileURLToPath(new URL('./projects/kampa/app', import.meta.url)),
  base: './',
  resolve: {
    alias: [
      { find: /^@house3d\/core$/, replacement: fileURLToPath(new URL('./packages/house3d-core/src/index.ts', import.meta.url)) },
      { find: '@house3d/core', replacement: coreSource },
    ],
  },
  build: {
    target: 'es2022',
    outDir: fileURLToPath(new URL('./dist', import.meta.url)),
    emptyOutDir: true,
  },
  server: {
    fs: {
      allow: [root],
    },
  },
});
