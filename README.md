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

`vue`와 `@daracl/grid`(`>=1.0.3 <2.0.0`)는 `peerDependencies`입니다. 앱이 설치한 grid 한 벌을
grid-vue 와 다른 패키지(report-studio, ui-components 등)가 같이 쓰므로 grid 가 두 벌 설치되지 않습니다.
npm 7 이상 / pnpm 8 이상은 peer 를 자동으로 설치하지만, 앱의 `package.json` 에 grid 버전을 직접 적어 두는 것을 권장합니다.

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

## 코어 0.0.21 연동

- 그룹화: `groupingFields`, `rowSpanFields`, `groupSummaryFields`, `showGroupSummary`, `showGrandSummary` prop을 지원합니다.
- 집계 표현식은 `sum`, `avg`, `count`, `min`, `max` 또는 콜백입니다. 평균은 이전 `average` 대신 `avg`를 사용합니다.
- `title`과 `pdfFontUrl`을 전달할 수 있고, ref 및 `useDaraGrid()`에서 `exportExcel`·`exportCsv`·`exportJson`·`exportPdf`를 호출할 수 있습니다. 준비 전에는 undefined, 준비 후에는 코어의 `Promise<Blob>`을 반환합니다.
- 내보내기 옵션 타입과 `SummaryItem`을 공개 export합니다. `options` prop의 실제 내용이 변경되면 다른 구조 옵션과 같이 재생성합니다.
- 예제 앱의 “그룹 합계 · 파일 내보내기” 탭에서 120건의 데이터와 네 가지 다운로드를 확인할 수 있습니다.

## Props

core `@daracl/grid`의 `GridOptions`를 기준으로, 자주 쓰는 옵션은 개별 prop으로, 이미
구조화된 중첩 옵션(`header`, `toolbar`, `aside`, `body`, `scroll`, `footer`, `search`,
`summary`, `contextMenu`, `tree`)은 core 타입 그대로 pass-through prop으로 노출합니다.

`dataSource` prop은 core `DataSourceOptions`(서버 조회·저장·삭제)를 그대로 전달합니다. 조회는 자동 실행되지 않으므로
`load()`를 호출하거나 `toolbar.remote`를 사용하세요. `dataSource.events`의 `load`/`save`/`remove`가 끝나면 v-model(items)이 자동 동기화됩니다.
함수 참조가 바뀌면 grid를 재생성하므로 `dataSource` 객체는 매 렌더마다 새로 만들지 마세요.

```vue
<DaraGrid ref="gridRef" :fields="fields" :data-source="dataSource" />
<script setup lang="ts">
const dataSource = { load: async (params) => ({ items: await fetchRows(params) }) };
onMounted(() => gridRef.value?.load());
</script>
```

HTTP 연동(`load: { url }`)에서는 `dataSource.responseFilter(response, operation)`로 응답 봉투를 검사·해제할 수 있습니다.
`responseMap`보다 먼저 호출되며(HTTP 응답 → `responseFilter` → `responseMap` → 검증), 던진 오류는 `load()`/`save()`의 reject와
`loadError`/`saveError` 이벤트로 전달됩니다(`DataSourceError`가 아니면 `INVALID_RESPONSE`로 변환). 실패하면 기존 데이터가 유지됩니다.

```ts
import { DataSourceError } from '@daracl/grid'; // 래퍼가 아니라 core 에서 가져옵니다.
const dataSource = {
  load: { url: '/api/users' },
  responseFilter: (res) => {
    if (res.code !== 0) throw new DataSourceError('HTTP', res.message, res.code, res);
    return res.data;
  },
  responseMap: (data) => ({ items: data.list, total: data.total }),
};
```

| prop            | 타입                         | core GridOptions 매핑 | 설명                          |
| ---------------- | ---------------------------- | ---------------------- | ----------------------------- |
| `fields`         | `GridFieldOption[]`          | `fields`                | 컬럼 정의. 생략하면 `<DaraGridColumn>` 슬롯으로 구성 |
| `items`          | `any[]`                      | `items`                 | 행 데이터 (`v-model:items` 지원) |
| `checkedIds`     | `RowId[]`                    | (`setCheckedItemByValue`) | 체크된 행 id (`v-model:checked-ids` 지원, `rowIdField` 값) |
| `rowIdField`     | `string`                     | `rowIdField`             | 고유 아이디 필드명            |
| `editable`       | `boolean`                    | `editable`               | 수정 모드                     |
| `selectionMode`  | `'cell'\|'multiCell'\|'row'\|'multiRow'\|'none'` | `selectionMode` | 선택 모드         |
| `hoverMode`      | `'cell'\|'row'\|'none'`      | `hoverMode`               | hover 모드                    |
| `deleteMode`     | `'soft'\|'hard'`             | `deleteMode`              | 삭제 모드                     |
| `theme`          | `'light'\|'dark'`            | `theme`                   | 테마. 지정하지 않으면 상위 요소의 `data-daracl-theme` 속성을 따르고(없으면 light), 지정하면 이 그리드만 고정 |
| `bodyStyle`      | `'default'\|'striped'\|'borderless'\|'rows'\|'cells'\|'stripedRows'\|'stripedCells'` | `style` | grid body 스타일 |
| `height`/`width` | `'auto'\|number`             | `height`/`width`         | 크기                            |
| `windowResizeDelay` | `number`                  | `windowResizeDelay`      | window resize 이벤트 debounce delay(ms) |
| `fixedLeftIndex`    | `number`                  | `fixedLeftIndex`         | 왼쪽 고정 컬럼 인덱스           |
| `fixedRightIndex`   | `number`                  | `fixedRightIndex`        | 오른쪽 고정 컬럼 인덱스         |
| `enabledWidthFixed` | `boolean`                 | `enabledWidthFixed`      | 컬럼 넓이 고정 여부             |
| `useDefaultFormatter` | `boolean`               | `useDefaultFormatter`    | 기본 포맷터(dataTypeFormatter) 사용 여부 |
| `enabledTooltip`    | `boolean`                 | `enabledTooltip`         | 셀 tooltip 활성화 여부          |
| `addLimitRow`       | `number`                  | `addLimitRow`            | 행 추가 시 최대로 유지할 행 수(-1은 제한 없음) |
| `valueFilter`       | `boolean\|OptionCallback` | `valueFilter`            | 값 필터링 함수 사용 여부/콜백    |
| `dataTypeFormatter` | `DeepPartial<{ money, number }>` | `dataTypeFormatter` | money/number 타입 컬럼 기본 포맷 |
| `operators`         | `any`                     | `operators`              | 검색/필터 조건 연산자 설정      |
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
| `cell-dbl-click`        | `body.cellDblClick` (core 0.0.16+)    | `{ r, c, rowIndex, field, item, viewItem, inputValue }` |
| `row-check-click`       | `aside.rowCheckbox.click`             | `boolean` (클릭 시점 checked 상태)                     |
| `cell-edit-change`      | 필드별 `editRenderer.change`         | `{ field, evt, item, value }`                          |
| `row-move-drag-start`   | `body.rowMove.dragStart`             | `{ moveItems }`                                         |
| `row-move-drag-over`    | `body.rowMove.dragOver`               | `{ moveItems, dropItemIdx, position }`                  |
| `row-move-drop`         | `body.rowMove.drop`                    | `{ moveItems, dropItemIdx, position }`                  |
| `row-move-drag-end`     | `body.rowMove.dragEnd`                | `{ moveItems, dropItemIdx, position }`                  |
| `paste-before`          | `body.pasteBefore`                    | `string` (붙여넣을 텍스트)                             |
| `paste-after`           | `body.pasteAfter`                     | `string`                                                |
| `ready`                 | (grid 생성 직후, 재생성 포함)          | core `DaraGrid` 인스턴스                                 |
| `before-destroy`        | (core `destroy()` 직전, 재생성·unmount) | core `DaraGrid` 인스턴스                                 |
| `update:items`          | (v-model, 아래 참고)                   | `any[]` (core `getItems()` 결과)                         |
| `update:checkedIds`     | (v-model, 아래 참고)                   | `RowId[]` (core `getCheckedIds()` 결과)                  |

> **왜 `row-dbl-click`, `selection-change`, `header-drop`,
> `paging-change`, `search-click`/`search-callback` 같은 emit이 없나요?**
> core(v0.0.2 기준) 소스를 직접 확인한 결과 `body.row.dblClick`,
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

노출되는 메서드: `setItems`, `clearItems`, `addItems`, `createItem`, `removeItems`, `restoreItems`,
`getItems`, `getItemById`, `getItemsByIds`, `getItemsByIndexs`, `getChangedItems`, `getChanges`, `getItemStatus`,
`getFields`, `getSelection`, `getSelectedRows`, `getSelectedRowIds`, `selectRowById`,
`getCheckedItems`, `getCheckedIds`, `getCheckedItemByName`, `setAllCheckedItems`,
`setCheckedItemByValue`, `addCheckedItemByValue`, `unCheckedItemByValue`, `setPaging`,
`setSize`, `setTheme`, `setStyle`, `expandAll`, `collapseAll`, `search`,
`getToolbarValues`, `setToolbarValues`, `copyData`, `getGridHeight`, `getOptions`,
`changeContextMenuHeader`, `instanceId`, `hideLayer`, `setFocusOut`.
이 목록은 core `DaraGrid.ts`의 `public` 메서드 전체(`destroy` 제외 — Vue 생명주기가
대신 관리)와 1:1로 대응합니다. 그 외에도 core에만 있는 메서드가 필요하면
`gridRef.value.gridInstance`로 원본 core `DaraGrid` 인스턴스에 직접 접근할 수 있습니다.

추가로 `syncState()`를 노출합니다. 데이터·체크를 바꾸는 노출 메서드(`setItems`, `addItems`, `createItem`,
`removeItems`, `restoreItems`, `clearItems`, `setAllCheckedItems`, `setCheckedItemByValue`, `addCheckedItemByValue`,
`unCheckedItemByValue`)는 호출 즉시 v-model/empty 슬롯에 반영되지만, `gridInstance`(core 원본)를 직접 조작한
경우에는 `syncState()`를 호출해 반영하세요.

서버 연동 메서드 `load`, `reload`, `searchRemote`, `save`, `removeRemote`는 core `Promise`를 그대로 반환합니다(grid가 없으면 `undefined`).

## v-model (items / checkedIds)

core에는 데이터·체크 변경 이벤트가 없으므로, grid-vue가 아래 시점에 core 상태를 다시 읽어
**실제로 달라졌을 때만** emit합니다.

```vue
<DaraGrid
  v-model:items="rows"
  v-model:checked-ids="checkedIds"
  row-id-field="id"
  selection-mode="multiRow"
  :editable="true"
  :fields="fields"
  :aside="{ rowCheckbox: { enabled: true } }"
/>
```

| v-model               | grid → 부모 (emit 시점)                                                                 | 부모 → grid                          |
| --------------------- | --------------------------------------------------------------------------------------- | ------------------------------------ |
| `v-model:items`       | 편집 값 반영, 붙여넣기, 행 이동 완료, 데이터 변경 노출 메서드 호출, grid 영역의 click/keyup/focusout/change 이후 | 배열 교체, `push`/`splice`(길이 변화) → `setItems()` |
| `v-model:checked-ids` | 체크박스·헤더 전체 체크 클릭 등 grid 영역 이벤트, 체크 관련 노출 메서드 호출 이후         | `setCheckedItemByValue(rowIdField, ids)` |

- emit되는 items는 core `getItems()` 결과(내부 관리 필드를 뺀 행 복사본)입니다. 부모가 이 배열을 그대로
  돌려받으면 `setItems()`를 다시 호출하지 않습니다.
- 부모가 배열을 교체하거나 `push`하면 core `setItems()`가 호출되어 **변경 상태(`getChangedItems`)와 undo 이력이
  초기화되고 스크롤이 맨 위로** 이동합니다. 변경 상태를 유지하면서 행을 추가하려면 `addItems()`를 사용하세요.
- 행 내부 값만 바꾸는 변경(`rows[0].name = 'x'`)은 grid에 반영되지 않습니다(대용량 deep watch 비용).
- core는 전달받은 행 객체를 복사하지 않고 사용하므로, grid에서 편집하면 처음 넘긴 행 객체의 값도 바뀝니다.
- 변경 비교는 grid 영역 이벤트마다 전체 행을 얕게 비교합니다(행 수 × 필드 수). 매우 큰 데이터에서 비용이
  문제라면 `v-model:items` 대신 저장 시점에 `getChangedItems()`를 사용하세요. `update:items` 리스너가 없으면
  비교 자체를 하지 않습니다.
- 체크 id는 `rowIdField` 값입니다. 부모에서 체크 상태를 지정하려면 `rowIdField`를 지정해야 합니다.
- contextMenu 콜백 등에서 `gridInstance`(core 원본)로 데이터를 바꿨다면 `syncState()`를 호출하세요.

## 선언형 컬럼 (DaraGridColumn)

`fields` 배열 대신 템플릿으로 컬럼을 정의할 수 있습니다. 중첩하면 헤더 그룹(`children`)이 됩니다.

```vue
<DaraGrid :items="rows">
  <DaraGridColumn name="name" label="이름" :width="120" sort edit-renderer="text" />
  <DaraGridColumn name="info" label="정보">
    <DaraGridColumn name="age" label="나이" align="right" edit-renderer="number" />
    <DaraGridColumn v-if="showEmail" name="email" label="이메일" :field="{ tooltip: { enabled: true } }" />
  </DaraGridColumn>
</DaraGrid>
```

- 개별 prop: `name`(필수), `label`, `width`, `align`, `sort`, `editable`, `hidden`, `renderer`, `editRenderer`,
  `headerHelp`, `tooltip`, `displayFormat`, `defaultValue`, `cellClassName`, `whiteSpace`, `getValue`.
  그 외 속성은 `field` prop으로 넘기며, 개별 prop이 우선합니다.
- 지정하지 않은 boolean prop(`sort` 등)은 core에 전달하지 않으므로 core/전역 기본값이 적용됩니다.
- 컬럼 순서는 템플릿 순서를 따릅니다. `v-if`/`v-for`로 컬럼 구성이 바뀌면 `fields` 변경과 같이 재생성합니다.
- `fields` prop과 함께 쓰면 `fields`가 우선합니다.

## Slots

| slot      | slot props  | 설명                                                            |
| --------- | ----------- | --------------------------------------------------------------- |
| `default` | -           | `<DaraGridColumn>` 선언형 컬럼                                    |
| `before`  | `{ grid }`  | grid 위 영역 (툴바 버튼 등)                                       |
| `after`   | `{ grid }`  | grid 아래 영역                                                    |
| `empty`   | -           | 행이 없을 때 grid 위에 겹쳐 표시(core 기본 `no.data` 텍스트는 숨김) |

- 슬롯을 하나도 쓰지 않으면 기존과 같이 컴포넌트 루트가 grid 컨테이너입니다. 슬롯을 쓰면 루트가
  `div.dara-grid-vue` 래퍼가 되고, `class`/`style` 등 속성은 **항상 grid 컨테이너(`.dara-grid-vue-container`)**에
  적용됩니다.
- `empty` 슬롯의 행 수는 위 v-model 동기화 시점에 갱신됩니다. 오버레이는 `pointer-events: none`이라 헤더 조작을
  막지 않습니다.

## Composable (useDaraGrid)

```vue
<script setup lang="ts">
import { DaraGrid, useDaraGrid } from '@daracl/grid-vue';

const { gridRef, isReady, instance, onReady, getCheckedItems, addItems } = useDaraGrid();

onReady((grid) => grid.expandAll()); // 최초 생성과 재생성마다 호출
</script>

<template>
  <button :disabled="!isReady" @click="addItems([{ name: '신규' }])">추가</button>
  <DaraGrid ref="gridRef" :fields="fields" :items="rows" />
</template>
```

- 반환 메서드는 `DaraGridInstance`와 동일하며, grid 생성 전에는 아무 동작 없이 `undefined`를 반환합니다.
- `instance`/`isReady`는 재생성·unmount 시 갱신됩니다. `onReady`는 setup 안에서 호출하세요.

## 전역 설정 (Plugin)

```ts
// main.ts
import { DaraGridPlugin } from '@daracl/grid-vue';

app.use(DaraGridPlugin, {
  defaultOptions: { body: { row: { height: 50 } } },
  message: { 'no.data': '데이터가 없습니다.' },
  icons: { /* 아이콘 이름: svg 문자열 */ },
});
```

| 옵션                 | core API                    | 설명                                              |
| -------------------- | --------------------------- | ------------------------------------------------- |
| `defaultOptions`     | `DaraGrid.setDefaultOptions` | 전역 기본 옵션(`@daracl/grid` 0.0.12 이상)          |
| `message`            | `DaraGrid.message`           | 전역 메시지, 지정한 키만 병합                         |
| `icons`              | `DaraGrid.setIcons`          | 지정한 아이콘만 교체                                 |
| `registerComponents` | -                           | `DaraGrid`/`DaraGridColumn` 전역 등록 (기본 `true`) |

플러그인 없이 `setDefaultOptions()`, `setGridMessage()`, `setGridIcons()`를 개별로 호출해도 됩니다.

- 전역 기본 옵션은 기존 기본값에 **깊은 병합(누적)** 되며, 호출 **이후 생성되는** grid부터 적용됩니다.
  개별 grid의 prop/`options` 값이 우선합니다.
- 모듈 전역 상태이므로 특정 화면에서만 호출하면 이후 다른 화면의 grid에도 영향을 줍니다.
- 전역 등록한 컴포넌트의 템플릿 타입 추론이 필요하면 다음 선언을 추가하세요.

```ts
// src/components.d.ts
import type { DaraGrid, DaraGridColumn } from '@daracl/grid-vue';

declare module 'vue' {
  interface GlobalComponents {
    DaraGrid: typeof DaraGrid;
    DaraGridColumn: typeof DaraGridColumn;
  }
}
```

## Lifecycle / Reactive data

- `onMounted`에서 `DaraGrid.create(el, options)`로 grid를 생성하고, `onBeforeUnmount`에서
  `instance.destroy()`를 호출합니다(core의 `destroy()`는 DOM 정리, 이벤트 리스너 해제,
  내부 인스턴스 레지스트리 정리까지 수행합니다). 생성·재생성마다 `ready`, destroy 직전마다
  `before-destroy`를 emit하므로 초기 선택/펼침 같은 처리는 `@ready`에서 하세요.
- **mount 직후**: 부모 레이아웃·스타일 적용이 끝나지 않은 상태에서 생성됐을 수 있으므로, 다음 프레임에
  컨테이너 너비가 생성 시점과 **달라졌을 때만** 한 번 재생성합니다. 이후 크기 변화는 core의 ResizeObserver가 처리합니다.
- **`<KeepAlive>`**: 비활성화 시 열린 레이어(드롭다운 등)를 닫고, 숨겨진 상태(너비 0)에서 생성된 grid는
  다시 활성화될 때 재생성합니다.
- **`items` 변경**: 배열 교체와 `push`/`splice`(길이 변화)를 core의 `setItems()` API로 재생성 없이 반영합니다.
  행 내부 값 변경은 추적하지 않습니다.
- **`fields`(컬럼) 변경**: core에 컬럼 구조를 바꾸는 public API가 없습니다
  (`GridMain`/`DaraGrid`에 `setFields` 계열 메서드가 존재하지 않음을 소스에서 확인했습니다).
  따라서 `fields` prop이 바뀌면 grid를 destroy 후 재생성합니다. 컬럼 구조가 자주 바뀌는
  화면이라면 `:key`로 컴포넌트를 새로 마운트하는 것과 비용이 크게 다르지 않다는 점을
  참고하세요.
- **`editable`, `selectionMode` 변경**: core에 이 값만 별도로 바꾸는 API가 없어 재생성합니다.
  `editable`을 지정하지 않으면 core에 전달하지 않으므로 전역 기본 옵션 값이 적용됩니다.
- **`theme`, `bodyStyle` 변경**: core의 `setTheme()` / `setStyle()` runtime API를 그대로
  사용해 재생성 없이 반영합니다.
- **`width`/`height` 변경**: core의 `setSize()` runtime API로 재생성 없이 반영합니다.
- **`paging` 변경**: core의 `setPaging()` runtime API로 재생성 없이 반영합니다.
- **`hoverMode`, `deleteMode`, `rowIdField`,
  `header`/`toolbar`/`aside`/`body`/`scroll`/`footer`/`search`/`summary`/`contextMenu`/`tree`/`i18n`,
  `windowResizeDelay`/`fixedLeftIndex`/`fixedRightIndex`/`enabledWidthFixed`/`useDefaultFormatter`/
  `enabledTooltip`/`addLimitRow`/`valueFilter`/`dataTypeFormatter`/`operators`
  변경**: core에 부분 갱신 API가 없어 재생성합니다.
- **재생성 판단(`fields` 및 위 구조 옵션 공통)**: 마지막으로 grid 생성에 사용한 옵션과 **내용으로 비교**해서
  실제로 달라졌을 때만 재생성합니다. `:header="{ height: 40 }"` 같은 템플릿 인라인 객체/배열은 부모가
  재렌더링될 때마다 참조가 새로 만들어지지만 내용이 같으면 재생성하지 않으므로, `items`/`paging` 변경 시에는
  `setItems()`/`setPaging()`만 수행됩니다. 순수 객체/배열은 내용으로, **함수·Date·DOM 등은 참조로** 비교합니다.
  - 콜백은 `<script setup>`에 정의한 함수나 `computed`/상수 옵션 안에 두세요. 템플릿에서
    `click: () => handle()`처럼 인라인 화살표 함수를 넘기면 재렌더링마다 새 함수가 되어 재생성됩니다.
  - `reactive` 옵션 객체의 내부 값을 직접 바꾸는 경우도 비교 기준 스냅샷과 달라지므로 재생성됩니다.

## TypeScript

```ts
import type {
  DaraGridProps,
  DaraGridEmits,
  DaraGridSlots,
  DaraGridInstance,
  DaraGridColumnProps,
  DaraGridPluginOptions,
  UseDaraGridReturn,
  GridFieldOption,
  GridOptions,
} from '@daracl/grid-vue';
```

공개 타입 선언은 `@daracl/grid`가 export하는 경로를 사용합니다. 소비자 프로젝트에서
코어 타입을 해석하기 위한 별도의 경로 별칭 설정은 필요하지 않습니다.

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

| 파일 | 내용 | 언제 쓰나 |
| --- | --- | --- |
| `@daracl/grid-vue/style.css` | grid CSS + 컴포넌트 CSS | grid-vue 만 쓰는 앱. 파일 하나로 끝난다 |
| `@daracl/grid-vue/core.css` | 컴포넌트 CSS 만 | 앱이 grid 를 다른 패키지(report-studio 등)와 같이 쓰는 경우. grid CSS 는 앱이 설치한 버전을 한 번만 불러온다 |

```ts
// grid CSS 를 한 벌만 쓰는 경우
import '@daracl/grid/dist/daracl.grid.css';
import '@daracl/grid-vue/core.css';
```

`style.css` 는 grid-vue 를 빌드할 때 설치된 grid 의 CSS 를 담으므로, 앱의 grid 버전과 다르면 스타일이 어긋날 수 있습니다.
테마 전환은 `theme` prop(`'light' | 'dark'`) 또는 `gridRef.value.setTheme(...)`로 합니다.

## Example 앱

```bash
pnpm install
pnpm run dev
```

`example/` 아래에 core `uitest/*.html`에 대응하는 데모 화면들과, v-model·`<DaraGridColumn>`·슬롯·
`useDaraGrid`를 함께 보여주는 Vue 연계 데모(`VueIntegrationGrid.vue`)가 있습니다. `example/vite.config.ts`는 `@daracl/grid-vue`를 dist가 아니라
`src/index.ts`로 직접 alias해서, 라이브러리 소스를 수정하면서 바로 확인할 수 있게
되어 있습니다.

## 테스트

```bash
pnpm run test
```

Vitest + `@vue/test-utils` 기반으로 mount, unmount 시 destroy 호출, props 전달, cell-click
이벤트 emit, items 변경 반영(`push` 포함), 구조 옵션 변경 시 재생성 여부(내용이 같은 인라인 객체는 유지,
내용/콜백 참조가 바뀌면 재생성), defineExpose 메서드 노출, v-model(items/checkedIds) 양방향 동기화,
`ready`/`before-destroy`, mount 직후·`<KeepAlive>` 재생성 조건, `<DaraGridColumn>`(중첩·v-if), 슬롯,
`useDaraGrid`, `DaraGridPlugin`을 검증합니다. jsdom은 canvas 2D
context를 구현하지 않아 core가 컬럼 텍스트 너비 계산에 사용하는 `canvas.getContext('2d')`를
`test/setup.ts`에서 최소한으로 stub 처리합니다.

## Build

```bash
pnpm run build
```

Vite library mode로 `src/index.ts`를 ESM(`dist/grid-vue.js`)과 CJS(`dist/grid-vue.cjs`)로
빌드하고, `vue-tsc`로 `dist/index.d.ts`를 생성하며, CSS는 `dist/style.css`(grid CSS 포함)와 `dist/grid-vue.core.css`(컴포넌트 CSS 만)로 만듭니다.
`vue`와 `@daracl/grid`는 외부 의존성(`external`)으로 번들에서 제외합니다.

## 버전 호환성과 npm 배포

`@daracl/grid-vue@0.0.48`은 npm의 `@daracl/grid@0.0.47`과 Vue `^3.4.0`을 사용합니다.
로컬 코어를 개발 중에 확인하려면 `pnpm run sync:grid`를 사용하고, 공개 코어 버전으로 복원하려면
`pnpm install --force`를 실행합니다.

`main`에 푸시한 변경에 `package.json` 버전 변경이 포함되면 GitHub Actions가
`pnpm install --frozen-lockfile`, lint, 타입 검사, 테스트, 빌드, 패키징 확인을 거쳐 npm에 공개 배포합니다.
GitHub Actions의 **Publish to npm** 워크플로를 `main`에서 수동 실행할 수도 있습니다.

- 기본 인증은 OIDC입니다. npm의 Trusted Publisher 설정에 소유자 `daracl`, 저장소
  `ui-grid-vue`, 워크플로 파일 `publish-npm.yml`을 등록하고 `npm publish`를 허용합니다.
- 토큰 인증을 사용하려면 GitHub 저장소 변수 `NPM_AUTH_MODE`를 `token`으로 설정하고,
  패키지를 게시할 권한이 있는 npm 토큰을 저장소 시크릿 `NPM_TOKEN`에 등록합니다.
