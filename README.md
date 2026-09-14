# @daracl/grid-vue

[`@daracl/grid`](https://github.com/daracl/ui-grid)(프레임워크 의존성 없는 순수 TypeScript 데이터 그리드 엔진)를 위한
Vue 3 wrapper 컴포넌트 라이브러리입니다. core 엔진은 전혀 수정하지 않고, Composition API 기반의
Vue-friendly한 props/emits/ref API로 감쌌습니다.

```
@daracl/grid      → JS Grid Engine (core, 변경하지 않음)
@daracl/grid-vue  → Vue 3 Wrapper / Adapter (이 저장소)
Vue 3 Application → 실제 사용처
```

## 설치

```bash
npm install @daracl/grid-vue @daracl/grid vue
```

`vue`는 `peerDependencies`이고, `@daracl/grid`는 `dependencies`로 선언되어 있습니다
(core를 별도로 버전 관리하는 host 앱과의 버전 충돌을 피하고, core의 트리쉐이킹 가능한
ESM 산출물을 그대로 재사용하기 위함입니다).

## 기본 사용법

```vue
<script setup lang="ts">
import { DaraGrid } from '@daracl/grid-vue';
import type { GridFieldOption } from '@daracl/grid-vue';
import '@daracl/grid-vue/style.css';

const fields: GridFieldOption[] = [
  { name: 'name', label: '이름', width: 120 },
  { name: 'age', label: '나이', width: 80 },
];

const rows = [
  { name: '홍길동', age: 30 },
  { name: '김철수', age: 40 },
];

function handleCellClick(cellInfo) {
  console.log(cellInfo);
}
</script>

<template>
  <DaraGrid :fields="fields" :items="rows" :editable="true" @cell-click="handleCellClick" />
</template>
```

## Props

core `@daracl/grid`의 `GridOptions`를 기준으로, 자주 쓰는 옵션은 개별 prop으로, 이미
구조화된 중첩 옵션(`header`, `toolbar`, `aside`, `body`, `scroll`, `footer`, `search`,
`summary`, `contextMenu`, `tree`)은 core 타입 그대로 pass-through prop으로 노출합니다.

| prop            | 타입                         | core GridOptions 매핑 | 설명                          |
| ---------------- | ---------------------------- | ---------------------- | ----------------------------- |
| `fields`         | `GridFieldOption[]` (필수)   | `fields`                | 컬럼 정의                     |
| `items`          | `any[]`                      | `items`                 | 행 데이터                     |
| `rowIdField`     | `string`                     | `rowIdField`             | 고유 아이디 필드명            |
| `editable`       | `boolean`                    | `editable`               | 수정 모드                     |
| `selectionMode`  | `'cell'\|'multiCell'\|'row'\|'multiRow'\|'none'` | `selectionMode` | 선택 모드         |
| `hoverMode`      | `'cell'\|'row'\|'none'`      | `hoverMode`               | hover 모드                    |
| `deleteMode`     | `'soft'\|'hard'`             | `deleteMode`              | 삭제 모드                     |
| `theme`          | `'light'\|'dark'`            | `theme`                   | 테마                           |
| `bodyStyle`      | `'default'\|'striped'\|'borderless'\|'rows'\|'cells'\|'stripedRows'\|'stripedCells'` | `style` | grid body 스타일 |
| `height`/`width` | `'auto'\|number`             | `height`/`width`         | 크기                            |
| `header`/`toolbar`/`aside`/`body`/`scroll`/`paging`/`footer`/`search`/`summary`/`contextMenu`/`tree`/`i18n` | core 타입 그대로 | 동일 이름 | 구조화된 옵션 pass-through |
| `options`        | `Partial<GridOptions>`       | (merge)                  | 위에서 다루지 않는 나머지 옵션을 위한 escape hatch. named prop이 우선 적용됨 |

`GridFieldOption`은 core `FieldItem`을 기반으로 하되, grid 내부에서만 채워지는
`$renderer`, `$colspan`, `$uid` 같은 필드까지 필수로 요구하는 core 타입의 한계 때문에
`Partial<FieldItem> & { name: string }` 형태로 재정의했습니다(`name`만 필수).

## Events

core의 이벤트는 pub/sub이 아니라 `GridOptions` 콜백 필드로만 존재합니다. grid-vue는
**실제로 core가 호출하는 콜백만** emit으로 연결했습니다.

| emit                  | core 콜백                          | payload                                             |
| ---------------------- | ------------------------------------ | ----------------------------------------------------- |
| `cell-click`            | `body.cellClick`                      | `{ r, c, rowIndex, field, item, viewItem, inputValue }` |
| `row-check-click`       | `aside.rowCheckbox.click`             | `boolean` (클릭 시점 checked 상태)                     |
| `cell-edit-change`      | 필드별 `editRenderer.change`         | `{ field, evt, item, value }`                          |
| `row-move-drag-start`   | `body.rowMove.dragStart`             | `{ moveItems }`                                         |
| `row-move-drag-over`    | `body.rowMove.dragOver`               | `{ moveItems, dropItemIdx, position }`                  |
| `row-move-drop`         | `body.rowMove.drop`                    | `{ moveItems, dropItemIdx, position }`                  |
| `row-move-drag-end`     | `body.rowMove.dragEnd`                | `{ moveItems, dropItemIdx, position }`                  |
| `paste-before`          | `body.pasteBefore`                    | `string` (붙여넣을 텍스트)                             |
| `paste-after`           | `body.pasteAfter`                     | `string`                                                |

> **왜 `cell-dbl-click`, `row-dbl-click`, `selection-change`, `header-drop`,
> `paging-change`, `search-click`/`search-callback` 같은 emit이 없나요?**
> core(v0.0.2 기준) 소스를 직접 확인한 결과 `body.cellDblClick`, `body.row.dblClick`,
> `header.drag.dropCallback`, `footer.paging.callback`, `search.click`, `search.callback`은
> 타입 선언만 있고 실제로 호출되는 코드가 없으며, `selectionChange`/`cellValueChange`류의
> 전역 콜백 자체가 core에 존재하지 않습니다. 동작하지 않는 이벤트를 노출하면 오해를 주므로
> 만들지 않았습니다. core가 해당 기능을 구현하면 grid-vue에도 대응하는 emit을 추가할
> 예정입니다. 선택 상태는 `getSelection()` / `getSelectedRows()` / `getSelectedRowIds()`를
> 필요한 시점(예: 버튼 클릭, cell-click 이후)에 직접 조회해서 사용하세요.
>
> 반대로 `header.help.click`/`field.headerHelp`는 core가 실제로 호출하는 살아있는
> 옵션임을 확인했습니다(`view/main/header/HelpButtonEvent .ts`). 이런 옵션은 별도 emit을
> 만들지 않고 `header` pass-through prop에 콜백을 그대로 넣으면 core가 직접 호출합니다.

`header`/`footer`/`search` 등 pass-through prop에 직접 콜백을 넣는 것도 가능하지만,
core가 호출하지 않는 옵션은 prop으로 넣어도 마찬가지로 동작하지 않습니다.

## Methods / Exposed instance (ref)

`ref`로 컴포넌트를 참조하면 core `DaraGrid`의 public 메서드 대부분을 `defineExpose()`로
그대로 사용할 수 있습니다.

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { DaraGrid } from '@daracl/grid-vue';
import type { DaraGridInstance } from '@daracl/grid-vue';

const gridRef = ref<DaraGridInstance | null>(null);

function refresh() {
  gridRef.value?.setItems([]);
}
</script>

<template>
  <DaraGrid ref="gridRef" :fields="fields" :items="items" />
</template>
```

노출되는 메서드: `setItems`, `clearItems`, `addItems`, `createItem`, `removeItems`,
`getItems`, `getItemById`, `getItemsByIds`, `getItemsByIndexs`, `getChangedItems`,
`getFields`, `getSelection`, `getSelectedRows`, `getSelectedRowIds`, `selectRowById`,
`getCheckedItems`, `getCheckedIds`, `getCheckedItemByName`, `setAllCheckedItems`,
`setCheckedItemByValue`, `addCheckedItemByValue`, `unCheckedItemByValue`, `setPaging`,
`setSize`, `setTheme`, `setStyle`, `expandAll`, `collapseAll`, `search`,
`getToolbarValues`, `setToolbarValues`, `copyData`, `getGridHeight`, `getOptions`,
`changeContextMenuHeader`, `instanceId`, `hideLayer`, `setFocusOut`.
이 목록은 core `DaraGrid.ts`의 `public` 메서드 전체(`destroy` 제외 — Vue 생명주기가
대신 관리)와 1:1로 대응합니다. 그 외에도 core에만 있는 메서드가 필요하면
`gridRef.value.gridInstance`로 원본 core `DaraGrid` 인스턴스에 직접 접근할 수 있습니다.

## Lifecycle / Reactive data

- `onMounted`에서 `DaraGrid.create(el, options)`로 grid를 생성하고, `onBeforeUnmount`에서
  `instance.destroy()`를 호출합니다(core의 `destroy()`는 DOM 정리, 이벤트 리스너 해제,
  내부 인스턴스 레지스트리 정리까지 수행합니다).
- **`items` 변경**: core의 `setItems()` API로 grid를 재생성하지 않고 갱신합니다.
- **`fields`(컬럼) 변경**: core에 컬럼 구조를 바꾸는 public API가 없습니다
  (`GridMain`/`DaraGrid`에 `setFields` 계열 메서드가 존재하지 않음을 소스에서 확인했습니다).
  따라서 `fields` prop이 바뀌면 grid를 destroy 후 재생성합니다. 컬럼 구조가 자주 바뀌는
  화면이라면 `:key`로 컴포넌트를 새로 마운트하는 것과 비용이 크게 다르지 않다는 점을
  참고하세요.
- **`editable`, `selectionMode` 변경**: core에 이 값만 별도로 바꾸는 API가 없어 재생성합니다.
- **`theme`, `bodyStyle` 변경**: core의 `setTheme()` / `setStyle()` runtime API를 그대로
  사용해 재생성 없이 반영합니다.
- **`width`/`height` 변경**: core의 `setSize()` runtime API로 재생성 없이 반영합니다.
- **`paging` 변경**: core의 `setPaging()` runtime API로 재생성 없이 반영합니다.
- **`hoverMode`, `deleteMode`, `rowIdField`,
  `header`/`toolbar`/`aside`/`body`/`scroll`/`footer`/`search`/`summary`/`contextMenu`/`tree`/`i18n`
  변경**: core에 부분 갱신 API가 없어 재생성합니다.

## TypeScript

```ts
import type { DaraGridProps, DaraGridEmits, DaraGridInstance, GridFieldOption, GridOptions } from '@daracl/grid-vue';
```

core의 `dist/types/**.d.ts`는 내부적으로 `@/`, `@t/` 경로 별칭을 사용해서 배포되는데,
core 저장소 밖에서는 그대로 resolve되지 않기 때문에 이 패키지의 `tsconfig.json` /
`vite.config.ts`에서 동일한 별칭을 `node_modules/@daracl/grid/dist`로 매핑해 재사용하고
있습니다(별도 타입을 새로 만들지 않고 최대한 core 타입을 재사용하기 위함). 다만 core가
배포하는 `GridOptions.theme` 필드 타입 선언(`THEME_TYPE`)은 실제로 존재하지 않는 이름을
import하는 core 자체의 타입 버그라서, `ThemeType`(`'light' | 'dark'`)만 grid-vue에서
별도로 재선언했습니다.

core의 옵션 타입들(`ToolbarOptions`, `TreeOptions`, `SummaryOptions`, `ContextMenuOptions` 등)은
중첩된 값까지 모두 `.d.ts`상 필수 필드로 선언되어 있지만, 실제로는 `uitest/*.html` 전반에서
일부 필드만 채운 부분 객체로 사용됩니다(core 자체의 타입 선언이 런타임 동작보다 엄격하게
작성된 것). 그래서 `header`/`toolbar`/`aside`/`body`/`scroll`/`footer`/`search`/`summary`/
`contextMenu`/`tree` prop은 재귀적으로 optional인 `DeepPartial<T>`(함수는 그대로 유지)로
노출합니다. 직접 이 타입의 변수를 선언할 때도 `const toolbar: DeepPartial<ToolbarOptions> = {...}`
처럼 `DeepPartial`을 가져다 쓰면 됩니다. 같은 이유로 `GridFieldOption.renderer`/`editRenderer`는
core `RendererFactory`가 실제로 지원하는 문자열 단축 표기(`renderer: 'switch'` 등)까지
포함하도록 `string | DeepPartial<ViewRendererInfo>` 형태로 넓혀 두었습니다.

## CSS / Theme

```ts
import '@daracl/grid-vue/style.css';
```

core의 `style/daracl.grid.scss`를 그대로 재노출하며, 별도의 테마 CSS를 만들지 않습니다.
테마 전환은 `theme` prop(`'light' | 'dark'`) 또는 `gridRef.value.setTheme(...)`로 합니다.

## Example 앱

```bash
npm install
npm run dev
```

`example/` 아래에 5개의 데모 화면(기본 그리드, 편집, 선택, Instance API, mount/unmount·테마
전환)이 있습니다. `example/vite.config.ts`는 `@daracl/grid-vue`를 dist가 아니라
`src/index.ts`로 직접 alias해서, 라이브러리 소스를 수정하면서 바로 확인할 수 있게
되어 있습니다.

## 테스트

```bash
npm run test
```

Vitest + `@vue/test-utils` 기반으로 mount, unmount 시 destroy 호출, props 전달, cell-click
이벤트 emit, items 변경 반영, defineExpose 메서드 노출을 검증합니다. jsdom은 canvas 2D
context를 구현하지 않아 core가 컬럼 텍스트 너비 계산에 사용하는 `canvas.getContext('2d')`를
`test/setup.ts`에서 최소한으로 stub 처리합니다.

## Build

```bash
npm run build
```

Vite library mode로 `src/index.ts`를 ESM(`dist/grid-vue.js`)과 CJS(`dist/grid-vue.cjs`)로
빌드하고, `vue-tsc`로 `dist/index.d.ts`를 생성하며, CSS는 `dist/style.css`로 추출됩니다.
`vue`와 `@daracl/grid`는 외부 의존성(`external`)으로 번들에서 제외합니다.

## Version compatibility

| @daracl/grid-vue | @daracl/grid | vue    |
| ------------------ | -------------- | ------ |
| 0.1.x               | ^0.0.2          | ^3.4.0 |

이 저장소는 개발 중 `@daracl/grid`를 로컬 형제 디렉터리(`file:../ui-grid`)를 통해
참조합니다. 실제로 npm에 배포할 때는 `package.json`의 `dependencies["@daracl/grid"]`를
`file:../ui-grid` 대신 registry에 배포된 버전 범위(예: `^0.0.2`)로 바꿔야 합니다.
