<script setup lang="ts">
import { DaraGrid } from '@daracl/grid-vue';
import type { GridFieldOption } from '@daracl/grid-vue';
import { EMPLOYEE_DATA, EMPLOYEE_FIELDS } from '../sampleData';

// uitest/headerSort.html 대응: header.sort.enabled 옵션 확인
const fields: GridFieldOption[] = EMPLOYEE_FIELDS;
</script>

<template>
  <p>uitest/headerSort.html 대응. <code>header: {{ '{' }} sort: {{ '{' }} enabled: true {{ '}' }} {{ '}' }}</code> 로 헤더 클릭 정렬을 활성화한다.</p>
  <DaraGrid :fields="fields" :items="EMPLOYEE_DATA" :height="300" :header="{ sort: { enabled: true } }" />
</template>
