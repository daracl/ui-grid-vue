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
  css: {
    // Sass legacy JS API 는 Dart Sass 2.0 에서 제거되므로 modern 컴파일러 API 를 사용한다.
    preprocessorOptions: { scss: { api: 'modern-compiler' } },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: true,
    // 압축 크기 계산은 라이브러리 빌드에 불필요하다.
    reportCompressedSize: false,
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
        assetFileNames: (asset) => ((asset.names ?? []).some((name) => name.endsWith('.css')) ? 'style.css' : 'assets/[name][extname]'),
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./test/setup.ts'],
  },
});
