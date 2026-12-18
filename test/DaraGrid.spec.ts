import { mount } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import { nextTick, reactive } from 'vue';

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

  it('cell-dbl-click 이벤트가 core body.cellDblClick 콜백을 통해 emit된다', async () => {
    const userDblClick = vi.fn();
    const wrapper = mount(DaraGrid, {
      props: { fields, items: rows, body: { cellDblClick: userDblClick } },
      attachTo: document.body,
    });

    const instance = (wrapper.vm as any).gridInstance;
    const opts = instance.getOptions();

    opts.body.cellDblClick({ r: 0, c: 0, rowIndex: 0, field: fields[0], item: rows[0] });
    await nextTick();

    expect(userDblClick).toHaveBeenCalledTimes(1);
    expect(wrapper.emitted('cell-dbl-click')).toBeTruthy();
    expect(wrapper.emitted('cell-dbl-click')![0][0]).toMatchObject({ rowIndex: 0 });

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

    it('fixedLeftIndex/fixedRightIndex/enabledWidthFixed 등이 core 옵션으로 전달되고, 변경 시 재생성한다', async () => {
      // fixedLeftIndex가 전체 컬럼 수만큼 지정되면(중앙에 스크롤 컬럼이 남지 않는 경우) core
      // BodyRenderer가 처리하지 못하는 별개의 core 이슈가 있어, 그 경계 조건은 피하고 3개 컬럼 중
      // 일부만 고정하는 구성으로 테스트한다.
      const threeFields = [...fields, { name: 'email', label: '이메일', width: 150 }];
      const wrapper = await mountAndSettle({
        fields: threeFields,
        items: rows,
        fixedLeftIndex: 1,
        fixedRightIndex: 0,
        enabledWidthFixed: true,
        windowResizeDelay: 100,
        useDefaultFormatter: false,
        enabledTooltip: true,
        addLimitRow: 10,
      });
      const before = instanceOf(wrapper);

      const opts = before.getOptions();
      expect(opts.fixedLeftIndex).toBe(1);
      expect(opts.fixedRightIndex).toBe(0);
      expect(opts.enabledWidthFixed).toBe(true);
      expect(opts.windowResizeDelay).toBe(100);
      expect(opts.useDefaultFormatter).toBe(false);
      expect(opts.enabledTooltip).toBe(true);
      expect(opts.addLimitRow).toBe(10);

      await wrapper.setProps({ fixedLeftIndex: 2 });
      await nextTick();

      expect(instanceOf(wrapper)).not.toBe(before);
      expect(instanceOf(wrapper).getOptions().fixedLeftIndex).toBe(2);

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

  it('renderer 에 switch 를 지정하면 보기 전용 switch 로 그리고 editable 이어도 값이 바뀌지 않는다', () => {
    // jsdom 은 레이아웃이 없어 첫 행·앞쪽 컬럼만 그려지므로 switch 를 첫 컬럼에 둔다
    const wrapper = mount(DaraGrid, {
      props: {
        editable: true,
        fields: [
          { name: 'view', label: '보기', width: 100, renderer: { type: 'switch', trueValue: 'Y', falseValue: 'N', showLabel: true } },
          { name: 'name', label: '이름', width: 120 },
        ],
        items: [
          { name: '홍길동', view: 'Y' },
          { name: '김철수', view: 'N' },
        ],
      },
      attachTo: document.body,
    });
    const slider = (wrapper.element as HTMLElement).querySelector<HTMLElement>('.dg-body td:not(.dg-aside) .dg-slider')!;

    expect(slider.classList.contains('dg-readonly')).toBe(true);
    expect(slider.classList.contains('dg-checked')).toBe(true);
    expect(slider.textContent).toBe('Y');

    slider.click();

    expect(slider.classList.contains('dg-checked')).toBe(true);
    expect((wrapper.vm as any).getItems().map((item: any) => item.view)).toEqual(['Y', 'N']);

    wrapper.unmount();
  });

  it('body.rowMove 의 draggable·allowChangeParent 는 코어 옵션으로 그대로 전달된다', () => {
    const draggable = vi.fn(() => true);
    const wrapper = mount(DaraGrid, {
      props: {
        fields: [{ name: 'name', label: '이름', width: 200, renderer: { type: 'tree' } }],
        items: [{ id: 'a', name: 'A', children: [{ id: 'a1', name: 'A1' }] }],
        tree: { expandDepth: 2 },
        body: { rowMove: { enabled: true, dragHandle: 'name', allowChangeParent: true, draggable } },
      },
      attachTo: document.body,
    });
    const rowMove = (wrapper.vm as any).getOptions().body.rowMove;

    expect(rowMove.allowChangeParent).toBe(true);
    expect(rowMove.draggable).toBe(draggable);
    // 래퍼가 감싼 콜백은 emit 으로 이어진다
    rowMove.dragEnd({ moveItems: [], dropItemIdx: 0, position: 'inside' });
    expect(wrapper.emitted('row-move-drag-end')![0]).toEqual([{ moveItems: [], dropItemIdx: 0, position: 'inside' }]);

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
  describe('theme', () => {
    // 그리드별 테마는 .daracl-grid 루트의 data-daracl-theme 속성으로 적용된다. 없으면 상위 요소의 속성을 따른다.
    const themeClasses = (wrapper: any): string[] => {
      const el = wrapper.element as HTMLElement;
      const root = el.classList.contains('daracl-grid') ? el : el.querySelector('.daracl-grid');
      const theme = root?.getAttribute('data-daracl-theme');
      return theme ? [theme] : [];
    };

    it('theme 를 지정하지 않으면 테마 클래스를 붙이지 않는다(data-daracl-theme 를 따른다)', () => {
      const wrapper = mount(DaraGrid, { props: { fields, items: rows }, attachTo: document.body });

      expect(themeClasses(wrapper)).toEqual([]);

      wrapper.unmount();
    });

    it('theme prop 을 지정하면 고정하고, 바꾸면 반영하고, undefined 로 되돌리면 해제한다(재생성 없이)', async () => {
      const wrapper = mount(DaraGrid, { props: { fields, items: rows, theme: 'dark' }, attachTo: document.body });
      const instance = (wrapper.vm as any).gridInstance;

      expect(themeClasses(wrapper)).toEqual(['dark']);

      await wrapper.setProps({ theme: 'light' });
      expect(themeClasses(wrapper)).toEqual(['light']);

      await wrapper.setProps({ theme: undefined });
      expect(themeClasses(wrapper)).toEqual([]);
      expect((wrapper.vm as any).gridInstance).toBe(instance);

      wrapper.unmount();
    });

    it('setTheme() 를 인자 없이 호출하면 그리드별 테마 지정을 해제한다', () => {
      const wrapper = mount(DaraGrid, { props: { fields, items: rows }, attachTo: document.body });
      const vm = wrapper.vm as any;

      vm.setTheme('dark');
      expect(themeClasses(wrapper)).toEqual(['dark']);

      vm.setTheme();
      expect(themeClasses(wrapper)).toEqual([]);

      wrapper.unmount();
    });
  });
});
