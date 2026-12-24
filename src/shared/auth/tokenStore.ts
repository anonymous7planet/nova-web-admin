/**
 * 로그인 토큰 보관소
 *
 * | 값 | 보관 위치 | 이유 |
 * |---|---|---|
 * | access token | **메모리** (변수) | 새로고침하면 사라지지만, 스크립트 공격(XSS)으로 꺼내 가기 가장 어렵다 |
 * | refresh token | **localStorage** | nova-api 가 refresh token 을 응답 본문으로 주고 요청 본문으로 받기 때문 (쿠키를 쓰지 않음) |
 *
 * - 새로고침하면 access token 이 없으므로, 앱 시작 시 refresh token 으로 다시 받는다 (`useAuthBootstrap`).
 * - 나중에 nova-api 가 refresh token 을 httpOnly 쿠키로 바꾸면 **이 파일만** 고치면 된다.
 *   (쿠키 방식이면 `getRefreshToken` 은 null 을 돌려주고, 재발급 요청에 `withCredentials` 를 켠다)
 *
 * ⚠️ 토큰 값은 console.log 등으로 출력하지 않는다.
 */
import { localStore } from '@/shared/utils/storage';

/** 서버가 내려주는 토큰 정보 (nova-api `TokenDto.IssueResponse`) */
export interface TokenInfo {
  accessToken: string;
  /** 항상 "Bearer" */
  tokenType: string;
  /** access token 남은 시간 (초) */
  expiresIn: number;
  refreshToken: string;
  /** refresh token 남은 시간 (초) */
  refreshTokenExpiresIn: number;
}

const REFRESH_TOKEN_KEY = 'auth.refreshToken';

let accessToken: string | null = null;
/** access token 만료 시각 (ms) */
let accessTokenExpiresAt: number | null = null;
const listeners = new Set<() => void>();

export const tokenStore = {
  /** 토큰이 바뀔 때마다 알려 준다. 돌려받은 함수를 부르면 그만 듣는다 (`useAdminRole` 용) */
  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },

  getAccessToken(): string | null {
    return accessToken;
  },

  /** access token 이 만료 직전(기본 30초 이내)이거나 이미 만료됐는지 */
  isAccessTokenExpiringSoon(marginMs = 30_000): boolean {
    if (!accessToken || accessTokenExpiresAt == null) return true;
    return accessTokenExpiresAt - Date.now() <= marginMs;
  },

  getRefreshToken(): string | null {
    return localStore.get<string>(REFRESH_TOKEN_KEY);
  },

  /** 로그인·재발급 응답의 토큰을 저장한다 */
  setTokens(tokenInfo: TokenInfo): void {
    accessToken = tokenInfo.accessToken;
    accessTokenExpiresAt = Date.now() + tokenInfo.expiresIn * 1000;
    // refresh token 은 만료 시간을 같이 저장해, 만료되면 자동으로 지워지게 한다
    localStore.set(REFRESH_TOKEN_KEY, tokenInfo.refreshToken, {
      ttl: tokenInfo.refreshTokenExpiresIn * 1000,
    });
    listeners.forEach((listener) => listener());
  },

  /** 모든 토큰을 지운다 (로그아웃·세션 만료) */
  clear(): void {
    accessToken = null;
    accessTokenExpiresAt = null;
    localStore.remove(REFRESH_TOKEN_KEY);
    listeners.forEach((listener) => listener());
  },
};
