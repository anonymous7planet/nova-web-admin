import { renderHook, waitFor } from '@testing-library/react';
import { http as mock, HttpResponse } from 'msw';
import { tokenStore } from '@/shared/auth/tokenStore';
import { API } from '@/test/msw/handlers';
import { fail, tokenInfo } from '@/test/msw/fixtures';
import { server } from '@/test/msw/server';
import { useAuthStore } from '../model/authStore';
import { useAuthBootstrap } from './useAuthBootstrap';

describe('useAuthBootstrap: 새로고침 후 로그인 상태 복원', () => {
  beforeEach(() => useAuthStore.setState({ user: null, status: 'checking' }));

  it('refresh token 이 없으면 로그인 안 됨', async () => {
    renderHook(() => useAuthBootstrap());
    await waitFor(() => expect(useAuthStore.getState().status).toBe('unauthenticated'));
  });

  it('refresh token 으로 재발급에 성공하면 로그인됨', async () => {
    tokenStore.setTokens(tokenInfo('saved'));
    renderHook(() => useAuthBootstrap());
    await waitFor(() => expect(useAuthStore.getState().status).toBe('authenticated'));
    expect(tokenStore.getAccessToken()).toBe('access-refreshed');
  });

  it('재발급에 실패하면 토큰을 지우고 로그인 안 됨', async () => {
    tokenStore.setTokens(tokenInfo('saved'));
    server.use(
      mock.post(API('/api/auth/v1/token/refresh'), () =>
        HttpResponse.json(fail({ code: 'AUTH-401-03' }), { status: 401 }),
      ),
    );
    renderHook(() => useAuthBootstrap());
    await waitFor(() => expect(useAuthStore.getState().status).toBe('unauthenticated'));
    expect(tokenStore.getRefreshToken()).toBeNull();
  });
});
