/**
 * 할 일 API (nova-api member 서비스 `AdminTodoController`)
 *
 * 매니저 이상만 부를 수 있다. 조회할 때마다 관리자 활동 기록에 남는다.
 */
import { http } from '@/shared/api/http';
import type { TodoResponse } from '../model/types';

export const todoApi = {
  counts: () => http.get<TodoResponse>('/api/member/v1/admin/todos'),
};
