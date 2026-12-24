/**
 * 사이드바 메뉴 목록
 *
 * 실제로 동작하는 화면만 넣는다. 새 화면은 router.tsx 에 주소를 추가한 뒤 여기에 한 줄 추가한다.
 */
export interface NavItem {
  to: string;
  /** 번역 키 (common.json) */
  labelKey: string;
  /** 주소가 정확히 같을 때만 선택 표시 (홈 `/` 용) */
  end?: boolean;
}

export const NAV_ITEMS: readonly NavItem[] = [
  { to: '/', labelKey: 'nav.home', end: true },
  { to: '/signup-limit', labelKey: 'nav.signupLimit' },
  { to: '/settings', labelKey: 'nav.settings' },
];
