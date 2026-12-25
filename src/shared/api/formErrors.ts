/**
 * 서버 입력값 오류(violations)를 react-hook-form 입력칸에 연결한다.
 *
 * 서버가 `error.violations: [{ field: 'email', message: '...' }]` 를 보내면
 * 해당 입력칸 아래에 문구가 나온다. `body.email` 처럼 와도 `email` 칸에 연결한다. 연결한 오류가 있으면 true 를 돌려준다.
 *
 * @example
 * const { setError } = useForm<LoginForm>();
 * mutation.mutate(values, {
 *   onError: (e) => {
 *     if (!applyServerViolations(e, setError)) handleApiError(e);
 *   },
 * });
 *
 * @example
 * // 서버 필드 이름이 폼과 다를 때 (예: 서버 `passwordMatch` → 폼 `passwordConfirm`)
 * applyServerViolations(e, setError, {
 *   mapField: (field) => (field === 'passwordMatch' ? 'passwordConfirm' : field),
 * });
 */
import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import { isNovaApiError } from './NovaApiError';

/** 요청 본문이 `{ body: ... }` 로 감싸여 있어, 서버는 `body.email` 처럼 감싼 곳부터 센 이름을 보낸다 */
const BODY_PREFIX = /^body\./;

export interface ApplyServerViolationsOptions {
  /** 서버 필드 이름(앞의 `body.` 는 뗀 것) → 폼 필드 이름 (같으면 생략) */
  mapField?: (field: string) => string;
  /** 첫 번째 오류 칸에 포커스할지 (기본 true). 화면에 없는 칸이면 false 로 둔다 */
  shouldFocus?: boolean;
}

export function applyServerViolations<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  { mapField = (field) => field, shouldFocus = true }: ApplyServerViolationsOptions = {},
): boolean {
  if (!isNovaApiError(error) || !error.hasViolations) return false;
  error.violations.forEach((violation, index) => {
    setError(
      mapField(violation.field.replace(BODY_PREFIX, '')) as Path<T>,
      { type: 'server', message: violation.message },
      { shouldFocus: shouldFocus && index === 0 },
    );
  });
  return true;
}
