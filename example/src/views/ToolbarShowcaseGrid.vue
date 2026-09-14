<script setup lang="ts">
import { DaraGrid } from '@daracl/grid-vue';
import type { GridFieldOption, DeepPartial, ToolbarOptions } from '@daracl/grid-vue';
import { EMPLOYEE_DATA, EMPLOYEE_FIELDS } from '../sampleData';

// uitest/toolbar.html 대응: toolbar 내 다양한 renderer 타입(choice/dropdown/switch/date/number/search/html/button) 확인
const fields: GridFieldOption[] = EMPLOYEE_FIELDS;

const toolbar: DeepPartial<ToolbarOptions> = {
  enabled: true,
  defaultValues: { mode: '대리', theme: 'light' },
  items: [
    [
      {
        position: 'left',
        children: [
          {
            label: 'Theme',
            name: 'theme',
            width: 160,
            renderer: { type: 'dropdown', listItem: { list: [{ label: '다크', value: 'dark' }, { label: '라이트', value: 'light' }] } },
          },
          { label: '단계', name: 'step', width: 160, renderer: { type: 'dropdown', listItem: { multiple: true, list: ['설계', '개발', '운영'] } } },
        ],
      },
      { position: 'right', children: [{ name: 'search', width: 180, renderer: 'search' as any, label: '검색' }] },
    ],
    [
      {
        position: 'left',
        children: [
          { label: '숫자', name: 'number', width: 160, renderer: 'number' as any },
          { label: '달력', name: 'date', width: 160, renderer: 'date' as any },
          { label: '사용여부', name: 'switch', width: 90, renderer: { type: 'switch' } },
        ],
      },
    ],
    [
      {
        position: 'left',
        children: [
          { label: '체크', name: 'mode', renderer: { type: 'choice', listItem: { labelOnly: false, list: ['대리', '과장', '부장'] } } },
        ],
      },
    ],
  ],
};
</script>

<template>
  <p>uitest/toolbar.html 대응. toolbar 내 choice/dropdown/switch/date/number/search 등 렌더러 타입 showcase.</p>
  <DaraGrid :fields="fields" :items="EMPLOYEE_DATA" :height="300" body-style="striped" :toolbar="toolbar" />
</template>
