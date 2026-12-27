# 코드 규칙

## 1. 이름 짓기

| 대상            | 규칙                      | 예                     |
| --------------- | ------------------------- | ---------------------- |
| 컴포넌트 파일   | PascalCase `.tsx`         | `LoginForm.tsx`        |
| 화면 파일       | `*Page.tsx`               | `LoginPage.tsx`        |
| 훅              | `use` + camelCase         | `useLogin.ts`          |
| 유틸 파일       | camelCase, 주제 이름      | `string.ts`, `date.ts` |
| 상수            | UPPER_SNAKE_CASE          | `DATE_FORMAT`          |
| 타입·인터페이스 | PascalCase                | `AdminLoginRequest`    |
| zustand 스토어  | `use*Store`               | `useAuthStore`         |
| 코드 Enum       | `*Code` (nova-api와 같게) | `YesNoCode`            |
| 테스트          | 대상 옆 `*.test.ts(x)`    | `string.test.ts`       |

- 서버 DTO와 짝이 되는 타입은 **nova-api 이름을 그대로** 씁니다. (`AdminLoginRequest`, `TokenInfo` …)

## 2. import 규칙

- `src` 아래는 **`@/` 별칭**으로 씁니다. `../../..` 금지.
- 기능(`features/*`)은 그 기능의 `index.ts`로만 가져옵니다.
- 타입만 가져올 때는 `import type`을 씁니다 (린트가 검사).
- 의존 방향: `app → pages → features → shared` (반대 금지, 순환 금지)

## 3. 컴포넌트

- 함수 컴포넌트 + 이름 있는 export (`export function Xxx`)
  - 예외: `pages/*`는 `export default` (라우터 지연 로딩용)
- 컴포넌트 파일에서는 **컴포넌트만** export 합니다.
  상수·함수는 다른 파일로 나눕니다 (개발 중 화면 자동 갱신이 깨지지 않게).
- 스타일은 Tailwind 클래스로, 조건부 클래스는 `cn()`으로 합칩니다.
- 색은 **테마 토큰**을 씁니다 (`bg-card`, `text-muted-foreground`, `border-border`, `text-danger` 등).
  `gray-500`, `white` 같은 고정 색을 쓰면 어두운 테마에서 깨집니다. 표: `src/index.css` 위쪽 주석.
- 화면 문구는 **직접 쓰지 않고 번역 키**를 씁니다 (`t('button.save')`).

### 반응형

| 폭               | 메뉴               |
| ---------------- | ------------------ |
| 768px 미만       | 메뉴 버튼으로 펼침 |
| 768px(`md`) 이상 | 왼쪽에 항상 보임   |

- **PC 웹이 주 화면입니다.** PC(1440px)에서 쓰기 좋게 먼저 설계하고, 좁은 화면에서는 깨지지 않고 쓸 수 있게 맞춥니다.
- Tailwind 클래스는 접두사 없는 쪽이 좁은 화면이고, 넓은 화면은 `md:`·`lg:`·`xl:`로 적습니다.
- 화면 전체가 가로로 스크롤되면 안 됩니다. 넓은 표는 `DataTable`을 써서 표 안에서만 스크롤합니다.
- 휴대폰에서 누르는 버튼·메뉴는 높이 40px 이상으로 합니다.
- PC에서만 되는 기능을 만들지 않습니다. (마우스를 올려야만 보이는 버튼 등)
- 화면을 바꾸면 1440px을 먼저 보고, 768px·360px 폭도 확인합니다.

### 목록 화면 공통 모양

- 검색 조건은 `FilterForm`으로 감쌉니다. PC 한 줄 4칸, 좁은 화면 2칸, 휴대폰 1칸입니다.
- 상태 라벨은 `Badge`의 5색만 씁니다. 노랑 `warning` 기다림, 파랑 `info` 진행 중, 초록 `success` 정상·끝남, 빨강 `danger` 문제·막힘, 회색 `neutral` 멈춤·해당 없음입니다.

## 4. 상태 관리 기준

| 상태 종류                                   | 도구                                       |
| ------------------------------------------- | ------------------------------------------ |
| 서버에서 온 데이터                          | TanStack Query (`useQuery`, `useMutation`) |
| 여러 화면이 함께 쓰는 값 (로그인 사용자 등) | Zustand                                    |
| 한 컴포넌트 안의 값                         | `useState`                                 |
| 폼 입력값                                   | React Hook Form                            |
| 주소에 남겨야 하는 값 (검색 조건·페이지)    | URL 쿼리 (`useListParams`)                 |

서버 데이터를 Zustand에 복사해 두지 않습니다.

## 5. API 함수

- 기능 폴더의 `api/*Api.ts`에 모읍니다.
- 경로는 상수 객체로 둡니다 (`AUTH_API.LOGIN`).
- 반드시 `http.*`를 씁니다 (axios 직접 사용 금지).

```ts
export const noticeApi = {
  list: (query: NoticeQuery) =>
    http.get<NovaPagingResponse<Notice>>(NOTICE_API.LIST, { params: query }),
};
```

### 목록 화면

예제는 nova-web에 있습니다: [`ExampleListPage.tsx`](https://github.com/anonymous7planet/nova-web/blob/main/src/pages/ExampleListPage.tsx), [`features/examples`](https://github.com/anonymous7planet/nova-web/tree/main/src/features/examples).
새 목록 화면은 이 예제를 복사해 이름·필드·API만 바꿉니다.

| 순서 | 할 일                                                                               | 쓰는 것                                          |
| ---- | ----------------------------------------------------------------------------------- | ------------------------------------------------ |
| 1    | 검색·필터·정렬·페이지를 **주소 쿼리**에 담기 (새로고침·뒤로 가기 유지)              | `useListParams(기본값)`                          |
| 2    | 주소에 잘못된 값이 있으면 기본값으로 바꾸기 (`?category=WRONG`)                     | `isXxx()` 검사                                   |
| 3    | 조건으로 조회, 다시 받는 동안 이전 페이지 유지                                      | `useQuery` + `placeholderData: keepPreviousData` |
| 4    | 검색어는 입력이 멈추면 반영, 방문 기록은 쌓지 않기                                  | `debounce` + `set(..., { replace: true })`       |
| 5    | 표·페이지 번호                                                                      | `DataTable`, `Pagination` (페이지는 0부터)       |
| 6    | 받는 중·빈 목록(조건 초기화 버튼)·오류(다시 시도)·없는 페이지(마지막 페이지로) 처리 | `EmptyState`                                     |

## 6. 주석

- 파일 맨 위에 **무엇을 하는 파일인지** 짧게 적습니다.
- 공개 함수·컴포넌트에는 TSDoc(`/** */`)과 `@example`을 답니다.
- 낯선 개념은 Spring에 빗대어 한 줄로 설명합니다.
- 주석·문서는 한국어로 씁니다. 코드·경로·명령어는 원문 그대로 둡니다.

## 7. 테스트

- 유틸·훅·API 처리·폼은 테스트를 함께 작성합니다.
- 테스트 이름은 한국어로 **무엇을 검증하는지** 적습니다.
- API는 실제 서버 대신 MSW 가짜 서버를 씁니다.
- 화면 요소는 사용자가 보는 기준으로 찾습니다 (`getByRole`, `getByLabelText`).

## 8. 보안

- 비밀 값(비밀번호·키·토큰)은 코드·`.env`·로그에 넣지 않습니다.
- 토큰 값을 `console.log`로 출력하지 않습니다.
- `dangerouslySetInnerHTML`은 쓰지 않습니다.
- 로그인 후 이동 주소(`?redirect=`)는 내부 경로만 허용합니다.
