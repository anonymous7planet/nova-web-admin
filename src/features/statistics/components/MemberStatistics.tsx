/**
 * 회원 현황: 숫자 네 개와 성별·연령대·이용 서비스별 회원 수
 *
 * @example <MemberStatistics />
 */
import { useTranslation } from 'react-i18next';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { Card } from '@/shared/ui/Card';
import { ErrorState } from '@/shared/ui/ErrorState';
import { Skeleton, SkeletonArea } from '@/shared/ui/Skeleton';
import { useMemberStatistics } from '../hooks/useStatistics';
import { CountBars } from './CountBars';

export function MemberStatistics() {
  const { t } = useTranslation('statistics');
  const { t: tc } = useTranslation();
  const { t: tMember } = useTranslation('member');
  const f = useFormatter();
  const { data, error, refetch } = useMemberStatistics();
  // 모르는 코드(서버에 새로 생긴 코드)는 코드 값 그대로 보여 준다
  const genderLabelOf = (code: string) => tc(`code.gender.${code}`, { defaultValue: code });
  const ageLabelOf = (code: string) => t(`age.${code}`, { defaultValue: code });
  const serviceModeLabelOf = (code: string) =>
    tMember(`serviceMode.${code}`, { defaultValue: code });

  if (error && !data) {
    return <ErrorState message={error.message} onRetry={() => void refetch()} />;
  }
  if (!data) {
    return (
      <SkeletonArea>
        <Skeleton className="h-72" />
      </SkeletonArea>
    );
  }

  const people = (value: number) => t('people', { value: f.number(value) });
  const tiles = [
    {
      key: 'todaySignups',
      value: data.todaySignups,
      hint: t('tiles.todayHint', { value: f.number(data.yesterdaySignups) }),
    },
    { key: 'totalMembers', value: data.totalMembers, hint: t('tiles.totalHint') },
    { key: 'recentLoginMembers', value: data.recentLoginMembers, hint: t('tiles.recentHint') },
    { key: 'suspendedMembers', value: data.suspendedMembers, hint: t('tiles.suspendedHint') },
  ] as const;

  return (
    <>
      <dl aria-label={t('tiles.label')} className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {tiles.map(({ key, value, hint }) => (
          <Card key={key}>
            <dt className="text-sm text-muted-foreground">{t(`tiles.${key}`)}</dt>
            <dd className="mt-1 text-2xl font-semibold">{people(value)}</dd>
            <dd className="mt-1 text-sm text-muted-foreground">{hint}</dd>
          </Card>
        ))}
      </dl>
      <div className="grid items-start gap-4 lg:grid-cols-3">
        <CountBars title={t('group.genders')} counts={data.genders} labelOf={genderLabelOf} />
        <CountBars title={t('group.ageGroups')} counts={data.ageGroups} labelOf={ageLabelOf} />
        <CountBars
          title={t('group.serviceModes')}
          description={t('group.serviceModesHint')}
          counts={data.serviceModes}
          labelOf={serviceModeLabelOf}
        />
      </div>
    </>
  );
}
