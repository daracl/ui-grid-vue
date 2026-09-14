<script setup lang="ts">
import { DaraGrid } from '@daracl/grid-vue';
import type { GridFieldOption } from '@daracl/grid-vue';
import { EMPLOYEE_DATA, EMPLOYEE_FIELDS } from '../sampleData';

// uitest/headerHidden.html 대응: header.view: false + aside.lineNumber
const fields: GridFieldOption[] = EMPLOYEE_FIELDS;
</script>

<template>
  <p>uitest/headerHidden.html 대응. <code>header: {{ '{' }} view: false {{ '}' }}</code> 로 헤더 영역을 숨긴다.</p>
  <DaraGrid
    :fields="fields"
    :items="EMPLOYEE_DATA"
    :height="300"
    :aside="{ lineNumber: { enabled: true } }"
    :header="{ view: false }"
  />
</template>
