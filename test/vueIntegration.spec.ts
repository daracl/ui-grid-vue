import { mount } from '@vue/test-utils';
import { DaraGrid as CoreDaraGrid } from '@daracl/grid';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { defineComponent, h, KeepAlive, nextTick, ref } from 'vue';

import { DaraGrid, DaraGridColumn, DaraGridPlugin, INSTANCE_METHOD_NAMES, useDaraGrid } from '../src';

const fields = [
  { name: 'name', label: '이름', width: 120 },
  { name: 'age', label: '나이', width: 80 },
];

const createRows = () => [
  { id: 'a', name: '홍길동', age: 30 },
  { id: 'b', name: '김철수', age: 40 },
];

/** setTimeout(0)으로 예약된 상태 동기화 대기 */
const waitSync = () => new Promise((resolve) => setTimeout(resolve, 0));
const waitFrame = () => new Promise((resolve) => requestAnimationFrame(() => resolve(null)));

/** jsdom은 레이아웃이 없어 offsetWidth가 항상 0이므로 테스트에서만 값을 바꿔 본다. */
let mockedWidth = 0;
const originalOffsetWidth = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetWidth');
function mockOffsetWidth(width: number) {
  mockedWidth = width;
  Object.defineProperty(HTMLElement.prototype, 'offsetWidth', { configurable: true, get: () => mockedWidth });
}

afterEach(() => {
  if (originalOffsetWidth) Object.defineProperty(HTMLElement.prototype, 'offsetWidth', originalOffsetWidth);
  vi.restoreAllMocks();
  document.body.innerHTML = '';
});

describe('items 반영', () => {
  it('부모 ref 배열에 push하면 setItems로 반영된다', async () => {
    const items = ref(createRows());
    const Parent = defineComponent({ setup: () => () => h(DaraGrid, { fields, items: items.value }) });
    const wrapper = mount(Parent, { attachTo: document.body });
    const grid = wrapper.findComponent(DaraGrid);

    items.value.push({ id: 'c', name: '이영희', age: 25 });
    await nextTick();

    expect((grid.vm as any).getItems()).toHaveLength(3);
    wrapper.unmount();
  });
});

describe('v-model:items', () => {
  it('노출 메서드로 행을 추가하면 update:items를 emit하고, 돌려받은 배열로는 setItems를 다시 하지 않는다', async () => {
    const onUpdate = vi.fn();
    const wrapper = mount(DaraGrid, {
      props: { fields, items: createRows(), 'onUpdate:items': onUpdate },
      attachTo: document.body,
    });
    const vm = wrapper.vm as any;

    vm.addItems([{ id: 'c', name: '이영희', age: 25 }]);
    expect(onUpdate).toHaveBeenCalledTimes(1);
    const emitted = onUpdate.mock.calls[0][0];
    expect(emitted).toHaveLength(3);

    const setItemsSpy = vi.spyOn(vm.gridInstance, 'setItems');
    await wrapper.setProps({ items: emitted });
    await nextTick();
    expect(setItemsSpy).not.toHaveBeenCalled();

    wrapper.unmount();
  });

  it('grid 내부 값이 바뀐 뒤 DOM 이벤트가 발생하면 달라진 경우에만 emit한다', async () => {
    const onUpdate = vi.fn();
    const wrapper = mount(DaraGrid, {
      props: { fields, items: createRows(), rowIdField: 'id', 'onUpdate:items': onUpdate },
      attachTo: document.body,
    });
    const vm = wrapper.vm as any;

    // 값 변화 없는 클릭은 emit하지 않는다.
    wrapper.element.dispatchEvent(new Event('click', { bubbles: true }));
    await waitSync();
    expect(onUpdate).not.toHaveBeenCalled();

    // core 내부 행 객체를 직접 바꾼 뒤(편집 결과와 동일한 상태) focusout 발생
    vm.gridInstance.getItemById('a').name = '변경됨';
    wrapper.element.dispatchEvent(new Event('focusout', { bubbles: true }));
    await waitSync();

    expect(onUpdate).toHaveBeenCalledTimes(1);
    expect(onUpdate.mock.calls[0][0][0].name).toBe('변경됨');

    wrapper.unmount();
  });
});

describe('v-model:checked-ids', () => {
  const baseProps = {
    fields,
    rowIdField: 'id',
    selectionMode: 'multiRow' as const,
    aside: { rowCheckbox: { enabled: true } },
  };

  it('checkedIds prop이 grid 체크 상태에 반영된다', async () => {
    const wrapper = mount(DaraGrid, {
      props: { ...baseProps, items: createRows(), checkedIds: ['a'] },
      attachTo: document.body,
    });
    const vm = wrapper.vm as any;
    expect(vm.getCheckedIds()).toEqual(['a']);

    await wrapper.setProps({ checkedIds: ['b'] });
    expect(vm.getCheckedIds()).toEqual(['b']);

    await wrapper.setProps({ checkedIds: [] });
    expect(vm.getCheckedIds()).toEqual([]);

    wrapper.unmount();
  });

  it('grid에서 체크가 바뀌면 update:checkedIds를 emit한다', async () => {
    const onUpdate = vi.fn();
    const wrapper = mount(DaraGrid, {
      props: { ...baseProps, items: createRows(), 'onUpdate:checkedIds': onUpdate },
      attachTo: document.body,
    });
    const vm = wrapper.vm as any;

    vm.setCheckedItemByValue('id', ['a', 'b']);
    expect(onUpdate).toHaveBeenLastCalledWith(['a', 'b']);

    // core 원본을 직접 조작한 경우는 DOM 이벤트(click) 이후 동기화된다.
    vm.gridInstance.unCheckedItemByValue('id', ['a']);
    wrapper.element.dispatchEvent(new Event('click', { bubbles: true }));
    await waitSync();
    expect(onUpdate).toHaveBeenLastCalledWith(['b']);
    expect(onUpdate).toHaveBeenCalledTimes(2);

    wrapper.unmount();
  });
});

describe('ready / before-destroy', () => {
  it('생성·재생성·unmount 시점에 emit한다', async () => {
    const onReady = vi.fn();
    const onBeforeDestroy = vi.fn();
    const wrapper = mount(DaraGrid, {
      props: { fields, items: createRows(), onReady, onBeforeDestroy },
      attachTo: document.body,
    });
    const first = (wrapper.vm as any).gridInstance;

    // core 인스턴스 전체를 깊은 비교하지 않도록 참조로 확인한다.
    expect(onReady).toHaveBeenCalledTimes(1);
    expect(onReady.mock.calls[0][0]).toBe(first);

    await wrapper.setProps({ header: { height: 50 } });
    await nextTick();

    const second = (wrapper.vm as any).gridInstance;
    expect(second).not.toBe(first);
    expect(onBeforeDestroy).toHaveBeenCalledTimes(1);
    expect(onBeforeDestroy.mock.calls[0][0]).toBe(first);
    expect(onReady.mock.calls[1][0]).toBe(second);

    wrapper.unmount();
    expect(onBeforeDestroy).toHaveBeenCalledTimes(2);
    expect(onBeforeDestroy.mock.calls[1][0]).toBe(second);
  });
});

describe('mount 직후 재생성', () => {
  it('다음 프레임에 컨테이너 너비가 같으면 재생성하지 않는다', async () => {
    const wrapper = mount(DaraGrid, { props: { fields, items: createRows() }, attachTo: document.body });
    const before = (wrapper.vm as any).gridInstance;

    await waitFrame();
    expect((wrapper.vm as any).gridInstance).toBe(before);
    expect(wrapper.emitted('ready')).toHaveLength(1);

    wrapper.unmount();
  });

  it('다음 프레임에 컨테이너 너비가 달라졌으면 재생성한다', async () => {
    mockOffsetWidth(0);
    const wrapper = mount(DaraGrid, { props: { fields, items: createRows() }, attachTo: document.body });
    const before = (wrapper.vm as any).gridInstance;

    mockOffsetWidth(640);
    await waitFrame();
    expect((wrapper.vm as any).gridInstance).not.toBe(before);

    wrapper.unmount();
  });
});

describe('KeepAlive', () => {
  it('비활성화 시 레이어를 닫고, 숨김 상태에서 생성된 grid는 다시 보일 때 재생성한다', async () => {
    mockOffsetWidth(0);
    const show = ref(true);
    const Parent = defineComponent({
      setup: () => () => h(KeepAlive, null, [show.value ? h(DaraGrid, { key: 'grid', fields, items: createRows() }) : h('p', { key: 'empty' })]),
    });
    const wrapper = mount(Parent, { attachTo: document.body });
    await waitFrame();

    const gridVm = wrapper.findComponent(DaraGrid).vm as any;
    const before = gridVm.gridInstance;
    const hideLayerSpy = vi.spyOn(before, 'hideLayer');

    show.value = false;
    await nextTick();
    expect(hideLayerSpy).toHaveBeenCalled();

    mockOffsetWidth(800);
    show.value = true;
    await nextTick();
    expect(gridVm.gridInstance).not.toBe(before);

    wrapper.unmount();
  });
});

describe('<DaraGridColumn>', () => {
  it('선언형 컬럼으로 fields를 구성하고, 지정하지 않은 boolean prop은 전달하지 않는다', () => {
    const wrapper = mount(DaraGrid, {
      props: { items: createRows() },
      slots: {
        default: () => [
          h(DaraGridColumn, { name: 'name', label: '이름', width: 120 }),
          h(DaraGridColumn, { name: 'age', label: '나이', sort: true, field: { align: 'right' } }),
        ],
      },
      attachTo: document.body,
    });

    const opts = (wrapper.vm as any).gridInstance.getOptions();
    expect(opts.fields.map((f: any) => f.name)).toEqual(['name', 'age']);
    expect(opts.fields[1]).toMatchObject({ label: '나이', sort: true, align: 'right' });

    wrapper.unmount();
  });

  it('중첩 컬럼은 children이 되고, v-if로 컬럼이 바뀌면 템플릿 순서대로 재생성한다', async () => {
    const showAge = ref(false);
    const Parent = defineComponent({
      setup: () => () =>
        h(DaraGrid, { items: createRows() }, {
          default: () => [
            h(DaraGridColumn, { name: 'id', label: 'ID' }),
            showAge.value ? h(DaraGridColumn, { name: 'age', label: '나이' }) : null,
            h(DaraGridColumn, { name: 'group', label: '그룹' }, { default: () => [h(DaraGridColumn, { name: 'name', label: '이름' })] }),
          ],
        }),
    });
    const wrapper = mount(Parent, { attachTo: document.body });
    const gridVm = wrapper.findComponent(DaraGrid).vm as any;

    const names = () => gridVm.gridInstance.getOptions().fields.map((f: any) => f.name);
    expect(names()).toEqual(['id', 'group']);
    expect(gridVm.gridInstance.getOptions().fields[1].children.map((f: any) => f.name)).toEqual(['name']);

    const before = gridVm.gridInstance;
    showAge.value = true;
    await nextTick();
    await nextTick();

    expect(gridVm.gridInstance).not.toBe(before);
    expect(names()).toEqual(['id', 'age', 'group']);

    wrapper.unmount();
  });
});

describe('slots', () => {
  it('before/after 슬롯을 렌더링하고 속성은 grid 컨테이너에 적용한다', () => {
    const wrapper = mount(DaraGrid, {
      props: { fields, items: createRows() },
      attrs: { class: 'my-grid' },
      slots: { before: () => h('div', { class: 'before' }, 'B'), after: () => h('div', { class: 'after' }, 'A') },
      attachTo: document.body,
    });

    expect(wrapper.find('.before').exists()).toBe(true);
    expect(wrapper.find('.after').exists()).toBe(true);
    expect(wrapper.find('.dara-grid-vue-container').classes()).toContain('my-grid');
    expect(wrapper.find('.dara-grid-vue-container').attributes('daracl-grid-id')).toBeTruthy();

    wrapper.unmount();
  });

  it('empty 슬롯은 행이 없을 때만 표시된다', async () => {
    const wrapper = mount(DaraGrid, {
      props: { fields, items: [] },
      slots: { empty: () => h('span', { class: 'no-rows' }, '데이터 없음') },
      attachTo: document.body,
    });
    await nextTick();
    expect(wrapper.find('.no-rows').exists()).toBe(true);

    (wrapper.vm as any).addItems([{ name: '홍길동', age: 30 }]);
    await nextTick();
    expect(wrapper.find('.no-rows').exists()).toBe(false);

    wrapper.unmount();
  });
});

describe('useDaraGrid', () => {
  it('template ref와 메서드, isReady/onReady를 제공한다', async () => {
    const onReady = vi.fn();
    let api!: ReturnType<typeof useDaraGrid>;

    const Parent = defineComponent({
      setup() {
        api = useDaraGrid();
        api.onReady(onReady);
        return () => h(DaraGrid, { ref: api.gridRef, fields, items: createRows(), rowIdField: 'id' });
      },
    });

    expect(INSTANCE_METHOD_NAMES.length).toBeGreaterThan(0);
    const wrapper = mount(Parent, { attachTo: document.body });
    await nextTick();

    expect(api.isReady.value).toBe(true);
    expect(api.getItems()).toHaveLength(2);
    expect(api.extractRowId(api.instance.value?.getItemById('a'))).toBe('a');
    expect(api.updateItems([{ id: 'a', name: '갱신' }])).toBe(1);
    expect(api.getItemById('a').name).toBe('갱신');
    expect(onReady).toHaveBeenCalledWith(api.instance.value);
    for (const name of INSTANCE_METHOD_NAMES) {
      expect(typeof (api as any)[name]).toBe('function');
      expect(typeof (api.gridRef.value as any)[name]).toBe('function');
    }

    wrapper.unmount();
    await nextTick();
    expect(api.isReady.value).toBe(false);
  });
});

describe('DaraGridPlugin', () => {
  it('전역 옵션/메시지/아이콘을 core에 위임하고 컴포넌트를 등록한다', () => {
    const defaultSpy = vi.spyOn(CoreDaraGrid, 'setDefaultOptions').mockImplementation(() => undefined);
    const messageSpy = vi.spyOn(CoreDaraGrid, 'message').mockImplementation(() => undefined);
    const iconSpy = vi.spyOn(CoreDaraGrid, 'setIcons').mockImplementation(() => undefined);
    const app = { component: vi.fn() } as any;

    DaraGridPlugin.install(app, {
      defaultOptions: { body: { row: { height: 40 } } },
      message: { 'no.data': '없음' },
      icons: { sortAsc: '<svg/>' },
    });

    expect(defaultSpy).toHaveBeenCalledWith({ body: { row: { height: 40 } } });
    expect(messageSpy).toHaveBeenCalledWith({ 'no.data': '없음' });
    expect(iconSpy).toHaveBeenCalledWith({ sortAsc: '<svg/>' });
    expect(app.component.mock.calls.map((call: any[]) => call[0])).toEqual(['DaraGrid', 'DaraGridColumn']);

    const app2 = { component: vi.fn() } as any;
    DaraGridPlugin.install(app2, { registerComponents: false });
    expect(app2.component).not.toHaveBeenCalled();
  });
});

describe('dataSource', () => {
  const remoteRows = () => [
    { id: 'r1', name: '서버1', age: 20 },
    { id: 'r2', name: '서버2', age: 21 },
  ];

  it('load 메서드로 조회하면 items 가 반영되고 v-model 이 갱신된다', async () => {
    const loadFn = vi.fn(async () => ({ items: remoteRows() }));
    const items = ref<any[]>([]);
    const Parent = defineComponent({
      setup: () => () =>
        h(DaraGrid, {
          fields,
          rowIdField: 'id',
          items: items.value,
          'onUpdate:items': (value: any[]) => (items.value = value),
          dataSource: { load: loadFn },
        }),
    });
    const wrapper = mount(Parent, { attachTo: document.body });
    const grid = wrapper.findComponent(DaraGrid);

    const result = await (grid.vm as any).load({ keyword: 'a' });
    await waitSync();

    expect(loadFn).toHaveBeenCalledTimes(1);
    expect((loadFn.mock.calls[0] as any[])[0]).toMatchObject({ keyword: 'a' });
    expect(result?.items).toHaveLength(2);
    expect((grid.vm as any).getItems()).toHaveLength(2);
    expect(items.value).toHaveLength(2);
    wrapper.unmount();
  });

  it('사용자 load 이벤트도 함께 호출한다', async () => {
    const onLoad = vi.fn();
    const wrapper = mount(DaraGrid, {
      attachTo: document.body,
      props: { fields, rowIdField: 'id', dataSource: { load: async () => ({ items: remoteRows() }), events: { load: onLoad } } },
    });

    await (wrapper.vm as any).load();

    expect(onLoad).toHaveBeenCalledTimes(1);
    wrapper.unmount();
  });

  it('dataSource.responseFilter 가 코어까지 전달되어 responseMap 보다 먼저 응답을 해제한다', async () => {
    const order: string[] = [];
    const request = vi.fn(async () => ({ code: 0, data: { list: remoteRows() } }));
    const wrapper = mount(DaraGrid, {
      attachTo: document.body,
      props: {
        fields,
        rowIdField: 'id',
        dataSource: {
          load: { url: '/users' },
          request,
          responseFilter: (response: any, operation: string) => {
            order.push(`filter:${operation}`);
            return response.data;
          },
          responseMap: (data: any) => {
            order.push('map');
            return { items: data.list };
          },
        },
      },
    });

    await (wrapper.vm as any).load();

    expect(order).toEqual(['filter:load', 'map']);
    expect((wrapper.vm as any).getItems()).toHaveLength(2);
    wrapper.unmount();
  });

  it('responseFilter 가 던진 오류는 load 의 reject 로 전달되고 기존 데이터를 유지한다', async () => {
    const request = vi.fn(async () => ({ code: 500, message: '서버 오류' }));
    const wrapper = mount(DaraGrid, {
      attachTo: document.body,
      props: {
        fields,
        rowIdField: 'id',
        items: remoteRows(),
        dataSource: {
          load: { url: '/users' },
          request,
          responseFilter: (response: any) => {
            if (response.code !== 0) throw new Error(response.message);
            return response;
          },
        },
      },
    });

    await expect((wrapper.vm as any).load()).rejects.toMatchObject({ code: 'INVALID_RESPONSE', message: '서버 오류' });
    expect((wrapper.vm as any).getItems()).toHaveLength(2);
    wrapper.unmount();
  });

  it('INSTANCE_METHOD_NAMES 에 서버 연동 메서드가 포함된다', () => {
    expect(INSTANCE_METHOD_NAMES).toEqual(expect.arrayContaining(['load', 'reload', 'searchRemote', 'save', 'removeRemote']));
  });
});
