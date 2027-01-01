/** 팝업·배너 이미지 한 장. 받는 데 헤더가 필요해 받아서 보여 준다. 비율이 달라도 자르지 않는다 */
import { useTranslation } from 'react-i18next';
import { useAttachmentImage } from '@/shared/hooks/useAttachment';
import { BlobImage } from '@/shared/ui/BlobImage';
import { cn } from '@/shared/utils/cn';

export function DisplayImage({
  src,
  alt,
  className,
}: {
  /** 서버 이미지 주소, 또는 고른 파일 */
  src: string | File;
  alt: string;
  className?: string;
}) {
  return (
    <div className={cn('grid place-items-center overflow-hidden rounded-md bg-muted', className)}>
      {typeof src === 'string' ? (
        <Remote url={src} alt={alt} />
      ) : (
        <BlobImage blob={src} alt={alt} className="size-full object-contain" />
      )}
    </div>
  );
}

function Remote({ url, alt }: { url: string; alt: string }) {
  const { t } = useTranslation();
  const { data, isError } = useAttachmentImage(url);
  if (isError) {
    return <span className="p-1 text-xs text-muted-foreground">{t('attachment.failed')}</span>;
  }
  return data ? <BlobImage blob={data} alt={alt} className="size-full object-contain" /> : null;
}
