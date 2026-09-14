<script setup lang="ts">
import { ref } from 'vue';
import { DaraGrid } from '@daracl/grid-vue';
import type { GridFieldOption } from '@daracl/grid-vue';
import { EMPLOYEE_DATA, EMPLOYEE_FIELDS } from '../sampleData';

// uitest/keydown.html 대응: body.keyNavHandler / pasteBefore / pasteAfter
const fields: GridFieldOption[] = EMPLOYEE_FIELDS;
const log = ref<string[]>([]);

function onPasteBefore(text: string) {
  log.value.unshift(`paste-before: ${text.slice(0, 30)}`);
}
function onPasteAfter(text: string) {
  log.value.unshift(`paste-after: ${text.slice(0, 30)}`);
}
</script>

<template>
  <p>uitest/keydown.html 대응. 방향키 이동(body.keyNavHandler는 core 콘솔 로그), 셀 복사/붙여넣기 시 paste-before/after emit 확인.</p>
  <ul>
    <li v-for="(l, i) in log" :key="i">{{ l }}</li>
  </ul>
  <DaraGrid
    :fields="fields"
    :items="EMPLOYEE_DATA"
    :height="280"
    body-style="striped"
    selection-mode="multiRow"
    :body="{
      keyNavHandler: (moveInfo: unknown) => console.log('keyNavHandler', moveInfo),
    }"
    @paste-before="onPasteBefore"
    @paste-after="onPasteAfter"
  />
</template>
