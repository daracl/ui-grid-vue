<script setup lang="ts">
import { ref } from 'vue';
import { DaraGrid } from '@daracl/grid-vue';
import type { GridFieldOption, DaraGridInstance } from '@daracl/grid-vue';

const fields: GridFieldOption[] = [
  { name: 'name', label: '이름', width: 120, editable: true, editRenderer: { type: 'text' } },
  { name: 'age', label: '나이', width: 80, align: 'right', editable: true, editRenderer: { type: 'number' } },
];

const items = ref([
  { name: '홍길동', age: 30 },
  { name: '김철수', age: 40 },
]);

const gridRef = ref<DaraGridInstance | null>(null);
let seq = 3;

function addRow() {
  gridRef.value?.addItems([{ name: `신규${seq}`, age: 20 + seq }]);
  seq += 1;
}

function removeChecked() {
  const ids = gridRef.value?.getCheckedIds() ?? [];
  if (ids.length > 0) {
    gridRef.value?.removeItems(ids);
  }
}

function logChangedItems() {
  // eslint-disable-next-line no-console
  console.log('changed items', gridRef.value?.getChangedItems());
}
</script>

<template>
  <p>ref(gridRef)로 core DaraGrid의 public 메서드를 그대로 호출하는 예제.</p>
  <div class="toolbar">
    <button type="button" @click="addRow">행 추가 (addItems)</button>
    <button type="button" @click="removeChecked">체크된 행 삭제 (removeItems)</button>
    <button type="button" @click="logChangedItems">변경된 행 콘솔 출력 (getChangedItems)</button>
  </div>
  <DaraGrid
    ref="gridRef"
    :fields="fields"
    :items="items"
    :editable="true"
    :aside="{ rowCheckbox: { enabled: true } }"
    :height="280"
  />
</template>

<style scoped>
.toolbar {
  margin-bottom: 8px;
}
.toolbar button {
  margin-right: 6px;
}
</style>
