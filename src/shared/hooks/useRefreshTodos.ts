/**
 * 할 일 개수(홈의 할 일 카드, 왼쪽 메뉴의 건수)를 다시 받게 하는 함수.
 * 신고 검토, 가입 승인, 문의 답변처럼 개수가 바뀌는 일을 한 뒤에 부른다.
 *
 * 화면이 기다리지 않도록 결과를 돌려주지 않는다.
 *
 * @example
 * const refreshTodos = useRefreshTodos();
 * return useMutation({ mutationFn: inquiryApi.answer, onSuccess: refreshTodos });
 */
import { useQueryClient } from '@tanstack/react-query';

/** 할 일 개수의 캐시 키 */
export const TODOS_KEY = ['todos'];

export function useRefreshTodos(): () => void {
  const queryClient = useQueryClient();
  return () => void queryClient.invalidateQueries({ queryKey: TODOS_KEY });
}
