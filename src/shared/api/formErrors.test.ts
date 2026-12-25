import { applyServerViolations } from './formErrors';
import { NovaApiError } from './NovaApiError';

function apiError(violations: { field: string; message: string }[]) {
  return new NovaApiError({
    status: 400,
    error: { code: 'COMMON-400-01', message: '입력값 오류', displayType: 'TOAST', violations },
  });
}

describe('applyServerViolations', () => {
  it('violations 를 입력칸 오류로 연결하고 첫 칸에 포커스한다', () => {
    const setError = vi.fn();
    const applied = applyServerViolations(
      apiError([
        { field: 'email', message: '이미 사용 중' },
        { field: 'name', message: '필수' },
      ]),
      setError,
    );
    expect(applied).toBe(true);
    expect(setError).toHaveBeenNthCalledWith(
      1,
      'email',
      { type: 'server', message: '이미 사용 중' },
      { shouldFocus: true },
    );
    expect(setError).toHaveBeenNthCalledWith(
      2,
      'name',
      { type: 'server', message: '필수' },
      { shouldFocus: false },
    );
  });

  it('mapField 로 서버 필드 이름을 폼 필드 이름으로 바꾸고, shouldFocus 를 끌 수 있다', () => {
    const setError = vi.fn();
    applyServerViolations(apiError([{ field: 'passwordMatch', message: '불일치' }]), setError, {
      mapField: (field) => (field === 'passwordMatch' ? 'passwordConfirm' : field),
      shouldFocus: false,
    });
    expect(setError).toHaveBeenCalledWith(
      'passwordConfirm',
      { type: 'server', message: '불일치' },
      { shouldFocus: false },
    );
  });

  it('요청을 감싼 body 부터 센 이름에서 앞의 body 를 떼고, mapField 에도 뗀 이름을 준다', () => {
    const setError = vi.fn();
    applyServerViolations(
      apiError([
        { field: 'body.email', message: 'a' },
        { field: 'body.choices[1].text', message: 'b' },
        { field: 'body.passwordMatch', message: 'c' },
        { field: 'bodyType', message: 'd' },
      ]),
      setError,
      { mapField: (field) => (field === 'passwordMatch' ? 'passwordConfirm' : field) },
    );
    expect(setError.mock.calls.map(([field]) => field as string)).toEqual([
      'email',
      'choices[1].text',
      'passwordConfirm',
      'bodyType',
    ]);
  });

  it('violations 가 없거나 다른 오류면 false', () => {
    const setError = vi.fn();
    expect(applyServerViolations(apiError([]), setError)).toBe(false);
    expect(applyServerViolations(new Error('x'), setError)).toBe(false);
    expect(setError).not.toHaveBeenCalled();
  });
});
