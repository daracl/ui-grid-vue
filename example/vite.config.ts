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
  css: {
    preprocessorOptions: { scss: { api: 'modern-compiler' } },
  },
  server: {
    host: '127.0.0.1',
    // 상위 저장소(src, node_modules) 밖의 파일은 개발 서버에 노출하지 않는다.
    fs: { strict: true, allow: [fileURLToPath(new URL('..', import.meta.url))] },
    port: 5179,
    open: '/index.html',
  },
});
