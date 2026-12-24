/**
 * API 오류 (모든 API 실패는 이 타입으로 바뀌어 던져진다)
 *
 * Spring 의 `NovaApplicationException` 처럼 오류 코드·표시 방식·입력 오류 목록을 담는다.
 * axios 오류를 그대로 다루지 않고 이 클래스만 다루면 된다.
 *
 * @example
 * try {
 *   await authApi.login(form);
 * } catch (e) {
 *   if (isNovaApiError(e) && e.code === 'AUTH-400-03') { ... }
 * }
 */
import { isAxiosError } from 'axios';
import i18n from '@/shared/i18n';
import { ErrorCode } from './errorCodes';
import { DisplayType, isNovaResponse, type NovaErrorResponse, type Violation } from './types';

export class NovaApiError extends Error {
  override readonly name = 'NovaApiError';
  /** HTTP 상태 코드 (응답이 없으면 0) */
  readonly status: number;
  /** 오류 코드 (예: AUTH-400-03) */
  readonly code: string;
  readonly displayType: DisplayType;
  readonly violations: Violation[];
  /** 요청 추적 ID (문의할 때 함께 전달) */
  readonly traceId: string | null;
  /** 요청 경로 */
  readonly path: string | null;
  /** 429 응답의 Retry-After (초) */
  readonly retryAfter: number | null;

  constructor(params: {
    status: number;
    error: NovaErrorResponse;
    traceId?: string | null;
    path?: string | null;
    retryAfter?: number | null;
    cause?: unknown;
  }) {
    super(params.error.message, { cause: params.cause });
    this.status = params.status;
    this.code = params.error.code;
    this.displayType = params.error.displayType;
    this.violations = params.error.violations ?? [];
    this.traceId = params.traceId ?? null;
    this.path = params.path ?? null;
    this.retryAfter = params.retryAfter ?? null;
  }

  /** 입력값 오류가 있는지 */
  get hasViolations(): boolean {
    return this.violations.length > 0;
  }

  /**
   * 어떤 오류든 NovaApiError 로 바꾼다.
   * - nova-api 오류 응답 → 서버의 code·message 사용
   * - 시간 초과·네트워크 오류 → 프론트 코드(CLIENT-*)와 번역 문구 사용
   */
  static from(error: unknown): NovaApiError {
    if (error instanceof NovaApiError) return error;

    if (isAxiosError(error)) {
      const response = error.response;
      if (response && isNovaResponse(response.data) && response.data.error) {
        const retryAfter = Number(response.headers?.['retry-after']);
        return new NovaApiError({
          status: response.status,
          error: response.data.error,
          traceId: response.data.traceId ?? response.headers?.['x-trace-id'] ?? null,
          path: response.data.path,
          retryAfter: Number.isFinite(retryAfter) ? retryAfter : null,
          cause: error,
        });
      }
      if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
        return NovaApiError.client(ErrorCode.REQUEST_TIMEOUT, 'error.timeout', error);
      }
      if (!response) {
        return NovaApiError.client(ErrorCode.NETWORK_ERROR, 'error.network', error);
      }
      return NovaApiError.client(ErrorCode.UNKNOWN_ERROR, 'error.unknown', error, response.status);
    }

    return NovaApiError.client(ErrorCode.UNKNOWN_ERROR, 'error.unknown', error);
  }

  /** 서버 응답이 없을 때 프론트에서 오류를 만든다 */
  private static client(code: string, messageKey: string, cause: unknown, status = 0) {
    return new NovaApiError({
      status,
      error: {
        code,
        message: i18n.t(messageKey),
        displayType: DisplayType.TOAST,
        violations: [],
      },
      cause,
    });
  }
}

/** NovaApiError 인지 확인한다 */
export function isNovaApiError(error: unknown): error is NovaApiError {
  return error instanceof NovaApiError;
}
