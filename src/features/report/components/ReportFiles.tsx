/**
 * 신고 증거 파일. 이미지는 화면에 보여 주고(누르면 크게), 모든 파일을 내려받을 수 있다.
 *
 * @example <ReportFiles files={report.files} />
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { BlobImage } from '@/shared/ui/BlobImage';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { Modal } from '@/shared/ui/Modal';
import { Skeleton } from '@/shared/ui/Skeleton';
import { formatBytes } from '@/shared/utils/number';
import { useDownloadReportFile, useReportImage } from '../hooks/useReports';
import type { ReportFile } from '../model/types';

function ImagePreview({ file }: { file: ReportFile }) {
  const { t } = useTranslation('report');
  const { data, isError } = useReportImage(file.url);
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
        aria-label={t('file.enlarge', { name: file.fileName })}
        className="block h-48 w-full cursor-zoom-in overflow-hidden rounded-md bg-muted"
        onClick={() => setOpen(true)}
      >
        <BlobImage blob={data} alt="" className="h-full w-full object-contain" />
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title={file.fileName} size="lg">
        <BlobImage blob={data} alt={file.fileName} className="mx-auto max-w-full" />
      </Modal>
    </>
  );
}

function FileItem({ file }: { file: ReportFile }) {
  const { t } = useTranslation('report');
  const download = useDownloadReportFile();
  return (
    <li className="flex flex-col gap-2 rounded-md border border-border p-3">
      {file.image && <ImagePreview file={file} />}
      <div className="flex items-center justify-between gap-3 text-sm">
        <div className="min-w-0">
          <p className="break-all">{file.fileName}</p>
          <p className="text-muted-foreground">{formatBytes(file.size)}</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="shrink-0 max-md:h-10"
          loading={download.isPending}
          aria-label={t('file.downloadOf', { name: file.fileName })}
          onClick={() => download.mutate(file)}
        >
          {t('file.download')}
        </Button>
      </div>
    </li>
  );
}

export function ReportFiles({ files }: { files: ReportFile[] }) {
  const { t } = useTranslation('report');
  return (
    <Card as="section" title={t('file.title')}>
      {files.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t('file.none')}</p>
      ) : (
        <ul className="grid items-start gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {files.map((file) => (
            <FileItem key={file.fileId} file={file} />
          ))}
        </ul>
      )}
    </Card>
  );
}
