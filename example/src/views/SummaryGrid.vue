<script setup lang="ts">
import { DaraGrid } from '@daracl/grid-vue';
import type { GridFieldOption, SummaryOptions, DeepPartial } from '@daracl/grid-vue';
import { EMPLOYEE_DATA, EMPLOYEE_FIELDS } from '../sampleData';

// uitest/summary.html 대응: summary(합계/평균) 옵션 pass-through 확인
const fields: GridFieldOption[] = EMPLOYEE_FIELDS;

const summary: DeepPartial<SummaryOptions> = {
  position: 'top',
  height: [40, 40],
  items: [
    [
      { name: 'name', label: '합계' },
      { name: 'age', expression: 'sum' },
      { name: 'salary', expression: 'sum', align: 'right' },
    ],
    [
      { name: 'name', label: '평균' },
      { name: 'age', expression: 'average' },
      { name: 'salary', expression: 'average', align: 'right' },
    ],
  ],
};
</script>

<template>
  <p>uitest/summary.html 대응. summary.items의 sum/average expression으로 합계/평균 행을 표시한다.</p>
  <DaraGrid :fields="fields" :items="EMPLOYEE_DATA" :height="320" body-style="striped" :summary="summary" />
</template>
