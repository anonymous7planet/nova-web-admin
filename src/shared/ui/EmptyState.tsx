/**
 * 빈 목록 안내 (아이콘 + 문구 + 버튼)
 *
 * 목록이 비었을 때 빈 화면 대신 보여 준다. 무엇을 하면 되는지 버튼(`action`)으로 알려 주면 좋다.
 *
 * @example
 * if (items.length === 0)
 *   return <EmptyState message="아직 쓴 글이 없습니다." action={<Button>글쓰기</Button>} />;
 */
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/shared/utils/cn';

export interface EmptyStateProps {
  /** 안내 문구 (없으면 "표시할 내용이 없습니다.") */
  message?: ReactNode;
  /** 문구 아래 작은 설명 */
  description?: ReactNode;
  /** 위쪽 아이콘·그림 (없으면 빈 상자 아이콘) */
  icon?: ReactNode;
  /** 아래 버튼·링크 */
  action?: ReactNode;
  className?: string;
}

export function EmptyState({ message, description, icon, action, className }: EmptyStateProps) {
  const { t } = useTranslation();

  return (
    <div className={cn('flex flex-col items-center gap-2 px-4 py-8 text-center', className)}>
      <div aria-hidden="true" className="text-muted-foreground/50">
        {icon ?? <InboxIcon />}
      </div>
      <p className="text-sm font-medium text-foreground">{message ?? t('state.empty')}</p>
      {description && <p className="text-xs text-muted-foreground">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

function InboxIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-10"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M22 12h-6l-2 3h-4l-2-3H2" />
      <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
    </svg>
  );
}
