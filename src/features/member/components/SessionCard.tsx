/**
 * 회원이 로그인한 기기 목록과 강제 로그아웃 (매니저 이상)
 *
 * 서버는 기기 이름 없이 기기 ID 와 마지막 발급 시각만 준다.
 *
 * @example <SessionCard member={data.summary} />
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { usePermission } from '@/shared/auth/usePermission';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { useNickname } from '@/shared/hooks/useNickname';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { ErrorState } from '@/shared/ui/ErrorState';
import { Modal } from '@/shared/ui/Modal';
import { ReasonForm } from '@/shared/ui/ReasonForm';
import { SkeletonArea, SkeletonText } from '@/shared/ui/Skeleton';
import { useForceLogout, useMemberSessions } from '../hooks/useMembers';
import type { MemberSummary } from '../model/types';

/** 로그아웃할 대상. deviceId 가 없으면 모든 기기 */
interface Target {
  deviceId?: string;
}

export function SessionCard({ member }: { member: MemberSummary }) {
  const { t } = useTranslation('member');
  const f = useFormatter();
  const nickname = useNickname()(member.nickname);
  const canLogout = usePermission('member:logout');
  const { data: sessions, error, refetch } = useMemberSessions(member.userUuid);
  const forceLogout = useForceLogout();
  const [target, setTarget] = useState<Target | null>(null);
  const close = () => setTarget(null);

  return (
    <Card
      as="section"
      title={t('session.title')}
      actions={
        canLogout && sessions && sessions.length > 0 ? (
          <Button variant="outline" size="sm" className="max-md:h-10" onClick={() => setTarget({})}>
            {t('session.logoutAll')}
          </Button>
        ) : undefined
      }
    >
      {error ? (
        <ErrorState message={error.message} onRetry={() => void refetch()} />
      ) : !sessions ? (
        <SkeletonArea>
          <SkeletonText lines={2} />
        </SkeletonArea>
      ) : sessions.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t('session.empty')}</p>
      ) : (
        <ul className="divide-y divide-border">
          {sessions.map(({ deviceId, lastIssuedAt }) => (
            <li key={deviceId} className="flex items-center justify-between gap-3 py-2 text-sm">
              <div className="min-w-0">
                <p className="font-mono break-all">{deviceId}</p>
                <p className="text-muted-foreground">
                  {t('session.lastIssuedAt', { value: f.dateTime(lastIssuedAt) || t('none') })}
                </p>
              </div>
              {canLogout && (
                <Button
                  variant="outline"
                  size="sm"
                  className="shrink-0 max-md:h-10"
                  aria-label={t('session.logoutOf', { deviceId })}
                  onClick={() => setTarget({ deviceId })}
                >
                  {t('session.logout')}
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
      <Modal
        open={target !== null}
        onClose={close}
        closeOnBackdrop={false}
        title={t(target?.deviceId ? 'session.logout' : 'session.logoutAll')}
      >
        <ReasonForm
          description={
            target?.deviceId
              ? t('session.confirmOne', { nickname, deviceId: target.deviceId })
              : t('session.confirmAll', { nickname })
          }
          label={t('session.reason')}
          submitText={t('session.logout')}
          onSubmit={async (reason) => {
            await forceLogout.mutateAsync({ userUuid: member.userUuid, reason, ...target });
            toast.success(t('session.done'));
            close();
          }}
          onCancel={close}
        />
      </Modal>
    </Card>
  );
}
