/** 할 일 항목: 누르면 갈 목록과 처리할 수 있는 권한 */
import { hasPermission, type AdminRoleCode, type Permission } from '@/shared/auth/permissions';
import type { TodoResponse } from './types';

interface TodoItem {
  key: keyof TodoResponse;
  /** 조건이 걸린 목록 주소 */
  to: string;
  /** 그 일을 처리할 수 있는 권한 */
  permission: Permission;
}

const TODOS: readonly TodoItem[] = [
  { key: 'receivedReports', to: '/reports?status=RECEIVED', permission: 'report:review' },
  { key: 'reviewedReports', to: '/reports?status=REVIEWED', permission: 'report:confirm' },
  { key: 'waitingApprovals', to: '/approvals/signup', permission: 'member:approve' },
  { key: 'waitingDatingApprovals', to: '/approvals/dating', permission: 'member:approve' },
  {
    key: 'permanentReviews',
    to: '/sanctions?type=PERMANENT_REVIEW',
    permission: 'sanction:permanent',
  },
  { key: 'unansweredInquiries', to: '/inquiries?status=RECEIVED', permission: 'inquiry:answer' },
  {
    key: 'unansweredGuestInquiries',
    to: '/guest-inquiries?status=RECEIVED',
    permission: 'inquiry:answer',
  },
];

/** 이 역할이 처리할 수 있는 일과 개수. 서버가 주지 않은 개수는 뺀다 */
export function todosOf(data: TodoResponse, role: AdminRoleCode | null) {
  return TODOS.flatMap(({ key, to, permission }) => {
    const count = data[key];
    return count === undefined || !hasPermission(role, permission) ? [] : [{ key, to, count }];
  });
}

/** 메뉴 주소별 처리할 일의 수. 예: `{ '/reports': 4, '/inquiries': 2 }` */
export function countByMenu(data: TodoResponse, role: AdminRoleCode | null) {
  const counts: Record<string, number> = {};
  for (const { to, count } of todosOf(data, role)) {
    const [menu = to] = to.split('?');
    counts[menu] = (counts[menu] ?? 0) + count;
  }
  return counts;
}
