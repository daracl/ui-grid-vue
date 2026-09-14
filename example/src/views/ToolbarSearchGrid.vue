<script setup lang="ts">
import { ref } from 'vue';
import { DaraGrid } from '@daracl/grid-vue';
import type { GridFieldOption, DaraGridInstance, DeepPartial, ToolbarOptions } from '@daracl/grid-vue';
import { EMPLOYEE_DATA, EMPLOYEE_FIELDS } from '../sampleData';

// uitest/toolbarSearch.html 대응: toolbar의 renderer:'search' 아이템에서 core search() API 직접 호출
const fields: GridFieldOption[] = EMPLOYEE_FIELDS;
const gridRef = ref<DaraGridInstance | null>(null);
const resultText = ref('0/0');

const toolbar: DeepPartial<ToolbarOptions> = {
  enabled: true,
  height: 40,
  items: [
    [
      {
        position: 'right',
        children: [
          {
            name: 'searchValue',
            renderer: 'search' as any,
            placeholder: '검색어',
            width: 200,
            search: (info: { values: { searchValue: string } }) => {
              const result = gridRef.value?.search(info.values.searchValue) as any;
              resultText.value = `${result?.matchIndex ?? 0}/${result?.count ?? 0}`;
            },
          },
        ],
      },
    ],
  ],
};
</script>

<template>
  <p>uitest/toolbarSearch.html 대응. toolbar 검색창에 입력 후 엔터 -> ref로 노출된 search() 호출 결과 표시.</p>
  <p>검색 결과: <code>{{ resultText }}</code></p>
  <DaraGrid ref="gridRef" :fields="fields" :items="EMPLOYEE_DATA" :height="280" body-style="striped" :toolbar="toolbar" />
</template>
