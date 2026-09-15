import { mount } from '@vue/test-utils';
import { nextTick, reactive } from 'vue';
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

  describe('구조 옵션 변경 시 재생성 여부', () => {
    /** mount 직후 requestAnimationFrame 에서 컨테이너 너비가 달라졌으면 재생성될 수 있으므로, 그 이후 인스턴스로 비교한다 */
    async function mountAndSettle(props: any) {
      const wrapper = mount(DaraGrid, { props, attachTo: document.body });
      await new Promise((resolve) => requestAnimationFrame(() => resolve(null)));
      await nextTick();
      return wrapper;
    }

    const instanceOf = (wrapper: any) => wrapper.vm.gridInstance;

    it('내용이 같은 새 객체(인라인 객체)로 바뀌면 재생성하지 않고 items는 setItems로 반영한다', async () => {
      const wrapper = await mountAndSettle({ fields, items: rows, header: { height: 40 }, scroll: { horizontal: { enabled: false } } });
      const before = instanceOf(wrapper);

      await wrapper.setProps({
        fields: fields.map((field) => ({ ...field })),
        items: [...rows, { name: '이영희', age: 25 }],
        header: { height: 40 },
        scroll: { horizontal: { enabled: false } },
      });
      await nextTick();

      expect(instanceOf(wrapper)).toBe(before);
      expect((wrapper.vm as any).getItems()).toHaveLength(3);

      wrapper.unmount();
    });

    it('옵션 내용이 바뀌면 재생성한다', async () => {
      const wrapper = await mountAndSettle({ fields, items: rows, header: { height: 40 } });
      const before = instanceOf(wrapper);

      await wrapper.setProps({ header: { height: 50 } });
      await nextTick();

      expect(instanceOf(wrapper)).not.toBe(before);

      wrapper.unmount();
    });

    it('fields 내용이 바뀌면 재생성한다', async () => {
      const wrapper = await mountAndSettle({ fields, items: rows });
      const before = instanceOf(wrapper);

      await wrapper.setProps({ fields: [...fields, { name: 'email', label: '이메일', width: 150 }] });
      await nextTick();

      expect(instanceOf(wrapper)).not.toBe(before);

      wrapper.unmount();
    });

    it('콜백 함수는 참조로 비교한다(같은 함수면 유지, 새 함수면 재생성)', async () => {
      const cellClick = () => undefined;
      const wrapper = await mountAndSettle({ fields, items: rows, body: { cellClick } });
      const before = instanceOf(wrapper);

      await wrapper.setProps({ body: { cellClick } });
      await nextTick();
      expect(instanceOf(wrapper)).toBe(before);

      await wrapper.setProps({ body: { cellClick: () => undefined } });
      await nextTick();
      expect(instanceOf(wrapper)).not.toBe(before);

      wrapper.unmount();
    });

    it('reactive 옵션 객체 내부 값을 직접 바꿔도 변경을 감지해 재생성한다', async () => {
      const header = reactive({ height: 40 });
      const wrapper = await mountAndSettle({ fields, items: rows, header });
      const before = instanceOf(wrapper);

      header.height = 50;
      await nextTick();

      expect(instanceOf(wrapper)).not.toBe(before);

      wrapper.unmount();
    });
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
