# CLAUDE.md

Claude Code가 이 저장소에서 작업할 때 따르는 안내서입니다.

## 1. 작업 규칙

**소통**

- 모든 답변·문서·코드 주석은 **한국어**로 작성합니다. 코드, 경로, 명령어는 원문 그대로 둡니다.
- 소스를 수정·생성하면 **IntelliJ에서 테스트를 실행하는 방법**을 함께 안내합니다 (README "테스트").

**Git**

- **작업 브랜치의 커밋, push, PR 생성은 관련 테스트가 통과하면 묻지 않고 합니다. 테스트할 것이 없는 문서 변경도 묻지 않습니다. 테스트가 실패했거나 실행하지 못했거나 요청 범위를 벗어나면 먼저 묻습니다.**
- `main`에 직접 커밋하지 않습니다. 작업마다 **새 브랜치 → push → PR**로 진행합니다. 머지는 사용자가 합니다.
- 커밋 메시지 형식 (Type: `Feat`, `Fix`, `Refactor`, `Chore`, `Docs`, `Test`, commitlint가 검사):
  ```
  [Type] 한국어 요약

  - 변경 내용 불릿
  ```
- PR 본문은 한국어로 작성하고 `.github/pull_request_template.md` 항목을 따릅니다.

**테스트**

- 동작이 바뀌는 코드는 **Vitest 테스트를 함께 작성**하고 같은 커밋에 넣습니다.
- PR 전에 `npm run verify`와 `npm run build`가 통과해야 합니다 (CI와 같음).

**보안**

- 비밀 값(비밀번호·키·토큰)은 코드·`.env`·화면·로그에 넣거나 출력하지 않습니다.
- `VITE_*` 값은 브라우저에 그대로 노출됩니다. 비밀 값을 넣지 않습니다.
- 화면에서 메뉴를 숨기는 것은 편의일 뿐입니다. 권한 검사는 항상 서버가 합니다.

## 2. 프로젝트 개요

- nova-api(Spring Cloud MSA)와 연동하는 **관리자 사이트**입니다. nova-web에서 필요한 부분을 가져와 만들었습니다.
- 기술: React 19, TypeScript 7, Vite 8, React Router 8, TanStack Query 5, Zustand 5, axios, React Hook Form + Zod, i18next, dayjs, Tailwind CSS 4, shadcn/ui 방식, oxlint, Prettier, Vitest + Testing Library + MSW.
- Node 24 LTS (`.nvmrc`).
- **PC 웹이 주인 반응형 웹**입니다. PC 화면을 먼저 설계하고, 휴대폰(320px)에서도 동작해야 합니다. 기준: `docs/conventions.md` "반응형"
- 화면 문구는 한국어만 둡니다. 그래도 직접 쓰지 않고 번역 키를 씁니다.

## 3. 명령어

```
npm run dev            # 개발 서버 (3001, /api → 8080 프록시)
npm run verify         # 타입 + 린트 + 포맷 + 테스트
npm run build          # 운영 빌드
npm run test:run -- src/app/router.test.tsx   # 파일 하나
docker compose up -d --build   # Docker로 실행 (nova-api 먼저 실행)
```

## 4. 구조와 규칙

- 의존 방향: `app → pages → features → shared` (역방향·순환 금지)
- 코드 규칙: `docs/conventions.md`
- 새 화면: `src/pages/XxxPage.tsx` → `src/app/router.tsx` → 메뉴에 보이려면 `src/app/navigation.ts`
- 메뉴에는 실제로 동작하는 화면만 넣습니다.
- 역할별 권한: `docs/admin-permissions.md` 표를 보고 `src/shared/auth/permissions.ts`에 추가합니다.
- API 연동 근거: nova-api `docs/api-client-guide.md`, 관리자 메뉴 설계: nova-api `docs/admin/`
- `src/shared`는 nova-web에서 가져온 공통 코드입니다. 공통 버그를 고치면 nova-web에도 알립니다.

## 기획서

- 기획서는 비공개 저장소 `anonymous7planet/jollyo-rules`의 `projects/nova/docs/plans/`에 있습니다. 화면을 만들거나 바꾸기 전에 먼저 확인합니다.
  - 화면: `md/4-화면기획서.md`, 그림은 `pdf/4-화면기획서-관리자_v*.pdf`
  - 규칙: `md/2-기능정의서.md`(F-번호), 메뉴와 이동 흐름: `md/3-메뉴구조도.md`, 알림: `md/5-알림목록.md`
- 화면의 구분이 "신규"나 "변경"이면 아직 구현하지 않은 내용이 있을 수 있습니다.
- 기획서 내용을 이 공개 저장소에 옮겨 적지 않습니다.
