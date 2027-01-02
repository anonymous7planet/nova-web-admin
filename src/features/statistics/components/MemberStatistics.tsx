/**
 * 회원 현황: 띠 안의 숫자 네 개와 성별·연령대·이용 서비스별 회원 수
 *
 * @example <MemberStatistics />
 */
import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { usePermission } from '@/shared/auth/usePermission';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { ErrorState } from '@/shared/ui/ErrorState';
import { Skeleton, SkeletonArea } from '@/shared/ui/Skeleton';
import { cn } from '@/shared/utils/cn';
import { DATE_FORMAT, formatDate } from '@/shared/utils/date';
import { useMemberStatistics } from '../hooks/useStatistics';
import { CountBars } from './CountBars';

const DAY_MS = 24 * 60 * 60 * 1000;

export interface MemberStatisticsProps {
  /** 숫자 네 개 위, 같은 띠 안에 넣을 내용 (날짜·인사말) */
  header?: ReactNode;
  /** 띠와 분포 카드 사이에 넣을 내용. 불러오는 중이나 실패해도 보인다 */
  children?: ReactNode;
}

export function MemberStatistics({ header, children }: MemberStatisticsProps) {
  const { t } = useTranslation('statistics');
  const { t: tc } = useTranslation();
  const { t: tMember } = useTranslation('member');
  const f = useFormatter();
  const { data, error, refetch } = useMemberStatistics();
  // 누르면 그 조건의 회원 목록으로 간다. 목록을 볼 수 없는 역할에게는 숫자만 보인다
  const canViewMembers = usePermission('member:view');
  const canViewMatch = usePermission('member:viewMatch');
  const [now] = useState(() => Date.now());
  const dateBefore = (days: number) => formatDate(now - days * DAY_MS, DATE_FORMAT.DATE);
  const serviceModeLinkOf = (code: string) => {
    if (!canViewMembers) return undefined;
    if (code === 'DATE') return '/members/date';
    return code === 'MATCH' && canViewMatch ? '/members/match' : undefined;
  };
  // 모르는 코드(서버에 새로 생긴 코드)는 코드 값 그대로 보여 준다
  const genderLabelOf = (code: string) => tc(`code.gender.${code}`, { defaultValue: code });
  const ageLabelOf = (code: string) => t(`age.${code}`, { defaultValue: code });
  const serviceModeLabelOf = (code: string) =>
    tMember(`serviceMode.${code}`, { defaultValue: code });

  /** 인사말과 숫자를 담는 밤하늘 띠 */
  const band = (content?: ReactNode) => (
    <div className="rounded-2xl bg-ink px-5 py-6 text-white md:px-8 md:py-7">
      {header}
      {content}
    </div>
  );

  if (error && !data) {
    return (
      <>
        {band()}
        <ErrorState message={error.message} onRetry={() => void refetch()} />
        {children}
      </>
    );
  }
  if (!data) {
    return (
      <>
        {band(
          <SkeletonArea>
            <Skeleton className="mt-6 h-24 bg-white/10" />
          </SkeletonArea>,
        )}
        {children}
      </>
    );
  }

  const people = (value: number) => t('people', { value: f.number(value) });
  const today = dateBefore(0);
  const tiles = [
    {
      key: 'todaySignups',
      value: data.todaySignups,
      hint: t('tiles.todayHint', { value: f.number(data.yesterdaySignups) }),
      to: `/members?joinedFrom=${today}&joinedTo=${today}`,
    },
    {
      key: 'totalMembers',
      value: data.totalMembers,
      hint: t('tiles.totalHint'),
      to: '/members',
    },
    {
      key: 'recentLoginMembers',
      value: data.recentLoginMembers,
      hint: t('tiles.recentHint'),
      to: `/members?lastLoginFrom=${dateBefore(7)}`,
    },
    {
      key: 'suspendedMembers',
      value: data.suspendedMembers,
      hint: t('tiles.suspendedHint'),
      to: '/members?status=SUSPENDED',
    },
  ] as const;

  return (
    <>
      {band(
        <dl
          aria-label={t('tiles.label')}
          className="mt-6 grid grid-cols-2 gap-x-4 gap-y-6 border-t border-white/15 pt-6 lg:grid-cols-4"
        >
          {tiles.map(({ key, value, hint, to }) => (
            <div key={key} className="min-w-0">
              <dt className="text-sm text-white/70">{t(`tiles.${key}`)}</dt>
              <dd
                className={cn(
                  'mt-1 text-3xl font-bold tracking-tight tabular-nums md:text-4xl',
                  // 오늘 늘어난 수만 별색으로 눈에 띄게 한다
                  key === 'todaySignups' && 'text-star',
                )}
              >
                {canViewMembers ? (
                  <Link to={to} className="underline-offset-4 hover:underline">
                    {people(value)}
                  </Link>
                ) : (
                  people(value)
                )}
              </dd>
              <dd className="mt-1 text-xs text-white/60">{hint}</dd>
            </div>
          ))}
        </dl>,
      )}
      {children}
      <div className="grid gap-4 lg:grid-cols-3">
        <CountBars title={t('group.genders')} counts={data.genders} labelOf={genderLabelOf} />
        <CountBars title={t('group.ageGroups')} counts={data.ageGroups} labelOf={ageLabelOf} />
        <CountBars
          title={t('group.serviceModes')}
          description={t('group.serviceModesHint')}
          counts={data.serviceModes}
          labelOf={serviceModeLabelOf}
          linkOf={serviceModeLinkOf}
        />
      </div>
    </>
  );
}
