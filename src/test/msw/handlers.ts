/**
 * 기본 가짜 API (MSW)
 *
 * MSW: 실제 서버 없이 네트워크 요청을 가로채 정해 둔 응답을 돌려준다 (Spring 의 WireMock 비유).
 * 테스트마다 다른 응답이 필요하면 테스트 안에서 `server.use(http.post(...))` 로 덮어쓴다.
 */
import { http, HttpResponse } from 'msw';
import { ENUM_CODES, ENUM_CODES_EN, GROUP_CODES, localizeGroupCodes } from './codes';
import { fail, ok, tokenInfo } from './fixtures';

export const API = (path: string) => `http://localhost${path}`;

export const handlers = [
  // 관리자 로그인. 테스트용 비밀번호는 password1!
  http.post(API('/api/auth/v1/login/admin'), async ({ request }) => {
    const { body } = (await request.json()) as { body: { loginId: string; password: string } };
    if (body.password !== 'password1!') {
      return HttpResponse.json(
        fail({ code: 'AUTH-400-03', message: '아이디 또는 비밀번호가 올바르지 않습니다.' }),
        { status: 400 },
      );
    }
    return HttpResponse.json(ok({ loginId: body.loginId, name: '홍길동', tokenInfo: tokenInfo() }));
  }),

  http.post(API('/api/auth/v1/token/refresh'), () =>
    HttpResponse.json(ok({ tokenInfo: tokenInfo('refreshed') })),
  ),

  http.post(API('/api/auth/v1/logout'), () => HttpResponse.json(ok(null))),

  // 홈 화면의 회원 통계 (회원이 없는 상태)
  // 소개팅 승인 대기 건수. 필요한 테스트만 덮어쓴다 (실패하면 할 일에서 그 항목만 빠진다)
  http.get(API('/api/member/v1/admin/dating-applications'), () =>
    HttpResponse.json(null, { status: 404 }),
  ),
  http.get(API('/api/member/v1/admin/signup-applications'), () =>
    HttpResponse.json(null, { status: 404 }),
  ),
  http.get(API('/api/member/v1/admin/match-applications'), () =>
    HttpResponse.json(null, { status: 404 }),
  ),
  http.get(API('/api/member/v1/admin/todos'), () =>
    HttpResponse.json(
      ok({
        receivedReports: 0,
        reviewedReports: 0,
        waitingApprovals: 0,
        permanentReviews: 0,
        unansweredInquiries: 0,
      }),
    ),
  ),
  http.get(API('/api/member/v1/admin/members/:userUuid/status-history'), () =>
    HttpResponse.json(ok([])),
  ),
  http.get(API('/api/member/v1/admin/members/:userUuid/access-days'), () =>
    HttpResponse.json(ok({ content: [], page: 0, size: 5, totalElements: 0, totalPages: 0 })),
  ),
  http.get(API('/api/member/v1/admin/statistics/members'), () =>
    HttpResponse.json(
      ok({
        todaySignups: 0,
        yesterdaySignups: 0,
        totalMembers: 0,
        suspendedMembers: 0,
        recentLoginMembers: 0,
        genders: [],
        ageGroups: [],
        serviceModes: [],
      }),
    ),
  ),
  http.get(API('/api/member/v1/admin/statistics/signups'), () => HttpResponse.json(ok([]))),

  http.get(API('/api/member/v1/admin/statistics/member-types'), () => HttpResponse.json(ok([]))),
  http.get(API('/api/member/v1/admin/statistics/approvals'), () => HttpResponse.json(ok([]))),

  // 서버 코드 (shared/api/enumCodes.ts). 이름은 Accept-Language 언어로 준다
  http.get(API('/api/system/v1/codes/enums/:name'), ({ params, request }) => {
    const name = String(params.name);
    const english =
      request.headers.get('Accept-Language') === 'en' ? ENUM_CODES_EN[name] : undefined;
    const codes = english ?? ENUM_CODES[name];
    return codes
      ? HttpResponse.json(ok(codes))
      : HttpResponse.json(fail({ code: 'SYSTEM-404-01', message: '코드를 찾을 수 없습니다.' }), {
          status: 404,
        });
  }),

  // DB 공통 코드 그룹. 없는 그룹이면 서버처럼 빈 목록
  http.get(API('/api/system/v1/codes/groups/:group'), ({ params, request }) => {
    const lang = request.headers.get('Accept-Language') ?? 'ko';
    return HttpResponse.json(ok(localizeGroupCodes(GROUP_CODES[String(params.group)] ?? [], lang)));
  }),
];
