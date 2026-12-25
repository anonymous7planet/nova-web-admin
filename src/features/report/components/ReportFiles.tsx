/**
 * 신고 증거 파일. 이미지는 화면에 보여 주고(누르면 크게), 모든 파일을 내려받을 수 있다.
 *
 * @example <ReportFiles files={report.files} />
 */
import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { formatBytes } from '@/shared/utils/number';
import { useDownloadReportFile } from '../hooks/useReports';
import type { ReportFile } from '../model/types';
import { ReportImage } from './ReportImage';

function FileItem({ file }: { file: ReportFile }) {
  const { t } = useTranslation('report');
  const download = useDownloadReportFile();
  return (
    <li className="flex flex-col gap-2 rounded-md border border-border p-3">
      {file.image && <ReportImage url={file.url} name={file.fileName} />}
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
