/**
 * 화면 주소(라우트) 목록 — React Router
 *
 * 비유: Spring MVC 의 `@RequestMapping` 목록. 주소마다 보여 줄 화면(컴포넌트)을 정한다.
 *
 * - 로그인이 필요한 화면은 `AdminLayout` 의 children 에 넣는다.
 * - 역할에 따라 막을 화면은 `RequirePermission` 으로 감싼다 (기준: docs/admin-permissions.md).
 * - 화면 코드는 `lazy` 로 나눠 받는다 (처음 접속이 빨라진다).
 *
 * 새 화면 추가: `src/pages/XxxPage.tsx` 만들기 → 아래 목록에 한 줄 → 메뉴에 보이려면 navigation.ts 에 한 줄
 */
import { createBrowserRouter, type RouteObject } from 'react-router';
import { RequireAuth, RequirePermission } from '@/features/auth';
import { PageLoading } from '@/shared/ui/PageLoading';
import { AdminLayout } from './AdminLayout';
import { PlainLayout } from './PlainLayout';
import { RootLayout } from './RootLayout';

export const routes: RouteObject[] = [
  {
    element: <RootLayout />,
    // 첫 화면 코드를 받아오는 동안 보여 줄 로딩 표시
    HydrateFallback: PageLoading,
    children: [
      // 로그인해야 볼 수 있는 화면
      {
        element: <RequireAuth />,
        children: [
          {
            element: <AdminLayout />,
            children: [
              { index: true, lazy: () => import('@/pages/HomePage').then(toRoute) },
              {
                path: '/matching-statistics',
                lazy: () => import('@/pages/MatchingStatisticsPage').then(toRoute),
              },
              {
                element: <RequirePermission permission="member:view" />,
                children: [
                  {
                    path: '/members',
                    lazy: () => import('@/pages/MemberListPage').then(toRoute),
                  },
                  {
                    path: '/members/:userUuid',
                    lazy: () => import('@/pages/MemberDetailPage').then(toRoute),
                  },
                ],
              },
              {
                element: <RequirePermission permission="report:view" />,
                children: [
                  {
                    path: '/reports',
                    lazy: () => import('@/pages/ReportListPage').then(toRoute),
                  },
                  {
                    path: '/reports/:reportId',
                    lazy: () => import('@/pages/ReportDetailPage').then(toRoute),
                  },
                ],
              },
              {
                element: <RequirePermission permission="sanction:view" />,
                children: [
                  {
                    path: '/sanctions',
                    lazy: () => import('@/pages/SanctionListPage').then(toRoute),
                  },
                ],
              },
              {
                element: <RequirePermission permission="adminAccount:manage" />,
                children: [
                  {
                    path: '/admin-accounts',
                    lazy: () => import('@/pages/AdminAccountPage').then(toRoute),
                  },
                  {
                    path: '/admin-account-limit',
                    lazy: () => import('@/pages/AdminAccountLimitPage').then(toRoute),
                  },
                ],
              },
              {
                element: <RequirePermission permission="activityLog:view" />,
                children: [
                  {
                    path: '/activity-logs',
                    lazy: () => import('@/pages/ActivityLogPage').then(toRoute),
                  },
                ],
              },
              {
                element: <RequirePermission permission="notice:view" />,
                children: [
                  {
                    path: '/notices',
                    lazy: () => import('@/pages/NoticeListPage').then(toRoute),
                  },
                  {
                    path: '/notices/:noticeId',
                    lazy: () => import('@/pages/NoticeDetailPage').then(toRoute),
                  },
                ],
              },
              {
                element: <RequirePermission permission="notice:edit" />,
                children: [
                  {
                    path: '/notices/new',
                    lazy: () => import('@/pages/NoticeCreatePage').then(toRoute),
                  },
                  {
                    path: '/notices/:noticeId/edit',
                    lazy: () => import('@/pages/NoticeEditPage').then(toRoute),
                  },
                ],
              },
              {
                element: <RequirePermission permission="display:view" />,
                children: [
                  {
                    path: '/displays',
                    lazy: () => import('@/pages/DisplayListPage').then(toRoute),
                  },
                  {
                    path: '/displays/:displayId',
                    lazy: () => import('@/pages/DisplayDetailPage').then(toRoute),
                  },
                ],
              },
              {
                element: <RequirePermission permission="display:edit" />,
                children: [
                  {
                    path: '/displays/new',
                    lazy: () => import('@/pages/DisplayCreatePage').then(toRoute),
                  },
                  {
                    path: '/displays/:displayId/edit',
                    lazy: () => import('@/pages/DisplayEditPage').then(toRoute),
                  },
                ],
              },
              {
                element: <RequirePermission permission="commonCode:view" />,
                children: [
                  { path: '/codes', lazy: () => import('@/pages/CommonCodePage').then(toRoute) },
                ],
              },
              {
                element: <RequirePermission permission="signupLimit:view" />,
                children: [
                  {
                    path: '/signup-limit',
                    lazy: () => import('@/pages/SignupLimitPage').then(toRoute),
                  },
                ],
              },
              { path: '/settings', lazy: () => import('@/pages/SettingsPage').then(toRoute) },
            ],
          },
        ],
      },
      // 누구나 볼 수 있는 화면
      {
        element: <PlainLayout />,
        children: [
          { path: '/login', lazy: () => import('@/pages/LoginPage').then(toRoute) },
          { path: '/error', lazy: () => import('@/pages/ErrorPage').then(toRoute) },
          { path: '*', lazy: () => import('@/pages/NotFoundPage').then(toRoute) },
        ],
      },
    ],
  },
];

/** 페이지 파일의 default export 를 라우트의 Component 로 쓴다 */
function toRoute(module: { default: React.ComponentType }) {
  return { Component: module.default };
}

export const router = createBrowserRouter(routes);
