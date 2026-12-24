/**
 * 공지사항 상세: 게시 설정과 언어별 내용. 글자는 HTML 로 넣지 않고 글자로만 보여 준다.
 *
 * @example <NoticeDetailCards notice={notice} />
 */
import { useTranslation } from 'react-i18next';
import { Card } from '@/shared/ui/Card';
import { LocalizedTextTable } from '@/shared/ui/LocalizedTextTable';
import type { NoticeResponse } from '../model/types';

export function NoticeDetailCards({ notice }: { notice: NoticeResponse }) {
  const { t } = useTranslation('notice');
  const settings = [
    [t('field.noticeId'), notice.noticeId],
    [t('field.site'), notice.siteName],
    [t('field.publishAt'), notice.publishAt.slice(0, 16)],
    [t('field.pinned'), t(notice.pinned ? 'pinnedValue.on' : 'pinnedValue.off')],
  ] as const;

  return (
    <>
      <Card as="section" title={t('detail.settings')}>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-4 text-sm lg:grid-cols-4">
          {settings.map(([label, value]) => (
            <div key={label}>
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="mt-1">{value}</dd>
            </div>
          ))}
        </dl>
      </Card>
      <Card as="section" title={t('detail.texts')}>
        <LocalizedTextTable
          caption={t('detail.texts')}
          fields={[
            {
              key: 'title',
              header: t('field.titleText'),
              className: 'min-w-40',
              textOf: ({ suffix }) => notice[`title${suffix}`],
            },
            {
              key: 'content',
              header: t('field.content'),
              className: 'min-w-64',
              textOf: ({ suffix }) => notice[`content${suffix}`],
            },
          ]}
        />
      </Card>
    </>
  );
}
