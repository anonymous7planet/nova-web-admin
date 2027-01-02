/**
 * 사이드바 메뉴 목록
 *
 * 실제로 동작하는 화면만 넣는다. 새 화면은 router.tsx 에 주소를 추가한 뒤 여기에 한 줄 추가한다.
 */
import type { Permission } from '@/shared/auth/permissions';

/** 메뉴 묶음. 이 순서로 보인다. 제목은 common.json 의 `nav.group`. `home` 과 `settings` 는 묶지 않고 바로 간다 */
export const NAV_GROUPS = [
  'home',
  'statistics',
  'approvals',
  'members',
  'matching',
  'moderation',
  'support',
  'contents',
  'system',
  'settings',
] as const;
export type NavGroup = (typeof NAV_GROUPS)[number];

export interface NavItem {
  to: string;
  group: NavGroup;
  /** 번역 키 (common.json) */
  labelKey: string;
  /** 주소가 정확히 같을 때만 선택 표시 (아래에 다른 메뉴 주소가 있는 `/`, `/members`) */
  end?: boolean;
  /** 이 권한이 있어야 메뉴에 보인다. 없으면 누구나 (router.tsx 의 RequirePermission 과 같게) */
  permission?: Permission;
}

export const NAV_ITEMS: readonly NavItem[] = [
  { to: '/', group: 'home', labelKey: 'nav.home', end: true },
  { to: '/matching-statistics', group: 'statistics', labelKey: 'nav.matchingStatistics' },
  { to: '/survey-statistics', group: 'statistics', labelKey: 'nav.surveyStatistics' },
  { to: '/review-statistics', group: 'statistics', labelKey: 'nav.reviewStatistics' },
  {
    to: '/approvals/signup',
    group: 'approvals',
    labelKey: 'nav.signupApprovals',
    permission: 'member:approve',
  },
  {
    to: '/approvals/dating',
    group: 'approvals',
    labelKey: 'nav.datingApprovals',
    permission: 'member:approve',
  },
  {
    to: '/approvals/match',
    group: 'approvals',
    labelKey: 'nav.matchApprovals',
    permission: 'member:viewMatch',
  },
  {
    to: '/approvals/escalations',
    group: 'approvals',
    labelKey: 'nav.escalations',
    permission: 'member:rejectFinal',
  },
  {
    to: '/approvals/appeals',
    group: 'approvals',
    labelKey: 'nav.appeals',
    permission: 'member:rejectFinal',
  },
  {
    to: '/members',
    group: 'members',
    labelKey: 'nav.members',
    end: true,
    permission: 'member:view',
  },
  {
    to: '/members/general',
    group: 'members',
    labelKey: 'nav.generalMembers',
    permission: 'member:view',
  },
  {
    to: '/members/date',
    group: 'members',
    labelKey: 'nav.dateMembers',
    permission: 'member:view',
  },
  {
    to: '/members/match',
    group: 'members',
    labelKey: 'nav.matchMembers',
    permission: 'member:viewMatch',
  },
  {
    to: '/manual-matchings',
    group: 'matching',
    labelKey: 'nav.manualMatchings',
    permission: 'manualMatching:use',
  },
  {
    to: '/matching-weights',
    group: 'matching',
    labelKey: 'nav.matchingWeight',
    permission: 'matchingWeight:view',
  },
  {
    to: '/survey-questions',
    group: 'matching',
    labelKey: 'nav.surveyQuestions',
    permission: 'survey:view',
  },
  { to: '/reports', group: 'moderation', labelKey: 'nav.reports', permission: 'report:view' },
  { to: '/sanctions', group: 'moderation', labelKey: 'nav.sanctions', permission: 'sanction:view' },
  { to: '/inquiries', group: 'support', labelKey: 'nav.inquiries', permission: 'inquiry:view' },
  {
    to: '/guest-inquiries',
    group: 'support',
    labelKey: 'nav.guestInquiries',
    permission: 'inquiry:view',
  },
  { to: '/notices', group: 'contents', labelKey: 'nav.notices', permission: 'notice:view' },
  { to: '/faqs', group: 'contents', labelKey: 'nav.faqs', permission: 'faq:view' },
  { to: '/displays', group: 'contents', labelKey: 'nav.displays', permission: 'display:view' },
  {
    to: '/signup-limit',
    group: 'system',
    labelKey: 'nav.signupLimit',
    permission: 'signupLimit:view',
  },
  { to: '/codes', group: 'system', labelKey: 'nav.commonCodes', permission: 'commonCode:view' },
  {
    to: '/admin-accounts',
    group: 'system',
    labelKey: 'nav.adminAccounts',
    permission: 'adminAccount:manage',
  },
  {
    to: '/admin-account-limit',
    group: 'system',
    labelKey: 'nav.adminAccountLimit',
    permission: 'adminAccount:manage',
  },
  {
    to: '/activity-logs',
    group: 'system',
    labelKey: 'nav.activityLogs',
    permission: 'activityLog:view',
  },
  { to: '/settings', group: 'settings', labelKey: 'nav.settings' },
];

/** 이 주소의 화면이 든 묶음. 상세·수정 화면도 목록의 묶음을 따른다. 메뉴에 없는 주소면 null */
export function groupOfPath(pathname: string): NavGroup | null {
  const item = NAV_ITEMS.find(({ to }) => pathname === to || pathname.startsWith(`${to}/`));
  return item?.group ?? null;
}
