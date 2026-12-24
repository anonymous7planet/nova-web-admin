/**
 * 숫자 유틸
 *
 * 화면 표시용 포맷은 브라우저 표준 `Intl.NumberFormat` 을 사용한다.
 * `locale` 을 넘기지 않으면 현재 언어 설정(i18n)과 관계없이 'ko-KR' 을 쓴다.
 * 컴포넌트에서는 `useFormatter()` 훅을 쓰면 현재 언어가 자동으로 들어간다.
 */

/**
 * 천 단위 쉼표를 넣는다.
 *
 * @example formatNumber(1234567)          // '1,234,567'
 * @example formatNumber(1234.567, { maximumFractionDigits: 1 }) // '1,234.6'
 */
export function formatNumber(
  value: number,
  options?: Intl.NumberFormatOptions,
  locale = 'ko-KR',
): string {
  return new Intl.NumberFormat(locale, options).format(value);
}

/**
 * 통화 형식으로 바꾼다.
 *
 * @example formatCurrency(15000)               // '₩15,000'
 * @example formatCurrency(9.9, 'USD', 'en-US') // '$9.90'
 */
export function formatCurrency(value: number, currency = 'KRW', locale = 'ko-KR'): string {
  return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(value);
}

/**
 * 비율(0~1)을 퍼센트로 바꾼다.
 *
 * @example formatPercent(0.256)    // '26%'
 * @example formatPercent(0.256, 1) // '25.6%'
 */
export function formatPercent(ratio: number, fractionDigits = 0, locale = 'ko-KR'): string {
  return new Intl.NumberFormat(locale, {
    style: 'percent',
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(ratio);
}

/**
 * 값을 최소~최대 범위 안으로 맞춘다.
 *
 * @example clamp(15, 0, 10) // 10
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/**
 * 안전하게 숫자로 바꾼다. 숫자가 아니면 기본값을 돌려준다. (쉼표는 무시한다)
 *
 * @example toNumber('1,234')  // 1234
 * @example toNumber('abc', 0) // 0
 */
export function toNumber(value: unknown, defaultValue: number | null = null): number | null {
  if (typeof value === 'number') return Number.isFinite(value) ? value : defaultValue;
  if (typeof value !== 'string' || value.trim() === '') return defaultValue;
  const parsed = Number(value.replaceAll(',', ''));
  return Number.isFinite(parsed) ? parsed : defaultValue;
}

/**
 * 파일 크기(byte)를 읽기 쉬운 단위로 바꾼다.
 *
 * @example formatBytes(1536)     // '1.5 KB'
 * @example formatBytes(10485760) // '10 MB'
 */
export function formatBytes(bytes: number, fractionDigits = 1): string {
  if (bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / 1024 ** index;
  return `${Number(value.toFixed(fractionDigits))} ${units[index]}`;
}
