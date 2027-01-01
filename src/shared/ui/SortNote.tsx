/** 목록이 어떤 순서인지 알려 주는 한 줄. 순서는 서버가 정한다 */
import { useTranslation } from 'react-i18next';

export type SortOrder = 'recent' | 'registered' | 'screen' | 'joined' | 'oldest' | 'unanswered';

export function SortNote({ order }: { order: SortOrder }) {
  const { t } = useTranslation();
  return <p className="-mt-3 text-xs text-muted-foreground">{t(`sortNote.${order}`)}</p>;
}
