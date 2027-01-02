/** 지난 반려 때의 사진. 지금 사진(아래 회원 정보)과 비교한다 */
import { useTranslation } from 'react-i18next';
import { Card } from '@/shared/ui/Card';
import { previousImageUrl } from '../api/approvalApi';
import { MemberPhoto } from './MemberPhoto';

export function PreviousPhotosCard({
  userUuid,
  fileNames,
}: {
  userUuid: string;
  fileNames: readonly string[];
}) {
  const { t } = useTranslation('member');

  return (
    <Card as="section" title={t('review.previousPhotos')}>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {fileNames.map((fileName, index) => (
          <li key={fileName} className="aspect-square overflow-hidden rounded-md bg-muted">
            <MemberPhoto
              url={previousImageUrl(userUuid, fileName)}
              alt={t('review.previousPhoto', { number: index + 1 })}
            />
          </li>
        ))}
      </ul>
    </Card>
  );
}
