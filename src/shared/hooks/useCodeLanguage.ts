/**
 * 서버 코드 요청에 쓰는 현재 화면 언어 (ko | en | ja | zh)
 *
 * 언어가 바뀌면 이 훅을 쓰는 컴포넌트가 다시 그려진다.
 * 코드 조회 훅의 queryKey 에 넣어, 언어마다 따로 받아 기억하게 한다.
 * (요청 헤더 `Accept-Language` 도 같은 `getCurrentLanguage()` 값이다)
 *
 * @example
 * const language = useCodeLanguage(); // 'ko'
 * useQuery({ queryKey: ['codes', name, language], ... });
 */
import { useTranslation } from 'react-i18next';
import { getCurrentLanguage } from '@/shared/i18n';
import type { Language } from '@/shared/i18n/languages';

export function useCodeLanguage(): Language {
  // 언어가 바뀔 때 다시 그려지도록 구독만 한다
  useTranslation();
  return getCurrentLanguage();
}
