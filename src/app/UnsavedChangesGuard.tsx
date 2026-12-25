/**
 * 저장하지 않은 입력이 있을 때 다른 화면으로 가면 확인을 받는다. 앱에 한 번만 둔다 (`AdminLayout`).
 *
 * 같은 화면에서 검색 조건만 바뀌는 이동은 묻지 않는다. 로그인이 끝나서 로그인 화면으로 가는 것도 막지 않는다.
 */
import { useEffect } from 'react';
import { useBlocker } from 'react-router';
import { confirmLeave, unsavedChanges } from '@/shared/lib/unsavedChanges';

export function UnsavedChangesGuard() {
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      unsavedChanges.exists() &&
      nextLocation.pathname !== currentLocation.pathname &&
      nextLocation.pathname !== '/login',
  );

  useEffect(() => {
    if (blocker.state !== 'blocked') return;
    let ignored = false;
    void confirmLeave().then((leave) => {
      if (ignored) return;
      if (leave) blocker.proceed();
      else blocker.reset();
    });
    return () => {
      ignored = true;
    };
  }, [blocker]);

  return null;
}
