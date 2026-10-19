<script setup lang="ts">
import { DaraGrid } from '@daracl/grid-vue';
import type { GridFieldOption } from '@daracl/grid-vue';
import { EMPLOYEE_DATA, EMPLOYEE_FIELDS } from '../sampleData';

// uitest/search.html 대응: search 옵션(그리드 내장 검색 레이어)
const fields: GridFieldOption[] = EMPLOYEE_FIELDS;
</script>

<template>
  <p>uitest/search.html 대응. Ctrl+F(또는 검색 아이콘)로 그리드 내장 검색 레이어를 연다.</p>
  <DaraGrid
    :fields="fields"
    :items="EMPLOYEE_DATA"
    :height="300"
    body-style="striped"
    selection-mode="multiCell"
    :search="{
      enabled: true,
      hideNonMatched: true,
      enabledColumnFix: true,
      mode: 'simple',
      width: 700,
      height: 250,
      onlyCloseButton: true,
      useRememberValue: true,
    }"
  />
</template>
