/**
 * 첨부 파일 카드. 이미지는 화면에 보여 주고(누르면 크게), 모든 파일을 내려받을 수 있다.
 *
 * @example <AttachmentCard title="증거 파일" files={report.files} />
 */
import { useTranslation } from 'react-i18next';
import { Button } from './Button';
import { Card } from './Card';
import { formatBytes } from '@/shared/utils/number';
import { useDownloadAttachment, type Attachment } from '@/shared/hooks/useAttachment';
import { AttachmentImage } from './AttachmentImage';

function FileItem({ file }: { file: Attachment }) {
  const { t } = useTranslation();
  const download = useDownloadAttachment();
  return (
    <li className="flex flex-col gap-2 rounded-md border border-border p-3">
      {file.image && <AttachmentImage url={file.url} name={file.fileName} />}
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
          aria-label={t('attachment.downloadOf', { name: file.fileName })}
          onClick={() => download.mutate(file)}
        >
          {t('attachment.download')}
        </Button>
      </div>
    </li>
  );
}

export function AttachmentCard({ title, files }: { title: string; files: readonly Attachment[] }) {
  const { t } = useTranslation();
  return (
    <Card as="section" title={title}>
      {files.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t('attachment.none')}</p>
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
