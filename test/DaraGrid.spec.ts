import { mount } from '@vue/test-utils';
import { nextTick } from 'vue';
import { describe, expect, it } from 'vitest';

import { DaraGrid } from '../src';

const fields = [
  { name: 'name', label: '이름', width: 120 },
  { name: 'age', label: '나이', width: 80 },
];

const rows = [
  { name: '홍길동', age: 30 },
  { name: '김철수', age: 40 },
];

describe('DaraGrid.vue', () => {
  it('mount 시 grid DOM을 생성한다', () => {
    const wrapper = mount(DaraGrid, {
      props: { fields, items: rows },
      attachTo: document.body,
    });

    expect(wrapper.find('.dg-header').exists() || wrapper.find('[daracl-grid-id]').exists()).toBe(true);

    wrapper.unmount();
  });

  it('unmount 시 core grid instance를 destroy한다', () => {
    const wrapper = mount(DaraGrid, {
      props: { fields, items: rows },
      attachTo: document.body,
    });

    const instance = (wrapper.vm as any).gridInstance;
    expect(instance).toBeTruthy();

    const el = wrapper.element as HTMLElement;
    expect(el.hasAttribute('daracl-grid-id')).toBe(true);

    wrapper.unmount();

    expect(el.hasAttribute('daracl-grid-id')).toBe(false);
  });

  it('fields/items props가 core 옵션으로 전달된다', () => {
    const wrapper = mount(DaraGrid, {
      props: { fields, items: rows },
      attachTo: document.body,
    });

    const exposedItems = (wrapper.vm as any).getItems();
    expect(exposedItems).toHaveLength(2);
    expect(exposedItems[0].name).toBe('홍길동');

    wrapper.unmount();
  });

  it('cell-click 이벤트가 core body.cellClick 콜백을 통해 emit된다', async () => {
    const wrapper = mount(DaraGrid, {
      props: { fields, items: rows },
      attachTo: document.body,
    });

    const instance = (wrapper.vm as any).gridInstance;
    const opts = instance.getOptions();

    opts.body.cellClick({ r: 0, c: 0, rowIndex: 0, field: fields[0], item: rows[0] });
    await nextTick();

    expect(wrapper.emitted('cell-click')).toBeTruthy();
    expect(wrapper.emitted('cell-click')![0][0]).toMatchObject({ rowIndex: 0 });

    wrapper.unmount();
  });

  it('items prop 변경 시 setItems로 반영된다', async () => {
    const wrapper = mount(DaraGrid, {
      props: { fields, items: rows },
      attachTo: document.body,
    });

    await wrapper.setProps({ items: [...rows, { name: '이영희', age: 25 }] });
    await nextTick();

    const exposedItems = (wrapper.vm as any).getItems();
    expect(exposedItems).toHaveLength(3);

    wrapper.unmount();
  });

  it('defineExpose로 주요 인스턴스 메서드가 노출된다', () => {
    const wrapper = mount(DaraGrid, {
      props: { fields, items: rows },
      attachTo: document.body,
    });

    const vm = wrapper.vm as any;
    for (const method of ['setItems', 'getItems', 'getSelection', 'getSelectedRows', 'setTheme', 'search']) {
      expect(typeof vm[method]).toBe('function');
    }

    wrapper.unmount();
  });
});
