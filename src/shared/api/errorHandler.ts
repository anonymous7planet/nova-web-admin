/**
 * API 오류를 화면에 보여 주는 공통 처리기
 *
 * 서버가 정한 `error.displayType` 대로 보여 준다.
 *
 * | displayType | 처리 |
 * |---|---|
 * | TOAST | 토스트 (sonner) |
 * | ALERT | 경고창 (`dialog.alert`) |
 * | CONFIRM | 확인창 (`dialog.confirm`) — 결과가 필요하면 화면에서 직접 처리한다 |
 * | PAGE | `error:page` 이벤트 → 오류 페이지로 이동 |
 * | LOG / NONE | 화면에 보이지 않음 (개발 모드에서만 콘솔 출력) |
 *
 * TanStack Query 의 모든 실패에 자동으로 적용된다 (`src/app/queryClient.ts`).
 * 화면에서 직접 처리하려면 쿼리·뮤테이션에 `meta: { skipGlobalErrorHandler: true }` 를 준다.
 */
import { toast } from 'sonner';
import { env } from '@/shared/config/env';
import i18n from '@/shared/i18n';
import { eventBus } from '@/shared/lib/eventBus';
import { dialog } from '@/shared/ui/dialog/dialogStore';
import { isSessionEndedCode } from './errorCodes';
import { NovaApiError } from './NovaApiError';
import { DisplayType } from './types';

export function handleApiError(rawError: unknown): void {
  const error = NovaApiError.from(rawError);

  // 세션 만료는 인터셉터가 로그인 화면으로 보내므로 안내만 한다
  if (isSessionEndedCode(error.code)) {
    toast.error(error.message || i18n.t('error.sessionExpired'), { id: 'session-expired' });
    return;
  }

  const description = error.traceId
    ? i18n.t('error.traceId', { traceId: error.traceId })
    : undefined;

  switch (error.displayType) {
    case DisplayType.TOAST:
      toast.error(error.message, { description });
      break;
    case DisplayType.ALERT:
    case DisplayType.CONFIRM:
      void dialog.alert({ message: error.message, description });
      break;
    case DisplayType.PAGE:
      eventBus.emit('error:page', {
        code: error.code,
        message: error.message,
        traceId: error.traceId,
      });
      break;
    case DisplayType.LOG:
    case DisplayType.NONE:
    default:
      if (env.isDev) console.warn('[API 오류]', error.code, error.message);
  }
}
