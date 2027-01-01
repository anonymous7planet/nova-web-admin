/**
 * 팝업·배너 상세: 노출 설정과 언어별 내용. 글자는 HTML 로 넣지 않고 글자로만 보여 준다.
 *
 * @example <DisplayDetailCards display={display} />
 */
import { useTranslation } from 'react-i18next';
import { Card } from '@/shared/ui/Card';
import { LocalizedTextTable } from '@/shared/ui/LocalizedTextTable';
import { LANGUAGES, type Language } from '@/shared/utils/siteContent';
import { IMAGE_RATIO } from '../model/displayImage';
import type { DisplayResponse } from '../model/types';
import { DisplayImage } from './DisplayImage';

export function DisplayDetailCards({ display }: { display: DisplayResponse }) {
  const { t } = useTranslation('display');
  const { t: tc } = useTranslation();
  const settings = [
    [t('field.displayId'), display.displayId],
    [t('field.contentType'), t(`contentType.${display.contentType}`)],
    [t('field.site'), display.siteName],
    [t('field.shape'), t(`shape.${display.shape}`)],
    [t('field.audience'), t(`audience.${display.audience}`)],
    [t('field.startAt'), display.startAt.slice(0, 16)],
    [t('field.endAt'), display.endAt.slice(0, 16)],
    [t('field.sortOrder'), display.sortOrder],
    [t('field.linkUrl'), display.linkUrl ?? t('none')],
  ] as const;
  const isImage = display.contentType === 'IMAGE';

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
      {isImage && (
        <Card as="section" title={t('form.images')}>
          <div className="grid grid-cols-2 items-start gap-4 lg:grid-cols-4">
            {LANGUAGES.map(({ code, suffix }) => {
              const label = `${tc(`language.${code}`)} ${t('field.image')}`;
              const url = display[`imageUrl${suffix}`];
              return (
                <figure key={code} className="flex flex-col gap-2 text-sm">
                  <figcaption className="text-muted-foreground">{label}</figcaption>
                  {url ? (
                    <DisplayImage src={url} alt={label} className={IMAGE_RATIO[display.shape]} />
                  ) : (
                    <p>{code === 'ko' ? t('none') : t('image.fallback')}</p>
                  )}
                </figure>
              );
            })}
          </div>
        </Card>
      )}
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
            ...(isImage
              ? []
              : [
                  {
                    key: 'content',
                    header: t('field.content'),
                    className: 'min-w-64',
                    textOf: ({ suffix }: Language) => display[`content${suffix}`],
                  },
                  {
                    key: 'buttonText',
                    header: t('field.buttonText'),
                    className: 'min-w-28',
                    textOf: ({ suffix }: Language) => display[`buttonText${suffix}`],
                  },
                ]),
          ]}
        />
      </Card>
    </>
  );
}
