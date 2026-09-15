<script setup lang="ts">
import { ref } from 'vue';
import { DaraGrid, DaraGridColumn, useDaraGrid } from '@daracl/grid-vue';
import type { RowId } from '@daracl/grid-vue';

// Vue 연계 기능 데모: v-model:items / v-model:checked-ids, <DaraGridColumn>, useDaraGrid, before/after/empty 슬롯, ready 이벤트
interface Row {
  id: string;
  name: string;
  age: number;
  team: string;
}

const items = ref<Row[]>([
  { id: 'r1', name: '홍길동', age: 30, team: '개발' },
  { id: 'r2', name: '김철수', age: 40, team: '기획' },
  { id: 'r3', name: '이영희', age: 25, team: '디자인' },
]);
const checkedIds = ref<RowId[]>(['r1']);
const showTeam = ref(true);
const readyCount = ref(0);
let seq = 4;

const { gridRef, isReady, addItems, removeItems, onReady } = useDaraGrid();

// 최초 생성과 구조 변경(컬럼 추가/제거 등)으로 재생성될 때마다 호출된다.
onReady(() => {
  readyCount.value += 1;
});

function addRow() {
  addItems([{ id: `r${seq}`, name: `신규${seq}`, age: 20 + seq, team: '개발' }]);
  seq += 1;
}

function pushRow() {
  items.value.push({ id: `r${seq}`, name: `push${seq}`, age: 20 + seq, team: '기획' });
  seq += 1;
}

function removeChecked() {
  if (checkedIds.value.length > 0) {
    removeItems([...checkedIds.value]);
  }
}
</script>

<template>
  <p>
    Vue 연계 기능 데모. 셀을 편집하거나 체크박스를 클릭하면 아래 v-model 값이 바뀌고, 버튼으로 부모 상태를 바꾸면
    grid에 반영된다. 팀 컬럼 토글은 &lt;DaraGridColumn v-if&gt;로 컬럼 구조를 바꾼다(재생성 → ready 횟수 증가).
  </p>

  <DaraGrid
    ref="gridRef"
    v-model:items="items"
    v-model:checked-ids="checkedIds"
    row-id-field="id"
    :editable="true"
    selection-mode="multiRow"
    :aside="{ lineNumber: { enabled: true }, rowCheckbox: { enabled: true } }"
    :height="260"
  >
    <template #before>
      <div class="toolbar">
        <button type="button" :disabled="!isReady" @click="addRow">행 추가 (addItems)</button>
        <button type="button" @click="pushRow">items.push</button>
        <button type="button" @click="removeChecked">체크 행 삭제 (removeItems)</button>
        <button type="button" @click="checkedIds = ['r2']">r2만 체크 (v-model)</button>
        <button type="button" @click="checkedIds = []">체크 해제 (v-model)</button>
        <button type="button" @click="showTeam = !showTeam">팀 컬럼 {{ showTeam ? '숨기기' : '보이기' }}</button>
        <button type="button" @click="items = []">전체 비우기</button>
        <span class="ready">ready: {{ readyCount }}회</span>
      </div>
    </template>

    <DaraGridColumn name="name" label="이름" :width="120" sort edit-renderer="text" />
    <DaraGridColumn name="info" label="정보">
      <DaraGridColumn name="age" label="나이" :width="80" align="right" sort edit-renderer="number" />
      <DaraGridColumn v-if="showTeam" name="team" label="팀" :width="100" edit-renderer="text" />
    </DaraGridColumn>

    <template #empty>
      <span class="empty">데이터가 없습니다. '행 추가'를 눌러 보세요.</span>
    </template>

    <template #after>
      <pre class="state">checkedIds: {{ JSON.stringify(checkedIds) }}
items: {{ JSON.stringify(items, null, 1) }}</pre>
    </template>
  </DaraGrid>
</template>

<style scoped>
.toolbar {
  margin-bottom: 8px;
}
.toolbar button {
  margin-right: 6px;
}
.ready {
  margin-left: 8px;
  color: #666;
}
.empty {
  padding: 8px 16px;
  background: #f5f5f5;
  border-radius: 4px;
  color: #555;
}
.state {
  max-height: 200px;
  overflow: auto;
  padding: 8px;
  background: #fafafa;
  border: 1px solid #eee;
  font-size: 12px;
}
</style>
