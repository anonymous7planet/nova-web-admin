/**
 * 할 일 API (nova-api member 서비스 `AdminTodoController`)
 *
 * 매니저 이상만 부를 수 있다. 조회할 때마다 관리자 활동 기록에 남는다.
 * 소개팅 승인 대기 건수는 할 일 응답에 없어 소개팅 신청 목록(`AdminDatingApplicationController`)의
 * 상태별 건수를 쓴다. 이 조회가 실패하면 그 항목만 빠진다.
 */
import { http } from '@/shared/api/http';
import type { TodoResponse } from '../model/types';

const waitingDating = () =>
  http
    .get<{ counts: { WAITING?: number } }>('/api/member/v1/admin/dating-applications', {
      params: { status: 'WAITING', page: 0, size: 1 },
    })
    .then(({ counts }) => counts.WAITING ?? 0)
    .catch(() => undefined);

export const todoApi = {
  counts: async (): Promise<TodoResponse> => {
    const [todos, waitingDatingApprovals] = await Promise.all([
      http.get<TodoResponse>('/api/member/v1/admin/todos'),
      waitingDating(),
    ]);
    return { ...todos, waitingDatingApprovals };
  },
};
