import { fileURLToPath, URL } from 'node:url';

import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vite';

// example 앱은 배포된 dist가 아니라 grid-vue의 소스(src/index.ts)를 바로 가리켜
// 라이브러리를 수정하면서 바로 확인할 수 있게 한다.
export default defineConfig({
  root: fileURLToPath(new URL('.', import.meta.url)),
  plugins: [vue()],
  resolve: {
    alias: {
      '@daracl/grid-vue': fileURLToPath(new URL('../src/index.ts', import.meta.url)),
    },
  },
  server: {
    port: 5179,
    open: '/index.html',
  },
});
