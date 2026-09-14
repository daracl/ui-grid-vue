/**
 * @daracl/grid-vue 공개 타입
 *
 * 가능한 한 @daracl/grid(core)가 제공하는 타입을 그대로 재사용한다.
 * core의 `dist/types/**.d.ts`는 내부 경로 별칭(`@/`, `@t/`)을 사용하므로
 * 이 패키지의 tsconfig.json / vite.config.ts에서 동일한 별칭을
 * `node_modules/@daracl/grid/dist` 로 매핑해 두었다.
 */
import type {
  AddItemPosition,
  DeleteMode,
  HoverMode,
  SearchDirection,
  SelectionMode,
} from '@/constants';
import type { BodyStyle, ThemeType } from '@/constantStyles';
import type {
  AddRowOptions,
  OptionCallback,
  RowId,
  RowSelectOptions,
  SearchMode,
} from '@t/Common';
import type { FieldItem } from '@t/GridField';
import type { EditRendererInfo, ViewRendererInfo } from '@t/RendererInfo';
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
} from '@t/GridOptions';
import type { PagingInfo } from '@t/PagingInfo';
import type { SummaryOptions } from '@t/Summary';
import type { ContextMenuOptions } from '@t/ContenxtMenu';

export type {
  AddRowOptions,
  AsideOptions,
  BodyOptions,
  BodyStyle,
  ContextMenuOptions,
  DeleteMode,
  FieldItem,
  FooterOptions,
  GridOptions,
  HeaderOptions,
  HoverMode,
  OptionCallback,
  PagingInfo,
  PagingParam,
  RowId,
  RowMoveEventParams,
  RowSelectOptions,
  ScrollOptions,
  SearchMode,
  SearchOptions,
  SelectionMode,
  SummaryOptions,
  ThemeType,
  ToolbarOptions,
  TreeOptions,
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
export type GridFieldOption = Omit<DeepPartial<FieldItem>, 'children' | 'renderer' | 'editRenderer'> &
  Pick<FieldItem, 'name'> & {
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
  /** 컬럼 정의 (필수) */
  fields: GridFieldOption[];
  /** 행 데이터 */
  items?: any[];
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
  /** 테마: light, dark */
  theme?: ThemeType;
  /** grid body 스타일 (GridOptions.style에 매핑) */
  bodyStyle?: BodyStyle;
  /** grid 높이 */
  height?: 'auto' | number;
  /** grid 넓이 */
  width?: 'auto' | number;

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
   * `countPerPage`/`currPage` 일부만 넘겨도 동작한다(uitest/paging.html 관례). 그래서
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
   * 위 named prop으로 다루지 않는 나머지 GridOptions 필드를 위한 escape hatch.
   * named prop과 겹치는 값이 있으면 named prop이 우선한다.
   */
  options?: Partial<GridOptions>;
}

/**
 * grid-vue가 노출하는 이벤트는 core의 GridOptions 콜백 필드 중
 * 실제로 호출되는(dead code가 아닌) 것만 골라 연결한다.
 *
 * 확인 결과 core(v0.0.2) 기준으로 `body.cellDblClick`, `body.row.dblClick`,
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
}

/**
 * ref를 통해 노출되는 grid instance API.
 *
 * core `DaraGrid`의 public 메서드 중 grid-vue가 명시적으로 재노출하는 것만
 * 나열한다(core에 없는 메서드는 만들지 않는다).
 */
export interface DaraGridInstance {
  setItems(items: any[]): void;
  clearItems(): void;
  addItems(items: any[], addOpts?: AddRowOptions): void;
  createItem(item: any, addOpts?: AddRowOptions): void;
  removeItems(ids: RowId[]): void;
  getItems(): any[];
  getItemById(rowId: RowId): any;
  getItemsByIds(rowIds: RowId[]): any[];
  getItemsByIndexs(indexs: number[]): any[];
  getChangedItems(): any[];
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
  setTheme(themeName: ThemeType): void;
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

  /** core DaraGrid 인스턴스 원본(고급 사용, core에 정의된 그 외 메서드 접근용) */
  readonly gridInstance: unknown;
}
