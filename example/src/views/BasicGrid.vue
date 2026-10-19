<script setup lang="ts">
import { DaraGrid } from '@daracl/grid-vue';
import type { GridFieldOption } from '@daracl/grid-vue';

const fields: GridFieldOption[] = [
  { name: 'name', label: '이름', width: 120, sort: true },
  { name: 'age', label: '나이', width: 80, align: 'right', sort: true },
  { name: 'email', label: '이메일', width: 200 },
  { name: 'city', label: '도시', width: 120 },
];

const items = [
  { name: '홍길동', age: 30, email: 'hong@example.com', city: '서울' },
  { name: '김철수', age: 40, email: 'kim@example.com', city: '부산' },
  { name: '이영희', age: 25, email: 'lee@example.com', city: '대구' },
  { name: '박민수', age: 35, email: 'park@example.com', city: '인천' },
];

function onCellClick(cellInfo: any) {
  // eslint-disable-next-line no-console
  console.log('cell-click', cellInfo);
}

function onCellDblClick(cellInfo: any) {
  // eslint-disable-next-line no-console
  console.log('cell-dbl-click', cellInfo);
}
</script>

<template>
  <p>props 기반 기본 사용 예제 (fields / items / cell-click · cell-dbl-click emit).</p>
  <DaraGrid
    :fields="fields"
    :items="items"
    :height="320"
    @cell-click="onCellClick"
    @cell-dbl-click="onCellDblClick"
  />
</template>
