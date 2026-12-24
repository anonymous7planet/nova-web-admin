/**
 * 제한 항목의 지금 인원. 제한에 닿았으면 "마감" 배지를 붙인다
 *
 * @example <LimitCount limit={data} field="maxMale" />
 */
import { useTranslation } from 'react-i18next';
import { Badge } from '@/shared/ui/Badge';
import { isFull } from '@/shared/utils/limitValue';
import { formatNumber } from '@/shared/utils/number';
import { countOf } from '../model/limitForm';
import type { LimitField, LimitResponse } from '../model/types';

export function LimitCount({ limit, field }: { limit: LimitResponse; field: LimitField }) {
  const { t } = useTranslation('signupLimit');
  const count = countOf(limit, field);
  return (
    <span className="flex min-h-6 items-center gap-2 text-sm text-muted-foreground">
      {t(field === 'maxDaily' ? 'today' : 'current', { value: formatNumber(count) })}
      {isFull(limit[field], count) && <Badge variant="danger">{t('full')}</Badge>}
    </span>
  );
}
