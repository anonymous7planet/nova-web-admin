/**
 * 앱 시작점 (Spring 의 `main()` + `SpringApplication.run()` 같은 곳)
 *
 * 순서: 전역 CSS → 다국어 초기화 → Provider 로 감싸기 → 라우터 그리기
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router';
import './index.css';
import '@/shared/i18n';
import { env } from '@/shared/config/env';
import { startThemeSync } from '@/shared/theme';
import { AppProviders } from './app/providers/AppProviders';
import { router } from './app/router';

const root = document.getElementById('root');
if (!root) throw new Error('#root 요소를 찾을 수 없습니다. index.html 을 확인하세요.');

// 앱 이름은 실행할 때 바뀔 수 있어서(env.js) 탭 제목을 다시 맞춘다
document.title = env.appName;

// 밝게·어둡게 테마를 화면에 맞추고, 설정·기기 변경을 따라간다
startThemeSync();

createRoot(root).render(
  <StrictMode>
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>
  </StrictMode>,
);
