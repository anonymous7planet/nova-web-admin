/**
 * 현재 언어에 맞춰 숫자·통화·날짜를 표시하는 함수 모음.
 * 언어를 바꾸면 자동으로 다시 그려진다.
 *
 * @example
 * const f = useFormatter();
 * f.number(1234567)          // ko: '1,234,567'  /  en: '1,234,567'
 * f.currency(15000)          // '₩15,000'
 * f.date('2026-12-11T10:15:30')
 * f.fromNow('2026-12-21T08:55:00') // ko: '5분 전' / en: '5 minutes ago'
 */
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { toSupportedLanguage, type Language } from '@/shared/i18n/languages';
import { formatDate, formatDateTime, fromNow, type DateInput } from '@/shared/utils/date';
import { formatCurrency, formatNumber, formatPercent } from '@/shared/utils/number';

/** 언어 → Intl 지역 코드 */
const INTL_LOCALE: Record<Language, string> = {
  ko: 'ko-KR',
  en: 'en-US',
  ja: 'ja-JP',
  zh: 'zh-CN',
};

export function useFormatter() {
  const { i18n } = useTranslation();
  const language = toSupportedLanguage(i18n.language);
  const locale = INTL_LOCALE[language];

  return useMemo(
    () => ({
      locale,
      number: (value: number, options?: Intl.NumberFormatOptions) =>
        formatNumber(value, options, locale),
      currency: (value: number, currency = 'KRW') => formatCurrency(value, currency, locale),
      percent: (ratio: number, digits = 0) => formatPercent(ratio, digits, locale),
      date: (value: DateInput | null | undefined, pattern?: string) => formatDate(value, pattern),
      dateTime: (value: DateInput | null | undefined) => formatDateTime(value),
      // language 를 의존성에 넣어 언어가 바뀌면 새 함수가 만들어지게 한다
      fromNow: (value: DateInput) => (language ? fromNow(value) : ''),
    }),
    [locale, language],
  );
}
