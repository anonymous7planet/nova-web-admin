/** 분석가에게 가린 수(null)는 "5명 미만" */
import { useTranslation } from 'react-i18next';
import { useFormatter } from '@/shared/hooks/useFormatter';

export function useMaskedCount() {
  const { t } = useTranslation('statistics');
  const f = useFormatter();
  return (value: number | null, unit: 'people' | 'matching.cases' = 'people') =>
    value === null ? t('masked') : t(unit, { value: f.number(value) });
}
