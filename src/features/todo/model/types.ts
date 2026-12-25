/** `AdminTodoDto.TodoResponse`: 지금 처리할 일의 개수 */
export interface TodoResponse {
  /** 1차 검토를 기다리는 신고 */
  receivedReports: number;
  /** 2차 확인을 기다리는 신고 */
  reviewedReports: number;
  /** 가입 승인을 기다리는 회원 (반려한 회원 제외) */
  waitingApprovals: number;
  /** 영구 정지 결정을 기다리는 제재 (취소한 것 제외) */
  permanentReviews: number;
  /** 답변하지 않은 고객센터 문의 */
  unansweredInquiries: number;
  /** 답변하지 않은 비회원 문의. 서버가 아직 주지 않으면 없다 */
  unansweredGuestInquiries?: number;
}
