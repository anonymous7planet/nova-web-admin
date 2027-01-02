/**
 * 회원 메모: 관리자끼리만 보는 응대 기록. 목록, 쓰기, 삭제 (매니저 이상)
 *
 * 개인정보가 삭제된 탈퇴 회원에게는 쓸 수 없어 입력칸을 보이지 않는다.
 *
 * @example <MemoCard userUuid={userUuid} writable={member.purgedAt === null} />
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { dialog } from '@/shared/ui/dialog/dialogStore';
import { ErrorState } from '@/shared/ui/ErrorState';
import { Pagination } from '@/shared/ui/Pagination';
import { SkeletonArea, SkeletonText } from '@/shared/ui/Skeleton';
import { useDeleteMemo, useMemberMemos } from '../hooks/useMembers';
import { MemoForm } from './MemoForm';

export interface MemoCardProps {
  userUuid: string;
  /** 새 메모를 쓸 수 있는지 */
  writable: boolean;
}

export function MemoCard({ userUuid, writable }: MemoCardProps) {
  const { t } = useTranslation('member');
  const f = useFormatter();
  const [page, setPage] = useState(0);
  const [formKey, setFormKey] = useState(0);
  const { data, error, refetch, isPlaceholderData } = useMemberMemos(userUuid, page);
  const remove = useDeleteMemo();

  // 마지막 페이지의 메모를 모두 지웠으면 앞 페이지로
  const lastPage = data && !isPlaceholderData ? Math.max(data.totalPages - 1, 0) : page;
  if (page > lastPage) setPage(lastPage);

  const confirmAndDelete = async (memoId: number) => {
    const confirmed = await dialog.confirm({
      title: t('memo.confirmTitle'),
      message: t('memo.confirmMessage'),
      confirmText: t('memo.delete'),
    });
    if (!confirmed) return;
    // 실패하면 공통 오류 처리기가 서버 문구를 보여 준다
    remove.mutate({ userUuid, memoId }, { onSuccess: () => toast.success(t('memo.deleted')) });
  };

  return (
    <Card
      as="section"
      title={t('memo.title')}
      description={t(writable ? 'memo.guide' : 'memo.purged')}
    >
      <div className="flex flex-col gap-4">
        {writable && (
          <MemoForm
            key={formKey}
            userUuid={userUuid}
            onSaved={() => {
              setPage(0);
              setFormKey((key) => key + 1);
            }}
          />
        )}
        {error && !data ? (
          <ErrorState message={error.message} onRetry={() => void refetch()} />
        ) : !data ? (
          <SkeletonArea>
            <SkeletonText lines={2} />
          </SkeletonArea>
        ) : data.content.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t('memo.empty')}</p>
        ) : (
          <>
            <ul aria-label={t('memo.list')} className="flex flex-col gap-3">
              {data.content.map(({ memoId, content, writtenBy, writtenAt, deletable }) => (
                <li
                  key={memoId}
                  className="overflow-hidden rounded-lg border border-border text-sm"
                >
                  <div className="flex min-h-11 items-center justify-between gap-3 bg-muted px-3 py-1">
                    <p className="min-w-0 text-muted-foreground">
                      {writtenBy ?? t('none')} · {f.dateTime(writtenAt)}
                    </p>
                    {deletable && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="shrink-0 max-md:h-10"
                        aria-label={t('memo.deleteOf', { value: f.dateTime(writtenAt) })}
                        disabled={remove.isPending}
                        onClick={() => void confirmAndDelete(memoId)}
                      >
                        {t('memo.delete')}
                      </Button>
                    )}
                  </div>
                  <p className="px-3 py-2 break-words whitespace-pre-line">{content}</p>
                </li>
              ))}
            </ul>
            <Pagination page={page} totalPages={data.totalPages} onChange={setPage} />
          </>
        )}
      </div>
    </Card>
  );
}
