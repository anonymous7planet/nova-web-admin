/**
 * 가입 인원 제한 조회 전용 (변경 권한이 없는 역할용)
 *
 * @example <SignupLimitView limit={data} />
 */
import { useTranslation } from 'react-i18next';
import { formatNumber } from '@/shared/utils/number';
import { LIMIT_FIELDS, type LimitResponse } from '../model/types';
import { LimitCount } from './LimitCount';

export function SignupLimitView({ limit }: { limit: LimitResponse }) {
  const { t } = useTranslation('signupLimit');
  return (
    <dl className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
      {LIMIT_FIELDS.map((field) => {
        const max = limit[field];
        return (
          <div key={field} className="flex flex-col gap-1">
            <dt className="text-sm font-medium">{t(`field.${field}`)}</dt>
            <dd className="text-lg font-semibold">
              {max === null ? t('unlimited') : `${formatNumber(max)}${t('unit')}`}
            </dd>
            <dd>
              <LimitCount limit={limit} field={field} />
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
