import { tokenInfo } from '@/test/msw/fixtures';
import { tokenStore } from './tokenStore';

describe('tokenStore', () => {
  afterEach(() => vi.useRealTimers());

  it('access token 은 메모리, refresh token 은 localStorage 에 저장한다', () => {
    tokenStore.setTokens(tokenInfo('1'));
    expect(tokenStore.getAccessToken()).toBe('access-1');
    expect(tokenStore.getRefreshToken()).toBe('refresh-1');
    expect(JSON.stringify(localStorage)).not.toContain('access-1');
  });

  it('clear 는 모두 지운다', () => {
    tokenStore.setTokens(tokenInfo('1'));
    tokenStore.clear();
    expect(tokenStore.getAccessToken()).toBeNull();
    expect(tokenStore.getRefreshToken()).toBeNull();
  });

  it('access token 만료 임박 여부', () => {
    vi.useFakeTimers();
    tokenStore.setTokens({ ...tokenInfo('1'), expiresIn: 60 });
    expect(tokenStore.isAccessTokenExpiringSoon()).toBe(false);
    vi.advanceTimersByTime(31_000);
    expect(tokenStore.isAccessTokenExpiringSoon()).toBe(true);
  });

  it('토큰이 바뀌거나 지워지면 알리고, 구독을 끊으면 알리지 않는다', () => {
    const listener = vi.fn();
    const unsubscribe = tokenStore.subscribe(listener);
    tokenStore.setTokens(tokenInfo('1'));
    tokenStore.clear();
    expect(listener).toHaveBeenCalledTimes(2);
    unsubscribe();
    tokenStore.setTokens(tokenInfo('2'));
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it('refresh token 은 만료 시간이 지나면 사라진다', () => {
    vi.useFakeTimers();
    tokenStore.setTokens({ ...tokenInfo('1'), refreshTokenExpiresIn: 10 });
    vi.advanceTimersByTime(10_001);
    expect(tokenStore.getRefreshToken()).toBeNull();
  });
});
