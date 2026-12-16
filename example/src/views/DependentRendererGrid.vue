<script setup lang="ts">
import type { GridFieldOption } from '@daracl/grid-vue';
import { DaraGrid } from '@daracl/grid-vue';

const items = [
  { id: 1, kind: 'number', value: '10' },
  { id: 2, kind: 'date', value: '2026-12-04' },
  { id: 3, kind: 'text', value: '문자 입력' },
];

const fields: GridFieldOption[] = [
  { name: 'kind', label: '종류', width: 160, editable: true, editRenderer: { type: 'text' } },
  {
    name: 'value',
    label: '값',
    width: 240,
    editable: true,
    editRenderer: {
      type: 'dependent',
      cases: [
        { condition: ({ item }) => item.kind === 'number', renderer: { type: 'number', required: true } },
        { condition: ({ item }) => item.kind === 'date', renderer: { type: 'date' } },
      ],
      fallback: { type: 'text' },
    },
  },
];
</script>

<template>
  <p>같은 행의 종류를 바꾸고 값을 편집하면 해당 조건의 편집기가 열립니다.</p>
  <DaraGrid :fields="fields" :items="items" :editable="true" :height="320" />
</template>
