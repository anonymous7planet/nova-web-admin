/**
 * 서버 코드 조회 (nova-api system 서비스 `CodeController`)
 *
 * | 이름 | 메서드·주소 | 인증 |
 * |---|---|---|
 * | fetchEnumCodes | GET /api/system/v1/codes/enums/{이름} | 불필요 (가입 화면에서도 씀) |
 * | fetchGroupCodes | GET /api/system/v1/codes/groups/{그룹} | 불필요 |
 *
 * 코드 이름은 서버 enum 이름에서 `Code` 를 빼고 첫 글자를 소문자로 쓴다.
 * 예: `BodyTypeCode` → `bodyType`, `HobbyCode` → `hobby`
 *
 * 표시 이름(`desc`, `codeName`)은 서버가 **요청 언어**(`Accept-Language`, 공통 클라이언트가 자동으로 붙임)로 준다.
 * 그래서 화면 언어를 바꾸면 다시 받아야 한다 (`useEnumCodes`·`useGroupCodes` 가 알아서 한다).
 *
 * @example
 * const { title, codes } = await fetchEnumCodes('bodyType');
 * codes[0]; // { name: 'SLIM', code: 'SLIM', desc: '마른' }
 */
import { http } from './http';

/** 서버 코드 한 개 (`CodeResponse.EnumCode`) */
export interface EnumCode<T = string> {
  /** enum 상수 이름 (예: MALE) */
  name: string;
  /** 요청·응답에 쓰는 값 (예: M) */
  code: T;
  /** 화면에 보여 줄 이름 (요청 언어) */
  desc: string;
}

/** 서버 코드 한 종류 (`CodeResponse.EnumCodeResponse`) */
export interface EnumCodeGroup<T = string> {
  /** 코드 종류 이름 (예: 성별) */
  title: string;
  codes: EnumCode<T>[];
}

export const CODE_API = {
  ENUM: (enumName: string) => `/api/system/v1/codes/enums/${encodeURIComponent(enumName)}`,
  GROUP: (groupCode: string) => `/api/system/v1/codes/groups/${encodeURIComponent(groupCode)}`,
} as const;

/** 서버 코드 한 종류를 받는다 */
export function fetchEnumCodes<T = string>(enumName: string): Promise<EnumCodeGroup<T>> {
  return http.get<EnumCodeGroup<T>>(CODE_API.ENUM(enumName), { skipAuth: true });
}

/**
 * DB 공통 코드 한 개 (`CommonCodeResponse`). 하위 코드를 가진 나무(트리) 모양이다.
 *
 * 예: 지역 > 서울 > 강남구
 */
export interface CommonCode {
  /** 코드 ID (예: HOBBY_01) */
  codeId: string;
  /**
   * 요청 언어로 된 이름. 그 언어 이름이 DB에 없으면 서버가 null 을 줄 수 있다
   * (화면에서는 `useGroupCodes` 가 codeId 로 대신 보여 준다)
   */
  codeName: string | null;
  /** 하위 코드 (사용·표시 중인 것만). 없으면 빈 배열 */
  children: CommonCode[];
}

/**
 * 그룹의 최상위 코드 목록을 하위 코드까지 받는다
 *
 * @example
 * const hobbies = await fetchGroupCodes('HOBBY');
 * hobbies[0]; // { codeId: 'HOBBY_01', codeName: '등산', children: [] }
 */
export function fetchGroupCodes(groupCode: string): Promise<CommonCode[]> {
  return http.get<CommonCode[]>(CODE_API.GROUP(groupCode), { skipAuth: true });
}
