/**
 * 화면 주소(라우트) 목록 — React Router
 *
 * 비유: Spring MVC 의 `@RequestMapping` 목록. 주소마다 보여 줄 화면(컴포넌트)을 정한다.
 *
 * - 로그인이 필요한 화면은 `AdminLayout` 의 children 에 넣는다.
 * - 역할에 따라 막을 화면은 `RequirePermission` 으로 감싼다 (기준: docs/admin-permissions.md).
 * - 화면 코드는 `lazy` 로 나눠 받는다 (처음 접속이 빨라진다).
 *
 * 새 화면 추가: `src/pages/XxxPage.tsx` 만들기 → 아래 목록에 한 줄 (`handle` 은 브라우저 탭 제목) → 메뉴에 보이려면 navigation.ts 에 한 줄
 */
import { createBrowserRouter, type RouteObject } from 'react-router';
import { IdleTimeout, RequireAuth, RequirePermission } from '@/features/auth';
import type { MemberType, ReviewStage } from '@/features/member';
import ErrorPage from '@/pages/ErrorPage';
import type { ApprovalListKind } from '@/pages/ApprovalListPage';
import { PageLoading } from '@/shared/ui/PageLoading';
import { AdminLayout } from './AdminLayout';
import { PlainLayout } from './PlainLayout';
import { ErrorLayout } from './ErrorLayout';
import { RootLayout } from './RootLayout';
import type { PageHandle } from './usePageTitle';

export const routes: RouteObject[] = [
  {
    element: <RootLayout />,
    // 첫 화면 코드를 받아오는 동안 보여 줄 로딩 표시
    HydrateFallback: PageLoading,
    // 화면을 그리다 난 예외는 라우터의 기본 화면 대신 우리 오류 화면으로 보여 준다
    errorElement: <ErrorPage />,
    children: [
      // 로그인해야 볼 수 있는 화면
      {
        element: <RequireAuth />,
        children: [
          {
            element: <IdleTimeout />,
            children: [
              {
                element: <AdminLayout />,
                children: [
                  {
                    errorElement: <ErrorPage />,
                    children: [
                      {
                        index: true,
                        handle: titled('nav.home'),
                        lazy: () => import('@/pages/HomePage').then(toRoute),
                      },
                      {
                        path: '/matching-statistics',
                        handle: titled('nav.matchingStatistics'),
                        lazy: () => import('@/pages/MatchingStatisticsPage').then(toRoute),
                      },
                      {
                        path: '/survey-statistics',
                        handle: titled('nav.surveyStatistics'),
                        lazy: () => import('@/pages/SurveyStatisticsPage').then(toRoute),
                      },
                      {
                        path: '/review-statistics',
                        handle: titled('nav.reviewStatistics'),
                        lazy: () => import('@/pages/ReviewStatisticsPage').then(toRoute),
                      },
                      {
                        element: <RequirePermission permission="member:view" />,
                        children: [
                          {
                            path: '/members',
                            handle: titled('nav.members'),
                            lazy: () => import('@/pages/MemberListPage').then(toRoute),
                          },
                          {
                            path: '/members/general',
                            handle: titled('nav.generalMembers'),
                            lazy: () => memberListOf('GENERAL'),
                          },
                          {
                            path: '/members/date',
                            handle: titled('nav.dateMembers'),
                            lazy: () => memberListOf('DATE'),
                          },
                          {
                            path: '/members/:userUuid',
                            handle: titled('pageTitle.member'),
                            lazy: () => import('@/pages/MemberDetailPage').then(toRoute),
                          },
                        ],
                      },
                      {
                        element: <RequirePermission permission="member:viewMatch" />,
                        children: [
                          {
                            path: '/members/match',
                            handle: titled('nav.matchMembers'),
                            lazy: () => memberListOf('MATCH'),
                          },
                        ],
                      },
                      {
                        element: <RequirePermission permission="manualMatching:use" />,
                        children: [
                          {
                            path: '/manual-matchings',
                            handle: titled('nav.manualMatchings'),
                            lazy: () => import('@/pages/ManualMatchingListPage').then(toRoute),
                          },
                          {
                            path: '/members/:userUuid/matching-candidates',
                            handle: titled('pageTitle.matchingCandidates'),
                            lazy: () => import('@/pages/MatchingCandidatesPage').then(toRoute),
                          },
                        ],
                      },
                      {
                        element: <RequirePermission permission="member:approve" />,
                        children: [
                          {
                            path: '/approvals/signup',
                            handle: titled('nav.signupApprovals'),
                            lazy: () => approvalListOf('signup'),
                          },
                          {
                            path: '/approvals/signup/:userUuid',
                            handle: titled('pageTitle.approval'),
                            lazy: () => approvalDetailOf('signup'),
                          },
                          {
                            path: '/approvals/dating',
                            handle: titled('nav.datingApprovals'),
                            lazy: () => approvalListOf('dating'),
                          },
                          {
                            path: '/approvals/dating/:userUuid',
                            handle: titled('pageTitle.approval'),
                            lazy: () => approvalDetailOf('dating'),
                          },
                        ],
                      },
                      {
                        element: <RequirePermission permission="member:viewMatch" />,
                        children: [
                          {
                            path: '/approvals/match',
                            handle: titled('nav.matchApprovals'),
                            lazy: () => approvalListOf('match'),
                          },
                          {
                            path: '/approvals/match/:userUuid',
                            handle: titled('pageTitle.approval'),
                            lazy: () => approvalDetailOf('match'),
                          },
                        ],
                      },
                      {
                        element: <RequirePermission permission="member:rejectFinal" />,
                        children: [
                          {
                            path: '/approvals/escalations',
                            handle: titled('nav.escalations'),
                            lazy: () => approvalListOf('escalations'),
                          },
                          {
                            path: '/approvals/appeals',
                            handle: titled('nav.appeals'),
                            lazy: () => approvalListOf('appeals'),
                          },
                        ],
                      },
                      {
                        element: <RequirePermission permission="report:view" />,
                        children: [
                          {
                            path: '/reports',
                            handle: titled('nav.reports'),
                            lazy: () => import('@/pages/ReportListPage').then(toRoute),
                          },
                          {
                            path: '/reports/:reportId',
                            handle: titled('pageTitle.report'),
                            lazy: () => import('@/pages/ReportDetailPage').then(toRoute),
                          },
                        ],
                      },
                      {
                        element: <RequirePermission permission="sanction:view" />,
                        children: [
                          {
                            path: '/sanctions',
                            handle: titled('nav.sanctions'),
                            lazy: () => import('@/pages/SanctionListPage').then(toRoute),
                          },
                        ],
                      },
                      {
                        element: <RequirePermission permission="inquiry:view" />,
                        children: [
                          {
                            path: '/inquiries',
                            handle: titled('nav.inquiries'),
                            lazy: () => import('@/pages/InquiryListPage').then(toRoute),
                          },
                          {
                            path: '/inquiries/:inquiryId',
                            handle: titled('pageTitle.inquiry'),
                            lazy: () => import('@/pages/InquiryDetailPage').then(toRoute),
                          },
                          {
                            path: '/guest-inquiries',
                            handle: titled('nav.guestInquiries'),
                            lazy: () => import('@/pages/GuestInquiryListPage').then(toRoute),
                          },
                          {
                            path: '/guest-inquiries/:inquiryId',
                            handle: titled('pageTitle.guestInquiry'),
                            lazy: () => import('@/pages/GuestInquiryDetailPage').then(toRoute),
                          },
                        ],
                      },
                      {
                        element: <RequirePermission permission="adminAccount:manage" />,
                        children: [
                          {
                            path: '/admin-accounts',
                            handle: titled('nav.adminAccounts'),
                            lazy: () => import('@/pages/AdminAccountPage').then(toRoute),
                          },
                          {
                            path: '/admin-account-limit',
                            handle: titled('nav.adminAccountLimit'),
                            lazy: () => import('@/pages/AdminAccountLimitPage').then(toRoute),
                          },
                        ],
                      },
                      {
                        element: <RequirePermission permission="activityLog:view" />,
                        children: [
                          {
                            path: '/activity-logs',
                            handle: titled('nav.activityLogs'),
                            lazy: () => import('@/pages/ActivityLogPage').then(toRoute),
                          },
                        ],
                      },
                      {
                        element: <RequirePermission permission="notice:view" />,
                        children: [
                          {
                            path: '/notices',
                            handle: titled('nav.notices'),
                            lazy: () => import('@/pages/NoticeListPage').then(toRoute),
                          },
                          {
                            path: '/notices/:noticeId',
                            handle: titled('pageTitle.notice'),
                            lazy: () => import('@/pages/NoticeDetailPage').then(toRoute),
                          },
                        ],
                      },
                      {
                        element: <RequirePermission permission="notice:edit" />,
                        children: [
                          {
                            path: '/notices/new',
                            handle: titled('pageTitle.noticeCreate'),
                            lazy: () => import('@/pages/NoticeCreatePage').then(toRoute),
                          },
                          {
                            path: '/notices/:noticeId/edit',
                            handle: titled('pageTitle.noticeEdit'),
                            lazy: () => import('@/pages/NoticeEditPage').then(toRoute),
                          },
                        ],
                      },
                      {
                        element: <RequirePermission permission="faq:view" />,
                        children: [
                          {
                            path: '/faqs',
                            handle: titled('nav.faqs'),
                            lazy: () => import('@/pages/FaqListPage').then(toRoute),
                          },
                          {
                            path: '/faqs/:faqId',
                            handle: titled('pageTitle.faq'),
                            lazy: () => import('@/pages/FaqDetailPage').then(toRoute),
                          },
                        ],
                      },
                      {
                        element: <RequirePermission permission="faq:edit" />,
                        children: [
                          {
                            path: '/faqs/new',
                            handle: titled('pageTitle.faqCreate'),
                            lazy: () => import('@/pages/FaqCreatePage').then(toRoute),
                          },
                          {
                            path: '/faqs/:faqId/edit',
                            handle: titled('pageTitle.faqEdit'),
                            lazy: () => import('@/pages/FaqEditPage').then(toRoute),
                          },
                        ],
                      },
                      {
                        element: <RequirePermission permission="survey:view" />,
                        children: [
                          {
                            path: '/survey-questions',
                            handle: titled('nav.surveyQuestions'),
                            lazy: () => import('@/pages/SurveyQuestionListPage').then(toRoute),
                          },
                          {
                            path: '/survey-questions/:questionId',
                            handle: titled('pageTitle.surveyQuestion'),
                            lazy: () => import('@/pages/SurveyQuestionDetailPage').then(toRoute),
                          },
                        ],
                      },
                      {
                        element: <RequirePermission permission="survey:edit" />,
                        children: [
                          {
                            path: '/survey-questions/new',
                            handle: titled('pageTitle.surveyQuestionCreate'),
                            lazy: () => import('@/pages/SurveyQuestionCreatePage').then(toRoute),
                          },
                          {
                            path: '/survey-questions/:questionId/edit',
                            handle: titled('pageTitle.surveyQuestionEdit'),
                            lazy: () => import('@/pages/SurveyQuestionEditPage').then(toRoute),
                          },
                        ],
                      },
                      {
                        element: <RequirePermission permission="display:view" />,
                        children: [
                          {
                            path: '/displays',
                            handle: titled('nav.displays'),
                            lazy: () => import('@/pages/DisplayListPage').then(toRoute),
                          },
                          {
                            path: '/displays/:displayId',
                            handle: titled('pageTitle.display'),
                            lazy: () => import('@/pages/DisplayDetailPage').then(toRoute),
                          },
                        ],
                      },
                      {
                        element: <RequirePermission permission="display:edit" />,
                        children: [
                          {
                            path: '/displays/new',
                            handle: titled('pageTitle.displayCreate'),
                            lazy: () => import('@/pages/DisplayCreatePage').then(toRoute),
                          },
                          {
                            path: '/displays/:displayId/edit',
                            handle: titled('pageTitle.displayEdit'),
                            lazy: () => import('@/pages/DisplayEditPage').then(toRoute),
                          },
                        ],
                      },
                      {
                        element: <RequirePermission permission="commonCode:view" />,
                        children: [
                          {
                            path: '/codes',
                            handle: titled('nav.commonCodes'),
                            lazy: () => import('@/pages/CommonCodePage').then(toRoute),
                          },
                        ],
                      },
                      {
                        element: <RequirePermission permission="signupLimit:view" />,
                        children: [
                          {
                            path: '/signup-limit',
                            handle: titled('nav.signupLimit'),
                            lazy: () => import('@/pages/SignupLimitPage').then(toRoute),
                          },
                        ],
                      },
                      {
                        element: <RequirePermission permission="matchingWeight:view" />,
                        children: [
                          {
                            path: '/matching-weights',
                            handle: titled('nav.matchingWeight'),
                            lazy: () => import('@/pages/MatchingWeightPage').then(toRoute),
                          },
                        ],
                      },
                      {
                        path: '/settings',
                        handle: titled('nav.settings'),
                        lazy: () => import('@/pages/SettingsPage').then(toRoute),
                      },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
      // 누구나 볼 수 있는 화면
      {
        element: <PlainLayout />,
        children: [
          {
            path: '/login',
            handle: titled('pageTitle.login'),
            lazy: () => import('@/pages/LoginPage').then(toRoute),
          },
        ],
      },
      // 오류 화면: 없는 주소와 `/error` 가 같은 화면이다
      {
        element: <ErrorLayout />,
        children: [
          { path: '/error', handle: titled('pageTitle.error'), Component: ErrorPage },
          { path: '*', handle: titled('pageTitle.error'), Component: ErrorPage },
        ],
      },
    ],
  },
];

/** 브라우저 탭 제목 (common.json 의 번역 키) */
function titled(title: string): PageHandle {
  return { title };
}

/** 페이지 파일의 default export 를 라우트의 Component 로 쓴다 */
function toRoute(module: { default: React.ComponentType }) {
  return { Component: module.default };
}

/** 승인 관리 목록. `key` 가 달라 메뉴를 옮기면 화면을 새로 그린다 */
async function approvalListOf(kind: ApprovalListKind) {
  const { default: ApprovalListPage } = await import('@/pages/ApprovalListPage');
  return { element: <ApprovalListPage key={kind} kind={kind} /> };
}

/** 심사 상세. `key` 가 달라 단계를 옮기면 화면을 새로 그린다 */
async function approvalDetailOf(stage: ReviewStage) {
  const { default: ApprovalDetailPage } = await import('@/pages/ApprovalDetailPage');
  return { element: <ApprovalDetailPage key={stage} stage={stage} /> };
}

/** 회원 구분별 목록. `key` 가 달라 메뉴를 옮기면 화면을 새로 그린다 */
async function memberListOf(type: MemberType) {
  const { default: MemberListPage } = await import('@/pages/MemberListPage');
  return { element: <MemberListPage key={type} type={type} /> };
}

export const router = createBrowserRouter(routes);
