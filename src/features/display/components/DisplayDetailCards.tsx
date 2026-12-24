/**
 * 팝업·배너 상세: 노출 설정과 언어별 내용. 글자는 HTML 로 넣지 않고 글자로만 보여 준다.
 *
 * @example <DisplayDetailCards display={display} />
 */
import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';
import { Card } from '@/shared/ui/Card';
import { DataTable, type DataTableColumn } from '@/shared/ui/DataTable';
import { LANGUAGES } from '../model/displayForm';
import type { DisplayResponse } from '../model/types';

type Language = (typeof LANGUAGES)[number];

/** 열 정의 (컴포넌트 밖에 둬서 그릴 때마다 새 컴포넌트가 생기지 않게) */
function columnsOf(t: TFunction<'display'>, display: DisplayResponse): DataTableColumn<Language>[] {
  const text = (
    key: 'title' | 'content' | 'buttonText',
    header: string,
    className: string,
  ): DataTableColumn<Language> => ({
    key,
    header,
    className: `align-top ${className}`,
    cell: ({ suffix, main }) => {
      const value = display[`${key}${suffix}`];
      if (value) return <span className="whitespace-pre-line">{value}</span>;
      // 한국어 값도 없으면 대신 보일 글자가 없다
      const empty = !main && display[key] ? t('detail.fallback') : t('none');
      return <span className="text-muted-foreground">{empty}</span>;
    },
  });
  return [
    {
      key: 'language',
      header: t('field.language'),
      className: 'align-top whitespace-nowrap',
      cell: ({ code }) => t(`language.${code}`),
    },
    text('title', t('field.titleText'), 'min-w-40'),
    text('content', t('field.content'), 'min-w-64'),
    text('buttonText', t('field.buttonText'), 'min-w-28'),
  ];
}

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
        <DataTable
          caption={t('detail.texts')}
          hideCaption
          columns={columnsOf(t, display)}
          rows={LANGUAGES}
          rowKey={({ code }) => code}
        />
      </Card>
    </>
  );
}
