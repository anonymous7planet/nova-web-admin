/**
 * 회원 프로필 사진 한 장
 *
 * 사진 주소는 로그인 토큰을 보내야 열리므로, 파일을 받아 임시 주소(`blob:`)로 보여 준다.
 *
 * @example <MemberPhoto url={image.url} alt="프로필 사진 1" />
 */
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Skeleton } from '@/shared/ui/Skeleton';
import { useMemberPhoto } from '../hooks/useMembers';

export function MemberPhoto({ url, alt }: { url: string; alt: string }) {
  const { t } = useTranslation('member');
  const { data, isError } = useMemberPhoto(url);
  const imgRef = useRef<HTMLImageElement>(null);

  // 만들고 지우는 일을 한 effect 에서 해서 지운 주소를 쓰지 않게 한다
  useEffect(() => {
    if (!data) return;
    const objectUrl = URL.createObjectURL(data);
    if (imgRef.current) imgRef.current.src = objectUrl;
    return () => URL.revokeObjectURL(objectUrl);
  }, [data]);

  if (isError) {
    return (
      <p className="grid h-full place-items-center p-2 text-center text-xs text-muted-foreground">
        {t('detail.photoFailed')}
      </p>
    );
  }
  if (!data) return <Skeleton className="h-full w-full" />;
  return <img ref={imgRef} alt={alt} className="h-full w-full object-cover" />;
}
