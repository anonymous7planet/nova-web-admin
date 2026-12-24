/**
 * 날짜 유틸 (dayjs 기반)
 *
 * nova-api 는 날짜를 `LocalDateTime` 문자열(`2026-12-11T10:15:30`, 시간대 없음)로 보낸다.
 * 이 파일의 함수는 그 문자열, Date, 숫자(timestamp)를 모두 받는다.
 *
 * - 형식 패턴은 dayjs 형식이다: https://day.js.org/docs/en/display/format
 *   (Java의 `yyyy-MM-dd` 가 아니라 `YYYY-MM-DD` 처럼 대문자 YYYY, DD 를 쓴다)
 */
import dayjs, { type ConfigType } from 'dayjs';
import 'dayjs/locale/en';
import 'dayjs/locale/ja';
import 'dayjs/locale/ko';
import 'dayjs/locale/zh-cn';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import relativeTime from 'dayjs/plugin/relativeTime';
import type { Language } from '@/shared/i18n/languages';

dayjs.extend(relativeTime);
dayjs.extend(customParseFormat);
dayjs.locale('ko');

/** 자주 쓰는 날짜 형식 */
export const DATE_FORMAT = {
  DATE: 'YYYY-MM-DD',
  DATETIME: 'YYYY-MM-DD HH:mm:ss',
  DATETIME_MINUTE: 'YYYY-MM-DD HH:mm',
  TIME: 'HH:mm',
  /** nova-api LocalDateTime 형식 (요청 본문에 날짜를 보낼 때) */
  SERVER_DATETIME: 'YYYY-MM-DDTHH:mm:ss',
  COMPACT_DATE: 'YYYYMMDD',
} as const;

/** dayjs 가 받을 수 있는 날짜 값 (문자열 | Date | 숫자 | dayjs 객체) */
export type DateInput = ConfigType;

const DAYJS_LOCALE: Record<Language, string> = { ko: 'ko', en: 'en', ja: 'ja', zh: 'zh-cn' };

/**
 * 날짜 표시 언어를 바꾼다. i18n 언어가 바뀔 때 자동으로 불린다 (`src/shared/i18n/index.ts`).
 */
export function setDateLocale(language: Language): void {
  dayjs.locale(DAYJS_LOCALE[language]);
}

/**
 * 올바른 날짜인지 확인한다.
 *
 * @example isValidDate('2026-02-30', 'YYYY-MM-DD') // false
 */
export function isValidDate(value: DateInput, pattern?: string): boolean {
  if (value == null || value === '') return false;
  return pattern ? dayjs(value as string, pattern, true).isValid() : dayjs(value).isValid();
}

/**
 * 날짜를 원하는 형식의 문자열로 바꾼다. 값이 없거나 잘못되면 `fallback` 을 돌려준다.
 *
 * @example formatDate('2026-12-11T10:15:30')               // '2026-12-11'
 * @example formatDate(new Date(), DATE_FORMAT.DATETIME)    // '2026-12-21 09:00:00'
 * @example formatDate(null)                                // ''
 */
export function formatDate(
  value: DateInput | null | undefined,
  pattern: string = DATE_FORMAT.DATE,
  fallback = '',
): string {
  if (value == null || value === '') return fallback;
  const date = dayjs(value);
  return date.isValid() ? date.format(pattern) : fallback;
}

/**
 * 날짜와 시간을 `YYYY-MM-DD HH:mm` 형식으로 바꾼다.
 *
 * @example formatDateTime('2026-12-11T10:15:30') // '2026-12-11 10:15'
 */
export function formatDateTime(value: DateInput | null | undefined, fallback = ''): string {
  return formatDate(value, DATE_FORMAT.DATETIME_MINUTE, fallback);
}

/**
 * 지금으로부터 얼마나 지났는지 표시한다. 현재 날짜 언어를 따른다.
 *
 * @example fromNow('2026-12-21T08:55:00') // '5분 전'
 */
export function fromNow(value: DateInput, base?: DateInput): string {
  return base ? dayjs(value).from(dayjs(base)) : dayjs(value).fromNow();
}

/**
 * 두 날짜 사이의 날 수 (to - from). 시간은 무시한다.
 *
 * @example diffDays('2026-12-01', '2026-12-25') // 24
 */
export function diffDays(from: DateInput, to: DateInput): number {
  return dayjs(to).startOf('day').diff(dayjs(from).startOf('day'), 'day');
}

/**
 * 생년월일로 만 나이를 구한다.
 *
 * @example getAge('2000-12-22', '2026-12-21') // 25
 */
export function getAge(birthDate: DateInput, base: DateInput = new Date()): number {
  return dayjs(base).diff(dayjs(birthDate), 'year');
}

/**
 * 서버로 보낼 LocalDateTime 문자열로 바꾼다 (시간대 정보 없음).
 *
 * @example toServerDateTime(new Date(2026, 11, 21, 9, 0, 0)) // '2026-12-21T09:00:00'
 */
export function toServerDateTime(value: DateInput): string {
  return dayjs(value).format(DATE_FORMAT.SERVER_DATETIME);
}

export { dayjs };
