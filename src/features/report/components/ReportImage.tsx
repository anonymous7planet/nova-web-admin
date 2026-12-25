/**
 * 신고 이미지 미리보기 (증거 파일, 대화의 사진). 누르면 크게 보인다. 받을 때마다 활동 기록이 남는다.
 *
 * @example <ReportImage url={file.url} name={file.fileName} />
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { BlobImage } from '@/shared/ui/BlobImage';
import { Modal } from '@/shared/ui/Modal';
import { Skeleton } from '@/shared/ui/Skeleton';
import { useReportImage } from '../hooks/useReports';

export function ReportImage({ url, name }: { url: string; name: string }) {
  const { t } = useTranslation('report');
  const { data, isError } = useReportImage(url);
  const [open, setOpen] = useState(false);

  if (isError) {
    return (
      <p className="grid h-48 place-items-center rounded-md bg-muted p-2 text-sm text-muted-foreground">
        {t('file.failed')}
      </p>
    );
  }
  if (!data) return <Skeleton className="h-48 w-full" />;
  return (
    <>
      <button
        type="button"
        aria-label={t('file.enlarge', { name })}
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
