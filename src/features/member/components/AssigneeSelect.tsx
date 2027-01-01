/** 담당자 바꾸기 (최고관리자). 이름이나 아이디를 치면 후보가 좁혀지고, 고르면 바로 바뀐다 */
import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Input } from '@/shared/ui/Input';
import { useAssignees, useChangeAssignee } from '../hooks/useApprovals';
import type { ReviewStage } from '../model/approval';

export function AssigneeSelect({
  stage,
  userUuid,
  assignee,
}: {
  stage: ReviewStage;
  userUuid: string;
  assignee: string | null;
}) {
  const { t } = useTranslation('member');
  const listId = useId();
  const assignees = useAssignees(stage);
  const change = useChangeAssignee(stage);

  const pick = (input: HTMLInputElement) => {
    const picked = assignees.data?.find((a) => `${a.name}(${a.loginId})` === input.value);
    if (!picked) return;
    input.value = '';
    input.blur();
    change.mutate(
      { userUuid, loginId: picked.loginId },
      { onSuccess: () => toast.success(t('review.assigneeChanged')) },
    );
  };

  return (
    <>
      <Input
        aria-label={t('review.assigneeChange')}
        list={listId}
        autoComplete="off"
        placeholder={assignee ?? t('none')}
        disabled={change.isPending}
        onChange={(e) => pick(e.currentTarget)}
        className="min-w-44 placeholder:text-foreground"
      />
      <datalist id={listId}>
        {assignees.data?.map((a) => (
          <option
            key={a.loginId}
            value={`${a.name}(${a.loginId})`}
            aria-label={`${a.name}(${a.loginId})`}
          />
        ))}
      </datalist>
    </>
  );
}
