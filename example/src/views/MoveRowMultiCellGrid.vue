<script setup lang="ts">
import { ref } from 'vue';
import { DaraGrid } from '@daracl/grid-vue';
import type { GridFieldOption, RowMoveEventParams } from '@daracl/grid-vue';
import { EMPLOYEE_DATA, EMPLOYEE_FIELDS } from '../sampleData';

// uitest/moveRowMultiCell.html 대응: multiRow 선택 + 다중행 드래그 이동
const fields: GridFieldOption[] = EMPLOYEE_FIELDS;
const log = ref<string[]>([]);

function onDragStart(payload: { moveItems: unknown[] }) {
  log.value.unshift(`dragStart: ${payload.moveItems.length}건`);
}
function onDrop(params: RowMoveEventParams) {
  log.value.unshift(`drop: ${JSON.stringify(params)}`.slice(0, 120));
}
</script>

<template>
  <p>uitest/moveRowMultiCell.html 대응. multiRow로 여러 행을 선택 후 email 컬럼을 드래그해 함께 이동.</p>
  <ul>
    <li v-for="(l, i) in log" :key="i">{{ l }}</li>
  </ul>
  <DaraGrid
    :fields="fields"
    :items="EMPLOYEE_DATA"
    :height="300"
    body-style="striped"
    selection-mode="multiRow"
    :aside="{ lineNumber: { enabled: true }, modifyInfo: { enabled: true } }"
    :body="{ rowMove: { enabled: true, dragHandle: 'email' } }"
    @row-move-drag-start="onDragStart"
    @row-move-drop="onDrop"
  />
</template>
