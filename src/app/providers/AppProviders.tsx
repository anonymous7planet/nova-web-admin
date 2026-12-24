/**
 * 앱 전체를 감싸는 Provider 모음
 *
 * Provider: 아래 모든 컴포넌트가 함께 쓰는 객체를 넣어 두는 곳 (Spring 의 ApplicationContext 비유)
 * - QueryClientProvider: 서버 데이터 캐시
 * - Toaster: 토스트 알림 (sonner)
 * - DialogHost: 경고창·확인창
 * - ReactQueryDevtools: 개발 모드에서만 보이는 캐시 확인 도구
 */
import { QueryClientProvider } from '@tanstack/react-query';
import { lazy, Suspense, useState, type ReactNode } from 'react';
import { Toaster } from 'sonner';
import { DialogHost } from '@/shared/ui/dialog/DialogHost';
import { createQueryClient } from '../queryClient';

/** 개발 모드에서만 불러온다 (운영 빌드에는 포함되지 않는다) */
const ReactQueryDevtools = import.meta.env.DEV
  ? lazy(() =>
      import('@tanstack/react-query-devtools').then((m) => ({ default: m.ReactQueryDevtools })),
    )
  : () => null;

export function AppProviders({ children }: { children: ReactNode }) {
  const [queryClient] = useState(createQueryClient);

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <Toaster position="top-center" richColors closeButton />
      <DialogHost />
      <Suspense>
        <ReactQueryDevtools buttonPosition="bottom-left" />
      </Suspense>
    </QueryClientProvider>
  );
}
