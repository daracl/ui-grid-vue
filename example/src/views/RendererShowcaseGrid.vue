<script setup lang="ts">
import type { GridFieldOption } from '@daracl/grid-vue';
import { DaraGrid } from '@daracl/grid-vue';
import { EMPLOYEE_DATA } from '../sampleData';

// uitest/renderer.html / edit.html 대응: 다양한 view renderer / editRenderer 타입 pass-through 확인
const items = EMPLOYEE_DATA.map((e) => ({ ...e }));

const fields: GridFieldOption[] = [
  { name: 'name', label: '이름(text)', width: 100, editable: true, editRenderer: { type: 'text', required: true } },
  { name: 'age', label: '나이(number)', width: 70, align: 'right', renderer: { type: 'number' }, editable: true, editRenderer: { type: 'number', rule: { minimum: 0, maximum: 120 } } },
  { name: 'email', label: 'link', width: 160, editable: false, renderer: { type: 'link', refValue: (_f: unknown, v: unknown) => ({ href: `mailto:${v}`, label: v }) } },
  { name: 'desc', label: 'html', width: 140, renderer: { type: 'html' } },
  { name: 'active', label: 'switch', width: 70, renderer: 'switch', editRenderer: { type: 'switch', trueValue: 'Y', falseValue: 'N' } },
  // 보기 전용 switch: renderer 에만 지정한다. 흐리게 표시되고 그리드가 editable 이어도 값이 바뀌지 않는다.
  { name: 'active', label: 'switch(view)', width: 100, renderer: { type: 'switch', trueValue: 'Y', falseValue: 'N', showLabel: true } },
  {
    name: 'country',
    label: 'dropdown',
    width: 100,
    renderer: { type: 'dropdown' },
    editRenderer: {
      type: 'dropdown',
      listItem: {
        labelField: 'name',
        valueField: 'cd',
        list: [
          { name: 'KOREA', cd: 'ko' },
          { name: 'USA', cd: 'en' },
        ],
      },
    },
  },
  // autocomplete: 입력한 글자가 들어 있는 항목을 추천한다. 목록에 없는 값도 입력할 수 있다.
  {
    name: 'position',
    label: 'autocomplete',
    width: 120,
    editable: true,
    editRenderer: { type: 'autocomplete', listItem: { list: ['사원', '대리', '과장', '차장', '부장', 'Manager'] }, autocomplete: { minLength: 0 } },
  },
  { name: 'position', label: 'button', width: 90, renderer: { type: 'button', click: (info: any) => console.log('button click', info) } },
];
</script>

<template>
  <p>uitest/renderer.html·edit.html 대응. field.renderer/editRenderer 다양한 type이 core 그대로 렌더링되는지 확인.</p>
  <DaraGrid :fields="fields" :items="items" :editable="true" :height="320" body-style="striped" />
</template>
