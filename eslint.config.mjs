// ESLint 설정: 공통 규칙은 @daracl/lint-config 에서 관리한다.
// 코드 포맷도 ESLint(@stylistic / vue) 가 맡는다(Prettier 미사용). 값은 기존 코드에 맞췄다.
import daracl from '@daracl/lint-config/eslint';

export default daracl(
  {
    vue: true,
    html: false,
    autoImport: false,
    ignores: ['example/dist/**'],
    browser: ['src/**', 'test/**', 'example/src/**'],
    node: ['*.{js,mjs,cjs,ts,mts,cts}', 'example/vite.config.ts', 'scripts/**', 'test/**'],
    // 2칸, 작은따옴표, 세미콜론
    format: {
      quotes: 'single',
      commaDangle: 'always-multiline',
      arrowParens: true,
      quoteProps: 'as-needed',
    },
  },
  {
    rules: {
      // 작은따옴표가 들어 있는 문자열은 큰따옴표로 쓴다
      '@stylistic/quotes': ['error', 'single', { avoidEscape: true }],
    },
  },
  // 스크립트는 작은따옴표를 쓰지만 템플릿의 속성 값은 HTML 관례대로 큰따옴표를 쓴다
  {
    files: ['**/*.vue'],
    rules: {
      'vue/html-quotes': ['error', 'double', { avoidEscape: true }],
      // 공개 이벤트 이름은 kebab-case 다(cell-click 등). 이름을 바꾸면 쓰는 쪽이 깨진다
      'vue/custom-event-name-casing': 'off',
    },
  },
  // 테스트는 짧은 도우미를 한 줄로 쓴다
  {
    files: ['test/**'],
    rules: { '@stylistic/max-statements-per-line': 'off' },
  },
  // Vue 가 안내하는 표준 shim 선언(DefineComponent<{}, {}, any>)을 그대로 둔다
  {
    files: ['src/shims-vue.d.ts'],
    rules: { '@typescript-eslint/no-empty-object-type': 'off' },
  },
);
