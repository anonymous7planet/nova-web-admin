/** FAQ(자주 묻는 질문) 타입 (nova-api system 서비스 `FaqDto` 와 1:1) */

/** 서비스 소개, 가입·계정, 매칭, 안전·신고, 기타 */
export const FAQ_CATEGORIES = ['SERVICE', 'ACCOUNT', 'MATCHING', 'SAFETY', 'OTHER'] as const;
export type FaqCategory = (typeof FAQ_CATEGORIES)[number];

/** `FaqDto.SaveRequest`: 등록·수정. 수정은 공개 여부만 빼고 통째로 바뀐다. null 을 보낸 글자는 지워진다 */
export interface SaveRequest {
  site: string;
  category: FaqCategory;
  question: string;
  questionEn: string;
  /** 일본어·중국어가 없으면 한국어로 보인다 (답변도 같음) */
  questionJa: string | null;
  questionZh: string | null;
  answer: string;
  answerEn: string;
  answerJa: string | null;
  answerZh: string | null;
  /** 작은 수가 먼저 보인다 */
  sortOrder: number;
}

/** `FaqDto.AdminFaqResponse`: 목록의 한 줄과 상세. 글자는 HTML 이 아니므로 글자로만 보여 준다 */
export interface FaqResponse extends SaveRequest {
  faqId: number;
  siteName: string;
  visible: boolean;
}
