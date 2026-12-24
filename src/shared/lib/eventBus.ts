/**
 * 앱 전역 이벤트 버스 (Spring의 `ApplicationEventPublisher` 와 비슷하다)
 *
 * React 밖의 코드(axios 인터셉터 등)가 화면 이동 같은 일을 직접 할 수 없을 때,
 * 이벤트만 발행하고 화면 쪽(`AppEventListener`)이 받아서 처리한다.
 * 그래서 공통 코드가 라우터·화면 코드에 의존하지 않는다.
 *
 * @example
 * // 발행 (어디서나)
 * eventBus.emit('auth:sessionExpired', { reason: 'AUTH-401-03' });
 * // 구독 (컴포넌트 useEffect 안에서) — 돌려받은 함수로 구독을 해제한다
 * const off = eventBus.on('auth:sessionExpired', () => navigate('/login'));
 * return off;
 */

/** 이벤트 이름과 전달 값 목록. 새 이벤트는 여기에 추가한다 */
export interface AppEventMap {
  /** 로그인 세션이 끝남 (재발급 실패, 토큰 오류). 로그인 화면으로 보낸다 */
  'auth:sessionExpired': { reason?: string };
  /** 오류 페이지로 이동 (error.displayType = PAGE) */
  'error:page': { code?: string; message?: string; traceId?: string | null };
}

type Handler<T> = (payload: T) => void;

export function createEventBus<M extends object>() {
  const handlers = new Map<keyof M, Set<Handler<never>>>();

  return {
    /** 이벤트를 구독한다. 구독 해제 함수를 돌려준다 */
    on<K extends keyof M>(event: K, handler: Handler<M[K]>): () => void {
      const set = handlers.get(event) ?? new Set();
      set.add(handler as Handler<never>);
      handlers.set(event, set);
      return () => set.delete(handler as Handler<never>);
    },
    /** 이벤트를 발행한다 */
    emit<K extends keyof M>(event: K, payload: M[K]): void {
      handlers.get(event)?.forEach((handler) => (handler as Handler<M[K]>)(payload));
    },
    /** 모든 구독을 지운다 (테스트용) */
    clear(): void {
      handlers.clear();
    },
  };
}

export const eventBus = createEventBus<AppEventMap>();
