/**
 * 관리자 역할과 화면별 권한 (확정한 전체 표: `docs/admin-permissions.md`)
 *
 * 비유: Spring Security 의 `hasAnyRole(...)` 설정을 한 파일에 모은 것.
 * 화면에서 숨기는 것은 편의일 뿐이고, 실제로 막는 것은 서버다.
 *
 * 새 화면 추가: `PERMISSIONS` 에 한 줄 → router.tsx 의 `RequirePermission` 과 navigation.ts 에서 사용
 */

/** 역할 코드 (nova-api `AdminRoleCode` 와 같은 값) */
export const AdminRoleCode = {
  SYSTEM_ADMIN: 'ROLE_SYSTEM',
  ADMIN: 'ROLE_ADMIN',
  MANAGER: 'ROLE_MANAGER',
  ANALYST: 'ROLE_ANALYST',
} as const;
export type AdminRoleCode = (typeof AdminRoleCode)[keyof typeof AdminRoleCode];

const ADMIN_UP: readonly AdminRoleCode[] = [AdminRoleCode.SYSTEM_ADMIN, AdminRoleCode.ADMIN];
const MANAGER_UP: readonly AdminRoleCode[] = [...ADMIN_UP, AdminRoleCode.MANAGER];

/** 권한 → 할 수 있는 역할. 화면이 있는 것만 넣는다 */
/** 최고관리자만 */
const SYSTEM_ONLY: readonly AdminRoleCode[] = [AdminRoleCode.SYSTEM_ADMIN];

const PERMISSIONS = {
  'todo:view': MANAGER_UP,
  'member:view': MANAGER_UP,
  'member:viewMatch': ADMIN_UP,
  'member:approve': MANAGER_UP,
  // 30일·영구 반려를 바로 정한다. 매니저는 관리자에게 올린다
  'member:rejectFinal': ADMIN_UP,
  'member:assign': SYSTEM_ONLY,
  'member:logout': MANAGER_UP,
  'member:suspend': ADMIN_UP,
  'member:resetPassword': ADMIN_UP,
  'manualMatching:use': ADMIN_UP,
  'report:view': MANAGER_UP,
  'report:review': MANAGER_UP,
  'report:confirm': ADMIN_UP,
  'sanction:view': MANAGER_UP,
  'sanction:cancel': ADMIN_UP,
  'sanction:permanent': SYSTEM_ONLY,
  'inquiry:view': MANAGER_UP,
  'inquiry:answer': MANAGER_UP,
  'activityLog:view': SYSTEM_ONLY,
  'adminAccount:manage': SYSTEM_ONLY,
  'signupLimit:view': SYSTEM_ONLY,
  'signupLimit:edit': SYSTEM_ONLY,
  'matchingWeight:view': MANAGER_UP,
  'matchingWeight:edit': ADMIN_UP,
  'commonCode:view': SYSTEM_ONLY,
  'commonCode:edit': SYSTEM_ONLY,
  'notice:view': MANAGER_UP,
  'notice:edit': ADMIN_UP,
  'faq:view': MANAGER_UP,
  'faq:edit': ADMIN_UP,
  'display:view': MANAGER_UP,
  'display:edit': ADMIN_UP,
  'survey:view': MANAGER_UP,
  'survey:edit': ADMIN_UP,
} satisfies Record<string, readonly AdminRoleCode[]>;
export type Permission = keyof typeof PERMISSIONS;

/** 이 역할이 그 권한을 가졌는지. 역할을 모르면(null) 항상 false */
export function hasPermission(role: AdminRoleCode | null, permission: Permission): boolean {
  return role !== null && PERMISSIONS[permission].includes(role);
}

/**
 * access token(JWT) 의 `role` 값을 읽는다. 읽을 수 없거나 관리자 역할이 아니면 null.
 *
 * 서명은 검사하지 않는다. 화면 표시용이며, 위조한 토큰은 서버가 거부한다.
 */
export function readRole(accessToken: string | null): AdminRoleCode | null {
  try {
    const payload = accessToken?.split('.')[1] ?? '';
    const { role } = JSON.parse(atob(payload.replaceAll('-', '+').replaceAll('_', '/'))) as {
      role?: unknown;
    };
    return Object.values(AdminRoleCode).find((code) => code === role) ?? null;
  } catch {
    return null;
  }
}
