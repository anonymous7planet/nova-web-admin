/**
 * 기기 ID (`X-Device-Id` 헤더 값)
 *
 * nova-api 는 로그인 세션을 기기별로 나눈다 (계정당 최대 5대).
 * 브라우저마다 처음 한 번 UUID 를 만들어 localStorage 에 저장하고 계속 같은 값을 쓴다.
 * 이 값을 지우면 서버는 새 기기로 본다.
 */
import { generateId } from '@/shared/utils/device';
import { localStore } from '@/shared/utils/storage';

const DEVICE_ID_KEY = 'device.id';
/** nova-api 제한 (최대 128자) */
const MAX_LENGTH = 128;

export function getDeviceId(): string {
  const saved = localStore.get<string>(DEVICE_ID_KEY);
  if (saved && saved.length <= MAX_LENGTH) return saved;
  const created = generateId();
  localStore.set(DEVICE_ID_KEY, created);
  return created;
}
