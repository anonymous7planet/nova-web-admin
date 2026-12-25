/**
 * 관리자가 사이트에 올리는 글(팝업·배너, 공지사항, FAQ)이 함께 쓰는 값과 변환
 */

/** 글을 올릴 사이트. 서버에 사이트가 늘면 번역(`common.json` 의 `site`)과 함께 추가한다 */
export const SITES = ['NOVA_APP', 'NOVA_WEB'] as const;

/** 언어별 입력칸 이름의 끝 글자 (예: `title` + `En`). 한국어·영어만 필수다 */
export const LANGUAGES = [
  { code: 'ko', suffix: '', main: true },
  { code: 'en', suffix: 'En', main: true },
  { code: 'ja', suffix: 'Ja', main: false },
  { code: 'zh', suffix: 'Zh', main: false },
] as const;
export type Language = (typeof LANGUAGES)[number];

/** `<input type="datetime-local">` 의 값 */
export const INPUT_DATE_TIME_REGEX = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

/**
 * 서버 일시 → 입력칸 값. 한국 시간 글자를 그대로 두고 모양만 바꾼다 (시간대 변환 없음).
 *
 * @example toInputDateTime('2026-12-24 10:00:00') // '2026-12-24T10:00'
 */
export const toInputDateTime = (value: string): string => value.slice(0, 16).replace(' ', 'T');

/**
 * 입력칸 값 → 서버 일시 (시간대 변환 없음).
 *
 * @example fromInputDateTime('2026-12-24T10:00') // '2026-12-24 10:00:00'
 */
export const fromInputDateTime = (value: string): string => `${value.replace('T', ' ')}:00`;
