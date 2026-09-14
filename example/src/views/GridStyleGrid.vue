<script setup lang="ts">
import { ref } from 'vue';
import { DaraGrid } from '@daracl/grid-vue';
import type { GridFieldOption, BodyStyle } from '@daracl/grid-vue';
import { EMPLOYEE_DATA, EMPLOYEE_FIELDS } from '../sampleData';

// uitest/gridStyle.html 대응: bodyStyle(style) 전체 옵션 스위칭 (core setStyle() 런타임 반영)
const fields: GridFieldOption[] = EMPLOYEE_FIELDS;
const styles: BodyStyle[] = ['default', 'striped', 'borderless', 'rows', 'stripedRows', 'cells', 'stripedCells'];
const bodyStyle = ref<BodyStyle>('default');
</script>

<template>
  <p>uitest/gridStyle.html 대응. bodyStyle 변경 시 core의 setStyle()로 무중단 반영된다.</p>
  <div class="toolbar">
    <label v-for="s in styles" :key="s">
      <input type="radio" :value="s" v-model="bodyStyle" /> {{ s }}
    </label>
  </div>
  <DaraGrid :fields="fields" :items="EMPLOYEE_DATA" :body-style="bodyStyle" :height="300" />
</template>

<style scoped>
.toolbar {
  margin-bottom: 8px;
}
.toolbar label {
  margin-right: 10px;
}
</style>
