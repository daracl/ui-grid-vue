<script setup lang="ts">
import { ref } from 'vue';
import { DaraGrid } from '@daracl/grid-vue';
import type { GridFieldOption, SelectionMode, DeepPartial, ToolbarOptions } from '@daracl/grid-vue';
import { EMPLOYEE_DATA, EMPLOYEE_FIELDS } from '../sampleData';

// uitest/selection.html 대응: 그리드 내장 toolbar(choice)에서 change 콜백으로 Vue쪽 selectionMode ref를 갱신
// -> DaraGrid.vue의 selectionMode watch가 core를 destroy+재생성해서 반영한다(core에 런타임 setter 없음).
const fields: GridFieldOption[] = EMPLOYEE_FIELDS;
const selectionMode = ref<SelectionMode>('cell');

const toolbar: DeepPartial<ToolbarOptions> = {
  enabled: true,
  height: 40,
  defaultValues: { mode: selectionMode.value },
  items: [
    [
      {
        position: 'left',
        children: [
          {
            label: '선택모드',
            name: 'mode',
            gap: [10, 20],
            renderer: {
              type: 'choice',
              listItem: {
                multiple: false,
                list: [
                  { label: '셀(cell)', value: 'cell' },
                  { label: '로우(row)', value: 'row' },
                  { label: '다중 셀(multiCell)', value: 'multiCell' },
                  { label: '다중 로우(multiRow)', value: 'multiRow' },
                  { label: 'None(none)', value: 'none' },
                ],
              },
            },
            change: (info: { value: SelectionMode }) => {
              selectionMode.value = info.value;
            },
          },
        ],
      },
    ],
  ],
};
</script>

<template>
  <p>uitest/selection.html 대응. 그리드 내장 toolbar choice의 change 콜백이 Vue props(selectionMode)를 갱신 -> 재생성.</p>
  <DaraGrid
    :fields="fields"
    :items="EMPLOYEE_DATA"
    :selection-mode="selectionMode"
    :height="300"
    :aside="{ lineNumber: { enabled: true }, rowCheckbox: { enabled: true, checkOnRowSelect: true, width: 27 } }"
    :toolbar="toolbar"
  />
</template>
