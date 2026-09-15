import { createApp } from 'vue';
import { DaraGridPlugin } from '@daracl/grid-vue';

import App from './App.vue';

// DaraGrid/DaraGridColumn 전역 등록. 전역 기본 옵션은 모든 예제 화면에 영향을 주므로 여기서는 지정하지 않는다.
createApp(App).use(DaraGridPlugin).mount('#app');
