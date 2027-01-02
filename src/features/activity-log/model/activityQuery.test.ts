import koActivityLog from '@/shared/i18n/locales/ko/activityLog.json';
import {
  ACTIVITY_ACTIONS,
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
    nickname: '',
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
        nickname: '',
        page: 1,
      }),
    ).toEqual({
      ...ACTIVITY_QUERY_DEFAULTS,
      loginId: 'a'.repeat(20),
      target: 'b'.repeat(40),
      nickname: '',
      page: 1,
    });
  });

  it('빈 조건과 페이지는 조건에 넣지 않는다', () => {
    expect(toFilterParams({ ...ACTIVITY_QUERY_DEFAULTS, action: 'LOGOUT' })).toEqual({
      action: 'LOGOUT',
    });
  });
});

it('검색할 수 있는 작업과 화면에 보일 이름이 서로 빠짐없이 맞는다', () => {
  expect(Object.keys(koActivityLog.action).toSorted()).toEqual([...ACTIVITY_ACTIONS].toSorted());
  expect(ACTIVITY_ACTIONS).toContain('GUEST_INQUIRY_ANSWER');
});
