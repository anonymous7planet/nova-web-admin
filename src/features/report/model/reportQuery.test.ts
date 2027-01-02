import { REPORT_QUERY_DEFAULTS, sanitizeReportQuery, toRequestParams } from './reportQuery';

it('빈 조건은 보내지 않는다', () => {
  expect(toRequestParams(REPORT_QUERY_DEFAULTS)).toEqual({ page: 0 });
});

it('잘못된 상태·사유는 빼고, uuid 는 앞뒤 공백을 지우고 40자까지만 보낸다', () => {
  const query = sanitizeReportQuery({
    status: 'WRONG',
    reasonCode: 'ABUSE',
    reportedUserUuid: ` ${'a'.repeat(41)} `,
    source: 'MATCH',
    nickname: '',
    page: 2,
  });
  expect(toRequestParams(query)).toEqual({
    source: 'MATCH',
    reasonCode: 'ABUSE',
    reportedUserUuid: 'a'.repeat(40),
    page: 2,
  });
});
