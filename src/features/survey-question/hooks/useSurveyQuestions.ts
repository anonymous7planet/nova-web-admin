/** 맞선 설문 문항 조회·변경 훅 (TanStack Query) */
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { surveyQuestionApi } from '../api/surveyQuestionApi';
import type { SurveyQuestionQuery } from '../model/surveyQuestionQuery';

const QUESTIONS_KEY = ['survey-questions'];

/** 오류를 화면에 직접 보여 주는 조회·변경 */
const SHOW_ERROR_ON_PAGE = { skipGlobalErrorHandler: true };

export function useSurveyQuestions(query: SurveyQuestionQuery) {
  return useQuery({
    queryKey: [...QUESTIONS_KEY, 'list', query],
    queryFn: () => surveyQuestionApi.list(query),
    placeholderData: keepPreviousData,
    meta: SHOW_ERROR_ON_PAGE,
  });
}

export function useSurveyQuestion(questionId: string) {
  return useQuery({
    queryKey: [...QUESTIONS_KEY, 'detail', questionId],
    queryFn: () => surveyQuestionApi.get(questionId),
    staleTime: 0,
    meta: SHOW_ERROR_ON_PAGE,
  });
}

export function useSurveyStatistics(query: SurveyQuestionQuery) {
  return useQuery({
    queryKey: [...QUESTIONS_KEY, 'statistics', query],
    queryFn: () => surveyQuestionApi.statistics(query),
    placeholderData: keepPreviousData,
    meta: SHOW_ERROR_ON_PAGE,
  });
}

export function useSurveyTexts(questionId: number, page: number) {
  return useQuery({
    queryKey: [...QUESTIONS_KEY, 'texts', questionId, page],
    queryFn: () => surveyQuestionApi.texts(questionId, page),
    placeholderData: keepPreviousData,
    meta: SHOW_ERROR_ON_PAGE,
  });
}

/** 실패해도 다시 받는다 (다른 관리자가 먼저 바꿨거나 그사이 회원이 답변했을 수 있다) */
function useRefreshQuestions() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: QUESTIONS_KEY });
}

export function useCreateSurveyQuestion() {
  return useMutation({
    mutationFn: surveyQuestionApi.create,
    onSettled: useRefreshQuestions(),
    // 입력 오류는 폼에서 입력칸에 연결한다
    meta: SHOW_ERROR_ON_PAGE,
  });
}

export function useUpdateSurveyQuestion() {
  return useMutation({
    mutationFn: surveyQuestionApi.update,
    onSettled: useRefreshQuestions(),
    meta: SHOW_ERROR_ON_PAGE,
  });
}

export function useChangeSurveyQuestionOrder() {
  return useMutation({
    mutationFn: surveyQuestionApi.changeOrder,
    onSettled: useRefreshQuestions(),
  });
}

export function useChangeSurveyQuestionMatching() {
  return useMutation({
    mutationFn: surveyQuestionApi.changeMatching,
    onSettled: useRefreshQuestions(),
  });
}

export function useChangeSurveyQuestionVisibility() {
  return useMutation({
    mutationFn: surveyQuestionApi.changeVisibility,
    onSettled: useRefreshQuestions(),
  });
}
