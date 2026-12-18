<script setup lang="ts">
import { ref } from 'vue';

import AsideRowCheckGrid from './views/AsideRowCheckGrid.vue';
import BasicGrid from './views/BasicGrid.vue';
import ContextMenuGrid from './views/ContextMenuGrid.vue';
import CrudRowGrid from './views/CrudRowGrid.vue';
import DependentRendererGrid from './views/DependentRendererGrid.vue';
import EditGrid from './views/EditGrid.vue';
import ExportGrid from './views/ExportGrid.vue';
import GridStyleGrid from './views/GridStyleGrid.vue';
import HeaderHelpGrid from './views/HeaderHelpGrid.vue';
import HeaderHiddenGrid from './views/HeaderHiddenGrid.vue';
import HeaderSortGrid from './views/HeaderSortGrid.vue';
import HoverGrid from './views/HoverGrid.vue';
import InstanceApiGrid from './views/InstanceApiGrid.vue';
import KeydownGrid from './views/KeydownGrid.vue';
import LifecycleGrid from './views/LifecycleGrid.vue';
import MoveRowGrid from './views/MoveRowGrid.vue';
import MoveRowMultiCellGrid from './views/MoveRowMultiCellGrid.vue';
import MoveRowTreeGrid from './views/MoveRowTreeGrid.vue';
import MultipleGridGrid from './views/MultipleGridGrid.vue';
import PagingGrid from './views/PagingGrid.vue';
import RendererShowcaseGrid from './views/RendererShowcaseGrid.vue';
import ScrollbarGrid from './views/ScrollbarGrid.vue';
import SearchGrid from './views/SearchGrid.vue';
import SelectionGrid from './views/SelectionGrid.vue';
import SelectionModeGrid from './views/SelectionModeGrid.vue';
import SummaryGrid from './views/SummaryGrid.vue';
import ToolbarSearchGrid from './views/ToolbarSearchGrid.vue';
import ToolbarShowcaseGrid from './views/ToolbarShowcaseGrid.vue';
import TreeFlatDataGrid from './views/TreeFlatDataGrid.vue';
import TreeGrid from './views/TreeGrid.vue';
import VueIntegrationGrid from './views/VueIntegrationGrid.vue';

const tabs = [
  { key: 'basic', label: '기본 그리드', component: BasicGrid },
  { key: 'exports', label: '그룹 합계 · 파일 내보내기', component: ExportGrid },
  { key: 'vueIntegration', label: 'Vue 연계(v-model·Column·slot)', component: VueIntegrationGrid },
  { key: 'edit', label: '편집(Edit)', component: EditGrid },
  { key: 'selection', label: '선택(Selection)', component: SelectionGrid },
  { key: 'instance', label: 'Instance API', component: InstanceApiGrid },
  { key: 'lifecycle', label: 'Mount/Unmount · Theme', component: LifecycleGrid },
  { key: 'headerSort', label: 'header.sort', component: HeaderSortGrid },
  { key: 'headerHidden', label: 'header.view=false', component: HeaderHiddenGrid },
  { key: 'headerHelp', label: 'header.help', component: HeaderHelpGrid },
  { key: 'asideRowCheck', label: 'aside(lineNumber/rowCheckbox)', component: AsideRowCheckGrid },
  { key: 'keydown', label: 'keydown / paste', component: KeydownGrid },
  { key: 'search', label: 'search 레이어', component: SearchGrid },
  { key: 'tree', label: 'tree(children)', component: TreeGrid },
  { key: 'treeFlat', label: 'tree(flat data)', component: TreeFlatDataGrid },
  { key: 'paging', label: 'paging', component: PagingGrid },
  { key: 'hover', label: 'hoverMode', component: HoverGrid },
  { key: 'moveRow', label: 'rowMove(단일)', component: MoveRowGrid },
  { key: 'moveRowMulti', label: 'rowMove(다중)', component: MoveRowMultiCellGrid },
  { key: 'moveRowTree', label: 'rowMove(tree)', component: MoveRowTreeGrid },
  { key: 'crudRow', label: 'CRUD(soft delete)', component: CrudRowGrid },
  { key: 'selectionMode', label: 'selectionMode 전환', component: SelectionModeGrid },
  { key: 'scrollbar', label: 'scroll 옵션', component: ScrollbarGrid },
  { key: 'toolbarSearch', label: 'toolbar search', component: ToolbarSearchGrid },
  { key: 'toolbarShowcase', label: 'toolbar showcase', component: ToolbarShowcaseGrid },
  { key: 'summary', label: 'summary', component: SummaryGrid },
  { key: 'contextMenu', label: 'contextMenu', component: ContextMenuGrid },
  { key: 'gridStyle', label: 'bodyStyle 전환', component: GridStyleGrid },
  { key: 'renderer', label: 'renderer showcase', component: RendererShowcaseGrid },
  { key: 'dependent', label: '조건별 편집기', component: DependentRendererGrid },
  { key: 'multipleGrid', label: '다중 그리드', component: MultipleGridGrid },
];

const active = ref(tabs[0].key);
</script>

<template>
  <div class="app">
    <header class="app-header">
      <h1>@daracl/grid-vue example</h1>
      <nav>
        <button
          v-for="tab in tabs"
          :key="tab.key"
          :class="{ active: active === tab.key }"
          type="button"
          @click="active = tab.key"
        >
          {{ tab.label }}
        </button>
      </nav>
    </header>

    <main class="app-main">
      <component :is="tabs.find((t) => t.key === active)?.component" />
    </main>
  </div>
</template>

<style>
* {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: 'Malgun Gothic', sans-serif;
}

.app-header {
  padding: 12px 16px;
  border-bottom: 1px solid #ddd;
}

.app-header h1 {
  font-size: 18px;
  margin: 0 0 8px;
}

.app-header nav button {
  margin-right: 6px;
  padding: 6px 12px;
  border: 1px solid #ccc;
  background: #f5f5f5;
  border-radius: 4px;
  cursor: pointer;
}

.app-header nav button.active {
  background: #2563eb;
  color: #fff;
  border-color: #2563eb;
}

.app-main {
  padding: 16px;
}
</style>
