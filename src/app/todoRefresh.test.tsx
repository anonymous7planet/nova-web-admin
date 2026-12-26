/** 할 일 개수가 바뀌는 일을 하면 개수를 다시 받는지 (홈의 할 일과 왼쪽 메뉴의 건수) */
import { QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import { http as mock, HttpResponse } from 'msw';
import type { ReactNode } from 'react';
import { useAnswerGuestInquiry } from '@/features/inquiry/hooks/useGuestInquiries';
import { useAnswerInquiry } from '@/features/inquiry/hooks/useInquiries';
import { useApproveMember, useRejectMember } from '@/features/member/hooks/useMembers';
import { useConfirmReport, useReviewReport } from '@/features/report/hooks/useReports';
import { useCancelSanction, useDecidePermanent } from '@/features/sanction/hooks/useSanctions';
import { TODOS_KEY } from '@/shared/hooks/useRefreshTodos';
import { fail, ok } from '@/test/msw/fixtures';
import { API } from '@/test/msw/handlers';
import { server } from '@/test/msw/server';
import { createQueryClient } from './queryClient';

type AnyMutation = () => { mutateAsync: (variables: never) => Promise<unknown> };

const HOOKS: [string, AnyMutation][] = [
  ['신고 1차 검토', useReviewReport],
  ['신고 2차 확인', useConfirmReport],
  ['제재 취소', useCancelSanction],
  ['영구 정지 결정', useDecidePermanent],
  ['가입 승인', useApproveMember],
  ['가입 반려', useRejectMember],
  ['문의 답변', useAnswerInquiry],
  ['비회원 문의 답변', useAnswerGuestInquiry],
];

/** 할 일 개수를 받아 둔 상태에서 변경하고, 개수를 다시 받아야 하는지 돌려준다 */
async function invalidatedAfter(useMutationHook: AnyMutation) {
  const queryClient = createQueryClient();
  queryClient.setQueryData(TODOS_KEY, {});
  const { result } = renderHook(() => useMutationHook(), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    ),
  });
  await act(() => result.current.mutateAsync({} as never).catch(() => undefined));
  return queryClient.getQueryState(TODOS_KEY)?.isInvalidated;
}

const mockChanges = (respond: () => Response) =>
  server.use(mock.post(API('/api/*'), respond), mock.put(API('/api/*'), respond));

it.each(HOOKS)('%s 뒤에는 다시 받는다', async (_name, hook) => {
  mockChanges(() => HttpResponse.json(ok(null)));
  expect(await invalidatedAfter(hook)).toBe(true);
});

it('실패하면 다시 받지 않는다', async () => {
  mockChanges(() => HttpResponse.json(fail({ code: 'X' }), { status: 409 }));
  expect(await invalidatedAfter(useAnswerInquiry)).toBe(false);
});
