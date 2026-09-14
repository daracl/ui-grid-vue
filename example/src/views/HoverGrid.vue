<script setup lang="ts">
import { ref } from 'vue';
import { DaraGrid } from '@daracl/grid-vue';
import type { GridFieldOption, HoverMode } from '@daracl/grid-vue';
import { EMPLOYEE_DATA, EMPLOYEE_FIELDS } from '../sampleData';

// uitest/hover.html 대응: hoverMode를 Vue 쪽 상태로 바꿔서 props reactive 반영 확인 (core setter 없어 재생성됨)
const fields: GridFieldOption[] = EMPLOYEE_FIELDS;
const hoverMode = ref<HoverMode>('cell');
</script>

<template>
  <p>uitest/hover.html 대응. hoverMode 변경 시 core에 런타임 setter가 없어 grid-vue가 destroy 후 재생성한다.</p>
  <div class="toolbar">
    <label v-for="mode in ['cell', 'row', 'none'] as HoverMode[]" :key="mode">
      <input type="radio" :value="mode" v-model="hoverMode" /> {{ mode }}
    </label>
  </div>
  <DaraGrid :fields="fields" :items="EMPLOYEE_DATA" :hover-mode="hoverMode" :height="300" />
</template>

<style scoped>
.toolbar {
  margin-bottom: 8px;
}
.toolbar label {
  margin-right: 12px;
}
</style>
