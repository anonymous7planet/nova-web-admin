/**
 * 이 회원의 신고·제재·관리자 활동 기록으로 가는 링크.
 * 조회할 때마다 활동 기록이 남으므로 건수를 미리 받지 않는다.
 *
 * @example <MemberLinks userUuid={member.userUuid} />
 */
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { usePermission } from '@/shared/auth/usePermission';
import { buttonVariants } from '@/shared/ui/buttonVariants';

export function MemberLinks({ userUuid }: { userUuid: string }) {
  const { t } = useTranslation('member');
  const canViewLogs = usePermission('activityLog:view');
  const uuid = encodeURIComponent(userUuid);
  const links = [
    { key: 'reports', to: `/reports?reportedUserUuid=${uuid}` },
    { key: 'sanctions', to: `/sanctions?userUuid=${uuid}` },
    ...(canViewLogs ? [{ key: 'activityLogs', to: `/activity-logs?target=${uuid}` }] : []),
  ];

  return (
    <nav aria-label={t('links.label')} className="flex flex-wrap gap-2">
      {links.map(({ key, to }) => (
        <Link
          key={key}
          to={to}
          className={buttonVariants({ variant: 'outline', size: 'sm', className: 'max-md:h-10' })}
        >
          {t(`links.${key}`)}
        </Link>
      ))}
    </nav>
  );
}
