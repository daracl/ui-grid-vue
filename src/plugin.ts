import { DaraGrid as CoreDaraGrid } from '@daracl/grid';
import type { App } from 'vue';

import DaraGrid from './components/DaraGrid.vue';
import DaraGridColumn from './components/DaraGridColumn.vue';
import type { DaraGridPluginOptions, DeepPartial, GridOptions, Message } from './types';

/**
 * 모든 grid에 공통으로 적용할 전역 기본 옵션 설정(core `DaraGrid.setDefaultOptions` 위임).
 *
 * 기존 기본값에 깊은 병합(누적)되며, 호출 이후 생성되는 grid부터 적용된다.
 * 앱 진입점(main.ts)에서 grid를 mount하기 전에 호출한다.
 *
 * @param options 전역 기본 옵션(부분 객체)
 */
export function setDefaultOptions(options: DeepPartial<GridOptions>): void {
  CoreDaraGrid.setDefaultOptions(options as GridOptions);
}

/**
 * 전역 메시지 설정(core `DaraGrid.message` 위임). 지정한 키만 기존 메시지에 병합된다.
 *
 * @param message 메시지(부분 객체)
 */
export function setGridMessage(message: DeepPartial<Message>): void {
  CoreDaraGrid.message(message as Message);
}

/**
 * 아이콘 교체(core `DaraGrid.setIcons` 위임). 지정한 키만 교체된다.
 *
 * @param icons 아이콘 이름별 svg 문자열
 */
export function setGridIcons(icons: Record<string, string>): void {
  CoreDaraGrid.setIcons(icons);
}

/**
 * Vue 플러그인.
 *
 * @example
 * app.use(DaraGridPlugin, { defaultOptions: { body: { row: { height: 32 } } } });
 */
export const DaraGridPlugin = {
  install(app: App, options: DaraGridPluginOptions = {}): void {
    if (options.defaultOptions) setDefaultOptions(options.defaultOptions);
    if (options.message) setGridMessage(options.message);
    if (options.icons) setGridIcons(options.icons);

    if (options.registerComponents !== false) {
      app.component('DaraGrid', DaraGrid);
      app.component('DaraGridColumn', DaraGridColumn);
    }
  },
};
