/**
 * 기기·브라우저 정보 유틸
 *
 * nova-api 에 보내는 기기 헤더(`X-Os-Type` 등)를 만들 때 쓴다.
 */

/** 브라우저 userAgent 로 운영체제 이름을 추정한다 (nova-api 예: iOS, Android, Windows) */
export function getOsType(userAgent: string = globalThis.navigator?.userAgent ?? ''): string {
  if (/android/i.test(userAgent)) return 'Android';
  if (/iphone|ipad|ipod/i.test(userAgent)) return 'iOS';
  if (/windows/i.test(userAgent)) return 'Windows';
  if (/mac os x|macintosh/i.test(userAgent)) return 'macOS';
  if (/linux/i.test(userAgent)) return 'Linux';
  return 'Unknown';
}

/** 모바일 기기인지 추정한다 (화면 배치는 `useMediaQuery` 를 쓴다) */
export function isMobileDevice(userAgent: string = globalThis.navigator?.userAgent ?? ''): boolean {
  return /android|iphone|ipad|ipod|mobile/i.test(userAgent);
}

/**
 * 고유 ID(UUID v4)를 만든다. 브라우저 표준 `crypto.randomUUID` 를 쓴다.
 *
 * @example generateId() // '6f1c2b9a-...'
 */
export function generateId(): string {
  return crypto.randomUUID();
}
