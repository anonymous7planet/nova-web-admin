/**
 * 회원 이름: 서버가 가린 이름을 보여 주고, 이유를 적으면 전체 이름을 보여 준다 (활동 기록에 남는다).
 * 전체 이름은 이 컴포넌트에만 두고 캐시에 남기지 않는다. 화면을 벗어나면 다시 가려진다.
 *
 * @example <MemberName userUuid={member.userUuid} nickname={member.nickname} name={member.name} />
 * @example
 * <MemberName {...summary}>
 *   {(text, button) => <><h1>{text}</h1>{button}</>}
 * </MemberName>
 */
import { useMutation } from '@tanstack/react-query';
import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { http } from '@/shared/api/http';
import { useNickname } from '@/shared/hooks/useNickname';
import { Button } from './Button';
import { Modal } from './Modal';
import { ReasonForm } from './ReasonForm';

interface MemberNameProps {
  userUuid: string;
  nickname: string | null;
  /** 가린 이름. 개인정보를 지운 회원이면 null */
  name: string | null | undefined;
  /** 글자와 버튼을 따로 놓을 때 */
  children?: (text: string, button: ReactNode, shownName: string | null) => ReactNode;
}

export function MemberName(props: MemberNameProps) {
  // 다른 회원으로 바뀌면 본 이름을 버린다
  return <Reveal key={props.userUuid} {...props} />;
}

function Reveal({ userUuid, nickname, name, children }: MemberNameProps) {
  const { t } = useTranslation();
  const nicknameOf = useNickname();
  const [open, setOpen] = useState(false);
  const [fullName, setFullName] = useState<string | null>(null);
  const reveal = useMutation({
    mutationFn: (reason: string) =>
      http.post<{ name: string }, { reason: string }>(
        `/api/member/v1/admin/members/${encodeURIComponent(userUuid)}/name`,
        { reason },
      ),
    gcTime: 0,
    // 오류는 사유 폼에서 보여 준다
    meta: { skipGlobalErrorHandler: true },
  });
  const shown = fullName ?? name;
  const text = shown ? `${nicknameOf(nickname)} (${shown})` : nicknameOf(nickname);
  const button = name && fullName === null && (
    <>
      <Button
        variant="outline"
        size="sm"
        className="max-md:h-10"
        aria-label={t('nameReveal.of', { nickname: nicknameOf(nickname) })}
        onClick={() => setOpen(true)}
      >
        {t('nameReveal.action')}
      </Button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        closeOnBackdrop={false}
        title={t('nameReveal.action')}
      >
        <ReasonForm
          description={t('nameReveal.description', { nickname: nicknameOf(nickname) })}
          label={t('nameReveal.reason')}
          hint={t('nameReveal.hint')}
          submitText={t('nameReveal.action')}
          submitVariant="primary"
          onSubmit={async (reason) => {
            const result = await reveal.mutateAsync(reason);
            setFullName(result.name);
            reveal.reset();
            setOpen(false);
          }}
          onCancel={() => setOpen(false)}
        />
      </Modal>
    </>
  );

  if (children) return children(text, button, shown ?? null);
  return (
    <span className="flex flex-wrap items-center gap-2">
      {text}
      {button}
    </span>
  );
}
