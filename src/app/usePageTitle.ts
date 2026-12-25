/**
 * 브라우저 탭 제목을 `화면 이름 - 앱 이름` 으로 맞춘다. `RootLayout` 에서 한 번만 부른다.
 *
 * 화면 이름은 router.tsx 의 `handle` 에 번역 키로 적는다. 주소의 값(예: `reportId`)을 문구에 쓸 수 있다.
 * 제목은 브라우저 방문 기록에 남으므로 회원 이름·이메일·휴대폰·uuid 는 넣지 않는다.
 *
 * @example { path: '/reports/:reportId', handle: { title: 'pageTitle.report' }, lazy: ... }
 */
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useMatches } from 'react-router';
import { env } from '@/shared/config/env';

export interface PageHandle {
  /** 번역 키 (common.json) */
  title: string;
}

export function usePageTitle(): void {
  const { t } = useTranslation();
  const match = useMatches().at(-1);
  const handle = match?.handle as PageHandle | undefined;
  const title = handle ? `${t(handle.title, { ...match?.params })} - ${env.appName}` : env.appName;

  useEffect(() => {
    document.title = title;
  }, [title]);
}
