import { DaraGrid as CoreDaraGrid } from '@daracl/grid';
import '@daracl/grid/style/daracl.grid.scss';
import './styles/grid-vue.css';

/** 코어 행 객체의 내부 ID를 반환한다. */
export const extractRowId = CoreDaraGrid.extractRowId;

export { default as DaraGrid } from './components/DaraGrid.vue';
export { default as DaraGridColumn } from './components/DaraGridColumn.vue';
export { useDaraGrid } from './composables/useDaraGrid';
export { INSTANCE_METHOD_NAMES } from './instanceMethods';
export { DaraGridPlugin, setDefaultOptions, setGridIcons, setGridMessage } from './plugin';
export * from './types';
