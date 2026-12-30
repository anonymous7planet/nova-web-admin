/**
 * 회원 현황: 숫자 네 개와 성별·연령대·이용 서비스별 회원 수
 *
 * @example <MemberStatistics />
 */
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { Card } from '@/shared/ui/Card';
import { ErrorState } from '@/shared/ui/ErrorState';
import { Skeleton, SkeletonArea } from '@/shared/ui/Skeleton';
import { useMemberStatistics } from '../hooks/useStatistics';
import { CountBars } from './CountBars';

/** 숫자 카드 아이콘의 선 모양 (24x24) */
const TILE_ICONS = {
  todaySignups: 'M15 19a6 6 0 0 0-12 0M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M19 8v6M16 11h6',
  totalMembers:
    'M15 19a6 6 0 0 0-12 0M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M21 19a5 5 0 0 0-4-4.9M16 3.3a4 4 0 0 1 0 7.4',
  recentLoginMembers: 'M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3',
  suspendedMembers: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M5.6 5.6l12.8 12.8',
} as const;

/** @param children 숫자 카드와 분포 카드 사이에 넣을 내용. 불러오는 중이나 실패해도 보인다 */
export function MemberStatistics({ children }: { children?: ReactNode }) {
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
    return (
      <>
        <ErrorState message={error.message} onRetry={() => void refetch()} />
        {children}
      </>
    );
  }
  if (!data) {
    return (
      <>
        <SkeletonArea>
          <Skeleton className="h-72" />
        </SkeletonArea>
        {children}
      </>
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
          <Card key={key} className="rounded-2xl max-md:p-4">
            <dt className="flex flex-col-reverse items-start gap-3 text-sm text-muted-foreground">
              {t(`tiles.${key}`)}
              <span
                aria-hidden
                className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="size-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d={TILE_ICONS[key]} />
                </svg>
              </span>
            </dt>
            <dd className="mt-1 text-2xl font-bold tabular-nums md:text-3xl">{people(value)}</dd>
            <dd className="mt-1 text-xs text-muted-foreground">{hint}</dd>
          </Card>
        ))}
      </dl>
      {children}
      <div className="grid gap-4 lg:grid-cols-3">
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
