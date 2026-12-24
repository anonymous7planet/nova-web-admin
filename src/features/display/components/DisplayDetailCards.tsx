/**
 * 팝업·배너 상세: 노출 설정과 언어별 내용. 글자는 HTML 로 넣지 않고 글자로만 보여 준다.
 *
 * @example <DisplayDetailCards display={display} />
 */
import { useTranslation } from 'react-i18next';
import { Card } from '@/shared/ui/Card';
import { LocalizedTextTable } from '@/shared/ui/LocalizedTextTable';
import type { DisplayResponse } from '../model/types';

export function DisplayDetailCards({ display }: { display: DisplayResponse }) {
  const { t } = useTranslation('display');
  const settings = [
    [t('field.displayId'), display.displayId],
    [t('field.site'), display.siteName],
    [t('field.shape'), t(`shape.${display.shape}`)],
    [t('field.audience'), t(`audience.${display.audience}`)],
    [t('field.startAt'), display.startAt.slice(0, 16)],
    [t('field.endAt'), display.endAt.slice(0, 16)],
    [t('field.sortOrder'), display.sortOrder],
    [t('field.linkUrl'), display.linkUrl ?? t('none')],
  ] as const;

  return (
    <>
      <Card as="section" title={t('detail.settings')}>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-4 text-sm lg:grid-cols-4">
          {settings.map(([label, value]) => (
            <div key={label}>
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="mt-1 break-all">{value}</dd>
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
              textOf: ({ suffix }) => display[`title${suffix}`],
            },
            {
              key: 'content',
              header: t('field.content'),
              className: 'min-w-64',
              textOf: ({ suffix }) => display[`content${suffix}`],
            },
            {
              key: 'buttonText',
              header: t('field.buttonText'),
              className: 'min-w-28',
              textOf: ({ suffix }) => display[`buttonText${suffix}`],
            },
          ]}
        />
      </Card>
    </>
  );
}
