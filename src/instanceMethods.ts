import type { DaraGridInstance } from './types';

/**
 * ref로 노출하는 grid 메서드 이름 목록.
 * `DaraGrid.vue`의 defineExpose와 `useDaraGrid()`가 같은 목록을 공유하도록 한 곳에 둔다.
 */
export const INSTANCE_METHOD_NAMES = [
  'exportPdf',
  'exportExcel',
  'exportCsv',
  'exportJson',
  'setItems',
  'clearItems',
  'addItems',
  'createItem',
  'removeItems',
  'getItems',
  'getItemById',
  'getItemsByIds',
  'getItemsByIndexs',
  'getChangedItems',
  'getFields',
  'getSelection',
  'getSelectedRows',
  'getSelectedRowIds',
  'selectRowById',
  'getCheckedItems',
  'getCheckedIds',
  'getCheckedItemByName',
  'setAllCheckedItems',
  'setCheckedItemByValue',
  'addCheckedItemByValue',
  'unCheckedItemByValue',
  'setPaging',
  'setSize',
  'setTheme',
  'setStyle',
  'expandAll',
  'collapseAll',
  'search',
  'getToolbarValues',
  'setToolbarValues',
  'copyData',
  'getGridHeight',
  'getOptions',
  'changeContextMenuHeader',
  'instanceId',
  'hideLayer',
  'setFocusOut',
  'syncState',
] as const satisfies readonly Exclude<keyof DaraGridInstance, 'gridInstance'>[];

export type DaraGridMethodName = (typeof INSTANCE_METHOD_NAMES)[number];
