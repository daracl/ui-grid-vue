import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';

import { DaraGrid, setDefaultOptions } from '../src';

// 전역 기본 옵션은 모듈 상태로 누적되므로 다른 테스트에 영향이 없도록 별도 파일로 분리한다.
const fields = [
  { name: 'name', label: '이름', width: 120 },
  { name: 'age', label: '나이', width: 80 },
];

const rows = [
  { name: '홍길동', age: 30 },
  { name: '김철수', age: 40 },
];

describe('setDefaultOptions', () => {
  it('전역 기본 옵션이 이후 생성되는 grid에 적용되고, prop 옵션과 깊은 병합된다', () => {
    setDefaultOptions({ body: { row: { height: 50 } } });

    const wrapper = mount(DaraGrid, {
      props: { fields, items: rows, body: { rowMove: { enabled: true } } },
      attachTo: document.body,
    });

    const options = (wrapper.vm as any).getOptions();
    expect(options.body.row.height).toBe(50);
    expect(options.body.rowMove.enabled).toBe(true);

    wrapper.unmount();
  });
});
