/**
 * 30분 동안 쓰지 않으면 자동으로 로그아웃하는 라우트 가드. `RequireAuth` 안에서 쓴다.
 *
 * - 마우스·키보드·터치·스크롤을 사용으로 본다. 다른 탭에서 써도 사용이다
 * - 1분 전부터 남은 시간을 보여 준다. 이때는 "계속 사용" 을 눌러야 이어 쓴다
 * - 절전에서 깨어나거나 브라우저를 다시 열었을 때 이미 30분이 지났으면 내용을 보여 주지 않고 로그아웃한다
 *
 * @example
 * { element: <IdleTimeout />, children: [{ element: <AdminLayout />, children: [...] }] }
 */
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Outlet } from 'react-router';
import type { ReactNode } from 'react';
import { Button } from '@/shared/ui/Button';
import { Modal } from '@/shared/ui/Modal';
import { PageLoading } from '@/shared/ui/PageLoading';
import { useIdleLogout } from '../hooks/useAuth';
import { IDLE_WARNING_MS, idleTimeLeft, markActive } from '../model/idle';

const ACTIVITY_EVENTS = ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchmove'] as const;
const CHECK_INTERVAL_MS = 1000;

/** `children` 이 없으면 하위 라우트를 그린다 */
export function IdleTimeout({ children }: { children?: ReactNode }) {
  const { t } = useTranslation('auth');
  const logout = useIdleLogout();
  /** 남은 시간. 알릴 때가 아니면 null (매초 다시 그리지 않게) */
  const [left, setLeft] = useState(warningTimeLeft);
  const expired = left !== null && left <= 0;

  useEffect(() => {
    if (expired) {
      logout();
      return;
    }
    // 기록이 없으면(이 기능이 생기기 전부터 로그인한 경우) 지금부터 센다
    if (warningTimeLeft() === null) markActive();
    const check = () => setLeft(warningTimeLeft());
    const onActivity = () => {
      // 알리는 중이거나 이미 지났으면 사용으로 치지 않는다 (절전에서 깨우는 마우스 움직임 포함)
      if (warningTimeLeft() === null) markActive();
      else check();
    };
    const timer = window.setInterval(check, CHECK_INTERVAL_MS);
    // 뒤에 있던 탭은 타이머가 늦으므로 앞으로 나오면 바로 확인한다
    document.addEventListener('visibilitychange', check);
    ACTIVITY_EVENTS.forEach((type) =>
      window.addEventListener(type, onActivity, { capture: true, passive: true }),
    );
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', check);
      ACTIVITY_EVENTS.forEach((type) =>
        window.removeEventListener(type, onActivity, { capture: true }),
      );
    };
  }, [expired, logout]);

  if (expired) return <PageLoading />;

  const keepUsing = () => {
    // 버튼을 누르는 사이에 시간이 지났으면 로그아웃한다
    if (idleTimeLeft() > 0) markActive();
    setLeft(warningTimeLeft());
  };

  return (
    <>
      {children ?? <Outlet />}
      <Modal
        open={left !== null}
        onClose={keepUsing}
        closeOnBackdrop={false}
        size="sm"
        title={t('idle.title')}
        footer={<Button onClick={keepUsing}>{t('idle.keep')}</Button>}
      >
        <p>{t('idle.message', { seconds: Math.ceil((left ?? 0) / 1000) })}</p>
      </Modal>
    </>
  );
}

/** 알릴 때가 됐으면 남은 시간(ms), 아니면 null */
function warningTimeLeft(): number | null {
  const left = idleTimeLeft();
  return left <= IDLE_WARNING_MS ? left : null;
}
