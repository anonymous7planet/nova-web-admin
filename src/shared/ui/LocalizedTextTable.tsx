/**
 * 언어별 글(한국어·영어·일본어·중국어) 표. HTML 로 넣지 않고 글자로만 보여 준다.
 * 일본어·중국어가 비어 있으면 "한국어로 보임"으로 표시한다.
 *
 * @example
 * <LocalizedTextTable
 *   caption="언어별 내용"
 *   fields={[{ key: 'title', header: '제목', textOf: ({ suffix }) => notice[`title${suffix}`] }]}
 * />
 */
import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';
import { LANGUAGES, type Language } from '@/shared/utils/siteContent';
import { DataTable, type DataTableColumn } from './DataTable';

export interface LocalizedField {
  key: string;
  header: string;
  /** 그 언어의 글. 없으면 null */
  textOf: (language: Language) => string | null;
  className?: string;
}

export interface LocalizedTextTableProps {
  /** 표 이름 (화면 낭독기용) */
  caption: string;
  fields: LocalizedField[];
}

/** 열 정의 (컴포넌트 밖에 둬서 그릴 때마다 새 컴포넌트가 생기지 않게) */
const columnsOf = (t: TFunction, fields: LocalizedField[]): DataTableColumn<Language>[] => [
  {
    key: 'language',
    header: t('language.label'),
    className: 'align-top whitespace-nowrap',
    cell: ({ code }) => t(`language.${code}`),
  },
  ...fields.map(({ key, header, textOf, className = '' }): DataTableColumn<Language> => ({
    key,
    header,
    className: `align-top ${className}`,
    cell: (language) => {
      const value = textOf(language);
      if (value) return <span className="whitespace-pre-line">{value}</span>;
      // 한국어 글도 없으면 대신 보일 글이 없다
      const fallback = !language.main && textOf(LANGUAGES[0]);
      return (
        <span className="text-muted-foreground">{fallback ? t('language.fallback') : '-'}</span>
      );
    },
  })),
];

export function LocalizedTextTable({ caption, fields }: LocalizedTextTableProps) {
  const { t } = useTranslation();
  return (
    <DataTable
      caption={caption}
      hideCaption
      columns={columnsOf(t, fields)}
      rows={LANGUAGES}
      rowKey={({ code }) => code}
    />
  );
}
