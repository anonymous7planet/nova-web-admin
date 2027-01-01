/** 팝업·배너 타입 (nova-api system 서비스 `AdminDisplayDto` 와 1:1) */

export const DISPLAY_SHAPES = ['CENTER_POPUP', 'BOTTOM_POPUP', 'TOP_BANNER'] as const;
export type DisplayShape = (typeof DISPLAY_SHAPES)[number];

/** 볼 사람: 전체, 로그인 전, 로그인 후 */
export const DISPLAY_AUDIENCES = ['ALL', 'GUEST', 'MEMBER'] as const;
export type DisplayAudience = (typeof DISPLAY_AUDIENCES)[number];

/** 종류: 글, 이미지. 등록한 뒤에는 바꿀 수 없다 */
export const DISPLAY_CONTENT_TYPES = ['TEXT', 'IMAGE'] as const;
export type DisplayContentType = (typeof DISPLAY_CONTENT_TYPES)[number];

/** 서버가 켜짐 여부와 기간으로 계산한다: 꺼짐, 예약, 노출 중, 종료 */
export const DISPLAY_STATUSES = ['HIDDEN', 'SCHEDULED', 'ACTIVE', 'ENDED'] as const;
export type DisplayStatus = (typeof DISPLAY_STATUSES)[number];

/** `AdminDisplayDto.SaveRequest`: 수정은 통째로 바뀐다. null 을 보낸 글자는 지워진다 */
export interface SaveRequest {
  contentType: DisplayContentType;
  site: string;
  shape: DisplayShape;
  audience: DisplayAudience;
  title: string;
  titleEn: string;
  /** 일본어·중국어가 없으면 한국어로 보인다 (본문·버튼도 같음) */
  titleJa: string | null;
  titleZh: string | null;
  /** 띠 배너는 없을 수 있다 */
  content: string | null;
  contentEn: string | null;
  contentJa: string | null;
  contentZh: string | null;
  buttonText: string | null;
  buttonTextEn: string | null;
  buttonTextJa: string | null;
  buttonTextZh: string | null;
  linkUrl: string | null;
  /** 한국 시간 `YYYY-MM-DD HH:mm:ss` */
  startAt: string;
  /** 이 시각부터 보이지 않는다 */
  endAt: string;
  sortOrder: number;
}

/** `AdminDisplayDto.DisplayResponse`. 글자는 HTML 이 아니므로 글자로만 보여 준다 */
export interface DisplayResponse extends SaveRequest {
  displayId: number;
  siteName: string;
  status: DisplayStatus;
  visible: boolean;
  /** 한국어 이미지 주소. 없으면 null. 로그인 헤더가 필요해 `<img src>` 로 바로 못 부른다 */
  imageUrl: string | null;
  imageUrlEn: string | null;
  imageUrlJa: string | null;
  imageUrlZh: string | null;
}
