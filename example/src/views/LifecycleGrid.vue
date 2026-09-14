<script setup lang="ts">
import { ref } from 'vue';
import { DaraGrid } from '@daracl/grid-vue';
import type { GridFieldOption, ThemeType, BodyStyle } from '@daracl/grid-vue';

const fields: GridFieldOption[] = [
  { name: 'name', label: '이름', width: 120 },
  { name: 'age', label: '나이', width: 80, align: 'right' },
];

const itemsA = [
  { name: '홍길동', age: 30 },
  { name: '김철수', age: 40 },
];
const itemsB = [
  { name: '이영희', age: 25 },
  { name: '박민수', age: 35 },
  { name: '최지우', age: 28 },
];

const mounted = ref(true);
const theme = ref<ThemeType>('light');
const bodyStyle = ref<BodyStyle>('default');
const useItemsA = ref(true);

const items = ref(itemsA);

function toggleMount() {
  mounted.value = !mounted.value;
}

function toggleTheme() {
  theme.value = theme.value === 'light' ? 'dark' : 'light';
}

function toggleStyle() {
  bodyStyle.value = bodyStyle.value === 'default' ? 'striped' : 'default';
}

function toggleItems() {
  useItemsA.value = !useItemsA.value;
  items.value = useItemsA.value ? itemsA : itemsB;
}
</script>

<template>
  <p>
    v-if로 mount/unmount를 반복(core destroy 확인), theme/style 전환(런타임 setter),
    items 전체 교체(setItems)를 검증하는 예제.
  </p>
  <div class="toolbar">
    <button type="button" @click="toggleMount">{{ mounted ? 'Unmount' : 'Mount' }}</button>
    <button type="button" @click="toggleTheme">테마 전환 (현재: {{ theme }})</button>
    <button type="button" @click="toggleStyle">스타일 전환 (현재: {{ bodyStyle }})</button>
    <button type="button" @click="toggleItems">데이터 전체 교체</button>
  </div>

  <DaraGrid v-if="mounted" :fields="fields" :items="items" :theme="theme" :body-style="bodyStyle" :height="240" />
  <p v-else>grid unmounted</p>
</template>

<style scoped>
.toolbar {
  margin-bottom: 8px;
}
.toolbar button {
  margin-right: 6px;
}
</style>
