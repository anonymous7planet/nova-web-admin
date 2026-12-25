import { toRequest, totalOf, weightSchema } from './weightForm';

const form = { hobby: '40', age: '25', region: '20', lifestyle: '15' };

describe('소개 점수 비율 폼', () => {
  it('네 칸을 더하고, 잘못 입력한 칸이 있으면 합계를 내지 않는다', () => {
    expect(totalOf(form)).toBe(100);
    expect(totalOf({ ...form, hobby: '0' })).toBe(60);
    for (const wrong of ['', '1.5', '-1', '101', '1e1']) {
      expect(totalOf({ ...form, hobby: wrong })).toBeNull();
      expect(weightSchema.safeParse({ ...form, hobby: wrong }).success).toBe(false);
    }
  });

  it('숫자로 바꿔 네 값을 모두 보낸다', () => {
    expect(toRequest({ ...form, hobby: '040' })).toEqual({
      hobby: 40,
      age: 25,
      region: 20,
      lifestyle: 15,
    });
  });
});
