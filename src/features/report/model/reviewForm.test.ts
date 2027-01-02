import {
  VIOLATION_POINTS,
  toViolationRequest,
  violationSchema,
  type ViolationFormValues,
} from './reviewForm';

const VALID: ViolationFormValues = {
  violationCode: 'ABUSE',
  points: '',
  sameIncidentReportId: '',
  memo: '욕설 확인',
  source: 'DATE',
};

it.each<[string, Partial<ViolationFormValues>, string[][]]>([
  ['모두 맞음', {}, []],
  ['기타는 점수 필수', { violationCode: 'OTHER' }, [['points', 'validation.select']]],
  ['기타에 점수를 고름', { violationCode: 'OTHER', points: '3' }, []],
  ['같은 사건이면 점수가 없어도 됨', { violationCode: 'OTHER', sameIncidentReportId: '5' }, []],
  [
    '신고 번호 0',
    { sameIncidentReportId: '0' },
    [['sameIncidentReportId', 'report:review.sameIncidentFormat']],
  ],
  [
    '신고 번호가 글자',
    { sameIncidentReportId: '5번' },
    [['sameIncidentReportId', 'report:review.sameIncidentFormat']],
  ],
  ['판단 근거 없음', { memo: ' ' }, [['memo', 'validation.required']]],
  ['판단 근거 1,000자', { memo: '가'.repeat(1000) }, []],
  ['판단 근거 1,001자', { memo: '가'.repeat(1001) }, [['memo', 'validation.tooLong']]],
])('1차 검토 규칙: %s', (_name, overrides, issues) => {
  const result = violationSchema.safeParse({ ...VALID, ...overrides });
  expect((result.error?.issues ?? []).map(({ path, message }) => [path[0], message])).toEqual(
    issues,
  );
});

it('점수는 기타 위반일 때만 보낸다', () => {
  // 기타에서 점수를 고른 뒤 다른 항목으로 바꾼 경우
  expect(toViolationRequest({ ...VALID, points: '3' })).toMatchObject({ points: null });
  expect(toViolationRequest({ ...VALID, violationCode: 'OTHER', points: '3' })).toMatchObject({
    points: 3,
    sameIncidentReportId: null,
  });
  expect(
    toViolationRequest({
      ...VALID,
      violationCode: 'OTHER',
      points: '3',
      sameIncidentReportId: '5',
    }),
  ).toMatchObject({ points: null, sameIncidentReportId: 5 });
});

it('금전 요구·사기는 3점, 영업·종교 권유는 2점이다', () => {
  expect(VIOLATION_POINTS).toMatchObject({ MONEY_SCAM: 3, SOLICITATION: 2 });
});

it('신고 출처는 바꿨을 때만 보낸다', () => {
  expect(toViolationRequest(VALID, 'DATE')).not.toHaveProperty('source');
  expect(toViolationRequest(VALID, 'FRIEND')).toHaveProperty('source', 'DATE');
});
