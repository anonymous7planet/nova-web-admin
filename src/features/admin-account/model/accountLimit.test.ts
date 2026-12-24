import { limitSchema, toFormValues, toUpdateRequest } from './accountLimit';

const limits = { maxSystem: 10, maxAdmin: 20, maxManager: null, maxAnalyst: 0 };

/** 최고관리자 칸의 오류 문구 (없으면 빈 배열) */
const errorsOf = (value: string) =>
  limitSchema
    .safeParse({ ...toFormValues(limits), maxSystem: { unlimited: false, value } })
    .error?.issues.map(({ message }) => message) ?? [];

describe('관리자 인원 제한 폼', () => {
  it('서버 값을 폼으로 바꿨다가 되돌려도 그대로다', () => {
    expect(toUpdateRequest(toFormValues(limits))).toEqual(limits);
    expect(limitSchema.safeParse(toFormValues(limits)).success).toBe(true);
  });

  it.each([
    ['1', []],
    ['10', []],
    ['0', ['adminAccount:limit.systemRange']],
    ['11', ['adminAccount:limit.systemRange']],
    ['', ['validation.required']],
    ['1.5', ['validation.wholeNumber']],
  ])('최고관리자 "%s" → %j', (value, expected) => {
    expect(errorsOf(value)).toEqual(expected);
  });
});
