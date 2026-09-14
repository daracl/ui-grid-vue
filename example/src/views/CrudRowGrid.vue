<script setup lang="ts">
import { ref } from 'vue';
import { DaraGrid } from '@daracl/grid-vue';
import type { GridFieldOption, DaraGridInstance, DeepPartial, ToolbarOptions } from '@daracl/grid-vue';
import { EMPLOYEE_DATA, EMPLOYEE_FIELDS } from '../sampleData';

// uitest/crudRow.html 대응: editable + deleteMode:'soft' + toolbar 버튼에서 core 메서드 직접 호출
const fields: GridFieldOption[] = EMPLOYEE_FIELDS;
const items = ref([...EMPLOYEE_DATA]);
const gridRef = ref<DaraGridInstance | null>(null);

// uitest는 toolbar.items[].click에서 gridObj.createItem/removeItems를 직접 호출한다.
// grid-vue에서도 toolbar는 core 옵션 그대로 pass-through 되므로 동일하게 동작해야 한다.
const toolbar: DeepPartial<ToolbarOptions> = {
  enabled: true,
  height: 40,
  items: [
    [
      {
        position: 'left',
        children: [
          { renderer: { type: 'button', icon: 'add' as any }, label: '행 추가', click: () => gridRef.value?.createItem({}) },
          {
            renderer: { type: 'button', icon: 'delete' as any },
            label: '선택 행 삭제',
            click: () => gridRef.value?.removeItems(gridRef.value?.getSelectedRowIds() ?? []),
          },
          {
            renderer: { type: 'button', icon: 'delete' as any },
            label: '체크된 행 삭제',
            click: () => gridRef.value?.removeItems(gridRef.value?.getCheckedIds() ?? []),
          },
        ],
      },
    ],
  ],
};
</script>

<template>
  <p>uitest/crudRow.html 대응. toolbar 버튼 click 콜백에서 ref로 노출된 core API(createItem/removeItems)를 직접 호출.</p>
  <DaraGrid
    ref="gridRef"
    :fields="fields"
    :items="items"
    :editable="true"
    delete-mode="soft"
    body-style="striped"
    selection-mode="multiCell"
    :height="300"
    :aside="{ lineNumber: { enabled: true }, rowCheckbox: { enabled: true, width: 27 }, modifyInfo: { enabled: true } }"
    :toolbar="toolbar"
  />
</template>
