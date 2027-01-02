/**
 * 맞선 설문 문항 관리 API (nova-api member 서비스 `AdminSurveyQuestionController`, `AdminSurveyStatisticsController`)
 *
 * 조회는 매니저 이상, 통계는 분석가를 포함한 모든 관리자, 나머지는 관리자 이상. 삭제는 없다 (쓰지 않을 문항은 숨긴다).
 *
 * | 함수 | API |
 * |---|---|
 * | list | GET /api/member/v1/admin/survey-questions |
 * | get | GET /api/member/v1/admin/survey-questions/{questionId} |
 * | create | POST /api/member/v1/admin/survey-questions |
 * | update | PUT /api/member/v1/admin/survey-questions/{questionId} |
 * | changeOrder | PUT /api/member/v1/admin/survey-questions/{questionId}/order |
 * | changeMatching | PUT /api/member/v1/admin/survey-questions/{questionId}/matching |
 * | changeVisibility | PUT /api/member/v1/admin/survey-questions/{questionId}/visibility |
 * | statistics | GET /api/member/v1/admin/statistics/surveys |
 * | texts | GET /api/member/v1/admin/statistics/surveys/{questionId}/texts (관리자 이상) |
 */
import { http } from '@/shared/api/http';
import type { NovaPagingResponse } from '@/shared/api/types';
import { toRequestParams, type SurveyQuestionQuery } from '../model/surveyQuestionQuery';
import type {
  MatchingRequest,
  SaveRequest,
  SurveyQuestion,
  SurveyQuestionStatistics,
  SurveyTextAnswer,
} from '../model/types';

const QUESTIONS = '/api/member/v1/admin/survey-questions';
const STATISTICS = '/api/member/v1/admin/statistics/surveys';
const ofQuestion = (questionId: number | string) =>
  `${QUESTIONS}/${encodeURIComponent(String(questionId))}`;

export const surveyQuestionApi = {
  /** 회원에게 묻는 순서대로. 숨긴 것도 나온다 */
  list: (query: SurveyQuestionQuery) =>
    http.get<NovaPagingResponse<SurveyQuestion>>(QUESTIONS, { params: toRequestParams(query) }),
  get: (questionId: string) => http.get<SurveyQuestion>(ofQuestion(questionId)),
  /** 숨긴 상태로 맨 뒤에 등록된다 */
  create: (request: SaveRequest) => http.post<SurveyQuestion, SaveRequest>(QUESTIONS, request),
  /** 답변한 회원이 있으면 409 */
  update: ({ questionId, request }: { questionId: number; request: SaveRequest }) =>
    http.put<SurveyQuestion, SaveRequest>(ofQuestion(questionId), request),
  changeOrder: ({ questionId, sortOrder }: { questionId: number; sortOrder: number }) =>
    http.put<SurveyQuestion, { sortOrder: number }>(`${ofQuestion(questionId)}/order`, {
      sortOrder,
    }),
  /** 다음 소개부터 반영된다 */
  changeMatching: ({ questionId, request }: { questionId: number; request: MatchingRequest }) =>
    http.put<SurveyQuestion, MatchingRequest>(`${ofQuestion(questionId)}/matching`, request),
  changeVisibility: ({ questionId, visible }: { questionId: number; visible: boolean }) =>
    http.put<SurveyQuestion, { visible: boolean }>(`${ofQuestion(questionId)}/visibility`, {
      visible,
    }),
  /** 조건과 순서는 목록과 같다 */
  statistics: (query: SurveyQuestionQuery) =>
    http.get<NovaPagingResponse<SurveyQuestionStatistics>>(STATISTICS, {
      params: toRequestParams(query),
    }),
  /** 누가 썼는지 없는 주관식 답 */
  texts: (questionId: number, page: number) =>
    http.get<NovaPagingResponse<SurveyTextAnswer>>(`${STATISTICS}/${questionId}/texts`, {
      params: { page, size: 20 },
    }),
};
