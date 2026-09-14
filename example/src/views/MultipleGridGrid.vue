<script setup lang="ts">
import { DaraGrid } from '@daracl/grid-vue';
import { EMPLOYEE_DATA, EMPLOYEE_FIELDS } from '../sampleData';

// uitest/multipleGrid.html 대응: 한 페이지에 여러 <DaraGrid> 인스턴스를 동시에 마운트
</script>

<template>
  <p>uitest/multipleGrid.html 대응. 같은 페이지에 3개의 독립된 DaraGrid 인스턴스를 마운트한다.</p>
  <div class="grid-row">
    <DaraGrid :fields="EMPLOYEE_FIELDS" :items="EMPLOYEE_DATA" :height="200" />
    <DaraGrid :fields="EMPLOYEE_FIELDS" :items="EMPLOYEE_DATA" :height="200" body-style="striped" theme="dark" />
    <DaraGrid :fields="EMPLOYEE_FIELDS" :items="EMPLOYEE_DATA" :height="200" selection-mode="multiRow" />
  </div>
</template>

<style scoped>
.grid-row > * {
  margin-bottom: 12px;
}
</style>
