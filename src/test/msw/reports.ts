/** 신고·제재 테스트 데이터 */
import type { SanctionResponse } from '@/shared/api/moderation';
import type { ReportDetail, ReportSummary } from '@/features/report/model/types';

export const sanction = (overrides: Partial<SanctionResponse> = {}): SanctionResponse => ({
  sanctionId: 1,
  userUuid: 'uuid-bad',
  nickname: '별빛여행자',
  name: '홍*동',
  reportId: 7,
  violationCode: 'ABUSE',
  points: 1,
  totalPoints: 3,
  type: 'SUSPENSION',
  startedAt: '2026-12-25 10:00:00',
  endsAt: '2027-01-09 10:00:00',
  cancelledAt: null,
  cancelReason: null,
  cancelledByLoginId: null,
  ...overrides,
});

/** 접수 상태의 신고 */
export const report = (
  overrides: Partial<Omit<ReportDetail, 'summary'>> = {},
  summary: Partial<ReportSummary> = {},
): ReportDetail => ({
  summary: {
    reportId: 7,
    status: 'RECEIVED',
    reasonCode: 'ABUSE',
    reported: {
      userUuid: 'uuid-bad',
      nickname: '별빛여행자',
      name: '홍*동',
      status: 'NORMAL',
      reportCount: 3,
    },
    reporter: {
      userUuid: 'uuid-ok',
      nickname: '달토끼',
      name: '김*수',
      status: 'NORMAL',
      reportCount: 0,
    },
    reportedAt: '2026-12-24 10:00:00',
    handledAt: null,
    ...summary,
  },
  description: '채팅에서 <b>욕설</b> & 비방',
  files: [],
  chatMessageCount: 0,
  handledMemo: null,
  handledByLoginId: null,
  violationCode: null,
  violationPoints: null,
  sameIncidentReportId: null,
  confirmedMemo: null,
  confirmedByLoginId: null,
  confirmedAt: null,
  currentPoints: 2,
  sanction: null,
  evidencePurgedAt: null,
  ...overrides,
});

/** 1차 검토에서 위반으로 판단해 확정을 기다리는 신고 */
export const reviewedReport = (overrides: Partial<Omit<ReportDetail, 'summary'>> = {}) =>
  report(
    {
      handledMemo: '욕설 <i>3회</i> 확인',
      handledByLoginId: 'manager01',
      violationCode: 'ABUSE',
      violationPoints: 1,
      ...overrides,
    },
    { status: 'REVIEWED', handledAt: '2026-12-24 11:00:00' },
  );
