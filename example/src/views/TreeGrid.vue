<script setup lang="ts">
import { ref } from 'vue';
import { DaraGrid } from '@daracl/grid-vue';
import type { DaraGridInstance } from '@daracl/grid-vue';
import { TREE_CHILD_DATA, TREE_CHILD_FIELDS } from '../sampleData';

// uitest/tree.html 대응: children 구조 tree 데이터 + expandAll/collapseAll instance API
const gridRef = ref<DaraGridInstance | null>(null);
</script>

<template>
  <p>uitest/tree.html 대응. children 구조 tree 데이터, defineExpose된 expandAll/collapseAll 확인.</p>
  <div class="toolbar">
    <button type="button" @click="gridRef?.expandAll()">전체열기</button>
    <button type="button" @click="gridRef?.collapseAll()">전체닫기</button>
  </div>
  <DaraGrid
    ref="gridRef"
    :fields="TREE_CHILD_FIELDS"
    :items="TREE_CHILD_DATA"
    :height="260"
    selection-mode="cell"
    :tree="{ expandDepth: 0, defaultExpandedIds: ['1'] }"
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
