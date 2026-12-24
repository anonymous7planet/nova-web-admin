/**
 * 불러오기 실패 안내 + "다시 시도" 버튼
 *
 * 서버 데이터를 못 받았을 때 빈 화면 대신 보여 준다.
 *
 * @example
 * const { data, isError, refetch } = useMyInfo();
 * if (isError) return <ErrorState onRetry={() => void refetch()} />;
 */
import { useTranslation } from 'react-i18next';
import { Button } from './Button';

export interface ErrorStateProps {
  /** 안내 문구 (없으면 "정보를 불러오지 못했습니다.") */
  message?: string;
  /** "다시 시도" 를 눌렀을 때. 없으면 버튼을 숨긴다 */
  onRetry?: () => void;
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  const { t } = useTranslation();

  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-3 rounded-xl bg-card p-6 text-center shadow-sm"
    >
      <p className="text-sm text-muted-foreground">{message ?? t('state.loadFailed')}</p>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry}>
          {t('button.retry')}
        </Button>
      )}
    </div>
  );
}
