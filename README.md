# nova-web-admin

[nova-api](https://github.com/anonymous7planet/nova-api)와 연동하는 **관리자 사이트**입니다. PC 웹이 주인 반응형 웹입니다.
[nova-web](https://github.com/anonymous7planet/nova-web)에서 필요한 부분을 가져와 만들었습니다.

## 지금 되는 것

- 관리자 로그인·로그아웃 (`/login`)
- 로그인 유지, 토큰 자동 재발급, 만료 시 로그인 화면 이동
- 30분 동안 쓰지 않으면 자동 로그아웃 (1분 전에 알림)
- 왼쪽 메뉴(지금 화면이 든 묶음만 펼침, 처리할 일의 건수 표시) + 상단 바 (휴대폰에서는 펼치는 메뉴)
- 화면마다 다른 브라우저 탭 제목
- 저장하지 않은 입력이 있으면 화면을 나가기 전에 확인
- 역할별 메뉴 표시·접근 차단 (기준: [docs/admin-permissions.md](docs/admin-permissions.md))
- 홈 (`/`): 할 일 개수(신고 검토·확인, 가입 승인, 영구 정지 결정, 미답변 문의·비회원 문의, 매니저 이상, 처리할 수 없는 항목은 숨김), 회원 현황(오늘 가입, 전체·정지·최근 로그인 회원, 성별·연령대·이용 서비스), 일별 가입 추이, CSV 다운로드
- 매칭 통계 (`/matching-statistics`): 자동·수동 소개와 친구 요청 현황과 비율, 점수 구간별 결과, 소개 점수 비율별 결과, 일별 매칭 추이, CSV 다운로드
- 설문 통계 (`/survey-statistics`): 맞선 설문의 문항별 답변 수와 비율, 조건 검색
- 전체 회원 (`/members`): 목록·조건 검색·정렬, 이메일·휴대폰으로 찾기, 상세(탈퇴 뒤 개인정보가 삭제된 회원 안내 포함), 가입 승인·반려, 정지·해제 (관리자 이상), 관리자끼리 보는 메모, 로그인 기기 조회·강제 로그아웃, 받은 신고·제재 이력·활동 기록 바로가기
- 일반회원 (`/members/general`), 소개팅 회원 (`/members/date`), 맞선 회원 (`/members/match`, 관리자 이상): 회원 구분별 목록·조건 검색·정렬
- 수동 매칭 (`/manual-matchings`): 이어 준 두 회원의 기록과 결과. 회원 상세에서 후보와 점수를 보고 두 회원 소개
- 신고 관리 (`/reports`): 목록·조건 검색, 상세(보관 기간이 지나 증거를 지운 신고 안내 포함), 증거 파일 보기·다운로드, 신고된 대화·사진 보기, 1차 검토, 2차 확인 (관리자 이상)
- 제재 관리 (`/sanctions`): 목록·조건 검색, 제재 취소 (관리자 이상), 영구 정지 결정 (최고관리자)
- 문의 관리 (`/inquiries`): 목록·조건 검색, 상세, 첨부 파일 보기·다운로드, 답변
- 비회원 문의 (`/guest-inquiries`): 광고 사이트에서 로그인 없이 보낸 문의의 목록·조건 검색, 상세, 답변
- FAQ (`/faqs`): 목록·조건 검색, 상세, 등록, 수정, 숨김·공개, 삭제 (매니저는 조회만)
- 관리자 계정 (`/admin-accounts`, 최고관리자 전용): 목록, 추가, 비밀번호 초기화, 권한 변경, 사용 중지·다시 사용, 삭제
- 관리자 인원 제한 (`/admin-account-limit`, 최고관리자 전용): 권한별 최대 인원 조회와 변경
- 활동 기록 (`/activity-logs`, 최고관리자 전용): 관리자가 한 일 조회·검색, CSV 다운로드
- 가입 인원 제한 (`/signup-limit`): 성별 정원·하루 가입자 수 조회와 변경, 가입 승인제 켜기·끄기 (매니저는 조회만)
- 소개 점수 비율 (`/matching-weights`): 관심사·나이·사는 곳·생활 습관 비율 조회와 변경 (매니저는 조회만)
- 공지사항 (`/notices`): 목록·조건 검색, 상세, 등록, 수정, 숨김·공개, 삭제 (매니저는 조회만)
- 팝업·배너 (`/displays`): 목록·조건 검색, 상세, 등록, 수정, 켜기·끄기 (매니저는 조회만)
- 맞선 설문 (`/survey-questions`): 문항 목록·조건 검색, 상세, 등록, 수정 (답변한 회원이 없을 때만), 순서·매칭 설정 변경, 숨김·공개 (매니저는 조회만)
- 공통 코드 (`/codes`): 그룹별 조회, 추가, 수정, 숨김·다시 표시 (매니저는 조회만)
- 설정 (`/settings`): 밝게·어둡게 테마, 내 비밀번호 변경, 앱 정보

## 빠른 시작

Windows + IntelliJ 기준입니다.

1. [Node.js](https://nodejs.org) 24 LTS를 설치합니다.
2. 의존성을 설치합니다. (약 400MB)

   ```bash
   npm install
   ```

3. 맨 위 폴더에 `.env.development.local` 파일을 만들고 한 줄을 넣습니다. (git에 올라가지 않음)

   ```bash
   VITE_NOVA_SECRET=백엔드에서_받은_값
   ```

4. nova-api를 게이트웨이(8080)까지 실행합니다.
5. 개발 서버를 실행합니다.

   ```bash
   npm run dev
   ```

6. <http://localhost:3001>에 접속합니다. (nova-web은 3000)

## 명령어

| 명령어           | 하는 일                     |
| ---------------- | --------------------------- |
| `npm run dev`    | 개발 서버 실행              |
| `npm run verify` | 타입 + 린트 + 포맷 + 테스트 |
| `npm test`       | 테스트 (저장하면 다시 실행) |
| `npm run build`  | 운영 빌드 → `dist/`         |

## 폴더 구조

| 폴더            | 역할                         |
| --------------- | ---------------------------- |
| `src/app/`      | 라우터·메뉴·공통 틀          |
| `src/pages/`    | 화면 (주소 하나 = 파일 하나) |
| `src/features/` | 기능 단위 (`auth` 등)        |
| `src/shared/`   | 공통 API·UI·훅·유틸          |
| `src/test/`     | 테스트 설정·가짜 API         |
| `docker/`       | nginx 설정·시작 스크립트     |

의존은 `app → pages → features → shared` 한쪽으로만 합니다.

**새 화면 추가**

1. `src/pages/XxxPage.tsx`를 만듭니다.
2. `src/app/router.tsx`에 주소와 브라우저 탭 제목(`handle`)을 추가합니다.
3. 메뉴에 보이려면 `src/app/navigation.ts`에 묶음(`group`)과 함께 추가합니다.

자세한 코드 규칙: [docs/conventions.md](docs/conventions.md)

## 환경 변수

| 변수                    | 설명                        |
| ----------------------- | --------------------------- |
| `VITE_APP_NAME`         | 앱 이름 (탭 제목)           |
| `VITE_API_BASE_URL`     | API 주소 (비우면 같은 주소) |
| `VITE_NOVA_SECRET`      | `X-Nova-Secret` 헤더 값     |
| `VITE_API_TIMEOUT`      | 요청 제한 시간(ms)          |
| `VITE_DEV_PORT`         | 개발 서버 포트              |
| `VITE_DEV_PROXY_TARGET` | 개발 서버가 넘길 게이트웨이 |

`VITE_*` 값은 브라우저에 그대로 보입니다. **비밀 값을 넣지 않습니다.**

## 테스트

- 전체: IntelliJ에서 `package.json`을 열고 `"test:run"` 왼쪽 ▶ 클릭
- 파일 하나: 테스트 파일(`*.test.tsx`)을 열고 `describe`·`it` 왼쪽 ▶ 클릭
- API는 실제 서버 대신 MSW(가짜 서버)를 씁니다.

## Docker

1. nova-api를 Docker로 먼저 띄웁니다. (`nova-network`가 생김)
2. `.env.docker.local`에 `VITE_NOVA_SECRET=값`을 적습니다. (git 제외)
3. 실행합니다.

   ```bash
   docker compose up -d --build
   ```

4. <http://localhost:3001>에 접속합니다.
