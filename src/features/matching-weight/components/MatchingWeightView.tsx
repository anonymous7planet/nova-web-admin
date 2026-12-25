/**
 * 소개 점수 비율 조회 전용 (변경 권한이 없는 역할용)
 *
 * @example <MatchingWeightView weight={data} />
 */
import { useTranslation } from 'react-i18next';
import { MATCHING_WEIGHT_FIELDS, type MatchingWeight } from '@/shared/utils/matchingWeight';

export function MatchingWeightView({ weight }: { weight: MatchingWeight }) {
  const { t } = useTranslation();
  return (
    <dl className="grid grid-cols-2 gap-6 xl:grid-cols-4">
      {MATCHING_WEIGHT_FIELDS.map((field) => (
        <div key={field} className="flex flex-col gap-1">
          <dt className="text-sm font-medium">{t(`code.matchingWeight.${field}`)}</dt>
          <dd className="text-lg font-semibold">{weight[field]}%</dd>
        </div>
      ))}
    </dl>
  );
}
