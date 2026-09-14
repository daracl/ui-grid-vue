export interface Employee {
  name: string;
  age: number;
  email: string;
  birth: string;
  position: string;
  salary: number;
  desc: string;
  country: string;
  active: string;
}

export const EMPLOYEE_DATA: Employee[] = [
  { name: '홍길동', age: 30, email: 'hong@example.com', birth: '1995-03-02', position: '대리', salary: 4200000, desc: '백엔드 개발', country: 'ko', active: 'Y' },
  { name: '김철수', age: 40, email: 'kim@example.com', birth: '1985-07-11', position: '부장', salary: 8200000, desc: '팀 리더', country: 'ko', active: 'Y' },
  { name: '이영희', age: 25, email: 'lee@example.com', birth: '2000-01-20', position: '사원', salary: 3100000, desc: '프론트 개발', country: 'ko', active: 'N' },
  { name: '박민수', age: 35, email: 'park@example.com', birth: '1990-11-05', position: '과장', salary: 5600000, desc: 'QA', country: 'ko', active: 'Y' },
  { name: 'John Smith', age: 45, email: 'john@example.com', birth: '1980-05-18', position: 'Manager', salary: 9200000, desc: 'PM', country: 'en', active: 'Y' },
  { name: '최지우', age: 28, email: 'choi@example.com', birth: '1997-09-09', position: '사원', salary: 3400000, desc: '디자인', country: 'ko', active: 'N' },
];

export const EMPLOYEE_FIELDS = [
  { name: 'name', label: '이름', width: 100 },
  { name: 'age', label: '나이', width: 60, align: 'right' as const },
  { name: 'email', label: '이메일', width: 180 },
  { name: 'position', label: '직책', width: 80 },
  { name: 'salary', label: '월급', width: 100, align: 'right' as const },
  { name: 'desc', label: '설명', width: 150 },
];

/** tree.isFlatData: true 일 때 core TreeDataManager 기본 idField='id' / parentIdField='pid' */
export const TREE_FLAT_DATA = [
  { id: '1', pid: null, name: '루트 폴더', type: 'folder' },
  { id: '1-1', pid: '1', name: '하위 폴더 A', type: 'folder' },
  { id: '1-1-1', pid: '1-1', name: '파일 A-1.txt', type: 'file' },
  { id: '1-1-2', pid: '1-1', name: '파일 A-2.txt', type: 'file' },
  { id: '1-2', pid: '1', name: '하위 폴더 B', type: 'folder' },
  { id: '1-2-1', pid: '1-2', name: '파일 B-1.txt', type: 'file' },
  { id: '2', pid: null, name: '루트 파일.txt', type: 'file' },
];

export const TREE_FLAT_FIELDS = [
  { name: 'name', label: '이름', width: 220, renderer: { type: 'tree' } },
  { name: 'type', label: '타입', width: 100 },
];

/** tree.isFlatData: false(기본) 일 때는 children 배열을 직접 포함한 구조를 사용 */
export const TREE_CHILD_DATA = [
  {
    id: '1',
    name: '루트 폴더',
    type: 'folder',
    children: [
      { id: '1-1', name: '하위 폴더 A', type: 'folder', children: [{ id: '1-1-1', name: '파일 A-1.txt', type: 'file' }] },
      { id: '1-2', name: '하위 폴더 B', type: 'folder', children: [{ id: '1-2-1', name: '파일 B-1.txt', type: 'file' }] },
    ],
  },
  { id: '2', name: '루트 파일.txt', type: 'file' },
];

export const TREE_CHILD_FIELDS = [
  { name: 'name', label: '이름', width: 220, renderer: { type: 'tree' } },
  { name: 'type', label: '타입', width: 100 },
];
