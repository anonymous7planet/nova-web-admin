import { accessTokenOf } from '@/test/msw/fixtures';
import { AdminRoleCode, hasPermission, readRole } from './permissions';

describe('readRole', () => {
  it.each(Object.values(AdminRoleCode))('토큰에서 %s 을(를) 읽는다', (role) => {
    expect(readRole(accessTokenOf(role))).toBe(role);
  });

  it('base64url 문자(-, _)가 들어 있어도 읽는다', () => {
    const payload = btoa('{"role":"ROLE_ADMIN","x":"~~~???>>>"}');
    expect(payload).toMatch(/[+/]/);
    const token = `h.${payload.replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '')}.s`;
    expect(readRole(token)).toBe('ROLE_ADMIN');
  });

  it.each([null, '', 'access-1', 'h.!!!.s', accessTokenOf('ROLE_USER')])(
    '%s 은(는) 관리자 역할이 아니므로 null',
    (token) => {
      expect(readRole(token)).toBeNull();
    },
  );
});

describe('hasPermission', () => {
  it.each([
    ['ROLE_SYSTEM', true, true],
    ['ROLE_ADMIN', true, true],
    ['ROLE_MANAGER', true, false],
    ['ROLE_ANALYST', false, false],
    [null, false, false],
  ] as const)('%s: 회원 조회 %s, 변경·정지 %s', (role, view, edit) => {
    // 시스템 메뉴는 최고관리자만
    expect(hasPermission(role, 'signupLimit:view')).toBe(role === 'ROLE_SYSTEM');
    expect(hasPermission(role, 'signupLimit:edit')).toBe(role === 'ROLE_SYSTEM');
    expect(hasPermission(role, 'adminAccount:manage')).toBe(role === 'ROLE_SYSTEM');
    expect(hasPermission(role, 'activityLog:view')).toBe(role === 'ROLE_SYSTEM');
    expect(hasPermission(role, 'commonCode:view')).toBe(role === 'ROLE_SYSTEM');
    expect(hasPermission(role, 'commonCode:edit')).toBe(role === 'ROLE_SYSTEM');
    expect(hasPermission(role, 'notice:view')).toBe(view);
    expect(hasPermission(role, 'notice:edit')).toBe(edit);
    expect(hasPermission(role, 'display:view')).toBe(view);
    expect(hasPermission(role, 'display:edit')).toBe(edit);
    expect(hasPermission(role, 'report:view')).toBe(view);
    expect(hasPermission(role, 'report:review')).toBe(view);
    expect(hasPermission(role, 'report:confirm')).toBe(edit);
    expect(hasPermission(role, 'sanction:view')).toBe(view);
    expect(hasPermission(role, 'sanction:cancel')).toBe(edit);
    expect(hasPermission(role, 'sanction:permanent')).toBe(role === 'ROLE_SYSTEM');
    expect(hasPermission(role, 'member:view')).toBe(view);
    expect(hasPermission(role, 'member:logout')).toBe(view);
    expect(hasPermission(role, 'member:suspend')).toBe(edit);
  });
});
