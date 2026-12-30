import { countByMenu, todosOf } from './todos';

/** 서버가 매니저에게 주는 응답. 2차 확인과 영구 정지 항목이 없다 */
const FOR_MANAGER = {
  receivedReports: 2,
  waitingApprovals: 1,
  unansweredInquiries: 0,
  unansweredGuestInquiries: 3,
};

it('응답에 없는 일은 할 일과 메뉴 건수에서 뺀다', () => {
  // 역할로는 처리할 수 있어도 서버가 주지 않았으면 보여 주지 않는다
  for (const role of ['ROLE_MANAGER', 'ROLE_SYSTEM'] as const) {
    expect(todosOf(FOR_MANAGER, role).map(({ key }) => key)).toEqual([
      'receivedReports',
      'waitingApprovals',
      'unansweredInquiries',
      'unansweredGuestInquiries',
    ]);
    expect(countByMenu(FOR_MANAGER, role)).toEqual({
      '/reports': 2,
      '/approvals/signup': 1,
      '/inquiries': 0,
      '/guest-inquiries': 3,
    });
  }
});
