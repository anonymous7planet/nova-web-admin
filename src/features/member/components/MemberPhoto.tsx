/**
 * 회원 프로필 사진 한 장. 사진 주소는 로그인 토큰을 보내야 열리므로 파일을 받아 보여 준다.
 *
 * @example <MemberPhoto url={image.url} alt="프로필 사진 1" />
 */
import { useTranslation } from 'react-i18next';
import { BlobImage } from '@/shared/ui/BlobImage';
import { Skeleton } from '@/shared/ui/Skeleton';
import { useMemberPhoto } from '../hooks/useMembers';

export function MemberPhoto({ url, alt }: { url: string; alt: string }) {
  const { t } = useTranslation('member');
  const { data, isError } = useMemberPhoto(url);

  if (isError) {
    return (
      <p className="grid h-full place-items-center p-2 text-center text-xs text-muted-foreground">
        {t('detail.photoFailed')}
      </p>
    );
  }
  if (!data) return <Skeleton className="h-full w-full" />;
  return <BlobImage blob={data} alt={alt} className="h-full w-full object-cover" />;
}
