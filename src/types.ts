/**
 * @daracl/grid-vue 공개 타입
 *
 * 소비자 프로젝트에서도 해석할 수 있도록 @daracl/grid가 export하는 경로에서 타입을 가져온다.
 */
import type { DaraGrid as CoreDaraGrid, CsvExportOptions, ExcelExportOptions, JsonExportOptions, PdfExportOptions } from '@daracl/grid';
import type {
  DeleteMode,
  HoverMode,
  SelectionMode,
} from '@daracl/grid/dist/constants.js';

import type { BodyStyle, ThemeType } from '@daracl/grid/dist/constantStyles.js';
import type {
  AddRowOptions,
  OptionCallback,
  RowId,
  RowSelectOptions,
  SearchMode,
} from '@daracl/grid/dist/types/Common.js';
import type { ContextMenuOptions } from '@daracl/grid/dist/types/ContenxtMenu.js';
import type {
  DataSourceOptions,
  LoadOptions,
  LoadResult,
  RemoteParams,
  RemoveOptions,
  RemoveSummary,
  SaveSummary,
} from '@daracl/grid/dist/types/DataSource.js';
import type { FieldItem } from '@daracl/grid/dist/types/GridField.js';
import type {
  AsideOptions,
  BodyOptions,
  FooterOptions,
  GridOptions,
  HeaderOptions,
  PagingParam,
  RowMoveEventParams,
  ScrollOptions,
  SearchOptions,
  ToolbarOptions,
  TreeOptions,
  ValueFormatter,
} from '@daracl/grid/dist/types/GridOptions.js';
import type { Message } from '@daracl/grid/dist/types/Message.js';
import type { PagingInfo } from '@daracl/grid/dist/types/PagingInfo.js';
import type { EditRendererInfo, ViewRendererInfo } from '@daracl/grid/dist/types/RendererInfo.js';
import type { SummaryItem, SummaryOptions } from '@daracl/grid/dist/types/Summary.js';
import type { ComputedRef, ShallowRef, WatchStopHandle } from 'vue';

export type {
  AddRowOptions,
  AsideOptions,
  BodyOptions,
  BodyStyle,
  ContextMenuOptions,
  CoreDaraGrid,
  CsvExportOptions,
  DataSourceOptions,
  DeleteMode,
  ExcelExportOptions,
  FieldItem,
  FooterOptions,
  GridOptions,
  HeaderOptions,
  HoverMode,
  JsonExportOptions,
  LoadOptions,
  LoadResult,
  Message,
  OptionCallback,
  PagingInfo,
  PagingParam,
  PdfExportOptions,
  RemoteParams,
  RemoveOptions,
  RemoveSummary,
  RowId,
  RowMoveEventParams,
  RowSelectOptions,
  SaveSummary,
  ScrollOptions,
  SearchMode,
  SearchOptions,
  SelectionMode,
  SummaryItem,
  SummaryOptions,
  ThemeType,
  ToolbarOptions,
  TreeOptions,
  ValueFormatter,
};

/**
 * cell 클릭/더블클릭 이벤트 payload.
 *
 * core의 `CellInfo`(`src/types/GridConfig.d.ts`)와 동일한 구조이지만,
 * `GridConfig.d.ts`가 상위에서 `@/type/Header`(오타, 실제로는 `@/types/Header`)를
 * import하는 core 자체의 타입 배포 버그 때문에 해당 파일 전체를 그대로
 * import하지 않고 실제 소스를 직접 확인한 필드 구성만 로컬로 재선언한다.
 * (core 코드/동작은 그대로이며, 타입 선언만 별도로 옮겨 적은 것)
 */
export interface DaraCellInfo {
  /** view row index */
  r: number;
  /** view column index */
  c: number;
  /** row index (paging 반영) */
  rowIndex: number;
  /** field 정보 */
  field: FieldItem;
  /** row item 데이터 */
  item: any;
  /** view item */
  viewItem?: unknown;
  /** 외부에서 입력된 수정 값 */
  inputValue?: unknown;
}

/**
 * core의 옵션 타입들은 실제로는 부분적으로만 채워 써도 되는 값들(예: `rule: { minimum, maximum }`만
 * 지정하고 `minLength`/`maxLength`는 생략)까지 `.d.ts`상으로는 모두 필수 필드로 선언되어 있다
 * (core `uitest/*.html` 예제 전반이 이런 부분 객체를 사용한다 — core 자체의 타입 선언이 실제
 * 런타임 동작보다 엄격하게 작성된 것). grid-vue는 core 코드를 수정할 수 없으므로, pass-through
 * prop 타입에서만 중첩 객체까지 재귀적으로 optional로 완화한 `DeepPartial`을 사용한다.
 * 함수 타입(콜백)은 그대로 유지한다.
 */
export type DeepPartial<T> = T extends (...args: any[]) => any
  ? T
  : T extends (infer U)[]
    ? DeepPartial<U>[]
    : T extends object
      ? { [K in keyof T]?: DeepPartial<T[K]> }
      : T;

/**
 * grid-vue에서 사용자가 실제로 작성하는 컬럼 정의.
 *
 * core의 `FieldItem`은 `$renderer`, `$colspan`, `$uid` 같은
 * grid 내부에서 채워 넣는 필드까지 필수(non-optional)로 선언되어 있어
 * 사용자가 작성하는 컬럼 설정 타입으로 그대로 쓸 수 없다(core의 `uitest/*.html`
 * 예제들도 `{ name, label, width, sort, editable }` 같은 부분집합만 사용한다).
 * 그래서 `DeepPartial<FieldItem>`에 실제로 필수인 `name`만 다시 강제한 형태로 제공한다.
 *
 * `renderer`/`editRenderer`는 core `RendererFactory`(`view/builder/RendererFactory.ts`)가
 * `isString(field.renderer)`인 경우를 별도로 처리하는, 문자열 단축 표기('checkbox', 'switch',
 * 'dropdown' 등)도 실제로 지원하지만 core `.d.ts`에는 반영되어 있지 않아 여기서 보강한다.
 */
export type GridFieldOption = Omit<DeepPartial<FieldItem>, 'children' | 'renderer' | 'editRenderer'>
  & Pick<FieldItem, 'name'> & {
    renderer?: string | DeepPartial<ViewRendererInfo>;
    editRenderer?: string | DeepPartial<EditRendererInfo>;
    children?: GridFieldOption[];
  };

/**
 * DaraGrid.vue의 props.
 *
 * 자주 쓰는 옵션은 개별 prop으로 노출하고, header/toolbar/body/scroll/footer 등
 * core가 이미 구조화해 둔 중첩 옵션은 그대로(pass-through) 노출한다.
 * 여기서 다루지 않는 나머지 GridOptions 필드는 `options` prop으로 전달할 수 있다.
 */
export interface DaraGridProps {
  /** 그리드 제목 및 기본 내보내기 파일명 */
  title?: string;
  /** PDF 기본 한글 글꼴 URL */
  pdfFontUrl?: string;
  groupingFields?: string[];
  rowSpanFields?: string[];
  groupSummaryFields?: DeepPartial<SummaryItem>[];
  showGroupSummary?: boolean;
  showGrandSummary?: boolean;
  /**
   * 컬럼 정의.
   * 지정하지 않으면 default 슬롯의 `<DaraGridColumn>`으로 컬럼을 구성한다(둘 다 있으면 `fields`가 우선).
   */
  fields?: GridFieldOption[];
  /** 행 데이터 (`v-model:items`로 grid 내 편집/추가/삭제/행 이동 결과를 되돌려 받을 수 있다) */
  items?: any[];
  /**
   * 체크된 행 id 목록 (`v-model:checked-ids`).
   * id는 `rowIdField` 값이므로, 부모에서 체크 상태를 지정하려면 `rowIdField`를 함께 지정한다.
   */
  checkedIds?: RowId[];
  /** 고유 아이디 필드명 */
  rowIdField?: string;
  /** 수정 모드 활성화 여부 */
  editable?: boolean;
  /** 선택 모드: cell, multiCell, row, multiRow, none */
  selectionMode?: SelectionMode;
  /** hover 모드: cell, row, none */
  hoverMode?: HoverMode;
  /** 삭제 모드: soft, hard */
  deleteMode?: DeleteMode;
  /**
   * 테마: light, dark.
   * 지정하지 않으면 상위 요소의 `data-daracl-theme` 속성(예: <html data-daracl-theme="dark">)을 따르고,
   * 속성이 없으면 light 입니다. 값을 지정하면 이 그리드만 해당 테마로 고정됩니다.
   * 지정했던 값을 `undefined` 로 되돌리면 고정이 해제됩니다.
   */
  theme?: ThemeType;
  /** grid body 스타일 (GridOptions.style에 매핑) */
  bodyStyle?: BodyStyle;
  /** grid 높이 */
  height?: 'auto' | number;
  /** grid 넓이 */
  width?: 'auto' | number;
  /** window resize 이벤트 debounce delay(ms) */
  windowResizeDelay?: number;
  /** 왼쪽 고정 컬럼 인덱스(이 인덱스까지의 컬럼을 왼쪽에 고정) */
  fixedLeftIndex?: number;
  /** 오른쪽 고정 컬럼 인덱스(이 인덱스부터의 컬럼을 오른쪽에 고정) */
  fixedRightIndex?: number;
  /** 컬럼 넓이 고정 여부(그리드 전체 넓이에 맞춰 컬럼 넓이를 재계산하지 않음) */
  enabledWidthFixed?: boolean;
  /** 기본 포맷터(dataTypeFormatter) 사용 여부 */
  useDefaultFormatter?: boolean;
  /** 셀 tooltip 활성화 여부 */
  enabledTooltip?: boolean;
  /** 행 추가 시 최대로 유지할 행 수(-1이면 제한 없음) */
  addLimitRow?: number;
  /** 값 필터링 함수 사용 여부/콜백 */
  valueFilter?: boolean | OptionCallback;
  /** money/number 타입 컬럼의 기본 포맷 옵션 */
  dataTypeFormatter?: DeepPartial<{ money: ValueFormatter; number: ValueFormatter }>;
  /** 검색/필터 조건 연산자 설정 */
  operators?: any;

  /** header 옵션 (core HeaderOptions 그대로, 중첩 필드까지 optional) */
  header?: DeepPartial<HeaderOptions>;
  /** toolbar 옵션 (core ToolbarOptions 그대로, 중첩 필드까지 optional) */
  toolbar?: DeepPartial<ToolbarOptions>;
  /** aside(line number/checkbox/modify info) 옵션 */
  aside?: DeepPartial<AsideOptions>;
  /** body 옵션(row move, key nav 등) */
  body?: DeepPartial<BodyOptions>;
  /** scroll 옵션 */
  scroll?: DeepPartial<ScrollOptions>;
  /**
   * paging 옵션.
   * core `GridOptions.paging`은 `PagingParam`(4개 필드 모두 필수) 타입이지만, 실제로는
   * `pageSize`/`page` 일부만 넘겨도 동작한다(uitest/paging.html 관례). 그래서
   * grid-vue에서는 `Partial<PagingParam>`으로 완화해 노출한다.
   */
  paging?: Partial<PagingParam>;
  /** footer 옵션 */
  footer?: DeepPartial<FooterOptions>;
  /** 검색(find) 옵션 */
  search?: DeepPartial<SearchOptions>;
  /** 요약(summary) 옵션 */
  summary?: DeepPartial<SummaryOptions>;
  /** context menu 옵션 */
  contextMenu?: DeepPartial<ContextMenuOptions>;
  /** tree 옵션 */
  tree?: DeepPartial<TreeOptions>;
  /** i18n 메시지 */
  i18n?: any;

  /**
   * 서버 데이터 연동(조회·저장·삭제) 옵션.
   * 조회는 자동 실행되지 않는다. `load()` 또는 `toolbar.remote`로 실행한다.
   * 함수 참조가 바뀌면 grid를 재생성하므로 객체는 컴포넌트 밖이나 setup에서 한 번만 만든다.
   */
  dataSource?: DataSourceOptions;

  /**
   * 위 named prop으로 다루지 않는 나머지 GridOptions 필드를 위한 escape hatch.
   * named prop과 겹치는 값이 있으면 named prop이 우선한다.
   */
  options?: Partial<GridOptions>;
}

/**
 * grid-vue가 노출하는 이벤트는 core의 GridOptions 콜백 필드 중
 * 실제로 호출되는(dead code가 아닌) 것만 골라 연결한다.
 *
 * 확인 결과 core(v0.0.2) 기준으로 `body.row.dblClick`,
 * `header.drag.dropCallback`, `header.help.click`, `footer.paging.callback`,
 * `search.click`, `search.callback`은 타입만 선언되어 있을 뿐 실제로 호출되는
 * 코드가 없어(dead option) 여기서 emit으로 만들지 않았다. 이런 옵션이 필요하면
 * `header` / `footer` / `search` pass-through prop에 직접 콜백을 넣어도
 * core 자체에서 호출되지 않으므로 마찬가지로 동작하지 않는다 — core가 해당
 * 기능을 구현하면 그때 grid-vue에도 추가한다.
 */
export interface DaraGridEmits {
  /** body.cellClick — cell 클릭 시 */
  (e: 'cell-click', payload: DaraCellInfo): void;
  /** body.cellDblClick — cell 더블클릭 시 (core 0.0.16 이상) */
  (e: 'cell-dbl-click', payload: DaraCellInfo): void;
  /** aside.rowCheckbox.click — 행 체크박스 클릭 시 (payload: 클릭 시점의 checked 상태) */
  (e: 'row-check-click', payload: boolean): void;
  /** field별 editRenderer.change — 편집 값 변경 시 */
  (e: 'cell-edit-change', payload: { field: GridFieldOption; evt: Event | null; item: any; value: unknown }): void;
  /** body.rowMove.dragStart */
  (e: 'row-move-drag-start', payload: { moveItems: any[] }): void;
  /** body.rowMove.dragOver */
  (e: 'row-move-drag-over', payload: RowMoveEventParams): void;
  /** body.rowMove.drop */
  (e: 'row-move-drop', payload: RowMoveEventParams): void;
  /** body.rowMove.dragEnd */
  (e: 'row-move-drag-end', payload: RowMoveEventParams): void;
  /** body.pasteBefore — 붙여넣기 직전, 반환값으로 붙여넣을 텍스트를 가공 가능 */
  (e: 'paste-before', payload: string): void;
  /** body.pasteAfter — 붙여넣기 완료 후 */
  (e: 'paste-after', payload: string): void;
  /** core grid 생성 완료(최초 mount 및 구조 옵션 변경으로 재생성될 때마다) */
  (e: 'ready', grid: CoreDaraGrid): void;
  /** core grid destroy 직전(재생성 및 unmount) */
  (e: 'before-destroy', grid: CoreDaraGrid): void;
  /** v-model:items — grid 내부에서 데이터가 바뀌었을 때 core `getItems()` 결과 */
  (e: 'update:items', items: any[]): void;
  /** v-model:checked-ids — 체크 상태가 바뀌었을 때 core `getCheckedIds()` 결과 */
  (e: 'update:checkedIds', ids: RowId[]): void;
}

/** DaraGrid.vue의 slots */
export interface DaraGridSlots {
  /** `<DaraGridColumn>` 선언형 컬럼 정의 */
  default?: () => any;
  /** grid 위 영역 */
  before?: (props: { grid: CoreDaraGrid | null }) => any;
  /** grid 아래 영역 */
  after?: (props: { grid: CoreDaraGrid | null }) => any;
  /** 행 데이터가 없을 때 grid 위에 겹쳐 보여줄 내용 */
  empty?: () => any;
}

/**
 * ref를 통해 노출되는 grid instance API.
 *
 * core `DaraGrid`의 public 메서드 중 grid-vue가 명시적으로 재노출하는 것만
 * 나열한다(core에 없는 메서드는 만들지 않는다).
 */
export interface DaraGridInstance {
  exportPdf(options?: PdfExportOptions): Promise<Blob> | undefined;
  exportExcel(options?: ExcelExportOptions): Promise<Blob> | undefined;
  exportCsv(options?: CsvExportOptions): Promise<Blob> | undefined;
  exportJson(options?: JsonExportOptions): Promise<Blob> | undefined;
  setItems(items: any[]): void;
  updateItems(items: Record<string, any>[]): number | undefined;
  clearItems(): void;
  addItems(items: any[], addOpts?: AddRowOptions): void;
  createItem(item: any, addOpts?: AddRowOptions): void;
  removeItems(ids: RowId[]): void;
  /** soft 삭제 표시를 풀어 삭제 표시 직전 상태로 되돌린다. 실제로 풀린 행 ID 배열을 반환한다. */
  restoreItems(ids: RowId[]): RowId[];
  getItems(): any[];
  getItemById(rowId: RowId): any;
  extractRowId(item: Record<string, unknown> | null | undefined): RowId | undefined;
  getItemsByIds(rowIds: RowId[]): any[];
  getItemsByIndexs(indexs: number[]): any[];
  getChangedItems(): any[];
  /** 변경된 행을 추가·수정·삭제로 나누어 반환한다(dataSource.save 가 보내는 분류와 같다). */
  getChanges(): { created: Record<string, any>[]; updated: Record<string, any>[]; deleted: Record<string, any>[] };
  /** 행 상태: C 추가, U 수정, D 삭제 표시, R 변경 없음. 없는 행이면 undefined */
  getItemStatus(rowId: RowId): 'C' | 'U' | 'D' | 'R' | undefined;
  getFields(): FieldItem[];

  getSelection(numberFieldSummary?: boolean): any;
  getSelectedRows(): any[];
  getSelectedRowIds(): RowId[];
  selectRowById(rowId: RowId, opts?: RowSelectOptions): any;

  getCheckedItems(names?: string | string[]): any;
  getCheckedIds(): RowId[];
  getCheckedItemByName(name: string): any;
  setAllCheckedItems(checked: boolean): void;
  setCheckedItemByValue(name: string, values: any): void;
  addCheckedItemByValue(name: string, values: any): void;
  unCheckedItemByValue(name: string, values: any): void;

  setPaging(paging: Partial<PagingParam>): void;
  setSize(width: number, height: number): void;
  /** 인자를 생략하거나 빈 값이면 그리드별 테마 지정을 해제하고 data-daracl-theme 속성을 따릅니다. */
  setTheme(themeName?: ThemeType | ''): void;
  setStyle(styleName: BodyStyle): void;
  expandAll(): void;
  collapseAll(): void;
  search(searchText: string, opts?: SearchMode): any;
  getToolbarValues(): any;
  setToolbarValues(values: any): void;
  copyData(): void;
  getGridHeight(): number;
  getOptions(): GridOptions;
  changeContextMenuHeader(label: string): void;
  instanceId(): string;
  hideLayer(): void;
  setFocusOut(): void;

  /**
   * grid 내부 상태(items/checkedIds)를 즉시 v-model/empty 슬롯에 반영한다.
   * `gridInstance`(core 원본)를 직접 조작한 뒤 호출한다.
   */
  syncState(): void;

  /** dataSource.load로 서버 데이터를 조회한다. 조건을 생략하면 마지막 조건을 사용한다. grid가 없으면 undefined */
  load(params?: RemoteParams, options?: LoadOptions): Promise<LoadResult | null> | undefined;
  /** 마지막 조회 조건으로 다시 조회한다. */
  reload(options?: LoadOptions): Promise<LoadResult | null> | undefined;
  /** 검색 조건을 적용하여 첫 페이지부터 서버 조회한다. */
  searchRemote(params: RemoteParams, options?: LoadOptions): Promise<LoadResult | null> | undefined;
  /** 변경된 행을 dataSource.save로 저장한다. */
  save(): Promise<SaveSummary | null> | undefined;
  /** 선택된 행(또는 options.rowIds)을 dataSource.remove로 서버에서 삭제한다. */
  removeRemote(options?: RemoveOptions): Promise<RemoveSummary | null> | undefined;

  /** core DaraGrid 인스턴스 원본(고급 사용, core에 정의된 그 외 메서드 접근용) */
  readonly gridInstance: CoreDaraGrid | null;
}

/**
 * `<DaraGridColumn>` props.
 * 자주 쓰는 컬럼 속성은 개별 prop으로, 그 외 속성은 `field` prop으로 전달한다(개별 prop이 우선).
 */
export interface DaraGridColumnProps {
  /** 필드명 (필수) */
  name: string;
  label?: string;
  width?: number;
  align?: 'left' | 'center' | 'right';
  sort?: boolean;
  editable?: boolean;
  hidden?: boolean;
  renderer?: string | DeepPartial<ViewRendererInfo>;
  editRenderer?: string | DeepPartial<EditRendererInfo>;
  headerHelp?: string | ((...args: any[]) => any);
  tooltip?: { enabled: boolean; content?: (...args: any[]) => any };
  displayFormat?: Record<string, unknown>;
  defaultValue?: string;
  cellClassName?: string | ((...args: any[]) => any);
  whiteSpace?: string;
  getValue?: (...args: any[]) => any;
  /** 개별 prop으로 다루지 않는 나머지 컬럼 속성 */
  field?: Partial<GridFieldOption>;
}

/** `useDaraGrid()` 반환값 */
export type UseDaraGridReturn = Omit<DaraGridInstance, 'gridInstance'> & {
  /** `<DaraGrid ref="gridRef">`에 연결할 template ref */
  gridRef: ShallowRef<DaraGridInstance | null>;
  /** core DaraGrid 인스턴스(재생성 시 갱신, 생성 전/unmount 후 null) */
  instance: ComputedRef<CoreDaraGrid | null>;
  /** core grid 생성 여부 */
  isReady: ComputedRef<boolean>;
  /** core grid가 생성될 때마다(재생성 포함) 호출. setup에서 호출해야 한다. */
  onReady: (callback: (grid: CoreDaraGrid) => void) => WatchStopHandle;
};

/** `app.use(DaraGridPlugin, options)` 옵션 */
export interface DaraGridPluginOptions {
  /** 전역 기본 옵션(core `DaraGrid.setDefaultOptions`) */
  defaultOptions?: DeepPartial<GridOptions>;
  /** 전역 메시지(core `DaraGrid.message`, 기존 메시지에 병합) */
  message?: DeepPartial<Message>;
  /** 아이콘 교체(core `DaraGrid.setIcons`) */
  icons?: Record<string, string>;
  /** `DaraGrid`/`DaraGridColumn` 전역 컴포넌트 등록 여부 (기본 true) */
  registerComponents?: boolean;
}
