/** 설문 문항 목록 조건 (주소에 담긴다) */
import { SURVEY_CATEGORIES, SURVEY_TYPES } from './types';

/** 공개 여부 조건의 값 */
export const VISIBLE_VALUES = ['true', 'false'] as const;

export interface SurveyQuestionFilters {
  category: string;
  /** 공개 여부: 'true', 'false' */
  visible: string;
  type: string;
}

export interface SurveyQuestionQuery extends SurveyQuestionFilters {
  /** 0부터 */
  page: number;
}

/** 주소에 아무것도 없을 때의 조건 */
export const SURVEY_QUESTION_QUERY_DEFAULTS: SurveyQuestionQuery = {
  category: '',
  visible: '',
  type: '',
  page: 0,
};

const oneOf = (values: readonly string[], value: string) => (values.includes(value) ? value : '');

/** 주소에 잘못된 값이 있으면 그 조건을 뺀다 (예: `?category=WRONG`) */
export const sanitizeSurveyQuestionQuery = (query: SurveyQuestionQuery): SurveyQuestionQuery => ({
  category: oneOf(SURVEY_CATEGORIES, query.category),
  visible: oneOf(VISIBLE_VALUES, query.visible),
  type: oneOf(SURVEY_TYPES, query.type),
  page: query.page,
});

/** 서버로 보낼 조건. 빈 조건은 뺀다 */
export const toRequestParams = ({ page, ...filters }: SurveyQuestionQuery) => ({
  ...Object.fromEntries(Object.entries(filters).filter(([, value]) => value !== '')),
  page,
});
