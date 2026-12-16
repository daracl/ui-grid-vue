# AGENTS.md

이 문서는 `ui-grid-vue` 저장소에서 작업하는 에이전트를 위한 지침이다. 현재 소스·설정·테스트를 기준으로 작성했으며, 구현이 바뀌면 해당 안내도 함께 갱신한다.

## 1. 프로젝트 범위

- `@daracl/grid`를 감싸는 Vue 3 컴포넌트 라이브러리 `@daracl/grid-vue`다. 그리드 엔진 자체는 형제 저장소 `../ui-grid`에 있다.
- 공개 기능은 `DaraGrid`, `DaraGridColumn`, `useDaraGrid`, 플러그인·전역 설정 함수 및 타입이다. 실제 export는 `src/index.ts`를 기준으로 확인한다.
- `example/`은 이 라이브러리를 사용하는 Vite 데모 앱이며 별도 npm 패키지가 아니다. 백엔드·DB·SSR 문서 사이트·SEO 정적 페이지 생성기는 이 저장소의 구성 요소가 아니다.
- `package.json`은 ESM, MIT, 배포 파일 `dist/`, Vue peer dependency `^3.4.0`, npm에 공개된 코어 `0.0.47`을 선언한다. 로컬 개발 시 동기화 스크립트로 형제 코어를 복사 설치할 수 있다.
- grid `0.0.47`이 `@daracl/core`를 런타임 의존성으로 선언한다.
- 코어의 옵션·메서드를 임의로 만들거나 Vue 래퍼가 모든 코어 API를 자동으로 노출한다고 가정하지 않는다. 원본 인스턴스 접근과 래퍼 API는 구분한다.

## 2. 기술과 관례

- Vue 3 Composition API, `<script setup lang="ts">`, TypeScript, Vite library mode, Sass를 사용한다.
- 테스트는 Vitest·Vue Test Utils·jsdom이다. 정확한 버전 범위는 `package.json`과 lockfile에서 확인한다. 선언 기준으로 Vue는 `^3.4.0`, TypeScript는 `^5.4.0`, Vite는 `^5.4.0`, Vitest는 `^2.1.0`이다.
- TypeScript는 `strict: true`, `moduleResolution: Bundler`, target ES2020, `isolatedModules: true`다. SFC 검사는 `vue-tsc`로 한다.
- 기존 파일에 맞춰 공백 2칸, 작은따옴표, 세미콜론, `import type`, Vue SFC 형식을 따른다. 새 설명·주석은 특별한 요청이 없으면 한국어로 작성한다.
- 이 프로젝트의 `@/`는 자체 `src/`가 아니라 **`node_modules/@daracl/grid/dist/`**를 가리킨다. `@t/`는 코어의 `dist/types/`다. 문서 사이트 등의 별칭 관례를 가져오지 않는다.
- 패키지 관리자는 pnpm이다(`package.json`의 `packageManager`, `pnpm-workspace.yaml`, `pnpm-lock.yaml`). `npm install`·`yarn`을 쓰지 않는다. npm은 패키징 확인과 배포에만 쓴다.
- lint와 포맷은 ESLint + Stylelint가 맡는다(`eslint.config.mjs`, `stylelint.config.mjs`, 공통 규칙은 `@daracl/lint-config`). `pnpm lint`로 검사하고 `pnpm lint:fix`로 자동 수정한다. Prettier는 쓰지 않는다. import 순서는 ESLint가 정렬하고, 템플릿 속성 값은 큰따옴표를 쓴다.
- 공개 이벤트 이름은 kebab-case(`cell-click` 등)이므로 `vue/custom-event-name-casing`은 꺼 두었다. 이벤트 이름을 규칙에 맞추려고 바꾸지 않는다.

## 3. 구조

| 경로 | 책임 |
| --- | --- |
| `src/index.ts` | 공개 export, 코어 SCSS 연결 |
| `src/components/DaraGrid.vue` | 코어 생성·해제, props watcher, 이벤트, 모델·슬롯 동기화, 인스턴스 API |
| `src/components/DaraGridColumn.vue` | 선언형 컬럼 등록, 중첩 헤더, 개별 prop 우선순위 |
| `src/columns.ts` | provide/inject 컬럼 registry, DOM 순서에 따른 fields 조립 |
| `src/types.ts` | 공개 props·emits·slots·instance·plugin·composable 타입, 코어 타입 재사용 |
| `src/instanceMethods.ts` | composable의 메서드 전달에 사용하는 이름 목록 |
| `src/composables/useDaraGrid.ts` | template ref, 코어 인스턴스 computed, 준비 상태, onReady, 메서드 전달 |
| `src/plugin.ts` | 전역 옵션·메시지·아이콘 위임, 선택적 전역 컴포넌트 등록 |
| `src/shims-vue.d.ts` | Vue 파일 선언 |
| `example/src/App.vue` | 탭 기반 예제 목록과 동적 컴포넌트 선택 |
| `example/src/views/` | 기본·편집·선택·트리·페이징·툴바·렌더러·Vue 연계 등 데모 |
| `example/src/sampleData.ts` | 직원·트리 등의 공유 가상 데이터 |
| `example/src/main.ts` | 예제 앱 생성 및 플러그인 등록 |
| `vite.config.ts` | 라이브러리 빌드, 코어 별칭, Vitest 설정 |
| `example/vite.config.ts` | 예제 root·소스 별칭·개발 서버 |
| `scripts/sync-grid.mjs` | 코어 build/pack 후 node_modules 복사 설치 |
| `test/DaraGrid.spec.ts` | 실제 코어와 컴포넌트 기본 동작·반응성 회귀 검사 |
| `test/vueIntegration.spec.ts` | v-model·컬럼·슬롯·composable·plugin·라이프사이클 검사 |
| `test/setDefaultOptions.spec.ts` | 전역 기본 옵션과 개별 prop 적용 검사 |
| `test/setup.ts` | 테스트 전용 canvas stub |

## 4. 컴포넌트 옵션과 반응성

### 옵션 조립과 우선순위

- `buildOptions()`는 `options` prop을 시작점으로 삼고 지정된 개별 prop을 덮어쓴다. `fields`와 `items`, 이벤트를 래핑하는 `body`·`aside`의 실제 조립 로직도 확인한다.
- `fields` prop이 있으면 선언형 컬럼보다 우선한다. `fields`가 없으면 default 슬롯의 컬럼 registry에서 구성한다. 빈 배열을 명시한 경우도 prop 우선이다.
- 미지정 boolean prop은 `undefined`를 유지해야 한다. Vue의 자동 false 캐스팅으로 코어 또는 `setDefaultOptions`의 기본값을 덮어쓰지 않도록 `withDefaults`를 유지한다.
- `bodyStyle`은 코어 `style` 옵션으로 전달한다. HTML의 `style` 속성과 혼동하지 않는다.
- `options`는 구조 옵션 비교에 포함된다. 내용이 같으면 유지하고, 실제 내용이 달라지면 재생성한다. title·pdfFontUrl·그룹/셀 병합/집계 props도 구조 옵션으로 처리한다.

### 갱신 방식

| 변경 | 현재 구현 |
| --- | --- |
| `items` 배열 참조·길이 | `setItems`, 인스턴스 유지 |
| 행 내부 필드 값만 수정 | 일반 deep watch로 추적하지 않음 |
| `checkedIds` 참조·길이 | `rowIdField`를 기준으로 코어 체크 상태 적용 |
| `fields`, 선언형 컬럼 | 마지막 스냅샷과 내용 비교 후 실제 변경 시 재생성 |
| `editable`, `selectionMode` | 재생성 |
| `theme` | `setTheme`; undefined로 돌아가면 개별 테마 지정을 해제 |
| `bodyStyle` | 지정된 값에 `setStyle` 적용 |
| `width`, `height` | 둘 다 숫자일 때 `setSize` 적용 |
| `paging` | deep watch 후 `setPaging` 적용 |
| 구조 옵션 | 내용 비교 후 실제 변경 시 재생성 |

구조 옵션의 기준은 `structuralOptions()`다. 헤더·툴바·aside·body·스크롤·푸터·검색·요약·컨텍스트 메뉴·트리·i18n, 고정 컬럼 등 해당 목록과 watcher를 함께 수정한다.

- 순수 객체·배열은 내용으로 비교하고, 함수·Date·DOM 등 특수 객체는 참조로 비교한다. 순환 참조 방지와 `toRaw` 처리를 보존한다.
- 비교 스냅샷은 이전 값을 보관해야 한다. 원본 객체를 그대로 저장하면 `reactive` 객체의 내부 변경을 놓칠 수 있다.
- 내용이 같은 인라인 객체 때문에 그리드를 재생성하지 않는다. 반면 함수 참조가 바뀌면 이전 클로저를 계속 사용하지 않도록 변경으로 취급한다.
- 재생성은 선택·스크롤·편집 상태에 영향을 줄 수 있다. 단순 데이터·페이징 변경을 구조 변경으로 취급하지 않는다.

## 5. v-model과 이벤트

- `v-model:items`는 `update:items`, `v-model:checked-ids`는 `update:checkedIds` 이벤트를 사용한다. 체크 ID는 `rowIdField`의 값이다.
- 코어가 전달받은 행 객체를 직접 사용하므로 `props.items` 자체만 비교해 변경을 판단하지 않는다. `getItems()` 결과 스냅샷과 마지막 emit 배열의 `toRaw`·길이 가드를 유지해 누락과 부모 피드백 루프를 방지한다.
- 모델 리스너가 없으면 전체 행 스냅샷을 불필요하게 만들지 않는다. 대용량 비용을 고려해 행 전체 deep watch를 추가하지 않는다.
- 코어 편집 change·체크 콜백은 코어 상태 반영보다 먼저 실행될 수 있다. `scheduleSync()`가 `setTimeout(0)`으로 지연하고 여러 신호를 합치는 이유를 보존한다.
- 데이터·체크를 바꾸는 노출 메서드는 `mutate()` 뒤 `syncState()`로 동기화한다. raw `gridInstance`를 직접 조작한 경우 자동 동기화가 보장되지 않으므로 사용자가 `syncState()`를 호출할 수 있다.
- DOM 동기화 신호는 document capture의 `click`, `keyup`, `focusout`, `change`다. 그리드 내부 이벤트만 처리하고 unmount에서 해제한다.
- 사용자 콜백과 Vue emit을 연결할 때 사용자 반환값을 보존한다. 특히 취소·붙여넣기 텍스트 가공 동작을 무효화하지 않는다. Vue emit 리스너의 반환값으로 코어 콜백을 대체하지 않는다.
- ready는 최초 생성뿐 아니라 재생성 때도 emit하며, before-destroy는 실제 destroy 전에 emit한다. 실제 이벤트 명세는 `DaraGridEmits`와 래핑 함수를 함께 확인한다.

## 6. 컬럼·슬롯·라이프사이클

- `DaraGridColumn`은 화면 렌더러가 아니라 숨김 DOM에 선언형 컬럼을 등록하는 컴포넌트다. 부모 registry가 필요하며, 중첩 컬럼은 `children`이 된다.
- 컬럼은 mount 등록 순서가 아니라 DOM 순서로 정렬한다. `v-if` 삽입과 `v-for` 재정렬을 깨뜨리지 않는다. 개별 컬럼 prop은 `field` 객체보다 우선한다.
- `before`·`after` 슬롯에는 `{ grid }`가 제공된다. `empty` 슬롯은 인스턴스가 있고 행 수가 0일 때 overlay로 표시된다.
- 슬롯 사용 여부에 따라 루트 구조가 달라진다. `inheritAttrs: false`와 `v-bind="$attrs"`로 class/style 등 비선언 속성을 실제 그리드 컨테이너에 전달한다.
- 슬롯 변경으로 `gridEl`이 교체되면 post-flush watcher가 새 엘리먼트에 재생성한다. fragment 또는 다중 루트 변경으로 속성 전달을 깨뜨리지 않는다.
- onMounted에서 코어 생성과 DOM 이벤트 등록을 한다. 다음 프레임에 생성 시점과 너비가 달라진 경우에만 재생성한다. 항상 다음 프레임에 재생성하도록 바꾸지 않는다.
- KeepAlive 비활성화 시 레이어를 닫는다. 재활성화는 최초 mount와 구분하며, 숨김 너비 0에서 생성됐다가 표시되는 조건을 확인한다.
- unmount에서 animation frame·동기화 timer·이벤트 리스너를 정리하고 코어를 destroy한다. 인스턴스 ref는 해제 후 null로 돌아가야 한다.

## 7. 공개 API와 타입

- 파일 내보내기 exportPdf·exportExcel·exportCsv·exportJson을 ref와 composable에서 지원한다. 준비 전 undefined, 준비 후 코어의 Promise<Blob>을 반환하며 옵션 타입을 공개 export한다.
- 노출 메서드를 변경하면 `DaraGrid.vue`의 `defineExpose`, `DaraGridInstance`, `INSTANCE_METHOD_NAMES`, composable과 테스트를 함께 확인한다. 목록만 바꿔 expose가 자동 생성된다고 가정하지 않는다.
- `getItemsByIndexs`, `unCheckedItemByValue` 같은 기존 철자도 공개 계약의 일부다. 임의로 정정해 하위 호환성을 깨뜨리지 않는다.
- `useDaraGrid()`는 template ref의 최신 메서드로 전달한다. 재생성 후에도 `instance`·`isReady`·`onReady`가 최신 코어 인스턴스를 반영해야 한다. 준비 전의 null 안전성과 getter 기본값을 유지한다.
- `DeepPartial`은 코어 타입이 런타임보다 엄격하게 필수값을 선언하는 부분을 완화한다. 함수 콜백 타입을 객체처럼 재귀 변환하지 않는다.
- `GridFieldOption`은 사용자 컬럼에 `name`을 요구하면서 중첩 부분 옵션과 렌더러 문자열 표기를 지원한다. 내부 `$...` 필드까지 사용자에게 요구하지 않는다.
- 일부 셀 이벤트 타입은 코어 선언의 별칭·오타 문제를 피하기 위해 로컬에 정의돼 있다. 주석만 믿지 말고 현재 설치된 코어 타입을 확인한 뒤 변경한다.
- SSR 지원을 보장하지 않는다. 컴포넌트·플러그인이 코어를 최상위 import하며 코어가 DOM을 사용할 수 있다. onMounted 생성만으로 전체 패키지가 SSR 안전하다고 설명하지 않는다.

## 8. 플러그인·CSS·전역 상태

- `DaraGridPlugin`은 기본 옵션·메시지·아이콘을 코어에 위임하며 `registerComponents: false`가 아니면 두 컴포넌트를 등록한다.
- 전역 기본 옵션은 이후 생성되는 인스턴스에 적용되는 누적 상태다. 테스트와 예제 사이의 상태 오염을 고려한다.
- 엔트리는 코어 `style/daracl.grid.scss`를 가져온다. 빌드는 코어 스타일과 래퍼 스타일을 `dist/style.css`로 제공하며 패키지의 `./style.css` export를 사용한다.
- 소비자 예제에는 `import '@daracl/grid-vue/style.css'`를 안내한다. 코어 CSS·테마를 별도로 복제해 이중 관리하지 않는다.
- 코어의 `data-daracl-theme` 상속과 개별 `theme` prop 해제 동작을 보존한다.

## 9. 코어 동기화와 빌드

이 저장소의 `sync:grid`는 문서 사이트의 `grid:sync`와 동작이 다르다.

| 명령 | 실제 동작 |
| --- | --- |
| `pnpm run dev` | example 설정으로 Vite 실행. 포트 5179, 브라우저 자동 열기, 코어 자동 동기화 없음 |
| `pnpm run sync:grid` | 형제 코어에서 build → 배포 대상(`files`: dist, style)과 package.json을 이 저장소 node_modules에 복사. 의존성은 다시 설치하지 않는다 |
| `pnpm run sync:grid --skip-build` | 기존 코어 dist/style을 그대로 복사. 코어 재빌드 생략 |
| `pnpm install --force` | sync로 바꾼 코어를 잠금 파일의 공개 버전으로 복원 |
| `pnpm lint` | ESLint(`eslint .`) + Stylelint(`src`·`example/src`의 css·scss·vue). 자동 수정은 `pnpm lint:fix` |
| `pnpm run build` | Vite 라이브러리 번들 → vue-tsc 선언 생성. 코어 동기화 없음 |
| `pnpm run build:sync` | sync:grid 실행 후 래퍼 빌드. 형제 코어 재빌드와 설치가 포함됨 |
| `pnpm run typecheck` | 루트 tsconfig의 src·test 타입 검사. example 앱은 별도 |
| `pnpm run test` | Vitest 단발 실행 |

- 스크립트의 기본 상대 구조는 `../ui-grid`다. 코어를 읽는 것과 코어 build가 해당 저장소 dist를 쓰는 것은 구분한다.
- 사용자가 이미 빌드된 코어 반영을 요청하면 `--skip-build`를 고려한다. 문서만 수정할 때 sync·의존성 설치·형제 저장소 빌드를 실행하지 않는다.
- sync 스크립트는 `node_modules/@daracl/grid`의 실제 경로(`node_modules/.pnpm` 안)가 이 저장소 안인지 확인한 뒤 dist·style·package.json을 지우고 새로 복사한다. pnpm store의 하드 링크 원본을 건드리지 않으려고 덮어쓰지 않고 지운 뒤 복사한다. package.json과 lockfile은 바꾸지 않으며, 코어의 의존성 선언이 달라졌으면 경고만 출력한다.
- sync 실행 후에는 symlink가 아니라 복사 패키지를 사용하므로 코어 소스 수정이 즉시 반영된다고 가정하지 않는다. 설치된 `node_modules/@daracl/grid`와 형제 저장소를 구분한다.
- 루트 Vite는 `vue`, `@daracl/grid`를 external로 둔다. 배포 파일은 `dist/grid-vue.js`, `grid-vue.cjs`, `index.d.ts`, `style.css`와 관련 산출물이다.
- 패키지의 main/module/types/exports/files와 실제 산출물을 함께 확인한다. 배포 준비 명목으로 `file:` 의존성·버전·peer 범위를 임의로 바꾸지 않는다.

## 10. 예제와 검증

- example 앱은 `@daracl/grid-vue`를 `src/index.ts`로 alias한다. 예제 확인은 래퍼 배포 파일 자체의 검증과 다르다.
- 새 데모는 `example/src/views/`에 작성하고 `App.vue`의 import·탭 목록을 갱신한다. 현재 Vue Router 기반 앱이 아니다.
- 공유 데이터는 필요하면 `sampleData.ts`를 재사용한다. 예제 간 원본 행 객체 공유에 따른 수정 전파를 고려하고 개인정보를 사용하지 않는다.
- 코어 API 사용법은 실제 구현과 공개 선언을 확인한다. 예제만을 위해 래퍼가 지원하지 않는 prop을 존재하는 것처럼 만들지 않는다.
- 코드 변경의 기본 검증은 `pnpm lint`, `pnpm run typecheck`, `pnpm run test`, `pnpm run build`다. 관련된 검사부터 수행하고 실패 원인을 구분한다.
- 예제 변경은 `pnpm exec vue-tsc -p example/tsconfig.json --noEmit`과 예제 화면을 확인한다. 예제 번들 검증이 필요하면 `pnpm exec vite build --config example/vite.config.ts`를 사용한다. 루트 build만으로 example 타입 검사가 완료됐다고 하지 않는다.
- 집중 검사는 `pnpm run test test/DaraGrid.spec.ts` 또는 `pnpm run test test/vueIntegration.spec.ts`처럼 파일을 지정한다.
- `DaraGrid.spec.ts`는 실제 코어를 사용하는 기본·반응성 검사이고, `vueIntegration.spec.ts`는 Vue 연계·라이프사이클을 검증한다. 전역 옵션 누적은 별도 파일 테스트를 참고한다.
- jsdom에는 실제 레이아웃과 canvas 구현이 없다. setup canvas stub·테스트용 너비 mock이 통과해도 화면 너비·스크롤·포인터·레이어가 실제 브라우저에서 정상이라는 뜻은 아니다.
- watcher·재생성 변경은 동일 내용의 새 객체, 변경된 콜백, items/paging 변경 시 인스턴스 유지, ready/before-destroy 순서를 검증한다.
- v-model 변경은 emit 중복·피드백 루프·비사용 시 비용·지연 동기화를 검증한다. 컬럼 변경은 중첩·조건부 삽입·DOM 재정렬을 확인한다.
- 슬롯·KeepAlive 변경은 컨테이너 속성 전달, empty 표시, 숨김 상태 복귀, unmount 자원 정리를 확인한다.
- 문서만 수정했다면 내용·경로·명령과 `git diff --check`를 확인한다. 테스트를 실행하지 않았는데 통과했다고 보고하지 않는다.

## 11. 작업 범위와 주의사항

- 사용자 미커밋 변경을 보존한다. 특히 컴포넌트·타입·README·예제·테스트에 이미 진행 중인 변경이 있을 수 있다.
- `dist/`, `example/dist/`, `node_modules/`는 생성·설치 결과다. 직접 수정해 기능을 고치지 않는다.
- sync 스크립트의 복사 대상 정리처럼 삭제가 필요한 코드는 대상 절대 경로가 의도한 저장소 안에 있는지 먼저 검증한다. 심볼릭 링크도 고려한다.
- 형제 `ui-grid`의 버그와 Vue 래퍼의 버그를 구분한다. 라이브러리 전체 수정·의존성 교체·버전 상향·발행은 요청 범위 밖이면 진행하지 않는다.
- `.github/workflows/publish-npm.yml`은 `main`의 패키지 버전 변경 또는 수동 실행 시 npm 배포를 수행한다. 공개 레지스트리에서 `pnpm install --frozen-lockfile`로 설치한 뒤 lint·타입 검사·테스트·빌드·패키징 확인을 실행한다.
- README와 소스가 다르면 현재 구현을 우선하고 차이를 명시한다. 과거 코어 호환성 표나 타입 버그 주석을 현재 사실로 단정하지 않는다.
- 완료 보고에는 변경 파일·동작·검증 결과·미실행 항목이나 제한을 간결하게 적는다.
