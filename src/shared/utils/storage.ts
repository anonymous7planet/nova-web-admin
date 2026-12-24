/**
 * 브라우저 저장소(localStorage·sessionStorage) 유틸
 *
 * - 값을 JSON 으로 저장·복원한다 (객체도 그대로 저장 가능).
 * - 키 앞에 접두사(`nova:`)를 붙여 다른 앱과 섞이지 않게 한다.
 * - 만료 시간(ttl)을 줄 수 있다. 만료되면 읽을 때 자동으로 지운다.
 * - 저장소를 쓸 수 없는 환경(사파리 비공개 모드 등)에서도 오류 없이 동작한다.
 *
 * ⚠️ 비밀번호 같은 민감한 값은 저장하지 않는다.
 *
 * @example
 * localStore.set('recentKeywords', ['react', 'spring']);
 * localStore.get<string[]>('recentKeywords'); // ['react', 'spring']
 * sessionStore.set('draft', form, { ttl: 10 * 60 * 1000 }); // 10분 뒤 만료
 */

interface StoredValue<T> {
  value: T;
  /** 만료 시각 (ms). 없으면 만료 없음 */
  expiresAt?: number;
}

export interface SetOptions {
  /** 만료까지 남은 시간 (ms) */
  ttl?: number;
}

export interface AppStorage {
  get<T>(key: string): T | null;
  set<T>(key: string, value: T, options?: SetOptions): void;
  remove(key: string): void;
  /** 이 저장소(같은 접두사)의 값만 모두 지운다 */
  clear(): void;
}

/** 앱 공통 키 접두사 */
export const STORAGE_PREFIX = 'nova:';

/**
 * 저장소를 만든다. 보통은 아래의 `localStore`, `sessionStore` 를 바로 쓴다.
 *
 * @param getStorage 실제 저장소를 돌려주는 함수 (없으면 메모리에만 저장)
 */
export function createStorage(
  getStorage: () => Storage | undefined,
  prefix = STORAGE_PREFIX,
): AppStorage {
  const memory = new Map<string, string>();

  const backend = {
    getItem: (k: string) => safe(() => getStorage()?.getItem(k), null) ?? memory.get(k) ?? null,
    setItem: (k: string, v: string) => {
      const ok = safe(() => {
        const s = getStorage();
        if (!s) return false;
        s.setItem(k, v);
        return true;
      }, false);
      if (!ok) memory.set(k, v);
    },
    removeItem: (k: string) => {
      safe(() => getStorage()?.removeItem(k), undefined);
      memory.delete(k);
    },
    keys: (): string[] => {
      const s = safe(() => getStorage(), undefined);
      const fromStorage = s ? Array.from({ length: s.length }, (_, i) => s.key(i) ?? '') : [];
      return [...fromStorage, ...memory.keys()];
    },
  };

  return {
    get<T>(key: string): T | null {
      const raw = backend.getItem(prefix + key);
      if (raw == null) return null;
      try {
        const stored = JSON.parse(raw) as StoredValue<T>;
        if (stored.expiresAt != null && stored.expiresAt <= Date.now()) {
          backend.removeItem(prefix + key);
          return null;
        }
        return stored.value;
      } catch {
        return null;
      }
    },
    set<T>(key: string, value: T, options?: SetOptions): void {
      const stored: StoredValue<T> = { value };
      if (options?.ttl != null) stored.expiresAt = Date.now() + options.ttl;
      backend.setItem(prefix + key, JSON.stringify(stored));
    },
    remove(key: string): void {
      backend.removeItem(prefix + key);
    },
    clear(): void {
      backend
        .keys()
        .filter((k) => k.startsWith(prefix))
        .forEach(backend.removeItem);
    },
  };
}

function safe<T>(fn: () => T, fallback: T): T {
  try {
    return fn();
  } catch {
    return fallback;
  }
}

/** 브라우저를 닫아도 남는 저장소 */
export const localStore = createStorage(() => globalThis.localStorage);

/** 탭을 닫으면 사라지는 저장소 */
export const sessionStore = createStorage(() => globalThis.sessionStorage);
