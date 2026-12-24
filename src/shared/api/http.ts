/**
 * API 요청 함수 모음 (화면·기능 코드는 이것만 쓴다)
 *
 * - POST·PUT·PATCH 본문을 자동으로 `{ body: ... }` 로 감싼다 (nova-api `NovaRequest`).
 * - 응답 `NovaResponse` 에서 `data` 만 꺼내 돌려준다.
 * - 실패하면 {@link NovaApiError} 를 던진다.
 *
 * 비유: Spring 의 `RestClient` 를 한 번 더 감싼 서비스 클래스.
 *
 * @example
 * // GET /api/system/v1/notices?page=1
 * const notices = await http.get<Notice[]>('/api/system/v1/notices', { params: { page: 1 } });
 *
 * // POST /api/auth/v1/login  본문: { "body": { "email": ..., "password": ... } }
 * const result = await http.post<LoginResponse>('/api/auth/v1/login', form, { skipAuth: true });
 *
 * ⚠️ nova-api 게이트웨이 CORS 설정은 현재 GET·POST·PUT·DELETE 만 허용한다.
 *    `http.patch` 를 쓰려면 게이트웨이 CORS 에 PATCH 를 추가해야 한다.
 */
import type { AxiosRequestConfig } from 'axios';
import { getFileNameFromDisposition } from '@/shared/utils/file';
import { buildQueryString, type QueryParams } from '@/shared/utils/url';
import { apiClient } from './client';
import { NovaApiError } from './NovaApiError';
import { isNovaResponse, type NovaResponse } from './types';

/** 요청 옵션 (axios 옵션 + 쿼리 파라미터) */
export interface RequestOptions extends Omit<
  AxiosRequestConfig,
  'params' | 'url' | 'method' | 'data'
> {
  /** 쿼리 파라미터. 빈 값은 자동으로 빠진다 */
  params?: QueryParams;
}

function toConfig(options?: RequestOptions): AxiosRequestConfig {
  if (!options) return {};
  const { params, ...rest } = options;
  return {
    ...rest,
    params,
    paramsSerializer: { serialize: (p: QueryParams) => buildQueryString(p) },
  };
}

function unwrap<T>(response: { data: unknown }): T {
  const body = response.data;
  if (isNovaResponse(body)) {
    if (!body.success && body.error) {
      throw new NovaApiError({
        status: 200,
        error: body.error,
        traceId: body.traceId,
        path: body.path,
      });
    }
    return body.data as T;
  }
  // NovaResponse 형식이 아닌 응답(외부 API 등)은 그대로 돌려준다
  return body as T;
}

/** 다운로드 결과 */
export interface DownloadResult {
  blob: Blob;
  /** Content-Disposition 헤더의 파일 이름 (없으면 null) */
  fileName: string | null;
}

export const http = {
  async get<T>(url: string, options?: RequestOptions): Promise<T> {
    return unwrap<T>(await apiClient.get<NovaResponse<T>>(url, toConfig(options)));
  },

  async post<T, B = unknown>(url: string, body?: B, options?: RequestOptions): Promise<T> {
    return unwrap<T>(await apiClient.post<NovaResponse<T>>(url, wrapBody(body), toConfig(options)));
  },

  async put<T, B = unknown>(url: string, body?: B, options?: RequestOptions): Promise<T> {
    return unwrap<T>(await apiClient.put<NovaResponse<T>>(url, wrapBody(body), toConfig(options)));
  },

  async patch<T, B = unknown>(url: string, body?: B, options?: RequestOptions): Promise<T> {
    return unwrap<T>(
      await apiClient.patch<NovaResponse<T>>(url, wrapBody(body), toConfig(options)),
    );
  },

  async delete<T = void>(url: string, options?: RequestOptions): Promise<T> {
    return unwrap<T>(await apiClient.delete<NovaResponse<T>>(url, toConfig(options)));
  },

  /** 파일을 Blob 으로 받는다. `downloadBlob(result.blob, result.fileName ?? '기본이름')` 과 함께 쓴다 */
  async download(url: string, options?: RequestOptions): Promise<DownloadResult> {
    const response = await apiClient.get<Blob>(url, { ...toConfig(options), responseType: 'blob' });
    return {
      blob: response.data,
      fileName: getFileNameFromDisposition(response.headers['content-disposition'] as string),
    };
  },
};

/** 본문이 없으면 보내지 않고, 있으면 `{ body }` 로 감싼다. FormData(파일 업로드)는 그대로 보낸다 */
function wrapBody<B>(body: B | undefined) {
  if (body === undefined) return undefined;
  if (body instanceof FormData) return body;
  return { body };
}
