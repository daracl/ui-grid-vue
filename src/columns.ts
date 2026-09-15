/**
 * `<DaraGridColumn>` 선언형 컬럼을 fields 배열로 조립하기 위한 등록 구조.
 *
 * DaraGrid와 DaraGridColumn(헤더 그룹)은 각각 registry를 provide하고, 하위 컬럼은
 * mount 시점에 가장 가까운 상위 registry에 등록된다. 컬럼 순서는 등록 순서가 아니라
 * DOM 순서로 결정한다(v-if/v-for로 중간 컬럼이 추가·재정렬되어도 템플릿 순서를 유지하기 위함).
 */
import type { InjectionKey } from 'vue';

import type { GridFieldOption } from './types';

export interface ColumnNode {
  /** DOM 순서 판별용 엘리먼트 */
  getElement(): HTMLElement | null;
  /** 하위 컬럼을 제외한 필드 정의 */
  getField(): GridFieldOption;
  /** 하위 컬럼(헤더 그룹) */
  children: ColumnNode[];
}

export interface ColumnRegistry {
  register(node: ColumnNode): void;
  unregister(node: ColumnNode): void;
}

export const COLUMN_REGISTRY_KEY: InjectionKey<ColumnRegistry> = Symbol('DaraGridColumnRegistry');

/** @param nodes 등록 대상 배열(반응형 배열을 넘겨야 컬럼 추가/제거가 추적된다) */
export function createColumnRegistry(nodes: ColumnNode[]): ColumnRegistry {
  return {
    register(node) {
      if (!nodes.includes(node)) nodes.push(node);
    },
    unregister(node) {
      const idx = nodes.indexOf(node);
      if (idx > -1) nodes.splice(idx, 1);
    },
  };
}

function compareDomOrder(a: ColumnNode, b: ColumnNode): number {
  const elA = a.getElement();
  const elB = b.getElement();
  if (!elA || !elB || elA === elB) return 0;

  return elA.compareDocumentPosition(elB) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
}

export function buildColumnFields(nodes: ColumnNode[]): GridFieldOption[] {
  return [...nodes].sort(compareDomOrder).map((node) => {
    const field = node.getField();
    return node.children.length > 0 ? { ...field, children: buildColumnFields(node.children) } : field;
  });
}
