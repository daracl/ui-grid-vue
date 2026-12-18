<script setup lang="ts">
import type { RowMoveEventParams } from '@daracl/grid-vue';
import { DaraGrid } from '@daracl/grid-vue';
import { ref } from 'vue';
import { TREE_CHILD_DATA, TREE_CHILD_FIELDS } from '../sampleData';

// uitest/moveRowTree.html 대응: 트리 행 이동. 노드는 자손과 함께 옮겨지고,
// allowChangeParent 가 true 이면 행 가운데에 놓아 다른 부모의 자식으로 넣을 수 있다.
const allowChangeParent = ref(true);
const log = ref<string[]>([]);

// 그리드가 행 데이터에 내부 필드를 붙이므로 그리드마다 복사본을 준다
const items = JSON.parse(JSON.stringify(TREE_CHILD_DATA));

function onDrop(params: RowMoveEventParams) {
  const names = params.moveItems.map((item) => item.name).join(', ');
  log.value.unshift(`drop: [${names}] → ${params.dropItemIdx}번째 행 ${params.position}`);
  log.value.length = Math.min(log.value.length, 5);
}
</script>

<template>
  <p>
    uitest/moveRowTree.html 대응. name 컬럼을 잡아 옮긴다. 폴더는 하위 항목과 함께 옮겨지고,
    자기 하위로는 놓을 수 없다. 최상위 행(루트)은 draggable 로 막아 두었다.
  </p>
  <label>
    <input v-model="allowChangeParent" type="checkbox">
    allowChangeParent (다른 부모로 이동 · 행 가운데에 놓으면 그 행의 자식이 된다)
  </label>
  <ul>
    <li v-for="(l, i) in log" :key="i">{{ l }}</li>
  </ul>
  <DaraGrid
    :key="String(allowChangeParent)"
    :fields="TREE_CHILD_FIELDS"
    :items="items"
    :height="300"
    selection-mode="row"
    :tree="{ expandDepth: 3 }"
    :aside="{ lineNumber: { enabled: true } }"
    :body="{
      rowMove: {
        enabled: true,
        dragHandle: 'name',
        allowChangeParent,
        draggable: (item: any) => item.id !== '1',
      },
    }"
    @row-move-drop="onDrop"
  />
</template>
