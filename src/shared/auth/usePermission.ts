/**
 * 로그인한 관리자의 역할·권한 훅
 *
 * 역할은 따로 저장하지 않고 access token 에서 읽는다. 토큰이 재발급되면 바뀐 역할이 바로 반영된다.
 *
 * @example
 * const canEdit = usePermission('signupLimit:edit');
 * return canEdit ? <EditForm /> : <ReadOnlyView />;
 */
import { useSyncExternalStore } from 'react';
import { hasPermission, readRole, type AdminRoleCode, type Permission } from './permissions';
import { tokenStore } from './tokenStore';

/** 로그인한 관리자의 역할. 알 수 없으면 null */
export function useAdminRole(): AdminRoleCode | null {
  return useSyncExternalStore(tokenStore.subscribe, () => readRole(tokenStore.getAccessToken()));
}

export function usePermission(permission: Permission): boolean {
  return hasPermission(useAdminRole(), permission);
}
