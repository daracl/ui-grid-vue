import { fileURLToPath, URL } from 'node:url';

import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./node_modules/@daracl/grid/dist', import.meta.url)),
      '@t': fileURLToPath(new URL('./node_modules/@daracl/grid/dist/types', import.meta.url)),
    },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: true,
    cssCodeSplit: false,
    lib: {
      entry: fileURLToPath(new URL('./src/index.ts', import.meta.url)),
      name: 'DaraclGridVue',
      formats: ['es', 'cjs'],
      fileName: (format) => (format === 'es' ? 'grid-vue.js' : 'grid-vue.cjs'),
    },
    rollupOptions: {
      external: ['vue', '@daracl/grid'],
      output: {
        globals: {
          vue: 'Vue',
          '@daracl/grid': 'Daracl',
        },
        assetFileNames: (asset) => (asset.name === 'style.css' ? 'style.css' : (asset.name ?? 'assets/[name][extname]')),
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./test/setup.ts'],
  },
});
