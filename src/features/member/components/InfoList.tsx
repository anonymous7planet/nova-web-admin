/**
 * 이름 아래에 값을 두는 목록. 값이 없으면 "없음" 을 보여 준다.
 *
 * @example
 * <InfoList>
 *   <InfoItem label={t('detail.email')}>{account.email}</InfoItem>
 * </InfoList>
 */
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

export function InfoList({ children }: { children: ReactNode }) {
  return (
    <dl className="grid grid-cols-[repeat(auto-fill,minmax(10rem,1fr))] gap-x-4 gap-y-3 text-sm">
      {children}
    </dl>
  );
}

export function InfoItem({ label, children }: { label: string; children?: ReactNode }) {
  const { t } = useTranslation('member');
  const empty = children === null || children === undefined || children === '';
  return (
    <div className="min-w-0">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 break-words">{empty ? t('none') : children}</dd>
    </div>
  );
}
