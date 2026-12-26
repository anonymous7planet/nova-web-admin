/**
 * 화면 문구 설정 — i18next + react-i18next
 *
 * 비유: Spring 의 `MessageSource` + `messages_ko.properties` 와 같다.
 * - 관리자 사이트는 **한국어 번역만** 둔다. 브라우저 언어를 따라가지 않는다.
 * - 번역 파일: `src/shared/i18n/locales/ko/{네임스페이스}.json`
 * - 네임스페이스: 파일 하나 = 기능 하나 (common, auth …). 새 기능은 JSON 파일을 추가하고 아래 `resources` 에 등록한다.
 * - 현재 언어는 API 요청의 `Accept-Language` 헤더로도 보내 서버 오류 문구도 같은 언어로 받는다.
 *
 * @example
 * const { t } = useTranslation();          // common 네임스페이스
 * t('button.save')                         // '저장'
 * const { t } = useTranslation('auth');
 * t('login.title')                         // '관리자 로그인'
 */
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { env } from '@/shared/config/env';
import { setDateLocale } from '@/shared/utils/date';
import koActivityLog from './locales/ko/activityLog.json';
import koAdminAccount from './locales/ko/adminAccount.json';
import koAuth from './locales/ko/auth.json';
import koCommon from './locales/ko/common.json';
import koCommonCode from './locales/ko/commonCode.json';
import koDisplay from './locales/ko/display.json';
import koFaq from './locales/ko/faq.json';
import koInquiry from './locales/ko/inquiry.json';
import koManualMatching from './locales/ko/manualMatching.json';
import koMatchingWeight from './locales/ko/matchingWeight.json';
import koMember from './locales/ko/member.json';
import koNotice from './locales/ko/notice.json';
import koReport from './locales/ko/report.json';
import koSanction from './locales/ko/sanction.json';
import koSignupLimit from './locales/ko/signupLimit.json';
import koStatistics from './locales/ko/statistics.json';
import koSurveyQuestion from './locales/ko/surveyQuestion.json';
import koTodo from './locales/ko/todo.json';
import { toSupportedLanguage, type Language } from './languages';

/** 번역 리소스: 언어 → 네임스페이스 → 문구 */
export const resources = {
  ko: {
    common: koCommon,
    activityLog: koActivityLog,
    adminAccount: koAdminAccount,
    auth: koAuth,
    commonCode: koCommonCode,
    display: koDisplay,
    faq: koFaq,
    inquiry: koInquiry,
    manualMatching: koManualMatching,
    matchingWeight: koMatchingWeight,
    member: koMember,
    notice: koNotice,
    report: koReport,
    sanction: koSanction,
    signupLimit: koSignupLimit,
    statistics: koStatistics,
    surveyQuestion: koSurveyQuestion,
    todo: koTodo,
  },
} as const;

i18n.on('languageChanged', (lng) => {
  const language = toSupportedLanguage(lng, env.defaultLanguage);
  setDateLocale(language);
  if (typeof document !== 'undefined') document.documentElement.lang = language;
});

void i18n.use(initReactI18next).init({
  resources,
  lng: env.defaultLanguage,
  fallbackLng: 'ko',
  ns: [
    'common',
    'activityLog',
    'adminAccount',
    'auth',
    'commonCode',
    'display',
    'faq',
    'inquiry',
    'manualMatching',
    'matchingWeight',
    'member',
    'notice',
    'report',
    'sanction',
    'signupLimit',
    'statistics',
    'surveyQuestion',
    'todo',
  ],
  defaultNS: 'common',
  interpolation: { escapeValue: false }, // React 가 이미 XSS 를 막아 준다
  returnNull: false,
});

/** 현재 언어 코드. API 헤더와 날짜·숫자 표시에 쓴다 */
export function getCurrentLanguage(): Language {
  return toSupportedLanguage(i18n.language, env.defaultLanguage);
}

/** 언어를 바꾼다. 번역이 없는 언어면 화면 문구는 한국어로 나온다 */
export async function changeLanguage(language: Language): Promise<void> {
  await i18n.changeLanguage(language);
}

export default i18n;
