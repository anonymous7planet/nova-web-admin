/** 공지사항 타입 (nova-api system 서비스 `NoticeDto` 와 1:1) */

/** 서버가 공개 여부와 게시 일시로 계산한다: 숨김, 예약, 게시 중 */
export const NOTICE_STATUSES = ['HIDDEN', 'SCHEDULED', 'ACTIVE'] as const;
export type NoticeStatus = (typeof NOTICE_STATUSES)[number];

/** `NoticeDto.SaveRequest`: 수정은 통째로 바뀐다. null 을 보낸 글자는 지워진다 */
export interface SaveRequest {
  site: string;
  title: string;
  titleEn: string;
  /** 일본어·중국어가 없으면 한국어로 보인다 (본문도 같음) */
  titleJa: string | null;
  titleZh: string | null;
  content: string;
  contentEn: string;
  contentJa: string | null;
  contentZh: string | null;
  /** 목록 맨 위에 고정할지 */
  pinned: boolean;
  /** 한국 시간 `YYYY-MM-DD HH:mm:ss`. 공개해도 이 시각부터 보인다 */
  publishAt: string;
}

/** `NoticeDto.AdminNoticeResponse`. 글자는 HTML 이 아니므로 글자로만 보여 준다 */
export interface NoticeResponse extends SaveRequest {
  noticeId: number;
  siteName: string;
  status: NoticeStatus;
  visible: boolean;
}
