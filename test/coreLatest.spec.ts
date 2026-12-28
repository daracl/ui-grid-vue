import { mount } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import { defineComponent, h, nextTick } from 'vue';
import { DaraGrid, useDaraGrid } from '../src';

const fields = [{ name: 'region', label: '지역' }, { name: 'amount', label: '매출' }];
const rows = () => [{ id: 'a', region: '서울', amount: 10 }, { id: 'b', region: '서울', amount: 30 }];
describe('최신 코어 연동', () => {
  it('그룹 집계와 내보내기 옵션을 전달하고 실제 그룹 소계를 만든다', async () => {
    const wrapper = mount(DaraGrid, { props: { fields, items: rows(), title: '매출', pdfFontUrl: '/fonts/test.ttf', groupingFields: ['region'], groupSummaryFields: [{ field: 'amount', expression: 'avg' }], showGrandSummary: false }, attachTo: document.body });
    try {
      const vm = wrapper.vm as any;
      expect(vm.getOptions()).toMatchObject({ title: '매출', pdfFontUrl: '/fonts/test.ttf', groupingFields: ['region'], groupSummaryFields: [{ field: 'amount', expression: 'avg' }], showGroupSummary: true, showGrandSummary: false });
      const before = vm.gridInstance;
      await wrapper.setProps({ groupSummaryFields: [{ field: 'amount', expression: 'sum' }] });
      expect(vm.gridInstance).not.toBe(before);
      const current = vm.gridInstance;
      await wrapper.setProps({ groupSummaryFields: [{ field: 'amount', expression: 'sum' }] });
      expect(vm.gridInstance).toBe(current);
    } finally { wrapper.unmount(); }
  });
  it('집계 boolean 기본값을 유지하고 options의 실제 변경에만 재생성한다', async () => {
    const wrapper = mount(DaraGrid, { props: { fields, items: rows(), options: { title: 'before' } }, attachTo: document.body });
    try {
      const vm = wrapper.vm as any;
      expect(vm.getOptions().showGroupSummary).toBe(true);
      expect(vm.getOptions().showGrandSummary).toBe(true);
      const first = vm.gridInstance;
      await wrapper.setProps({ options: { title: 'before' } });
      expect(vm.gridInstance).toBe(first);
      await wrapper.setProps({ options: { title: 'after' } });
      expect(vm.gridInstance).not.toBe(first);
      expect(vm.getOptions().title).toBe('after');
    } finally { wrapper.unmount(); }
  });
  it('ref 내보내기가 코어 Promise와 인자를 그대로 전달한다', async () => {
    const wrapper = mount(DaraGrid, { props: { fields, items: rows() }, attachTo: document.body });
    try {
      const vm = wrapper.vm as any;
      for (const method of ['exportPdf', 'exportExcel', 'exportCsv', 'exportJson']) {
        const promise = Promise.resolve(new Blob(['test']));
        const spy = vi.spyOn(vm.gridInstance, method).mockReturnValue(promise);
        const options = { fileName: 'sales' };
        expect(vm[method](options)).toBe(promise);
        expect(spy).toHaveBeenCalledWith(options);
        await promise;
        spy.mockRestore();
      }
    } finally { wrapper.unmount(); }
  });
  it('composable의 준비 전·해제 후 호출이 안전하고 현재 인스턴스로 위임한다', async () => {
    let api: ReturnType<typeof useDaraGrid>;
    const Parent = defineComponent({ setup() { api = useDaraGrid(); expect(api.exportCsv()).toBeUndefined(); return () => h(DaraGrid, { ref: api.gridRef, fields, items: rows() }); } });
    const wrapper = mount(Parent, { attachTo: document.body });
    try {
      await nextTick();
      const promise = Promise.resolve(new Blob(['csv']));
      const spy = vi.spyOn(api!.instance.value!, 'exportCsv').mockReturnValue(promise);
      expect(api!.exportCsv({ fileName: 'vue.csv' })).toBe(promise);
      expect(spy).toHaveBeenCalledWith({ fileName: 'vue.csv' });
    } finally { wrapper.unmount(); }
    expect(api!.exportCsv()).toBeUndefined();
  });
  it('soft 삭제 표시를 행별로 풀고 상태와 변경 분류를 읽는다', async () => {
    const onItems = vi.fn();
    const wrapper = mount(DaraGrid, { props: { fields, items: rows(), rowIdField: 'id', 'onUpdate:items': onItems }, attachTo: document.body });
    try {
      const vm = wrapper.vm as any;
      vm.removeItems(['a']);
      expect(vm.getItemStatus('a')).toBe('D');
      expect(vm.getChanges()).toEqual({ created: [], updated: [], deleted: [{ id: 'a', region: '서울', amount: 10 }] });
      expect(vm.restoreItems(['a', 'b'])).toEqual(['a']);
      expect(vm.getItemStatus('a')).toBe('R');
      expect(vm.getItemStatus('missing')).toBeUndefined();
      expect(vm.getChanges()).toEqual({ created: [], updated: [], deleted: [] });
      expect(vm.getChangedItems()).toEqual([]);
    } finally { wrapper.unmount(); }
  });
});
