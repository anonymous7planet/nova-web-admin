/** 다시 신청한 회원이 지난번 반려 때와 바꾼 항목 */
import { useTranslation } from 'react-i18next';
import { Badge } from '@/shared/ui/Badge';
import { Card } from '@/shared/ui/Card';

export function ChangedItemsCard({ items }: { items: readonly string[] }) {
  const { t } = useTranslation('member');

  return (
    <Card as="section" title={t('review.changed')}>
      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t('review.nothingChanged')}</p>
      ) : (
        <ul className="flex flex-wrap gap-2">
          {items.map((item) => (
            <li key={item}>
              <Badge variant="warning">
                {t(`review.changedItem.${item}`, { defaultValue: item })}
              </Badge>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
