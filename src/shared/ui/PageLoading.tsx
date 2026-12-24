/**
 * 화면 전체 로딩 표시 (화면 코드를 받아오는 중, 로그인 상태 확인 중 등)
 */
import { Spinner } from './Spinner';

export function PageLoading() {
  return (
    <div className="flex min-h-dvh items-center justify-center">
      <Spinner size="lg" />
    </div>
  );
}
