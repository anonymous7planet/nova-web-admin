/**
 * axios 공통 클라이언트 (모든 API 요청은 이 인스턴스로 보낸다)
 *
 * 인터셉터: Spring 의 Filter 처럼 요청이 나가기 전·응답이 들어온 뒤 공통 작업을 한다.
 *
 * ## 요청 인터셉터
 * 1. 공통 헤더(`headers.ts`)를 붙인다.
 * 2. access token 이 있으면 `Authorization: Bearer ...` 를 붙인다.
 *
 * ## 응답 인터셉터 (실패했을 때)
 * 1. `GATEWAY-401-04`(access token 만료) → 토큰 재발급 → **원래 요청을 1번 다시 보낸다**
 * 2. 재발급 실패·토큰 오류·이용 정지 → 토큰을 지우고 `auth:sessionExpired` 이벤트 발행 (로그인 화면으로)
 * 3. `COMMON-429-00`(요청 과다) + GET 요청 → `Retry-After` 초만큼 기다린 뒤 1번 다시 보낸다 (10초 이하일 때만)
 * 4. 파일로 받는 요청의 오류(Blob)도 JSON 으로 읽어 위와 똑같이 처리한다
 * 5. 모든 오류는 {@link NovaApiError} 로 바꿔 던진다
 *
 * ⚠️ `COMMON-504-00`(서비스 응답 시간 초과)은 서버에서 처리됐을 수 있으므로 자동으로 다시 보내지 않는다.
 *
 * 화면 코드에서는 이 인스턴스 대신 `http.get/post/...`(`http.ts`)를 쓴다.
 */
import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { refreshTokens, REFRESH_PATH } from '@/shared/auth/tokenRefresher';
import { tokenStore } from '@/shared/auth/tokenStore';
import { env } from '@/shared/config/env';
import { eventBus } from '@/shared/lib/eventBus';
import { sleep } from '@/shared/utils/async';
import { ErrorCode, isSessionEndedCode } from './errorCodes';
import { buildCommonHeaders, HEADER } from './headers';
import { NovaApiError } from './NovaApiError';

/** 요청마다 줄 수 있는 추가 옵션 */
declare module 'axios' {
  interface AxiosRequestConfig {
    /** true 면 Authorization 헤더를 붙이지 않는다 (로그인·가입 등) */
    skipAuth?: boolean;
    /** 내부용: 이미 한 번 재시도한 요청인지 */
    _retried?: boolean;
  }
}

/** 429 자동 재시도를 허용하는 최대 대기 시간 (초) */
const MAX_AUTO_RETRY_AFTER_SECONDS = 10;

export const apiClient = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: env.apiTimeout,
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.request.use((config) => {
  Object.entries(buildCommonHeaders()).forEach(([key, value]) => config.headers.set(key, value));
  // 파일 업로드(FormData)는 JSON 기본 헤더를 지운다.
  // 그대로 두면 axios 가 FormData 를 JSON 문자열로 바꿔 보내고, 지우면 브라우저가 multipart 경계(boundary)를 붙인다.
  if (config.data instanceof FormData) config.headers.delete('Content-Type');
  const token = tokenStore.getAccessToken();
  if (token && !config.skipAuth) {
    config.headers.set(HEADER.AUTHORIZATION, `Bearer ${token}`);
  }
  return config;
});

apiClient.interceptors.response.use(undefined, async (rawError: AxiosError) => {
  await readBlobError(rawError);
  const error = NovaApiError.from(rawError);
  const config = rawError.config as InternalAxiosRequestConfig | undefined;

  // 1. access token 만료 → 재발급 후 원래 요청 다시 보내기
  if (
    error.code === ErrorCode.TOKEN_EXPIRED &&
    config &&
    !config._retried &&
    config.url !== REFRESH_PATH
  ) {
    try {
      await refreshTokens();
    } catch (refreshError) {
      expireSession(NovaApiError.from(refreshError).code);
      throw NovaApiError.from(refreshError);
    }
    config._retried = true;
    return apiClient.request(config);
  }

  // 2. 다시 로그인해야 하는 오류
  if (isSessionEndedCode(error.code)) {
    expireSession(error.code);
    throw error;
  }

  // 3. 요청 과다 → GET 만 잠시 뒤 1번 재시도
  if (
    error.code === ErrorCode.TOO_MANY_REQUESTS &&
    config &&
    !config._retried &&
    (config.method ?? 'get').toLowerCase() === 'get' &&
    error.retryAfter != null &&
    error.retryAfter <= MAX_AUTO_RETRY_AFTER_SECONDS
  ) {
    config._retried = true;
    await sleep(error.retryAfter * 1000);
    return apiClient.request(config);
  }

  throw error;
});

/**
 * 파일로 받는 요청(`responseType: 'blob'`)은 오류 응답도 Blob 으로 온다.
 * JSON 으로 바꿔 두어야 토큰 재발급과 서버 문구 표시가 다른 요청과 똑같이 동작한다.
 */
async function readBlobError({ response }: AxiosError) {
  if (!response || !(response.data instanceof Blob)) return;
  try {
    response.data = JSON.parse(await response.data.text());
  } catch {
    // JSON 이 아니면 그대로 둔다 (알 수 없는 오류로 처리된다)
  }
}

function expireSession(reason: string) {
  tokenStore.clear();
  eventBus.emit('auth:sessionExpired', { reason });
}
