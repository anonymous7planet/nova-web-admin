/** 공통 코드 관리 기능의 공개 API. 다른 곳에서는 이 파일로만 가져다 쓴다. */
export { CodeForm } from './components/CodeForm';
export { CodeTable } from './components/CodeTable';
export { useCommonCodes } from './hooks/useCommonCodes';
export { flattenCodes, groupsOf } from './model/codeTree';
export type { CodeResponse } from './model/types';
