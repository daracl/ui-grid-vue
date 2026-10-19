<script setup lang="ts">
import { ref } from 'vue';
import { DaraGrid } from '@daracl/grid-vue';
import type { GridFieldOption, DaraGridInstance, ContextMenuOptions, DeepPartial } from '@daracl/grid-vue';
import { EMPLOYEE_DATA, EMPLOYEE_FIELDS } from '../sampleData';

// uitest/contextmenu.html 대응: contextMenu 옵션(중첩 메뉴/구분선/callback) + ref로 changeContextMenuHeader/copyData 호출
const fields: GridFieldOption[] = EMPLOYEE_FIELDS;
const gridRef = ref<DaraGridInstance | null>(null);
const log = ref<string[]>([]);

const contextMenu: DeepPartial<ContextMenuOptions> = {
  enabledHeader: true,
  beforeActivate: (info: any) => {
    const field = info.field;
    const item = info.item;
    if (item) {
      gridRef.value?.changeContextMenuHeader(item[field.name]);
    }
  },
  callback: (item: any, checkValue: unknown) => {
    log.value.unshift(`callback: ${item.key} ${JSON.stringify(checkValue)}`);
    if (item.key === 'copy') {
      gridRef.value?.copyData();
    }
  },
  items: [
    { key: 'refresh', label: '새로고침' },
    { divider: true },
    { key: 'copy', label: '복사', hotkey: 'Ctrl+C' },
    {
      key: 'export',
      label: '내보내기',
      children: [
        { key: 'export_data', label: '데이타 내보내기' },
        { key: 'export_column', label: '컬럼정보 내보내기' },
      ],
    },
  ],
};
</script>

<template>
  <p>uitest/contextmenu.html 대응. 셀 우클릭 -> 메뉴(중첩 포함) 표시, changeContextMenuHeader/copyData를 ref로 호출.</p>
  <ul>
    <li v-for="(l, i) in log" :key="i">{{ l }}</li>
  </ul>
  <DaraGrid
    ref="gridRef"
    :fields="fields"
    :items="EMPLOYEE_DATA"
    :height="300"
    selection-mode="multiCell"
    :aside="{ lineNumber: { enabled: true } }"
    :context-menu="contextMenu"
  />
</template>
