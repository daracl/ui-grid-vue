<script setup lang="ts">
/**
 * @daracl/grid(core) JS Grid 엔진을 감싸는 Vue 3 wrapper 컴포넌트.
 *
 * core는 옵션 객체로 생성하고 일부는 public setter API로, 나머지(특히 fields/컬럼
 * 구조와 header/toolbar/scroll 같은 중첩 구조 옵션)는 런타임 변경 API가 없어
 * destroy 후 재생성하는 방식으로 반영한다. 자세한 내용은 README의
 * "Reactive data / lifecycle" 섹션을 참고.
 */
import { DaraGrid as CoreDaraGrid } from '@daracl/grid';
import { onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue';

import type {
  AddRowOptions,
  BodyOptions,
  DaraGridEmits,
  DaraGridProps,
  FieldItem,
  GridOptions,
  RowId,
  RowSelectOptions,
  SearchMode,
} from '../types';

defineOptions({ name: 'DaraGrid' });

const props = withDefaults(defineProps<DaraGridProps>(), {
  items: () => [],
});

const emit = defineEmits<DaraGridEmits>();

const gridEl = ref<HTMLElement | null>(null);
const gridInstance = shallowRef<CoreDaraGrid | null>(null);

/** 컬럼 구조 등 core에 런타임 변경 API가 없는 옵션이 바뀌면 destroy 후 재생성해야 하므로, 최초 생성 이후 items watcher가 중복 setItems를 하지 않도록 가드한다. */
let suppressItemsWatch = false;

function buildBodyOptions(): Partial<BodyOptions> {
  const userBody = (props.body ?? {}) as Partial<BodyOptions>;
  const merged: Partial<BodyOptions> = { ...userBody };

  const userCellClick = userBody.cellClick;
  merged.cellClick = (cellInfo: any) => {
    const result = userCellClick?.(cellInfo);
    emit('cell-click', cellInfo);
    return result;
  };

  const userPasteBefore = userBody.pasteBefore;
  merged.pasteBefore = (text: string) => {
    const result = userPasteBefore?.(text);
    emit('paste-before', text);
    return result ?? text;
  };

  const userPasteAfter = userBody.pasteAfter;
  merged.pasteAfter = (text: string) => {
    const result = userPasteAfter?.(text);
    emit('paste-after', text);
    return result;
  };

  const userRowMove = userBody.rowMove;
  if (userRowMove) {
    merged.rowMove = {
      ...userRowMove,
      dragStart: (params: any) => {
        const result = userRowMove.dragStart?.(params);
        emit('row-move-drag-start', params);
        return result;
      },
      dragOver: (params: any) => {
        const result = userRowMove.dragOver?.(params);
        emit('row-move-drag-over', params);
        return result;
      },
      drop: (params: any) => {
        const result = userRowMove.drop?.(params);
        emit('row-move-drop', params);
        return result;
      },
      dragEnd: (params: any) => {
        const result = userRowMove.dragEnd?.(params);
        emit('row-move-drag-end', params);
        return result;
      },
    };
  }

  return merged;
}

function wrapField(field: FieldItem): FieldItem {
  if (!field.editRenderer) {
    return field.children ? { ...field, children: field.children.map(wrapField) } : field;
  }

  const userChange = field.editRenderer.change;

  return {
    ...field,
    editRenderer: {
      ...field.editRenderer,
      change: (changeInfo: any) => {
        const result = userChange?.call(null, changeInfo);
        emit('cell-edit-change', {
          field,
          evt: changeInfo?.evt ?? null,
          item: changeInfo?.item,
          value: changeInfo?.value,
        });
        return result;
      },
    },
    children: field.children ? field.children.map(wrapField) : undefined,
  } as FieldItem;
}

function buildAsideOptions() {
  const userAside = props.aside ?? {};
  const userRowCheckbox = (userAside as any).rowCheckbox;

  if (!userRowCheckbox) {
    return userAside;
  }

  const userClick = userRowCheckbox.click;

  return {
    ...userAside,
    rowCheckbox: {
      ...userRowCheckbox,
      click: (checked: boolean) => {
        const result = userClick?.(checked);
        emit('row-check-click', checked);
        return result;
      },
    },
  };
}

function buildOptions(): GridOptions {
  const base: Partial<GridOptions> = { ...(props.options ?? {}) };

  if (props.rowIdField !== undefined) base.rowIdField = props.rowIdField;
  if (props.editable !== undefined) base.editable = props.editable;
  if (props.selectionMode !== undefined) base.selectionMode = props.selectionMode;
  if (props.hoverMode !== undefined) base.hoverMode = props.hoverMode;
  if (props.deleteMode !== undefined) base.deleteMode = props.deleteMode;
  if (props.theme !== undefined) base.theme = props.theme as any;
  if (props.bodyStyle !== undefined) base.style = props.bodyStyle;
  if (props.height !== undefined) base.height = props.height;
  if (props.width !== undefined) base.width = props.width;

  if (props.header !== undefined) base.header = props.header as any;
  if (props.toolbar !== undefined) base.toolbar = props.toolbar as any;
  if (props.scroll !== undefined) base.scroll = props.scroll as any;
  if (props.paging !== undefined) base.paging = props.paging as any;
  if (props.footer !== undefined) base.footer = props.footer as any;
  if (props.search !== undefined) base.search = props.search as any;
  if (props.summary !== undefined) base.summary = props.summary as any;
  if (props.contextMenu !== undefined) base.contextMenu = props.contextMenu as any;
  if (props.tree !== undefined) base.tree = props.tree as any;
  if (props.i18n !== undefined) base.i18n = props.i18n;

  base.body = buildBodyOptions() as BodyOptions;
  base.aside = buildAsideOptions() as any;
  base.fields = (props.fields as FieldItem[]).map(wrapField);
  base.items = props.items ?? [];

  return base as GridOptions;
}

function createGrid() {
  if (!gridEl.value) return;

  suppressItemsWatch = true;
  gridInstance.value = CoreDaraGrid.create(gridEl.value, buildOptions());
  suppressItemsWatch = false;
}

function recreateGrid() {
  gridInstance.value?.destroy();
  gridInstance.value = null;
  createGrid();
}

onMounted(() => {
  createGrid();

  // 최초 mount 시점에는 부모 레이아웃(flex/grid)이나 스타일시트 적용이 아직 한 프레임
  // 안에 완전히 끝나지 않은 상태일 수 있어, core가 이 시점에 측정하는 컨테이너 너비/필드
  // 너비가 최종 레이아웃과 다를 수 있다(가로 스크롤 표시가 어긋나는 원인). 다음 프레임에서
  // 레이아웃/스타일이 확정된 뒤 한 번 더 재생성해서 core의 모든 치수 계산을 다시 하게 한다.
  requestAnimationFrame(() => {
    recreateGrid();
  });
});

onBeforeUnmount(() => {
  gridInstance.value?.destroy();
  gridInstance.value = null;
});

// fields(컬럼 구조)는 core에 런타임 setter가 없으므로 재생성한다.
watch(
  () => props.fields,
  () => {
    if (!gridInstance.value) return;
    recreateGrid();
  },
  { deep: true },
);

// items는 core의 setItems() API로 무중단 갱신한다.
watch(
  () => props.items,
  (newItems) => {
    if (!gridInstance.value || suppressItemsWatch) return;
    gridInstance.value.setItems(newItems ?? []);
  },
  { deep: false },
);

watch(
  () => props.editable,
  () => {
    if (!gridInstance.value) return;
    recreateGrid();
  },
);

watch(
  () => props.selectionMode,
  () => {
    if (!gridInstance.value) return;
    recreateGrid();
  },
);

watch(
  () => props.theme,
  (theme) => {
    if (!gridInstance.value || theme === undefined) return;
    gridInstance.value.setTheme(theme as any);
  },
);

watch(
  () => props.bodyStyle,
  (style) => {
    if (!gridInstance.value || style === undefined) return;
    gridInstance.value.setStyle(style);
  },
);

// width/height는 core의 setSize() API로 무중단 반영한다.
watch(
  () => [props.width, props.height],
  ([width, height]) => {
    if (!gridInstance.value) return;
    if (typeof width !== 'number' || typeof height !== 'number') return;
    gridInstance.value.setSize(width, height);
  },
);

// paging은 core의 setPaging() API로 무중단 반영한다.
watch(
  () => props.paging,
  (paging) => {
    if (!gridInstance.value || paging === undefined) return;
    gridInstance.value.setPaging(paging as any);
  },
  { deep: true },
);

// hoverMode/deleteMode/rowIdField와 구조화 옵션(header/toolbar/aside/body/scroll/footer/search/summary/contextMenu/tree/i18n)은
// core에 런타임 setter가 없으므로 재생성한다.
watch(
  () => [
    props.hoverMode,
    props.deleteMode,
    props.rowIdField,
    props.header,
    props.toolbar,
    props.aside,
    props.body,
    props.scroll,
    props.footer,
    props.search,
    props.summary,
    props.contextMenu,
    props.tree,
    props.i18n,
  ],
  () => {
    if (!gridInstance.value) return;
    recreateGrid();
  },
  { deep: true },
);

defineExpose({
  gridInstance,

  setItems: (items: any[]) => gridInstance.value?.setItems(items),
  clearItems: () => gridInstance.value?.clearItems(),
  addItems: (items: any[], addOpts?: AddRowOptions) => gridInstance.value?.addItems(items, addOpts),
  createItem: (item: any, addOpts?: AddRowOptions) => gridInstance.value?.createItem(item, addOpts),
  removeItems: (ids: RowId[]) => gridInstance.value?.removeItems(ids),
  getItems: () => gridInstance.value?.getItems() ?? [],
  getItemById: (rowId: RowId) => gridInstance.value?.getItemById(rowId),
  getItemsByIds: (rowIds: RowId[]) => gridInstance.value?.getItemsByIds(rowIds) ?? [],
  getItemsByIndexs: (indexs: number[]) => gridInstance.value?.getItemsByIndexs(indexs) ?? [],
  getChangedItems: () => gridInstance.value?.getChangedItems() ?? [],
  getFields: () => gridInstance.value?.getFields() ?? [],

  getSelection: (numberFieldSummary?: boolean) => gridInstance.value?.getSelection(numberFieldSummary),
  getSelectedRows: () => gridInstance.value?.getSelectedRows() ?? [],
  getSelectedRowIds: () => gridInstance.value?.getSelectedRowIds() ?? [],
  selectRowById: (rowId: RowId, opts?: RowSelectOptions) => gridInstance.value?.selectRowById(rowId, opts as RowSelectOptions),

  getCheckedItems: (names?: string | string[]) => gridInstance.value?.getCheckedItems(names),
  getCheckedIds: () => gridInstance.value?.getCheckedIds() ?? [],
  getCheckedItemByName: (name: string) => gridInstance.value?.getCheckedItemByName(name),
  setAllCheckedItems: (checked: boolean) => gridInstance.value?.setAllCheckedItems(checked),
  setCheckedItemByValue: (name: string, values: any) => gridInstance.value?.setCheckedItemByValue(name, values),
  addCheckedItemByValue: (name: string, values: any) => gridInstance.value?.addCheckedItemByValue(name, values),
  unCheckedItemByValue: (name: string, values: any) => gridInstance.value?.unCheckedItemByValue(name, values),

  setPaging: (paging: any) => gridInstance.value?.setPaging(paging),
  setSize: (width: number, height: number) => gridInstance.value?.setSize(width, height),
  setTheme: (themeName: any) => gridInstance.value?.setTheme(themeName),
  setStyle: (styleName: any) => gridInstance.value?.setStyle(styleName),
  expandAll: () => gridInstance.value?.expandAll(),
  collapseAll: () => gridInstance.value?.collapseAll(),
  search: (searchText: string, opts?: SearchMode) => gridInstance.value?.search(searchText, opts as SearchMode),
  getToolbarValues: () => gridInstance.value?.getToolbarValues(),
  setToolbarValues: (values: any) => gridInstance.value?.setToolbarValues(values),
  copyData: () => gridInstance.value?.copyData(),
  getGridHeight: () => gridInstance.value?.getGridHeight() ?? 0,
  getOptions: () => gridInstance.value?.getOptions(),
  changeContextMenuHeader: (label: string) => gridInstance.value?.changeContextMenuHeader(label),
  instanceId: () => gridInstance.value?.instanceId(),
  hideLayer: () => gridInstance.value?.hideLayer(),
  setFocusOut: () => gridInstance.value?.setFocusOut(),
});
</script>

<template>
  <div ref="gridEl" class="dara-grid-vue-container"></div>
</template>
