/**
 * 첨부 이미지 미리보기 (신고 증거 파일·대화의 사진, 문의 첨부 파일). 누르면 크게 보인다. 받을 때마다 활동 기록이 남는다.
 *
 * @example <AttachmentImage url={file.url} name={file.fileName} />
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { BlobImage } from './BlobImage';
import { Modal } from './Modal';
import { Skeleton } from './Skeleton';
import { useAttachmentImage } from '@/shared/hooks/useAttachment';

export function AttachmentImage({ url, name }: { url: string; name: string }) {
  const { t } = useTranslation();
  const { data, isError } = useAttachmentImage(url);
  const [open, setOpen] = useState(false);

  if (isError) {
    return (
      <p className="grid h-48 place-items-center rounded-md bg-muted p-2 text-sm text-muted-foreground">
        {t('attachment.failed')}
      </p>
    );
  }
  if (!data) return <Skeleton className="h-48 w-full" />;
  return (
    <>
      <button
        type="button"
        aria-label={t('attachment.enlarge', { name })}
        className="block h-48 w-full cursor-zoom-in overflow-hidden rounded-md bg-muted"
        onClick={() => setOpen(true)}
      >
        <BlobImage blob={data} alt="" className="h-full w-full object-contain" />
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title={name} size="lg">
        <BlobImage blob={data} alt={name} className="mx-auto max-w-full" />
      </Modal>
    </>
  );
}
