import { isFull, MAX_LIMIT } from '@/shared/utils/limitValue';
import { limitSchema, toFormValues, toUpdateRequest } from './limitForm';

const limits = { maxMale: 50, maxFemale: null, maxOther: 0, maxDaily: 20 };

/** 남성 정원 칸의 오류 문구 (없으면 undefined) */
function errorOf(value: string, unlimited = false) {
  const form = { ...toFormValues(limits), maxMale: { unlimited, value } };
  return limitSchema.safeParse(form).error?.issues[0]?.message;
}

describe('가입 인원 제한 폼 변환', () => {
  it('서버 값을 폼으로 바꿨다가 되돌려도 null(제한 없음)과 0(가입 안 받음)이 그대로다', () => {
    expect(toUpdateRequest(toFormValues(limits))).toEqual(limits);
  });

  it('제한 없음을 고르면 남아 있는 숫자와 관계없이 null 을 보낸다', () => {
    const form = { ...toFormValues(limits), maxMale: { unlimited: true, value: '50' } };
    expect(toUpdateRequest(form).maxMale).toBeNull();
  });
});

describe('가입 인원 제한 입력 규칙', () => {
  it.each(['0', '1', ' 30 ', String(MAX_LIMIT)])('%s 은(는) 통과한다', (value) => {
    expect(errorOf(value)).toBeUndefined();
  });

  it.each([
    ['', 'validation.required'],
    ['-1', 'validation.wholeNumber'],
    ['1.5', 'validation.wholeNumber'],
    ['1e3', 'validation.wholeNumber'],
    [String(MAX_LIMIT + 1), 'validation.numberTooLarge'],
  ])('"%s" 은(는) %s 오류다', (value, message) => {
    expect(errorOf(value)).toBe(message);
  });

  it('제한 없음이면 칸이 비어 있어도 된다', () => {
    expect(errorOf('', true)).toBeUndefined();
  });
});

it.each([
  [null, 100, false],
  [50, 49, false],
  [50, 50, true],
  [50, 51, true],
  [0, 0, true],
])('isFull(%s, %s) → %s', (max, count, expected) => {
  expect(isFull(max, count)).toBe(expected);
});
