/** 회원 상세의 활동 정보: 이상형, 승인 기록, 설문 답, 소개·친구, 신고·제재, 문의. `sections` 로 고른 구역만 그린다 */
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { useEnumCodes } from '@/shared/hooks/useEnumCodes';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { Card } from '@/shared/ui/Card';
import { ErrorState } from '@/shared/ui/ErrorState';
import { SkeletonArea, SkeletonText } from '@/shared/ui/Skeleton';
import { useMemberActivities } from '../hooks/useMembers';
import {
  PREFERENCE_CODES,
  type ActivityReport,
  type MemberActivities,
  type Preference,
} from '../model/activity';
import { ApplicationHistory } from './ApplicationHistory';
import { InfoItem, InfoList } from './InfoList';

const WIDE = 'lg:col-span-full';

export type ActivitySection =
  'preference' | 'approvals' | 'survey' | 'counts' | 'reports' | 'inquiries';

export function MemberActivityCards({
  userUuid,
  sections,
}: {
  userUuid: string;
  sections: readonly ActivitySection[];
}) {
  const { data, error, refetch } = useMemberActivities(userUuid);
  if (error) return <ErrorState message={error.message} onRetry={() => void refetch()} />;
  if (!data) {
    return (
      <Card>
        <SkeletonArea>
          <SkeletonText lines={6} />
        </SkeletonArea>
      </Card>
    );
  }
  return <Cards data={data} sections={sections} />;
}

function Cards({
  data,
  sections,
}: {
  data: MemberActivities;
  sections: readonly ActivitySection[];
}) {
  const { t } = useTranslation('member');
  const { t: tr } = useTranslation('report');
  const { t: ts } = useTranslation('sanction');
  const { t: ti } = useTranslation('inquiry');
  const f = useFormatter();
  const { counts } = data;

  const reports = (list: ActivityReport[]) => (
    <Items
      list={list}
      keyOf={(r) => r.reportId}
      render={(r) => (
        <>
          <Link
            to={`/reports/${r.reportId}`}
            className="font-medium text-primary underline-offset-2 hover:underline"
          >
            {tr(`reason.${r.reason}`)}
          </Link>
          <Meta>
            {f.dateTime(r.reportedAt)} · {tr(`status.${r.status}`)}
          </Meta>
          {r.description && <p className="whitespace-pre-line">{r.description}</p>}
        </>
      )}
    />
  );

  return (
    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2 lg:[&>:last-child:nth-child(odd)]:col-span-2">
      {sections.includes('preference') && (
        <PreferenceCard preference={data.preference} required={data.preferenceRequired} />
      )}
      {sections.includes('approvals') && <ApprovalCards data={data} />}
      {sections.includes('survey') && (
        <Card as="section" title={t('activity.survey')} className={WIDE}>
          <Items
            list={data.surveyAnswers ?? []}
            keyOf={(a) => `${a.answeredOn} ${a.question}`}
            render={(a) => (
              <>
                <p className="font-medium">{a.question}</p>
                {a.answerText && <p className="break-words whitespace-pre-wrap">{a.answerText}</p>}
                {a.choiceText && <p className="break-words">{a.choiceText}</p>}
                <Meta>
                  {a.choiceNo != null && `${t('activity.choice', { value: a.choiceNo })} · `}
                  {f.date(a.answeredOn)}
                </Meta>
              </>
            )}
          />
        </Card>
      )}
      {sections.includes('counts') && (
        <Card as="section" title={t('activity.counts')}>
          <InfoList>
            {(
              [
                'recommendations',
                'friends',
                'friendRequestsSent',
                'friendRequestsReceived',
                'blocks',
              ] as const
            ).map((key) => (
              <InfoItem key={key} label={t(`activity.${key}`)}>
                {f.number(counts[key])}
              </InfoItem>
            ))}
          </InfoList>
        </Card>
      )}
      {sections.includes('reports') && (
        <>
          <Card as="section" title={t('activity.reportsReceived')}>
            {reports(data.reportsReceived)}
          </Card>
          <Card as="section" title={t('activity.reportsMade')}>
            {reports(data.reportsMade)}
          </Card>
          <Card as="section" title={t('activity.sanctions')}>
            <Items
              list={data.sanctions}
              keyOf={(s) => s.sanctionId}
              render={(s) => (
                <>
                  <p className="font-medium">
                    {ts(`type.${s.type}`)} · {tr(`reason.${s.violation}`)}
                  </p>
                  <Meta>
                    {f.dateTime(s.startedAt)}
                    {s.endsAt && ` ~ ${f.dateTime(s.endsAt)}`}
                    {s.cancelledAt && ` · ${t('activity.cancelled')}`}
                  </Meta>
                </>
              )}
            />
          </Card>
        </>
      )}
      {sections.includes('inquiries') && (
        <Card as="section" title={t('activity.inquiries')}>
          <Items
            list={data.inquiries}
            keyOf={(q) => q.inquiryId}
            render={(q) => (
              <>
                <Link
                  to={`/inquiries/${q.inquiryId}`}
                  className="font-medium text-primary underline-offset-2 hover:underline"
                >
                  {q.title}
                </Link>
                <Meta>
                  {ti(`category.${q.category}`)} · {f.dateTime(q.inquiredAt)} ·{' '}
                  {ti(`status.${q.answeredAt ? 'ANSWERED' : 'RECEIVED'}`)}
                </Meta>
              </>
            )}
          />
        </Card>
      )}
    </div>
  );
}

/** 단계별 승인 기록. 하나도 없으면 없다고 알린다 */
function ApprovalCards({ data }: { data: MemberActivities }) {
  const { t } = useTranslation('member');
  const histories = [
    { title: t('activity.signupHistory'), applications: data.signupApplications },
    { title: t('activity.datingHistory'), applications: data.datingApplications },
    { title: t('activity.matchHistory'), applications: data.matchApplications ?? [] },
  ].filter(({ applications }) => applications.length > 0);

  if (histories.length === 0) {
    return (
      <Card as="section" title={t('activity.approvalHistory')} className={WIDE}>
        <p className="text-sm text-muted-foreground">{t('activity.noApprovals')}</p>
      </Card>
    );
  }
  return histories.map(({ title, applications }) => (
    <ApplicationHistory key={title} title={title} applications={applications} />
  ));
}

function Items<T>({
  list,
  keyOf,
  render,
}: {
  list: T[];
  keyOf: (item: T) => string | number;
  render: (item: T) => ReactNode;
}) {
  const { t } = useTranslation('member');
  if (list.length === 0) return <p className="text-sm text-muted-foreground">{t('none')}</p>;
  return (
    <ul className="flex flex-col gap-3 text-sm break-words">
      {list.map((item) => (
        <li key={keyOf(item)} className="min-w-0 border-b pb-3 last:border-0 last:pb-0">
          {render(item)}
        </li>
      ))}
    </ul>
  );
}

function Meta({ children }: { children: ReactNode }) {
  return <p className="text-muted-foreground">{children}</p>;
}

/** 서버 코드 하나의 이름 */
function CodeName({ name, value }: { name: string; value: string }) {
  return useEnumCodes(name, { silent: true }).labelOf(value);
}

function PreferenceCard({
  preference,
  required,
}: {
  preference: Preference | null;
  required: boolean;
}) {
  const { t } = useTranslation('member');
  const range = (min: number | null | undefined, max: number | null | undefined, unit: string) =>
    min || max ? `${min ?? ''}~${max ?? ''}${unit}` : null;

  return (
    <Card
      as="section"
      title={t('activity.preference')}
      description={required ? undefined : t('activity.preferenceOptional')}
    >
      <InfoList>
        <InfoItem label={t('field.age')}>
          {range(preference?.minAge, preference?.maxAge, t('activity.ageUnit'))}
        </InfoItem>
        <InfoItem label={t('detail.height')}>
          {range(preference?.minHeight, preference?.maxHeight, 'cm')}
        </InfoItem>
        <InfoItem label={t('detail.region')}>{preference?.cities?.join(', ')}</InfoItem>
        {PREFERENCE_CODES.map(([key, name]) => (
          <InfoItem key={key} label={t(`detail.${name}`)}>
            {preference?.[key]?.length ? (
              <span className="flex flex-wrap gap-x-2">
                {preference[key].map((value) => (
                  <span key={value}>
                    <CodeName name={name} value={value} />
                  </span>
                ))}
              </span>
            ) : null}
          </InfoItem>
        ))}
      </InfoList>
    </Card>
  );
}
