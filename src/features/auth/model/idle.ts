/**
 * 마지막으로 쓴 시각. localStorage 에 두어 여러 탭이 함께 쓴다 (한 탭에서 쓰고 있으면 다른 탭도 쓰는 중이다)
 */
import { localStore } from '@/shared/utils/storage';

/** 이만큼 쓰지 않으면 로그아웃 (30분) */
export const IDLE_LIMIT_MS = 30 * 60 * 1000;
/** 로그아웃 전에 미리 알리는 시간 (1분) */
export const IDLE_WARNING_MS = 60 * 1000;
export const LAST_ACTIVE_KEY = 'auth.lastActiveAt';
/** 마우스를 움직이는 동안 계속 저장하지 않게 하는 간격 */
const SAVE_INTERVAL_MS = 1000;

/** 자동 로그아웃까지 남은 시간 (ms). 0 이하면 지났다. 기록이 없으면 방금 쓴 것으로 본다 */
export function idleTimeLeft(now = Date.now()): number {
  const lastActiveAt = localStore.get<number>(LAST_ACTIVE_KEY) ?? now;
  return lastActiveAt + IDLE_LIMIT_MS - now;
}

/** 지금 쓰고 있다고 적는다 */
export function markActive(now = Date.now()): void {
  const lastActiveAt = localStore.get<number>(LAST_ACTIVE_KEY);
  if (lastActiveAt !== null && Math.abs(now - lastActiveAt) < SAVE_INTERVAL_MS) return;
  localStore.set(LAST_ACTIVE_KEY, now);
}
