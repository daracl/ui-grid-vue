<script setup lang="ts">
import { ref } from 'vue';
import { DaraGrid } from '@daracl/grid-vue';
import type { GridFieldOption } from '@daracl/grid-vue';

const fields: GridFieldOption[] = [
  { name: 'name', label: '이름', width: 120, editable: true, editRenderer: { type: 'text', required: true } },
  { name: 'age', label: '나이', width: 80, align: 'right', editable: true, editRenderer: { type: 'number' } },
  { name: 'email', label: '이메일', width: 220, editable: true, editRenderer: { type: 'text', regexpType: 'email' } },
];

const items = ref([
  { name: '홍길동', age: 30, email: 'hong@example.com' },
  { name: '김철수', age: 40, email: 'kim@example.com' },
]);

const lastChange = ref<string>('-');

function onCellEditChange(payload: { field: GridFieldOption; value: unknown }) {
  lastChange.value = `${payload.field.name} → ${JSON.stringify(payload.value)}`;
}
</script>

<template>
  <p>editable + editRenderer 예제. 셀을 더블클릭해서 값을 수정하면 cell-edit-change가 emit된다.</p>
  <p>마지막 변경: <strong>{{ lastChange }}</strong></p>
  <DaraGrid :fields="fields" :items="items" :editable="true" :height="280" @cell-edit-change="onCellEditChange" />
</template>
