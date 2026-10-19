<script setup lang="ts">
import { DaraGrid } from '@daracl/grid-vue';
import { TREE_FLAT_DATA, TREE_FLAT_FIELDS } from '../sampleData';

// uitest/treeFlatData.html 대응: tree.isFlatData: true (id/pid 평면 데이터 -> 트리 변환)
</script>

<template>
  <p>uitest/treeFlatData.html 대응. flat(id/pid) 데이터를 tree.isFlatData로 트리 변환.</p>
  <DaraGrid
    :fields="TREE_FLAT_FIELDS"
    :items="TREE_FLAT_DATA"
    :height="300"
    selection-mode="cell"
    :tree="{ isFlatData: true, expandDepth: 2 }"
    :search="{ enabled: true, enabledColumnFix: true, mode: 'simple', width: 700, height: 250, onlyCloseButton: true }"
  />
</template>
