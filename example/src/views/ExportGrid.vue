<script setup lang="ts">
import { ref } from 'vue';
import { DaraGrid, useDaraGrid } from '@daracl/grid-vue';
import type { GridFieldOption, SummaryItem, DeepPartial } from '@daracl/grid-vue';
import pdfFontUrl from '../../../node_modules/@daracl/grid/dist/assets/NotoSansKR-Regular.ttf?url';

const { gridRef, isReady, exportExcel, exportCsv, exportJson, exportPdf } = useDaraGrid();
const status = ref('');
const busy = ref(false);
const fields: GridFieldOption[] = [
  { name: 'region', label: '지역', width: 100 },
  { name: 'customer', label: '거래처', width: 150 },
  { name: 'product', label: '상품', width: 180 },
  { name: 'quantity', label: '수량', width: 100, renderer: 'number' },
  { name: 'amount', label: '매출액', width: 150, renderer: 'number' },
];
const products = [{ name: '콜롬비아 원두 1kg', price: 28000 }, { name: '제주 녹차 세트', price: 19000 }, { name: '코튼 타월 세트', price: 32000 }];
const items = Array.from({ length: 120 }, (_, index) => {
  const product = products[index % products.length];
  const quantity = 1 + index % 12;
  return { id: index + 1, region: ['서울', '부산', '대전'][Math.floor(index / 40)], customer: ['한빛유통', '새봄마켓', '다온스토어', '온누리상사'][index % 4], product: product.name, quantity, amount: quantity * product.price };
});
const summary: DeepPartial<SummaryItem>[] = [{ field: 'quantity', expression: 'sum' }, { field: 'amount', expression: 'sum' }];
const actions = { excel: exportExcel, csv: exportCsv, json: exportJson, pdf: exportPdf };
async function download(format: keyof typeof actions) {
  busy.value = true;
  status.value = '파일 생성 중…';
  try {
    await actions[format]();
    status.value = '다운로드 완료';
  } catch (error) {
    status.value = error instanceof Error ? error.message : String(error);
  } finally { busy.value = false; }
}
</script>

<template>
  <p>가상 매출 120건의 지역별 소계·총계를 확인하고 Vue composable로 파일을 내보냅니다.</p>
  <div class="export-actions">
    <button v-for="format in (['excel', 'csv', 'json', 'pdf'] as const)" :key="format" type="button" :disabled="!isReady || busy" @click="download(format)">{{ format.toUpperCase() }} 다운로드</button>
    <span role="status">{{ status }}</span>
  </div>
  <DaraGrid ref="gridRef" title="지역별 매출" row-id-field="id" :fields="fields" :items="items" :height="420" :pdf-font-url="pdfFontUrl" :grouping-fields="['region']" :group-summary-fields="summary" />
</template>

<style scoped>
.export-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-bottom: 12px; }
</style>
