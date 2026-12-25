/**
 * 사이드바 메뉴 목록
 *
 * 실제로 동작하는 화면만 넣는다. 새 화면은 router.tsx 에 주소를 추가한 뒤 여기에 한 줄 추가한다.
 */
import type { Permission } from '@/shared/auth/permissions';

export interface NavItem {
  to: string;
  /** 번역 키 (common.json) */
  labelKey: string;
  /** 주소가 정확히 같을 때만 선택 표시 (홈 `/` 용) */
  end?: boolean;
  /** 이 권한이 있어야 메뉴에 보인다. 없으면 누구나 (router.tsx 의 RequirePermission 과 같게) */
  permission?: Permission;
}

export const NAV_ITEMS: readonly NavItem[] = [
  { to: '/', labelKey: 'nav.home', end: true },
  { to: '/matching-statistics', labelKey: 'nav.matchingStatistics' },
  { to: '/members', labelKey: 'nav.members', permission: 'member:view' },
  { to: '/reports', labelKey: 'nav.reports', permission: 'report:view' },
  { to: '/sanctions', labelKey: 'nav.sanctions', permission: 'sanction:view' },
  { to: '/signup-limit', labelKey: 'nav.signupLimit', permission: 'signupLimit:view' },
  { to: '/notices', labelKey: 'nav.notices', permission: 'notice:view' },
  { to: '/displays', labelKey: 'nav.displays', permission: 'display:view' },
  { to: '/codes', labelKey: 'nav.commonCodes', permission: 'commonCode:view' },
  { to: '/admin-accounts', labelKey: 'nav.adminAccounts', permission: 'adminAccount:manage' },
  {
    to: '/admin-account-limit',
    labelKey: 'nav.adminAccountLimit',
    permission: 'adminAccount:manage',
  },
  { to: '/activity-logs', labelKey: 'nav.activityLogs', permission: 'activityLog:view' },
  { to: '/settings', labelKey: 'nav.settings' },
];
