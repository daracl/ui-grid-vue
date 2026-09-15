<script setup lang="ts">
/**
 * 선언형 컬럼 정의 컴포넌트.
 *
 * `<DaraGrid>`의 default 슬롯 안에서 사용하며, 화면에는 아무것도 그리지 않고(숨김 영역)
 * props를 core field 정의로 변환해 상위 DaraGrid에 등록만 한다.
 * `<DaraGridColumn>` 안에 다시 `<DaraGridColumn>`을 넣으면 헤더 그룹(children)이 된다.
 */
import { inject, onBeforeUnmount, onMounted, provide, ref, shallowReactive } from 'vue';

import { COLUMN_REGISTRY_KEY, createColumnRegistry, type ColumnNode } from '../columns';
import type { DaraGridColumnProps, GridFieldOption } from '../types';

defineOptions({ name: 'DaraGridColumn' });

const props = withDefaults(defineProps<DaraGridColumnProps>(), {
  // boolean prop은 미지정 시 false로 캐스팅되어 core/전역 기본값을 덮어쓰므로 undefined를 유지한다.
  sort: undefined,
  editable: undefined,
  hidden: undefined,
});

/** field 정의로 옮기는 개별 prop 목록 */
const FIELD_PROP_KEYS = [
  'label',
  'width',
  'align',
  'sort',
  'editable',
  'hidden',
  'renderer',
  'editRenderer',
  'headerHelp',
  'tooltip',
  'displayFormat',
  'defaultValue',
  'cellClassName',
  'whiteSpace',
  'getValue',
] as const satisfies readonly (keyof DaraGridColumnProps)[];

const parentRegistry = inject(COLUMN_REGISTRY_KEY, null);
if (!parentRegistry) {
  // eslint-disable-next-line no-console
  console.warn('[DaraGridColumn] <DaraGrid> 또는 <DaraGridColumn> 안에서 사용해야 합니다.');
}

const children = shallowReactive<ColumnNode[]>([]);
provide(COLUMN_REGISTRY_KEY, createColumnRegistry(children));

const el = ref<HTMLElement | null>(null);

function getField(): GridFieldOption {
  const field: Record<string, unknown> = { ...(props.field ?? {}) };

  for (const key of FIELD_PROP_KEYS) {
    if (props[key] !== undefined) field[key] = props[key];
  }
  field.name = props.name;

  return field as GridFieldOption;
}

const node: ColumnNode = { getElement: () => el.value, getField, children };

// 하위 컬럼의 onMounted가 먼저 실행되므로, 상위 DaraGrid의 onMounted(grid 생성) 시점에는 모든 컬럼이 등록되어 있다.
onMounted(() => parentRegistry?.register(node));
onBeforeUnmount(() => parentRegistry?.unregister(node));
</script>

<template>
  <div ref="el" class="dara-grid-vue-column"><slot /></div>
</template>
