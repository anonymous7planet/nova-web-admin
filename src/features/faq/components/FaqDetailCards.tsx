/**
 * FAQ 상세: 게시 설정과 언어별 내용. 글자는 HTML 로 넣지 않고 글자로만 보여 준다.
 *
 * @example <FaqDetailCards faq={faq} />
 */
import { useTranslation } from 'react-i18next';
import { Card } from '@/shared/ui/Card';
import { LocalizedTextTable } from '@/shared/ui/LocalizedTextTable';
import type { FaqResponse } from '../model/types';

export function FaqDetailCards({ faq }: { faq: FaqResponse }) {
  const { t } = useTranslation('faq');
  const settings = [
    [t('field.faqId'), faq.faqId],
    [t('field.site'), faq.siteName],
    [t('field.category'), t(`category.${faq.category}`)],
    [t('field.sortOrder'), faq.sortOrder],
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
              key: 'question',
              header: t('field.question'),
              className: 'min-w-40',
              textOf: ({ suffix }) => faq[`question${suffix}`],
            },
            {
              key: 'answer',
              header: t('field.answer'),
              className: 'min-w-64',
              textOf: ({ suffix }) => faq[`answer${suffix}`],
            },
          ]}
        />
      </Card>
    </>
  );
}
