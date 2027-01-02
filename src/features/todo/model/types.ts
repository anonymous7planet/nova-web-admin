/** `AdminTodoDto.TodoResponse`: 지금 처리할 일의 개수. 권한이 모자라 처리할 수 없는 일은 항목이 없다 */
export interface TodoResponse {
  /** 1차 검토를 기다리는 신고 */
  receivedReports: number;
  /** 2차 확인을 기다리는 신고. 관리자 이상에게만 있다 */
  reviewedReports?: number;
  /** 가입 승인을 기다리는 회원 (반려한 회원 제외) */
  waitingApprovals: number;
  /** 승인 단계별 할 일. 맞선은 관리자 이상에게만 있다 */
  applications?: StageTodo[];
  /** 영구 정지 결정을 기다리는 제재 (취소한 것 제외). 최고관리자에게만 있다 */
  permanentReviews?: number;
  /** 답변하지 않은 고객센터 문의 */
  unansweredInquiries: number;
  /** 답변하지 않은 비회원 문의. 서버가 아직 주지 않으면 없다 */
  unansweredGuestInquiries?: number;
}

export interface StageTodo {
  stage: 'SIGNUP' | 'DATING' | 'MATCH';
  /** 심사를 기다리는 신청 (관리자 확인 중 포함) */
  waiting: number;
  /** 목표 시간을 넘긴 수 */
  overdue: number;
  targetHours: number;
  /** 오늘(한국 시간) 승인·반려한 수 */
  processedToday: number;
}
