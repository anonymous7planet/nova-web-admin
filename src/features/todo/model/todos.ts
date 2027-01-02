/** 할 일 항목: 누르면 갈 목록과 처리할 수 있는 권한 */
import { hasPermission, type AdminRoleCode, type Permission } from '@/shared/auth/permissions';
import type { StageTodo, TodoResponse } from './types';

type CountKey = Exclude<keyof TodoResponse, 'applications'>;

interface TodoItem {
  key: CountKey | 'waitingDatingApprovals' | 'waitingMatchApprovals';
  /** 이 승인 단계의 값은 `applications` 에서 가져온다 */
  stage?: StageTodo['stage'];
  /** 조건이 걸린 목록 주소 */
  to: string;
  /** 그 일을 처리할 수 있는 권한 */
  permission: Permission;
}

const TODOS: readonly TodoItem[] = [
  { key: 'receivedReports', to: '/reports?status=RECEIVED', permission: 'report:review' },
  { key: 'reviewedReports', to: '/reports?status=REVIEWED', permission: 'report:confirm' },
  {
    key: 'waitingApprovals',
    stage: 'SIGNUP',
    to: '/approvals/signup',
    permission: 'member:approve',
  },
  {
    key: 'waitingDatingApprovals',
    stage: 'DATING',
    to: '/approvals/dating',
    permission: 'member:approve',
  },
  {
    key: 'waitingMatchApprovals',
    stage: 'MATCH',
    to: '/approvals/match',
    permission: 'member:viewMatch',
  },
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

/** 이 역할이 처리할 수 있는 일과 개수. 서버가 주지 않은 개수는 빼고, 목표 시간을 넘긴 일이 앞에 온다 */
export function todosOf(data: TodoResponse, role: AdminRoleCode | null) {
  return TODOS.flatMap(({ key, stage, to, permission }) => {
    if (!hasPermission(role, permission)) return [];
    const found = stage && data.applications?.find((item) => item.stage === stage);
    const count = found
      ? found.waiting
      : key === 'waitingDatingApprovals' || key === 'waitingMatchApprovals'
        ? undefined
        : data[key];
    if (count === undefined) return [];
    return [
      { key, to, count, overdue: found?.overdue ?? 0, processedToday: found?.processedToday },
    ];
  }).sort((a, b) => Number(b.overdue > 0) - Number(a.overdue > 0));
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
