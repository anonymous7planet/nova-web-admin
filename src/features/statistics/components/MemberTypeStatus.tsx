/**
 * 회원 종류별 현황: 일반회원·소개팅·맞선의 인원과 상태. 서로 겹치지 않는다.
 * 목록을 볼 수 있으면 숫자를 눌러 그 조건의 회원 목록으로 간다.
 */
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { usePermission } from '@/shared/auth/usePermission';
import { Card } from '@/shared/ui/Card';
import { ErrorState } from '@/shared/ui/ErrorState';
import { useMemberTypes } from '../hooks/useStatistics';
import type { MemberTypeResponse } from '../model/types';
import { useMaskedCount } from './maskedText';

const PATHS = { GENERAL: '/members/general', DATE: '/members/date', MATCH: '/members/match' };

/** 행: 값의 이름과, 그 조건의 목록 주소에 붙일 조건. 없으면 누를 수 없다 */
const ROWS: readonly { key: Exclude<keyof MemberTypeResponse, 'type'>; query?: string }[] = [
  { key: 'total', query: '' },
  { key: 'normal', query: '?status=NORMAL' },
  { key: 'dormantSoon', query: '?inactiveDays=23&dormant=false' },
  { key: 'dormant', query: '?dormant=true' },
  { key: 'suspended', query: '?status=SUSPENDED' },
  { key: 'todayStarted' },
  { key: 'todayStopped' },
  { key: 'todayWithdrawn' },
];

export function MemberTypeStatus() {
  const { t } = useTranslation('statistics');
  const count = useMaskedCount();
  const canView = usePermission('member:view');
  const canViewMatch = usePermission('member:viewMatch');
  const { data, error, refetch } = useMemberTypes();

  if (error && !data) {
    return <ErrorState message={error.message} onRetry={() => void refetch()} />;
  }
  if (!data) return null;

  return (
    <Card as="section" title={t('memberTypes.title')}>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <caption className="sr-only">{t('memberTypes.title')}</caption>
          <thead>
            <tr className="text-muted-foreground">
              <th scope="col" className="py-2 pr-2 text-left font-normal">
                {t('group.item')}
              </th>
              {data.map(({ type }) => (
                <th key={type} scope="col" className="px-2 py-2 text-right font-medium">
                  {t(`memberTypes.${type}`)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map(({ key, query }) => (
              <tr key={key} className="border-t border-border">
                <th scope="row" className="py-2 pr-2 text-left font-normal whitespace-nowrap">
                  {t(`memberTypes.${key}`)}
                </th>
                {data.map((row) => {
                  const text = count(row[key]);
                  const linked =
                    query !== undefined && (row.type === 'MATCH' ? canViewMatch : canView);
                  return (
                    <td
                      key={row.type}
                      className="px-2 py-2 text-right whitespace-nowrap tabular-nums"
                    >
                      {linked ? (
                        <Link
                          to={`${PATHS[row.type]}${query}`}
                          className="text-primary underline-offset-4 hover:underline"
                        >
                          {text}
                        </Link>
                      ) : (
                        text
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
