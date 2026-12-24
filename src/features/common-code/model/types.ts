/** 공통 코드 관리 타입 (nova-api system 서비스 `AdminCodeDto` 와 1:1) */

/** `AdminCodeDto.CodeResponse`: 숨긴 것까지 트리 구조 */
export interface CodeResponse {
  codeId: string;
  groupCode: string;
  /** 최상위 코드면 null */
  parentCodeId: string | null;
  name: string;
  nameEn: string;
  /** 없으면 회원 화면에 한국어 이름으로 보인다 */
  nameJa: string | null;
  nameZh: string | null;
  sortOrder: number | null;
  /** 상위 코드를 숨기면 true 여도 화면에 나가지 않는다 */
  visible: boolean;
  children: CodeResponse[];
}

/** `AdminCodeDto.UpdateRequest`: 통째로 바뀐다. null 을 보낸 이름은 지워진다 */
export interface UpdateRequest {
  name: string;
  nameEn: string;
  nameJa: string | null;
  nameZh: string | null;
  sortOrder: number;
}

/** `AdminCodeDto.CreateRequest` */
export interface CreateRequest extends UpdateRequest {
  codeId: string;
  groupCode: string;
  parentCodeId: string | null;
}
