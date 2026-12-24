/**
 * access token 재발급
 *
 * - `POST /api/auth/v1/token/refresh`, 본문 `{ body: { refreshToken } }`
 * - **한 번만 요청한다(single-flight)**: 여러 API 가 동시에 만료 오류를 받아도 재발급 요청은 1번만 보내고,
 *   나머지는 그 결과를 함께 기다린다. (refresh token 이 바뀌므로 두 번 보내면 두 번째가 실패한다)
 * - 인터셉터가 없는 별도 axios 로 보낸다 (재발급 요청이 다시 재발급을 부르는 무한 반복 방지)
 */
import axios from 'axios';
import { buildCommonHeaders } from '@/shared/api/headers';
import { NovaApiError } from '@/shared/api/NovaApiError';
import type { NovaResponse } from '@/shared/api/types';
import { env } from '@/shared/config/env';
import { tokenStore, type TokenInfo } from './tokenStore';

/** 재발급 API 경로 */
export const REFRESH_PATH = '/api/auth/v1/token/refresh';

const refreshClient = axios.create({ baseURL: env.apiBaseUrl, timeout: env.apiTimeout });

let pending: Promise<TokenInfo> | null = null;

/**
 * refresh token 으로 새 토큰을 받아 저장한다.
 * 실패하면 NovaApiError 를 던진다 (refresh token 이 없으면 AUTH-401-03 과 같은 취급).
 */
export function refreshTokens(): Promise<TokenInfo> {
  pending ??= doRefresh().finally(() => {
    pending = null;
  });
  return pending;
}

async function doRefresh(): Promise<TokenInfo> {
  const refreshToken = tokenStore.getRefreshToken();
  if (!refreshToken) {
    throw new NovaApiError({
      status: 401,
      error: { code: 'AUTH-401-03', message: '', displayType: 'NONE', violations: [] },
    });
  }
  try {
    const { data } = await refreshClient.post<NovaResponse<{ tokenInfo: TokenInfo }>>(
      REFRESH_PATH,
      { body: { refreshToken } },
      { headers: buildCommonHeaders() },
    );
    const tokenInfo = data.data?.tokenInfo;
    if (!tokenInfo) throw new Error('재발급 응답에 tokenInfo 가 없습니다.');
    tokenStore.setTokens(tokenInfo);
    return tokenInfo;
  } catch (error) {
    throw NovaApiError.from(error);
  }
}
