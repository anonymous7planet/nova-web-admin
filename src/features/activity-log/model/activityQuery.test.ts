import {
  ACTIVITY_QUERY_DEFAULTS,
  sanitizeActivityQuery,
  toFilterParams,
  type ActivityQuery,
} from './activityQuery';

describe('활동 기록 조건', () => {
  const valid: ActivityQuery = {
    loginId: 'planet02',
    action: 'MEMBER_SUSPEND',
    target: 'uuid-1',
    from: '2026-12-01',
    to: '2026-12-31',
    page: 2,
  };

  it('올바른 값은 그대로 두고, 잘못된 값은 그 조건만 뺀다', () => {
    expect(sanitizeActivityQuery(valid)).toEqual(valid);
    expect(
      sanitizeActivityQuery({
        loginId: ` ${'a'.repeat(21)} `,
        action: 'WRONG',
        target: 'b'.repeat(41),
        from: '2026-02-30',
        to: 'x',
        page: 1,
      }),
    ).toEqual({
      ...ACTIVITY_QUERY_DEFAULTS,
      loginId: 'a'.repeat(20),
      target: 'b'.repeat(40),
      page: 1,
    });
  });

  it('빈 조건과 페이지는 조건에 넣지 않는다', () => {
    expect(toFilterParams({ ...ACTIVITY_QUERY_DEFAULTS, action: 'LOGOUT' })).toEqual({
      action: 'LOGOUT',
    });
  });
});
