/**
 * 신고할 때 함께 저장한 두 회원의 대화. 대화한 적이 없으면 보이지 않는다.
 *
 * 볼 때마다 활동 기록이 남으므로 대화와 사진은 버튼을 눌렀을 때만 받는다.
 *
 * @example <ReportChat key={report.summary.reportId} report={report} />
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { useNickname } from '@/shared/hooks/useNickname';
import { AttachmentImage } from '@/shared/ui/AttachmentImage';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { ErrorState } from '@/shared/ui/ErrorState';
import { SkeletonArea, SkeletonText } from '@/shared/ui/Skeleton';
import { cn } from '@/shared/utils/cn';
import { useReportMessages } from '../hooks/useReports';
import type { ReportChatMessage, ReportDetail } from '../model/types';

function Message({ message, nickname }: { message: ReportChatMessage; nickname: string }) {
  const { t } = useTranslation('report');
  const f = useFormatter();
  const [showImage, setShowImage] = useState(false);
  const { fromReported, content, imageUrl, sentAt } = message;
  const sentTime = f.dateTime(sentAt);

  return (
    <li
      className={cn(
        'w-fit max-w-[85%] rounded-lg px-3 py-2 text-sm',
        fromReported ? 'self-start bg-danger/10' : 'self-end bg-muted',
      )}
    >
      <p className="text-xs text-muted-foreground">
        {nickname} ({t(fromReported ? 'field.reported' : 'field.reporter')}) · {sentTime}
      </p>
      {content && <p className="mt-1 break-words whitespace-pre-line">{content}</p>}
      {imageUrl &&
        (showImage ? (
          <div className="mt-1 w-56 max-w-full">
            <AttachmentImage url={imageUrl} name={t('chat.imageName', { time: sentTime })} />
          </div>
        ) : (
          <Button
            variant="outline"
            size="sm"
            className="mt-1 max-md:h-10"
            aria-label={t('chat.showImageOf', { time: sentTime })}
            onClick={() => setShowImage(true)}
          >
            {t('chat.showImage')}
          </Button>
        ))}
    </li>
  );
}

function Messages({ report }: { report: ReportDetail }) {
  const { reportId, reported, reporter } = report.summary;
  const nicknameOf = useNickname();
  const { data, error, refetch } = useReportMessages(reportId);

  if (error) return <ErrorState message={error.message} onRetry={() => void refetch()} />;
  if (!data) {
    return (
      <SkeletonArea>
        <SkeletonText lines={6} />
      </SkeletonArea>
    );
  }
  return (
    <ol className="flex max-h-[32rem] flex-col gap-2 overflow-y-auto">
      {data.map((message) => (
        <Message
          key={message.messageId}
          message={message}
          nickname={nicknameOf((message.fromReported ? reported : reporter).nickname)}
        />
      ))}
    </ol>
  );
}

export function ReportChat({ report }: { report: ReportDetail }) {
  const { t } = useTranslation('report');
  const [open, setOpen] = useState(false);

  if (report.chatMessageCount <= 0) return null;
  return (
    <Card as="section" title={t('chat.title')} description={t('chat.description')}>
      {open ? (
        <Messages report={report} />
      ) : (
        <Button variant="outline" onClick={() => setOpen(true)}>
          {t('chat.show', { value: report.chatMessageCount })}
        </Button>
      )}
    </Card>
  );
}
