<script setup lang="ts">
import { ref } from 'vue';
import { DaraGrid } from '@daracl/grid-vue';
import type { GridFieldOption, RowMoveEventParams } from '@daracl/grid-vue';
import { EMPLOYEE_DATA, EMPLOYEE_FIELDS } from '../sampleData';

// uitest/moveRow.html 대응: body.rowMove(단일행 드래그) -> row-move-* emit
const fields: GridFieldOption[] = EMPLOYEE_FIELDS;
const log = ref<string[]>([]);

function onDrop(params: RowMoveEventParams) {
  log.value.unshift(`drop: ${JSON.stringify(params)}`.slice(0, 120));
}
</script>

<template>
  <p>uitest/moveRow.html 대응. name 컬럼을 드래그 핸들로 행 순서를 바꾸면 row-move-drop이 emit된다.</p>
  <ul>
    <li v-for="(l, i) in log" :key="i">{{ l }}</li>
  </ul>
  <DaraGrid
    :fields="fields"
    :items="EMPLOYEE_DATA"
    :height="300"
    body-style="striped"
    selection-mode="row"
    :aside="{ lineNumber: { enabled: true } }"
    :body="{ rowMove: { enabled: true, dragHandle: 'name' } }"
    @row-move-drop="onDrop"
  />
</template>
