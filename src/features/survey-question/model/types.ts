/** 맞선 설문 문항 타입 (nova-api member 서비스 `SurveyQuestionDto` 와 1:1) */

/** 결혼관, 연애, 돈, 가족과 자녀, 갈등과 대화, 생활 습관, 여가와 취미, 일과 목표, 성격과 마음, 살고 싶은 삶 */
export const SURVEY_CATEGORIES = [
  'MARRIAGE',
  'DATING',
  'MONEY',
  'FAMILY',
  'CONFLICT',
  'LIFESTYLE',
  'LEISURE',
  'WORK',
  'PERSONALITY',
  'LIFE',
] as const;
export type SurveyCategory = (typeof SURVEY_CATEGORIES)[number];

/** `SurveyCompareCode`. SAME: 같은 보기를 골라야 맞음, CLOSE: 가까운 보기일수록 맞음 */
export const COMPARES = ['SAME', 'CLOSE'] as const;
export type SurveyCompare = (typeof COMPARES)[number];

/** 소개 점수에 반영하는 중요도. 클수록 크게 반영한다 */
export const IMPORTANCES = [1, 2, 3] as const;

/** `SurveyTypeCode`. CHOICE: 객관식, TEXT: 주관식 */
export const SURVEY_TYPES = ['CHOICE', 'TEXT'] as const;
export type SurveyType = (typeof SURVEY_TYPES)[number];

/** `SurveyQuestionDto.Choice`: 보기. 일본어·중국어가 없으면 한국어로 보인다 */
export interface Choice {
  text: string;
  textEn: string;
  textJa: string | null;
  textZh: string | null;
}

/** `SurveyQuestionDto.SaveRequest`: 등록·수정. 수정은 순서, 공개 여부, 매칭 설정만 빼고 통째로 바뀐다 */
export interface SaveRequest {
  category: SurveyCategory;
  question: string;
  questionEn: string;
  questionJa: string | null;
  questionZh: string | null;
  type: SurveyType;
  /** 객관식은 2~4개를 회원에게 보여 줄 순서대로. 주관식은 빈 목록 */
  choices: Choice[];
  /** 문항 아래에 보여 줄 설명 글 (선택) */
  content?: string | null;
  contentEn?: string | null;
  contentJa?: string | null;
  contentZh?: string | null;
}

/** `SurveyQuestionDto.MatchingRequest` */
export interface MatchingRequest {
  importance: number;
  compare: SurveyCompare;
}

/** `SurveyQuestionDto.QuestionResponse`: 목록의 한 줄과 상세. 글자는 HTML 이 아니므로 글자로만 보여 준다 */
export interface SurveyQuestion extends SaveRequest, MatchingRequest {
  questionId: number;
  categoryName: string;
  /** 작은 수를 먼저 묻는다 */
  sortOrder: number;
  visible: boolean;
  /** 답변한 회원이 있는지. 있으면 수정할 수 없다 */
  answered: boolean;
}

/** `SurveyStatisticsDto.QuestionResponse`: 문항 하나의 답변 분포. 누가 골랐는지는 알 수 없다 */
export interface SurveyQuestionStatistics {
  questionId: number;
  category: SurveyCategory;
  categoryName: string;
  question: string;
  visible: boolean;
  /** 답변한 회원 수 */
  answers: number;
  /** 답변한 회원이 5명보다 적어 보기별 수를 가렸는지. 가렸으면 count 와 rate 가 null */
  hidden: boolean;
  type: SurveyType;
  /** 주관식은 빈 목록이고 답은 따로 조회한다 */
  choices: {
    /** 1부터 */
    choiceNo: number;
    text: string;
    count: number | null;
    /** 퍼센트 (40.0) */
    rate: number | null;
  }[];
}

/** 주관식 답 하나. 누가 썼는지는 없다 */
export interface SurveyTextAnswer {
  text: string;
}
