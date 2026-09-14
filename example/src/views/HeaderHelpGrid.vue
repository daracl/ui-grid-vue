<script setup lang="ts">
import { ref } from 'vue';
import { DaraGrid } from '@daracl/grid-vue';
import type { GridFieldOption } from '@daracl/grid-vue';
import { EMPLOYEE_DATA } from '../sampleData';

// uitest/headerHelp.html 대응: header.help(전역) + field.headerHelp(컬럼별) 콜백 확인
const fields: GridFieldOption[] = [
  { name: 'name', label: '이름', width: 100 },
  { name: 'age', label: '나이', width: 60 },
  { name: 'email', label: '이메일', width: 160 },
  {
    name: 'salary',
    label: '월급',
    width: 100,
    headerHelp: (fieldInfo: any) => `${fieldInfo.field.label} // field 설정 도움말`,
  },
  { name: 'desc', label: '설명', width: 160 },
];

const lastHelpClick = ref('-');
</script>

<template>
  <p>uitest/headerHelp.html 대응. 헤더의 ? 아이콘에 마우스를 올리면 도움말 레이어, 클릭하면 header.help.click 콜백이 호출된다.</p>
  <p>마지막 클릭: <code>{{ lastHelpClick }}</code></p>
  <DaraGrid
    :fields="fields"
    :items="EMPLOYEE_DATA"
    :height="300"
    :header="{
      view: true,
      help: {
        enabled: true,
        content: (fieldInfo: any) => fieldInfo.field.label,
        click: (clickInfo: any) => { lastHelpClick = JSON.stringify(clickInfo.field?.name ?? clickInfo); },
      },
    }"
  />
</template>
