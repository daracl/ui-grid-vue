<script setup lang="ts">
import { ref } from 'vue';
import { DaraGrid } from '@daracl/grid-vue';
import type { GridFieldOption, DaraGridInstance } from '@daracl/grid-vue';

const fields: GridFieldOption[] = [
  { name: 'name', label: '이름', width: 120 },
  { name: 'age', label: '나이', width: 80, align: 'right' },
  { name: 'city', label: '도시', width: 120 },
];

const items = [
  { name: '홍길동', age: 30, city: '서울' },
  { name: '김철수', age: 40, city: '부산' },
  { name: '이영희', age: 25, city: '대구' },
  { name: '박민수', age: 35, city: '인천' },
];

const gridRef = ref<DaraGridInstance | null>(null);
const selectedInfo = ref<string>('-');

function showSelection() {
  const rows = gridRef.value?.getSelectedRows();
  selectedInfo.value = JSON.stringify(rows ?? []);
}
</script>

<template>
  <p>selectionMode="multiRow" 예제. 행을 여러 개 선택하고 버튼을 눌러 getSelectedRows() 결과를 확인한다.</p>
  <button type="button" @click="showSelection">선택된 행 조회</button>
  <p>결과: <code>{{ selectedInfo }}</code></p>
  <DaraGrid ref="gridRef" :fields="fields" :items="items" selection-mode="multiRow" :height="280" />
</template>
