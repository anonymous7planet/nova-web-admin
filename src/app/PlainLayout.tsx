/** 메뉴 없는 틀 (로그인·오류·없는 주소 화면) */
import { Outlet } from 'react-router';

export function PlainLayout() {
  return (
    <main className="mx-auto min-h-dvh w-full max-w-5xl px-4 py-6">
      <Outlet />
    </main>
  );
}
