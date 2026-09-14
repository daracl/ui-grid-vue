<script setup lang="ts">
import { DaraGrid } from '@daracl/grid-vue';
import type { GridFieldOption } from '@daracl/grid-vue';
import { EMPLOYEE_DATA, EMPLOYEE_FIELDS } from '../sampleData';

// uitest/asideRowCheck.html 대응: aside.lineNumber / rowCheckbox / modifyInfo
const fields: GridFieldOption[] = EMPLOYEE_FIELDS;
</script>

<template>
  <p>uitest/asideRowCheck.html 대응. line number / row checkbox / modify info aside 컬럼 확인.</p>
  <DaraGrid
    :fields="fields"
    :items="EMPLOYEE_DATA"
    :editable="true"
    :height="300"
    body-style="striped"
    selection-mode="multiRow"
    :aside="{
      lineNumber: { enabled: true },
      rowCheckbox: { enabled: true, width: 27, checkOnRowSelect: true },
      modifyInfo: { enabled: true },
    }"
  />
</template>
