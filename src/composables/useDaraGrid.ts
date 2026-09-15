import type { DaraGrid as CoreDaraGrid } from '@daracl/grid';
import { computed, shallowRef, watch } from 'vue';

import { INSTANCE_METHOD_NAMES } from '../instanceMethods';
import type { DaraGridInstance, UseDaraGridReturn } from '../types';

/**
 * `<DaraGrid>` template ref와 인스턴스 메서드를 묶어 제공하는 composable.
 *
 * @example
 * const { gridRef, isReady, getCheckedItems, onReady } = useDaraGrid();
 * onReady((grid) => grid.expandAll());
 * // <DaraGrid ref="gridRef" ... />
 */
export function useDaraGrid(): UseDaraGridReturn {
  const gridRef = shallowRef<DaraGridInstance | null>(null);

  // defineExpose의 gridInstance(shallowRef)는 공개 프록시에서 unwrap되며 읽는 시점에 반응형으로 추적된다.
  const instance = computed<CoreDaraGrid | null>(() => gridRef.value?.gridInstance ?? null);
  const isReady = computed(() => instance.value !== null);

  function onReady(callback: (grid: CoreDaraGrid) => void) {
    return watch(
      instance,
      (grid) => {
        if (grid) callback(grid);
      },
      { immediate: true },
    );
  }

  const methods: Record<string, (...args: unknown[]) => unknown> = {};
  for (const name of INSTANCE_METHOD_NAMES) {
    methods[name] = (...args: unknown[]) =>
      (gridRef.value?.[name] as ((...params: unknown[]) => unknown) | undefined)?.(...args);
  }

  // 메서드는 INSTANCE_METHOD_NAMES(DaraGridInstance 키로 검증됨)로 동적 생성하므로 반환 타입은 단언한다.
  return { gridRef, instance, isReady, onReady, ...methods } as unknown as UseDaraGridReturn;
}
