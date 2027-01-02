import { MEMBER_QUERY_DEFAULTS, sanitizeMemberQuery, toRequestParams } from './memberQuery';

/** 전체 회원 목록, 관리자 이상 */
const ALL = { canViewMatch: true };

describe('회원 목록 조건', () => {
  it('올바른 값은 그대로 둔다', () => {
    const query = {
      nickname: '별빛',
      status: 'NORMAL',
      gender: 'M',
      serviceMode: 'DATE',
      approval: 'WAITING',
      joinedFrom: '2026-12-01',
      joinedTo: '2026-12-31',
      minAge: '0',
      maxAge: '120',
      city: '서울',
      reported: 'false',
      lastLoginFrom: '2026-12-01',
      lastLoginTo: '2026-12-31',
      inactiveDays: '23',
      dormant: 'true',
      sort: 'LAST_LOGIN',
      page: 2,
    };
    expect(sanitizeMemberQuery(query, ALL)).toEqual(query);
  });

  it('주소에 잘못된 값이 있으면 그 조건만 뺀다', () => {
    expect(
      sanitizeMemberQuery(
        {
          nickname: ` ${'가'.repeat(25)} `,
          status: 'WRONG',
          gender: 'X',
          serviceMode: 'match',
          approval: 'PENDING',
          joinedFrom: '2026-02-30',
          joinedTo: 'abc',
          minAge: '-1',
          maxAge: '121',
          // 예전의 긴 이름은 서버에 없는 값이다
          city: '서울특별시',
          reported: 'yes',
          lastLoginFrom: 'abc',
          lastLoginTo: '2026-13-01',
          inactiveDays: '6',
          dormant: 'yes',
          sort: 'JOINED_DESC',
          page: 1,
        },
        ALL,
      ),
    ).toEqual({ ...MEMBER_QUERY_DEFAULTS, nickname: '가'.repeat(20), page: 1 });
  });

  it('예전 소개팅 값(FRIEND)은 서버가 받지 않으므로 뺀다', () => {
    const query = { ...MEMBER_QUERY_DEFAULTS, serviceMode: 'FRIEND' };
    expect(sanitizeMemberQuery(query, ALL)).toEqual(MEMBER_QUERY_DEFAULTS);
  });

  it('빈 조건은 서버로 보내지 않는다', () => {
    expect(toRequestParams({ ...MEMBER_QUERY_DEFAULTS, status: 'PENDING' })).toEqual({
      status: 'PENDING',
      page: 0,
      size: 20,
    });
  });
});
