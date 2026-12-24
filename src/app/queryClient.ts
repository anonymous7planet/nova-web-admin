/**
 * TanStack Query 설정 (서버 데이터 캐시)
 *
 * 비유: `@Cacheable` 이 붙은 서비스. 같은 데이터를 여러 화면에서 요청해도 한 번만 가져오고,
 * 오래되면 알아서 다시 가져온다.
 *
 * 기본 정책
 * - staleTime 30초: 30초 안에는 같은 요청을 다시 보내지 않는다
 * - 재시도: 4xx(요청 오류)는 재시도하지 않고, 5xx·네트워크 오류만 1번 재시도 (조회만. 저장은 재시도 안 함)
 * - 실패하면 공통 오류 처리기(`handleApiError`)가 displayType 대로 보여 준다
 *   → 화면에서 직접 처리하려면 `meta: { skipGlobalErrorHandler: true }`
 */
import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';
import { handleApiError } from '@/shared/api/errorHandler';
import { ErrorCode } from '@/shared/api/errorCodes';
import { isNovaApiError } from '@/shared/api/NovaApiError';

declare module '@tanstack/react-query' {
  interface Register {
    queryMeta: QueryMeta;
    mutationMeta: QueryMeta;
  }
}

interface QueryMeta extends Record<string, unknown> {
  /** true 면 공통 오류 처리기(토스트·경고창)를 건너뛴다 */
  skipGlobalErrorHandler?: boolean;
}

function shouldRetry(failureCount: number, error: unknown): boolean {
  if (failureCount >= 1) return false;
  if (!isNovaApiError(error)) return true;
  // 504 는 서버가 처리했을 수 있고, 4xx 는 다시 보내도 같은 결과다
  if (error.code === ErrorCode.GATEWAY_TIMEOUT) return false;
  return error.status === 0 || error.status >= 500;
}

export function createQueryClient(): QueryClient {
  return new QueryClient({
    queryCache: new QueryCache({
      onError: (error, query) => {
        if (!query.meta?.skipGlobalErrorHandler) handleApiError(error);
      },
    }),
    mutationCache: new MutationCache({
      onError: (error, _variables, _context, mutation) => {
        if (!mutation.meta?.skipGlobalErrorHandler) handleApiError(error);
      },
    }),
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        retry: shouldRetry,
        refetchOnWindowFocus: false,
      },
      mutations: {
        retry: false,
      },
    },
  });
}
