/**
 * "이름: 값" 목록. 값이 없으면 "-" 를 보여 준다.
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
    <dl className="grid grid-cols-[7rem_minmax(0,1fr)] gap-x-4 gap-y-2 text-sm">{children}</dl>
  );
}

export function InfoItem({ label, children }: { label: string; children?: ReactNode }) {
  const { t } = useTranslation('member');
  const empty = children === null || children === undefined || children === '';
  return (
    <>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="min-w-0 break-words">{empty ? t('none') : children}</dd>
    </>
  );
}
