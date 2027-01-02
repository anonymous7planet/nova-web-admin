/**
 * 회원 상세의 요약 칸과 탭. 열린 탭은 주소의 `?tab=` 에 둔다.
 * "전체" 탭은 모든 구역을 탭 순서대로 보여 준다.
 */
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation, useSearchParams } from 'react-router';
import { usePermission } from '@/shared/auth/usePermission';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { Tabs } from '@/shared/ui/Tabs';
import type { MemberDetail } from '../model/types';
import { AccessDaysCard } from './AccessDaysCard';
import { MemberActivityCards, type ActivitySection } from './MemberActivityCards';
import { MemberDetailCards } from './MemberDetailCards';
import { MemoCard } from './MemoCard';
import { SessionCard } from './SessionCard';
import { StatusHistoryCard } from './StatusHistoryCard';

const TABS = [
  'all',
  'basic',
  'preference',
  'approvals',
  'history',
  'survey',
  'counts',
  'reports',
  'access',
  'inquiries',
  'memo',
] as const;
type Tab = (typeof TABS)[number];

export function MemberTabs({
  member,
  countsAction,
}: {
  member: MemberDetail;
  /** 소개·친구 구역 아래에 둘 버튼 (수동 매칭) */
  countsAction?: ReactNode;
}) {
  const { t } = useTranslation('member');
  const f = useFormatter();
  // 설문 답은 관리자 이상만 본다
  const canViewSurvey = usePermission('member:viewMatch');
  const [params, setParams] = useSearchParams();
  const { state } = useLocation();
  const { summary } = member;
  const { userUuid } = summary;

  const tabs = TABS.filter((tab) => tab !== 'survey' || canViewSurvey);
  const current = tabs.find((tab) => tab === params.get('tab')) ?? 'all';
  const select = (tab: string) =>
    // state 에 돌아갈 목록 조건이 있어 함께 넘긴다
    setParams(tab === 'all' ? {} : { tab }, { replace: true, state });

  const activity = (sections: ActivitySection[]) => (
    <MemberActivityCards userUuid={userUuid} sections={sections} />
  );
  const memo = <MemoCard key={userUuid} userUuid={userUuid} writable={member.purgedAt === null} />;
  const access = (
    <>
      <AccessDaysCard key={userUuid} userUuid={userUuid} />
      <SessionCard member={summary} />
    </>
  );

  const contentOf: Record<Exclude<Tab, 'all'>, ReactNode> = {
    basic: <MemberDetailCards member={member} revealName summaryShown />,
    preference: activity(['preference']),
    approvals: activity(['approvals']),
    history: <StatusHistoryCard userUuid={userUuid} />,
    survey: activity(['survey']),
    counts: (
      <>
        {activity(['counts'])}
        <div className="flex justify-end empty:hidden">{countsAction}</div>
      </>
    ),
    reports: activity(['reports']),
    access,
    inquiries: activity(['inquiries']),
    memo,
  };
  const stack = (content: ReactNode) => <div className="flex flex-col gap-4">{content}</div>;

  const boxes = [
    {
      tab: 'reports',
      label: t('activity.reportsReceived'),
      value: f.number(summary.reportCount ?? 0),
    },
    {
      tab: 'access',
      label: t('field.lastAccessAt'),
      value: f.dateTime(summary.lastAccessAt ?? null),
    },
  ];

  return (
    <>
      <div className="grid grid-cols-2 gap-3 lg:auto-cols-fr lg:grid-flow-col lg:grid-cols-none">
        {boxes.map(({ tab, label, value }) => (
          <button
            key={tab}
            type="button"
            className="rounded-xl bg-card p-4 text-left shadow-sm focus-visible:outline-2 focus-visible:outline-primary"
            onClick={() => select(tab)}
          >
            <span className="block text-sm text-muted-foreground">{label}</span>
            <span className="mt-1 block font-semibold break-words">{value || t('none')}</span>
          </button>
        ))}
      </div>
      <Tabs
        label={t('tabs.label')}
        value={current}
        onChange={select}
        items={tabs.map((tab) => ({
          value: tab,
          label: t(`tabs.${tab}`),
          content: stack(
            tab === 'all'
              ? tabs.map(
                  (key) =>
                    key !== 'all' && (
                      <div key={key} className="contents">
                        {contentOf[key]}
                      </div>
                    ),
                )
              : contentOf[tab],
          ),
        }))}
      />
    </>
  );
}
