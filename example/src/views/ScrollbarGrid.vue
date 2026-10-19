<script setup lang="ts">
import { ref } from 'vue';
import { DaraGrid } from '@daracl/grid-vue';
import type { GridFieldOption } from '@daracl/grid-vue';
import { EMPLOYEE_DATA, EMPLOYEE_FIELDS } from '../sampleData';

// uitest/scrollbar.html 대응: scroll.vertical/horizontal.enabled 토글
const fields: GridFieldOption[] = EMPLOYEE_FIELDS;
const items = Array.from({ length: 30 }, (_, i) => ({ ...EMPLOYEE_DATA[i % EMPLOYEE_DATA.length], name: `row-${i + 1}` }));
const verticalEnabled = ref(true);
const horizontalEnabled = ref(false);
</script>

<template>
  <p>uitest/scrollbar.html 대응. scroll.vertical/horizontal.enabled을 Vue 상태로 토글(재생성 반영).</p>
  <div class="toolbar">
    <label><input type="checkbox" v-model="verticalEnabled" /> vertical</label>
    <label><input type="checkbox" v-model="horizontalEnabled" /> horizontal</label>
  </div>
  <DaraGrid
    :fields="fields"
    :items="items"
    :height="260"
    :scroll="{ vertical: { enabled: verticalEnabled }, horizontal: { enabled: horizontalEnabled } }"
  />
</template>

<style scoped>
.toolbar {
  margin-bottom: 8px;
}
.toolbar label {
  margin-right: 12px;
}
</style>
