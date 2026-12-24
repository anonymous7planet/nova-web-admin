/**
 * http·axios 클라이언트 통합 테스트 (MSW 가짜 서버 사용)
 *
 * 공통 헤더, 본문 감싸기, 응답 data 꺼내기, 오류 변환, 토큰 자동 재발급을 검사한다.
 */
import type { InternalAxiosRequestConfig } from 'axios';
import { http as mock, HttpResponse } from 'msw';
import { tokenStore } from '@/shared/auth/tokenStore';
import { eventBus } from '@/shared/lib/eventBus';
import { API } from '@/test/msw/handlers';
import { fail, ok, tokenInfo } from '@/test/msw/fixtures';
import { server } from '@/test/msw/server';
import { apiClient } from './client';
import { ErrorCode } from './errorCodes';
import { http } from './http';
import { NovaApiError } from './NovaApiError';

describe('http', () => {
  it('공통 헤더를 붙이고 응답의 data 만 돌려준다', async () => {
    let headers: Headers | undefined;
    server.use(
      mock.get(API('/api/test'), ({ request }) => {
        headers = request.headers;
        return HttpResponse.json(ok({ id: 1 }));
      }),
    );

    await expect(http.get<{ id: number }>('/api/test')).resolves.toEqual({ id: 1 });
    expect(headers?.get('X-Nova-Secret')).toBe('test-nova-secret');
    expect(headers?.get('X-Device-Type')).toBe('WEB');
    expect(headers?.get('X-Device-Id')).toMatch(/^[0-9a-f-]{36}$/);
    expect(headers?.get('Accept-Language')).toBe('ko');
    expect(headers?.get('Authorization')).toBeNull();
  });

  it('POST 본문을 { body } 로 감싸고, 쿼리의 빈 값은 뺀다', async () => {
    let received: unknown;
    let url: URL | undefined;
    server.use(
      mock.post(API('/api/test'), async ({ request }) => {
        received = await request.json();
        url = new URL(request.url);
        return HttpResponse.json(ok(null));
      }),
    );

    await http.post('/api/test', { name: 'nova' }, { params: { page: 1, q: '' } });
    expect(received).toEqual({ body: { name: 'nova' } });
    expect(url?.search).toBe('?page=1');
  });

  it('access token 이 있으면 Authorization 헤더를 붙인다', async () => {
    tokenStore.setTokens(tokenInfo('A'));
    let auth: string | null = null;
    server.use(
      mock.get(API('/api/test'), ({ request }) => {
        auth = request.headers.get('Authorization');
        return HttpResponse.json(ok(null));
      }),
    );
    await http.get('/api/test');
    expect(auth).toBe('Bearer access-A');
  });

  it('실패 응답은 NovaApiError 로 바꿔 던진다', async () => {
    server.use(
      mock.get(API('/api/test'), () =>
        HttpResponse.json(
          fail({
            code: 'COMMON-400-01',
            message: '입력값 오류',
            displayType: 'ALERT',
            violations: [{ field: 'email', message: '형식 오류' }],
          }),
          { status: 400 },
        ),
      ),
    );

    const error = await http.get('/api/test').catch((e: unknown) => e);
    expect(error).toBeInstanceOf(NovaApiError);
    expect(error).toMatchObject({
      status: 400,
      code: 'COMMON-400-01',
      message: '입력값 오류',
      displayType: 'ALERT',
      traceId: 'test-trace-id',
      hasViolations: true,
    });
  });

  it('네트워크 오류는 CLIENT 코드와 번역 문구로 바뀐다', async () => {
    server.use(mock.get(API('/api/test'), () => HttpResponse.error()));
    const error = (await http.get('/api/test').catch((e: unknown) => e)) as NovaApiError;
    expect(error.code).toBe(ErrorCode.NETWORK_ERROR);
    expect(error.message).toBe('네트워크 연결을 확인해 주세요.');
  });

  describe('토큰 자동 재발급', () => {
    it('GATEWAY-401-04 면 재발급 후 원래 요청을 새 토큰으로 다시 보낸다', async () => {
      tokenStore.setTokens(tokenInfo('old'));
      const authHeaders: (string | null)[] = [];
      server.use(
        mock.get(API('/api/me'), ({ request }) => {
          const auth = request.headers.get('Authorization');
          authHeaders.push(auth);
          if (auth === 'Bearer access-old') {
            return HttpResponse.json(fail({ code: 'GATEWAY-401-04' }), { status: 401 });
          }
          return HttpResponse.json(ok({ name: '홍길동' }));
        }),
      );

      await expect(http.get('/api/me')).resolves.toEqual({ name: '홍길동' });
      expect(authHeaders).toEqual(['Bearer access-old', 'Bearer access-refreshed']);
      expect(tokenStore.getRefreshToken()).toBe('refresh-refreshed');
    });

    it('동시에 여러 요청이 만료돼도 재발급은 1번만 한다', async () => {
      tokenStore.setTokens(tokenInfo('old'));
      let refreshCount = 0;
      server.use(
        mock.post(API('/api/auth/v1/token/refresh'), () => {
          refreshCount++;
          return HttpResponse.json(ok({ tokenInfo: tokenInfo('new') }));
        }),
        mock.get(API('/api/item/:id'), ({ request, params }) =>
          request.headers.get('Authorization') === 'Bearer access-new'
            ? HttpResponse.json(ok(params.id))
            : HttpResponse.json(fail({ code: 'GATEWAY-401-04' }), { status: 401 }),
        ),
      );

      const results = await Promise.all(['1', '2', '3'].map((id) => http.get(`/api/item/${id}`)));
      expect(results).toEqual(['1', '2', '3']);
      expect(refreshCount).toBe(1);
    });

    it('재발급에 실패하면 토큰을 지우고 sessionExpired 이벤트를 발행한다', async () => {
      tokenStore.setTokens(tokenInfo('old'));
      const onExpired = vi.fn();
      eventBus.on('auth:sessionExpired', onExpired);
      server.use(
        mock.get(API('/api/me'), () =>
          HttpResponse.json(fail({ code: 'GATEWAY-401-04' }), { status: 401 }),
        ),
        mock.post(API('/api/auth/v1/token/refresh'), () =>
          HttpResponse.json(fail({ code: 'AUTH-401-04' }), { status: 401 }),
        ),
      );

      const error = (await http.get('/api/me').catch((e: unknown) => e)) as NovaApiError;
      expect(error.code).toBe('AUTH-401-04');
      expect(tokenStore.getAccessToken()).toBeNull();
      expect(tokenStore.getRefreshToken()).toBeNull();
      expect(onExpired).toHaveBeenCalledWith({ reason: 'AUTH-401-04' });
    });

    it('토큰 오류(GATEWAY-401-02)는 재발급 없이 세션을 끝낸다', async () => {
      const onExpired = vi.fn();
      eventBus.on('auth:sessionExpired', onExpired);
      server.use(
        mock.get(API('/api/me'), () =>
          HttpResponse.json(fail({ code: 'GATEWAY-401-02' }), { status: 401 }),
        ),
      );
      await expect(http.get('/api/me')).rejects.toBeInstanceOf(NovaApiError);
      expect(onExpired).toHaveBeenCalledOnce();
    });
  });

  it('429 + GET: Retry-After 초만큼 기다렸다가 1번 다시 보낸다', async () => {
    let count = 0;
    server.use(
      mock.get(API('/api/list'), () => {
        count++;
        return count === 1
          ? HttpResponse.json(fail({ code: 'COMMON-429-00' }), {
              status: 429,
              headers: { 'Retry-After': '0' },
            })
          : HttpResponse.json(ok([1]));
      }),
    );
    await expect(http.get('/api/list')).resolves.toEqual([1]);
    expect(count).toBe(2);
  });

  it('429 + POST: 자동으로 다시 보내지 않는다', async () => {
    let count = 0;
    server.use(
      mock.post(API('/api/save'), () => {
        count++;
        return HttpResponse.json(fail({ code: 'COMMON-429-00' }), {
          status: 429,
          headers: { 'Retry-After': '0' },
        });
      }),
    );
    await expect(http.post('/api/save', {})).rejects.toMatchObject({ code: 'COMMON-429-00' });
    expect(count).toBe(1);
  });
});

describe('http 파일 업로드 (FormData)', () => {
  // 네트워크로 보내기 직전의 요청을 본다 (어댑터 교체).
  // MSW 는 Node 24 + jsdom 에서 jsdom 의 FormData 본문을 읽지 못해서 쓰지 않는다.
  const originalAdapter = apiClient.defaults.adapter;
  afterEach(() => {
    apiClient.defaults.adapter = originalAdapter;
  });

  it('FormData 는 { body } 로 감싸지 않고, JSON 헤더 없이 그대로 보낸다', async () => {
    let sent: InternalAxiosRequestConfig | undefined;
    apiClient.defaults.adapter = async (config) => {
      sent = config;
      return { data: ok(null), status: 200, statusText: 'OK', headers: {}, config };
    };
    const form = new FormData();
    form.append('files', new File(['a'], 'a.jpg', { type: 'image/jpeg' }));
    form.append('files', new File(['b'], 'b.jpg', { type: 'image/jpeg' }));

    await http.put('/api/test/upload', form);

    // JSON 헤더가 남으면 axios 가 FormData 를 JSON 글자로 바꿔 버린다.
    // (브라우저에서는 XHR 어댑터가 Content-Type 을 지우고 multipart 경계를 붙인다)
    expect(String(sent?.headers.getContentType() ?? '')).not.toMatch(/json/);
    expect(sent?.data).toBeInstanceOf(FormData);
    expect((sent!.data as FormData).getAll('files')).toHaveLength(2);
  });

  describe('파일 받기 (오류도 Blob 으로 온다)', () => {
    it('토큰이 만료됐으면 재발급 후 다시 받는다', async () => {
      tokenStore.setTokens(tokenInfo('old'));
      server.use(
        mock.get(API('/api/file'), ({ request }) =>
          request.headers.get('Authorization') === 'Bearer access-old'
            ? HttpResponse.json(fail({ code: 'GATEWAY-401-04' }), { status: 401 })
            : new HttpResponse('abc'),
        ),
      );
      const { blob } = await http.download('/api/file');
      expect(blob.size).toBe(3);
      expect(tokenStore.getAccessToken()).toBe('access-refreshed');
    });

    it('서버가 거절하면 서버의 코드와 문구를 쓴다', async () => {
      server.use(
        mock.get(API('/api/file'), () =>
          HttpResponse.json(fail({ code: 'AUTH-400-11', message: '기간을 줄여주세요.' }), {
            status: 400,
          }),
        ),
      );
      const error = await http.download('/api/file').catch((e: unknown) => e);
      expect(error).toMatchObject({ code: 'AUTH-400-11', message: '기간을 줄여주세요.' });
    });

    it('JSON 이 아닌 오류는 알 수 없는 오류로 처리한다', async () => {
      server.use(mock.get(API('/api/file'), () => new HttpResponse('<html>', { status: 502 })));
      const error = await http.download('/api/file').catch((e: unknown) => e);
      expect(error).toMatchObject({ code: ErrorCode.UNKNOWN_ERROR, status: 502 });
    });
  });
});
