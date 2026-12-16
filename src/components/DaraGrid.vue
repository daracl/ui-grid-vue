<script setup lang="ts">
import type { ColumnNode } from '../columns';
import type {
  AddRowOptions,
  BodyOptions,
  DaraGridEmits,
  DaraGridProps,
  DaraGridSlots,
  DataSourceOptions,
  FieldItem,
  GridFieldOption,
  GridOptions,
  LoadOptions,
  RemoteParams,
  RemoveOptions,
  RowId,
  RowSelectOptions,
  SearchMode,
} from '../types';

/**
 * @daracl/grid(core) JS Grid 엔진을 감싸는 Vue 3 wrapper 컴포넌트.
 *
 * core는 옵션 객체로 생성하고 일부는 public setter API로, 나머지(특히 fields/컬럼
 * 구조와 header/toolbar/scroll 같은 중첩 구조 옵션)는 런타임 변경 API가 없어
 * destroy 후 재생성하는 방식으로 반영한다. 단, 템플릿 인라인 객체처럼 참조만 바뀌고
 * 내용이 같은 옵션은 마지막으로 적용한 옵션과 비교해서 재생성하지 않는다.
 *
 * core에는 데이터/체크 변경 이벤트가 없으므로 v-model(items/checkedIds)은
 * core 콜백(편집 change, paste, 행 이동)과 컨테이너 DOM 이벤트, 노출 메서드 호출 시점에
 * core 상태를 다시 읽어 실제로 달라졌을 때만 emit한다.
 * 자세한 내용은 README의 "Reactive data / lifecycle" 섹션을 참고.
 */
import { DaraGrid as CoreDaraGrid } from '@daracl/grid';
import {
  computed,
  getCurrentInstance,
  onActivated,
  onBeforeUnmount,
  onDeactivated,
  onMounted,
  onUpdated,
  provide,
  ref,
  shallowReactive,
  shallowRef,
  toRaw,
  watch,
} from 'vue';
import { buildColumnFields, COLUMN_REGISTRY_KEY, createColumnRegistry } from '../columns';

// 슬롯을 쓰지 않으면 기존과 동일하게 grid 컨테이너가 루트 엘리먼트다(템플릿 루트에 주석을 두면 fragment가 되므로 두지 않는다).
// class/style 등 선언하지 않은 속성은 래퍼 사용 여부와 관계없이 항상 grid 컨테이너에 적용한다.
defineOptions({ name: 'DaraGrid', inheritAttrs: false });

const props = withDefaults(defineProps<DaraGridProps>(), {
  fields: undefined,
  items: () => [],
  checkedIds: undefined,
  // boolean prop은 미지정 시 false로 캐스팅되어 전역 기본 옵션(setDefaultOptions)을 덮어쓰므로 undefined를 유지한다.
  editable: undefined,
  enabledWidthFixed: undefined,
  useDefaultFormatter: undefined,
  enabledTooltip: undefined,
  valueFilter: undefined,
  showGroupSummary: undefined,
  showGrandSummary: undefined,
});

const emit = defineEmits<DaraGridEmits>();
const slots = defineSlots<DaraGridSlots>();
const vm = getCurrentInstance();

const gridEl = ref<HTMLElement | null>(null);
const gridInstance = shallowRef<CoreDaraGrid | null>(null);

/** 컬럼 구조 등 core에 런타임 변경 API가 없는 옵션이 바뀌면 destroy 후 재생성해야 하므로, 최초 생성 이후 items watcher가 중복 setItems를 하지 않도록 가드한다. */
let suppressItemsWatch = false;

/** 순수 객체/배열 여부. 함수, Date, DOM 등 그 외 객체는 참조로 비교/보관한다. */
function isPlainValue(value: unknown): value is Record<string, unknown> | unknown[] {
  if (value === null || typeof value !== 'object') return false;
  if (Array.isArray(value)) return true;

  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

/**
 * 옵션 비교. 순수 객체/배열은 내용으로, 함수·특수 객체·원시값은 참조(값)로 비교한다.
 * 함수를 참조로 비교하는 이유: 재생성을 건너뛰면 core가 이전 함수(이전 클로저)를 계속 호출하게 되기 때문이다.
 */
function isOptionEqual(a: unknown, b: unknown, seen = new WeakMap<object, unknown>()): boolean {
  if (Object.is(a, b)) return true;
  if (!isPlainValue(a) || !isPlainValue(b)) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;

  // 순환 참조 방지: 이미 비교 중인 쌍이면 같다고 본다.
  if (seen.get(a) === b) return true;
  seen.set(a, b);

  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) return false;

  return keysA.every(
    (key) =>
      Object.prototype.hasOwnProperty.call(b, key)
      && isOptionEqual((a as Record<string, unknown>)[key], (b as Record<string, unknown>)[key], seen),
  );
}

/**
 * 비교 기준 스냅샷. 순수 객체/배열은 복사하고 함수·특수 객체는 참조를 유지한다.
 * 복사하는 이유: 사용자가 옵션 객체 내부 값을 직접 바꿔도(reactive 등) 이전 값과 비교해 변경을 감지하기 위함.
 */
function snapshotOption<T>(value: T, seen = new WeakMap<object, unknown>()): T {
  const raw = toRaw(value);
  if (!isPlainValue(raw)) return raw as T;
  if (seen.has(raw)) return seen.get(raw) as T;

  const copy: Record<string, unknown> | unknown[] = Array.isArray(raw) ? [] : {};
  seen.set(raw, copy);

  for (const key of Object.keys(raw)) {
    (copy as Record<string, unknown>)[key] = snapshotOption((raw as Record<string, unknown>)[key], seen);
  }
  return copy as T;
}

/** core에 런타임 setter가 없어 변경 시 재생성해야 하는 구조 옵션 */
function structuralOptions() {
  return [
    props.options,
    props.title,
    props.pdfFontUrl,
    props.groupingFields,
    props.rowSpanFields,
    props.groupSummaryFields,
    props.showGroupSummary,
    props.showGrandSummary,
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
    props.dataSource,
    props.windowResizeDelay,
    props.fixedLeftIndex,
    props.fixedRightIndex,
    props.enabledWidthFixed,
    props.useDefaultFormatter,
    props.enabledTooltip,
    props.addLimitRow,
    props.valueFilter,
    props.dataTypeFormatter,
    props.operators,
  ];
}

/** 마지막으로 core에 적용한(grid 생성에 사용한) 옵션 스냅샷 */
let appliedStructuralOptions: unknown[] = [];
let appliedFields: unknown = [];

// ---------------------------------------------------------------------------
// 선언형 컬럼(<DaraGridColumn>)
// ---------------------------------------------------------------------------

const rootColumns = shallowReactive<ColumnNode[]>([]);
provide(COLUMN_REGISTRY_KEY, createColumnRegistry(rootColumns));

/** v-for 재정렬처럼 등록 변화 없이 DOM 순서만 바뀌는 경우를 반영하기 위한 재계산 트리거 */
const columnOrderVersion = ref(0);
const columnFields = computed(() => {
  void columnOrderVersion.value;
  return buildColumnFields(rootColumns);
});

/** 실제 core에 전달할 컬럼 정의: fields prop 우선, 없으면 선언형 컬럼 */
const resolvedFields = computed<GridFieldOption[]>(() => props.fields ?? columnFields.value);

onUpdated(() => {
  if (rootColumns.length > 0) columnOrderVersion.value += 1;
});

// ---------------------------------------------------------------------------
// v-model(items / checkedIds) · empty 슬롯 상태 동기화
// ---------------------------------------------------------------------------

const ITEMS_LISTENER_KEYS = ['onUpdate:items'];
const CHECKED_LISTENER_KEYS = ['onUpdate:checkedIds', 'onUpdate:checked-ids'];

/** empty 슬롯 표시용 행 수 */
const itemCount = ref(0);

/**
 * 변경 비교 기준이 되는 마지막 `getItems()` 결과(행 복사본).
 * core는 전달받은 행 객체를 그대로 내부 데이터로 사용해 편집 시 `props.items`의 원본 객체도 함께 바뀌므로,
 * `props.items`가 아니라 이 스냅샷과 비교해야 변경을 감지할 수 있다.
 */
let itemsSnapshot: any[] | null = null;
/** 마지막으로 emit한 items(부모가 그대로 돌려준 경우 setItems를 다시 하지 않기 위함) */
let lastEmittedItems: any[] | null = null;
let lastEmittedItemsLength = -1;
/** 마지막으로 부모와 맞춘 체크 id */
let lastCheckedIds: RowId[] = [];

let syncTimer: ReturnType<typeof setTimeout> | null = null;
const pendingSync = { items: false, checked: false };

function hasListener(keys: string[]): boolean {
  const vnodeProps = vm?.vnode.props;
  return !!vnodeProps && keys.some((key) => vnodeProps[key] !== undefined);
}

/** 행 목록 비교(행 수 + grid 행의 각 필드 값). grid 내부 관리 필드는 getItems() 결과에 없으므로 grid 행 기준으로 비교한다. */
function isSameItems(prev: any[], next: any[]): boolean {
  if (prev.length !== next.length) return false;

  return next.every((row, idx) => {
    const prevRow = prev[idx];
    if (prevRow === row) return true;
    if (prevRow === null || typeof prevRow !== 'object') return false;
    return Object.keys(row).every((key) => Object.is(prevRow[key], row[key]));
  });
}

/** 체크 id 비교(순서 무관) */
function isSameIdSet(a: RowId[], b: RowId[]): boolean {
  if (a.length !== b.length) return false;
  const set = new Set(a);
  return b.every((id) => set.has(id));
}

function refreshItemCount(items?: any[]) {
  if (!slots.empty) return;
  itemCount.value = (items ?? gridInstance.value?.getItems() ?? []).length;
}

/** 부모 데이터로 grid를 (재)구성한 직후의 비교 기준을 저장한다. v-model:items를 쓰지 않으면 비용을 들이지 않는다. */
function takeItemsSnapshot() {
  const grid = gridInstance.value;
  itemsSnapshot = grid && hasListener(ITEMS_LISTENER_KEYS) ? grid.getItems() : null;
}

function syncItems() {
  const grid = gridInstance.value;
  if (!grid) return;

  const wantItems = hasListener(ITEMS_LISTENER_KEYS);
  if (!wantItems && !slots.empty) return;

  const items = grid.getItems();
  refreshItemCount(items);

  if (!wantItems) return;
  // 스냅샷이 없으면(생성 이후 리스너가 붙은 경우) 비교 기준이 없으므로 한 번 emit해 기준을 맞춘다.
  if (itemsSnapshot && isSameItems(itemsSnapshot, items)) return;

  itemsSnapshot = items;
  lastEmittedItems = items;
  lastEmittedItemsLength = items.length;
  emit('update:items', items);
}

function syncCheckedIds() {
  const grid = gridInstance.value;
  if (!grid || !hasListener(CHECKED_LISTENER_KEYS)) return;

  const ids = grid.getCheckedIds() as RowId[];
  if (isSameIdSet(lastCheckedIds, ids)) return;

  lastCheckedIds = ids;
  emit('update:checkedIds', ids);
}

function flushSync() {
  syncTimer = null;
  const { items, checked } = pendingSync;
  pendingSync.items = false;
  pendingSync.checked = false;

  if (items) syncItems();
  if (checked) syncCheckedIds();
}

/**
 * 다음 틱에 동기화한다. core 콜백(편집 change, 체크박스 click)은 값/체크 상태를 반영하기 전에 호출되므로
 * 같은 틱에서 읽으면 이전 상태를 읽게 된다. 여러 신호가 연달아 와도 한 번만 처리한다.
 */
function scheduleSync(kind: keyof typeof pendingSync) {
  pendingSync[kind] = true;
  if (syncTimer === null) syncTimer = setTimeout(flushSync, 0);
}

/** 대기 중인 동기화를 즉시 수행한다. */
function syncState() {
  if (syncTimer !== null) clearTimeout(syncTimer);
  pendingSync.items = true;
  pendingSync.checked = true;
  flushSync();
}

/** 부모가 지정한 체크 id를 grid에 반영한다. id는 rowIdField 값이다. */
function applyCheckedIds(ids: RowId[] | undefined) {
  const grid = gridInstance.value;
  if (!grid || ids === undefined) return;

  const rowIdField = grid.getOptions().rowIdField;
  if (rowIdField && !isSameIdSet(grid.getCheckedIds(), ids)) {
    grid.setCheckedItemByValue(rowIdField, ids);
  }
  lastCheckedIds = grid.getCheckedIds();
}

/** grid 데이터/체크 상태를 바꾸는 노출 메서드 호출 후 즉시 동기화한다. */
function mutate<T>(action: (grid: CoreDaraGrid) => T): T | undefined {
  const grid = gridInstance.value;
  if (!grid) return;

  const result = action(grid);
  syncState();
  return result;
}

/** grid 영역 안의 DOM 이벤트(편집 종료, 체크박스 클릭, 키보드 undo/redo 등)를 동기화 신호로 사용한다. */
const DOM_SYNC_EVENTS = ['click', 'keyup', 'focusout', 'change'] as const;

function onDocumentEvent(event: Event) {
  const el = gridEl.value;
  if (!el || !(event.target instanceof Node) || !el.contains(event.target)) return;

  scheduleSync('items');
  scheduleSync('checked');
}

// 컨테이너가 아니라 document capture 단계에서 받는다. 컨테이너에 먼저 등록된 core 리스너가 전파를 중단해도
// 신호를 놓치지 않고, 슬롯 사용 여부로 컨테이너 엘리먼트가 교체되어도 다시 연결할 필요가 없다.
function bindDomEvents() {
  DOM_SYNC_EVENTS.forEach((type) => document.addEventListener(type, onDocumentEvent, true));
}

function unbindDomEvents() {
  DOM_SYNC_EVENTS.forEach((type) => document.removeEventListener(type, onDocumentEvent, true));
}

// ---------------------------------------------------------------------------
// core 옵션 조립
// ---------------------------------------------------------------------------

function buildBodyOptions(): Partial<BodyOptions> {
  const userBody = (props.body ?? {}) as Partial<BodyOptions>;
  const merged: Partial<BodyOptions> = { ...userBody };

  const userCellClick = userBody.cellClick;
  merged.cellClick = (cellInfo: any) => {
    const result = userCellClick?.(cellInfo);
    emit('cell-click', cellInfo);
    return result;
  };

  const userCellDblClick = userBody.cellDblClick;
  merged.cellDblClick = (cellInfo: any) => {
    const result = userCellDblClick?.(cellInfo);
    emit('cell-dbl-click', cellInfo);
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
    scheduleSync('items');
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
        // dragEnd는 core가 행 이동과 다시 그리기를 끝낸 뒤 호출된다.
        scheduleSync('items');
        return result;
      },
    };
  }

  return merged;
}

/**
 * dataSource 의 조회·저장·삭제 이벤트에 v-model/empty 슬롯 동기화를 연결한다.
 * toolbar.remote 처럼 래퍼 메서드를 거치지 않는 조회도 items 를 갱신해야 하기 때문이다.
 * 사용자 이벤트를 먼저 호출하고, 반환값은 그대로 보존한다.
 */
function wrapDataSource(dataSource: DataSourceOptions): DataSourceOptions {
  const events = dataSource.events ?? {};
  const withSync = <K extends 'load' | 'save' | 'remove'>(name: K) => (event: any) => {
    const result = (events[name] as ((event: any) => unknown) | undefined)?.(event);
    // 이벤트는 core 가 데이터를 반영한 뒤에 호출된다.
    scheduleSync('items');
    return result;
  };

  return {
    ...dataSource,
    events: { ...events, load: withSync('load'), save: withSync('save'), remove: withSync('remove') },
  };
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
        // change는 core가 값을 반영하기 전에 호출되므로 다음 틱에 동기화한다.
        scheduleSync('items');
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

  if (props.title !== undefined) base.title = props.title;
  if (props.pdfFontUrl !== undefined) base.pdfFontUrl = props.pdfFontUrl;
  if (props.groupingFields !== undefined) base.groupingFields = props.groupingFields;
  if (props.rowSpanFields !== undefined) base.rowSpanFields = props.rowSpanFields;
  if (props.groupSummaryFields !== undefined) base.groupSummaryFields = props.groupSummaryFields as GridOptions['groupSummaryFields'];
  if (props.showGroupSummary !== undefined) base.showGroupSummary = props.showGroupSummary;
  if (props.showGrandSummary !== undefined) base.showGrandSummary = props.showGrandSummary;
  if (props.rowIdField !== undefined) base.rowIdField = props.rowIdField;
  if (props.editable !== undefined) base.editable = props.editable;
  if (props.selectionMode !== undefined) base.selectionMode = props.selectionMode;
  if (props.hoverMode !== undefined) base.hoverMode = props.hoverMode;
  if (props.deleteMode !== undefined) base.deleteMode = props.deleteMode;
  if (props.theme !== undefined) base.theme = props.theme as any;
  if (props.bodyStyle !== undefined) base.style = props.bodyStyle;
  if (props.height !== undefined) base.height = props.height;
  if (props.width !== undefined) base.width = props.width;
  if (props.windowResizeDelay !== undefined) base.windowResizeDelay = props.windowResizeDelay;
  if (props.fixedLeftIndex !== undefined) base.fixedLeftIndex = props.fixedLeftIndex;
  if (props.fixedRightIndex !== undefined) base.fixedRightIndex = props.fixedRightIndex;
  if (props.enabledWidthFixed !== undefined) base.enabledWidthFixed = props.enabledWidthFixed;
  if (props.useDefaultFormatter !== undefined) base.useDefaultFormatter = props.useDefaultFormatter;
  if (props.enabledTooltip !== undefined) base.enabledTooltip = props.enabledTooltip;
  if (props.addLimitRow !== undefined) base.addLimitRow = props.addLimitRow;
  if (props.valueFilter !== undefined) base.valueFilter = props.valueFilter;
  if (props.dataTypeFormatter !== undefined) base.dataTypeFormatter = props.dataTypeFormatter as any;
  if (props.operators !== undefined) base.operators = props.operators;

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

  // dataSource 는 options 로도 전달할 수 있으므로 어느 쪽이든 이벤트를 감싼다.
  const dataSource = props.dataSource ?? base.dataSource;
  if (dataSource !== undefined) base.dataSource = wrapDataSource(dataSource);

  base.body = buildBodyOptions() as BodyOptions;
  base.aside = buildAsideOptions() as any;
  base.fields = (resolvedFields.value as FieldItem[]).map(wrapField);
  base.items = props.items ?? [];

  return base as GridOptions;
}

// ---------------------------------------------------------------------------
// 생성 / 재생성 / 해제
// ---------------------------------------------------------------------------

/** grid 생성 시점의 컨테이너 너비(레이아웃 확정 전 생성 여부 판단용) */
let createdWidth = 0;

function createGrid() {
  const el = gridEl.value;
  if (!el) return;

  appliedStructuralOptions = snapshotOption(structuralOptions());
  appliedFields = snapshotOption(resolvedFields.value);

  suppressItemsWatch = true;
  const grid = CoreDaraGrid.create(el, buildOptions());
  gridInstance.value = grid;
  suppressItemsWatch = false;

  createdWidth = el.offsetWidth;
  lastEmittedItems = null;
  lastCheckedIds = [];
  applyCheckedIds(props.checkedIds);
  refreshItemCount();
  takeItemsSnapshot();

  emit('ready', grid);
}

function destroyGrid() {
  const grid = gridInstance.value;
  if (!grid) return;

  emit('before-destroy', grid);
  grid.destroy();
  gridInstance.value = null;
}

function recreateGrid() {
  destroyGrid();
  createGrid();
}

let mountFrame = 0;

onMounted(() => {
  createGrid();
  bindDomEvents();

  // 최초 mount 시점에는 부모 레이아웃(flex/grid)이나 스타일시트 적용이 아직 끝나지 않아 core가 측정한
  // 컨테이너 너비가 최종 레이아웃과 다를 수 있다(필드 너비·가로 스크롤 계산이 어긋나는 원인).
  // 다음 프레임에 너비가 실제로 달라졌을 때만 재생성한다(이후의 크기 변화는 core ResizeObserver가 처리).
  mountFrame = requestAnimationFrame(() => {
    mountFrame = 0;
    const el = gridEl.value;
    if (gridInstance.value && el && el.offsetWidth !== createdWidth) {
      recreateGrid();
    }
  });
});

onBeforeUnmount(() => {
  if (mountFrame) cancelAnimationFrame(mountFrame);
  if (syncTimer !== null) clearTimeout(syncTimer);
  unbindDomEvents();
  destroyGrid();
});

// <KeepAlive> 대응: 비활성화 시 열린 레이어(드롭다운 등)를 닫고, 숨겨진 상태에서 생성된 grid는 다시 보일 때 재생성한다.
let deactivated = false;

onDeactivated(() => {
  deactivated = true;
  gridInstance.value?.hideLayer();
});

onActivated(() => {
  // onActivated는 KeepAlive 안에서 최초 mount 시에도 호출되므로 비활성화 이후에만 처리한다.
  if (!deactivated) return;
  deactivated = false;

  const el = gridEl.value;
  if (gridInstance.value && el && createdWidth === 0 && el.offsetWidth > 0) {
    recreateGrid();
  }
});

// 슬롯 사용 여부가 바뀌어 컨테이너 엘리먼트가 교체되면 새 엘리먼트에 grid를 재생성한다.
watch(
  gridEl,
  (el, oldEl) => {
    if (el && oldEl && gridInstance.value) {
      recreateGrid();
    }
  },
  { flush: 'post' },
);

// ---------------------------------------------------------------------------
// props watcher
// ---------------------------------------------------------------------------

// fields(컬럼 구조)는 core에 런타임 setter가 없으므로 재생성한다.
// 부모 재렌더링으로 참조만 바뀌고 내용이 같으면(인라인 배열, 선언형 컬럼 재계산 등) 재생성하지 않는다.
watch(
  resolvedFields,
  () => {
    if (!gridInstance.value) return;
    if (isOptionEqual(appliedFields, snapshotOption(resolvedFields.value))) return;
    recreateGrid();
  },
  { deep: true },
);

// items는 core의 setItems() API로 무중단 갱신한다.
// 배열 교체뿐 아니라 push/splice(길이 변화)도 반영한다. 행 내부 값 변경은 추적하지 않는다(대용량 deep watch 비용).
watch(
  () => [props.items, props.items?.length] as const,
  ([items]) => {
    if (!gridInstance.value || suppressItemsWatch) return;
    // v-model:items로 grid가 emit한 배열을 부모가 그대로 돌려준 경우는 이미 반영된 상태다.
    // 부모의 ref/reactive를 거치면 proxy로 돌아오므로 원본으로 비교한다.
    if (toRaw(items) === lastEmittedItems && items.length === lastEmittedItemsLength) return;

    lastEmittedItems = null;
    gridInstance.value.setItems(items ?? []);
    refreshItemCount();
    takeItemsSnapshot();
    scheduleSync('checked');
  },
);

watch(
  () => [props.checkedIds, props.checkedIds?.length] as const,
  ([ids]) => applyCheckedIds(ids),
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
    if (!gridInstance.value) return;
    // undefined 로 돌아오면 그리드별 테마 지정을 해제하고 상위 요소의 data-daracl-theme 를 다시 따른다.
    gridInstance.value.setTheme((theme ?? '') as any);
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

// hoverMode/deleteMode/rowIdField, 구조화 옵션(header/toolbar/aside/body/scroll/footer/search/summary/contextMenu/tree/i18n),
// windowResizeDelay/fixedLeftIndex/fixedRightIndex/enabledWidthFixed/useDefaultFormatter/enabledTooltip/addLimitRow/valueFilter/dataTypeFormatter/operators는
// core에 런타임 setter가 없으므로 재생성한다.
// deep watch는 참조만 바뀌어도 실행되므로(예: :header="{ height: 40 }" 인라인 객체가 재렌더링마다 새로 생성됨),
// 마지막으로 적용한 옵션과 내용이 같으면 재생성하지 않는다. 그래서 items/paging 변경 시에는 setItems/setPaging만 수행된다.
watch(
  structuralOptions,
  () => {
    if (!gridInstance.value) return;
    if (isOptionEqual(appliedStructuralOptions, snapshotOption(structuralOptions()))) return;
    recreateGrid();
  },
  { deep: true },
);

defineExpose({
  exportPdf: (options?: Parameters<CoreDaraGrid['exportPdf']>[0]) => gridInstance.value?.exportPdf(options),
  exportExcel: (options?: Parameters<CoreDaraGrid['exportExcel']>[0]) => gridInstance.value?.exportExcel(options),
  exportCsv: (options?: Parameters<CoreDaraGrid['exportCsv']>[0]) => gridInstance.value?.exportCsv(options),
  exportJson: (options?: Parameters<CoreDaraGrid['exportJson']>[0]) => gridInstance.value?.exportJson(options),
  gridInstance,
  syncState,

  setItems: (items: any[]) =>
    mutate((grid) => {
      lastEmittedItems = null;
      grid.setItems(items);
    }),
  updateItems: (items: Record<string, any>[]) => mutate((grid) => grid.updateItems(items)),
  clearItems: () => mutate((grid) => grid.clearItems()),
  addItems: (items: any[], addOpts?: AddRowOptions) => mutate((grid) => grid.addItems(items, addOpts)),
  createItem: (item: any, addOpts?: AddRowOptions) => mutate((grid) => grid.createItem(item, addOpts)),
  removeItems: (ids: RowId[]) => mutate((grid) => grid.removeItems(ids)),
  getItems: () => gridInstance.value?.getItems() ?? [],
  getItemById: (rowId: RowId) => gridInstance.value?.getItemById(rowId),
  extractRowId: (item: Record<string, unknown> | null | undefined) => gridInstance.value?.extractRowId(item),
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
  setAllCheckedItems: (checked: boolean) => mutate((grid) => grid.setAllCheckedItems(checked)),
  setCheckedItemByValue: (name: string, values: any) => mutate((grid) => grid.setCheckedItemByValue(name, values)),
  addCheckedItemByValue: (name: string, values: any) => mutate((grid) => grid.addCheckedItemByValue(name, values)),
  unCheckedItemByValue: (name: string, values: any) => mutate((grid) => grid.unCheckedItemByValue(name, values)),

  setPaging: (paging: any) => gridInstance.value?.setPaging(paging),
  setSize: (width: number, height: number) => gridInstance.value?.setSize(width, height),
  setTheme: (themeName?: any) => gridInstance.value?.setTheme(themeName),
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

  // 서버 연동. 데이터 반영은 dataSource 이벤트 래퍼(wrapDataSource)가 동기화한다.
  load: (params?: RemoteParams, loadOptions?: LoadOptions) => gridInstance.value?.load(params, loadOptions),
  reload: (loadOptions?: LoadOptions) => gridInstance.value?.reload(loadOptions),
  searchRemote: (params: RemoteParams, loadOptions?: LoadOptions) => gridInstance.value?.searchRemote(params, loadOptions),
  save: () => gridInstance.value?.save(),
  removeRemote: (removeOptions?: RemoveOptions) => gridInstance.value?.removeRemote(removeOptions),
});
</script>

<template>
  <div
    v-if="$slots.before || $slots.after || $slots.empty || $slots.default"
    class="dara-grid-vue"
    :class="{ 'dara-grid-vue--custom-empty': !!$slots.empty }"
  >
    <slot name="before" :grid="gridInstance" />
    <div class="dara-grid-vue-stage">
      <div ref="gridEl" v-bind="$attrs" class="dara-grid-vue-container"></div>
      <div v-if="$slots.empty && gridInstance && itemCount === 0" class="dara-grid-vue-empty">
        <slot name="empty" />
      </div>
    </div>
    <slot name="after" :grid="gridInstance" />
    <div v-if="$slots.default" class="dara-grid-vue-columns" aria-hidden="true"><slot /></div>
  </div>
  <div v-else ref="gridEl" v-bind="$attrs" class="dara-grid-vue-container"></div>
</template>

<style>
.dara-grid-vue-stage {
  position: relative;
}

.dara-grid-vue-empty {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
}

.dara-grid-vue-columns {
  display: none;
}

/* empty 슬롯을 쓰면 core 기본 'no.data' 텍스트와 겹치지 않도록 숨긴다(레이아웃은 유지). */
.dara-grid-vue--custom-empty .empty-text {
  visibility: hidden;
}
</style>
