<script setup lang="ts">
import { DaraGrid } from '@daracl/grid-vue';
import type { GridFieldOption } from '@daracl/grid-vue';
import { EMPLOYEE_DATA, EMPLOYEE_FIELDS } from '../sampleData';

// uitest/paging.html 대응: paging + footer.paging
const fields: GridFieldOption[] = EMPLOYEE_FIELDS;
// EMPLOYEE_DATA를 늘려서 페이지 이동이 보이도록 함
const items = Array.from({ length: 23 }, (_, i) => ({ ...EMPLOYEE_DATA[i % EMPLOYEE_DATA.length], name: `${EMPLOYEE_DATA[i % EMPLOYEE_DATA.length].name}-${i + 1}` }));
</script>

<template>
  <p>uitest/paging.html 대응. <code>paging.countPerPage</code> + <code>footer.paging</code> 확인 (총 {{ items.length }}건).</p>
  <DaraGrid
    :fields="fields"
    :items="items"
    :height="324"
    body-style="striped"
    selection-mode="multiCell"
    :aside="{ lineNumber: { enabled: true } }"
    :paging="{ countPerPage: 10, currPage: 1 }"
    :footer="{
      enabled: true,
      height: 35,
      paging: { enabled: true, position: 'center', formatPosition: 'right', format: '{{start}} - {{end}} of {{total}}' },
    }"
  />
</template>
