/**
 * 회원 신고 관리 API (nova-api auth 서비스 `AdminReportController`)
 *
 * | 함수 | API |
 * |---|---|
 * | list | GET /api/auth/v1/admin/reports |
 * | get | GET /api/auth/v1/admin/reports/{reportId} |
 * | file | GET /api/auth/v1/admin/reports/{reportId}/files/{fileId} |
 * | messages | GET /api/auth/v1/admin/reports/{reportId}/messages |
 * | file | GET /api/auth/v1/admin/reports/{reportId}/messages/{messageId}/image |
 * | handle | POST /api/auth/v1/admin/reports/{reportId}/handle (1차 검토) |
 * | confirm | POST /api/auth/v1/admin/reports/{reportId}/confirm (2차 확인, 관리자 이상) |
 */
import { http } from '@/shared/api/http';
import type { NovaPagingResponse } from '@/shared/api/types';
import { toRequestParams, type ReportQuery } from '../model/reportQuery';
import type {
  ConfirmRequest,
  HandleRequest,
  ReportChatMessage,
  ReportDetail,
  ReportSummary,
} from '../model/types';

const REPORTS = '/api/auth/v1/admin/reports';
const ofReport = (reportId: number | string) =>
  `${REPORTS}/${encodeURIComponent(String(reportId))}`;

export const reportApi = {
  /** 나중에 접수한 것부터 */
  list: (query: ReportQuery) =>
    http.get<NovaPagingResponse<ReportSummary>>(REPORTS, { params: toRequestParams(query) }),
  get: (reportId: string) => http.get<ReportDetail>(ofReport(reportId)),
  /** 신고된 대화. 오래된 것부터 최대 50개 */
  messages: (reportId: number) => http.get<ReportChatMessage[]>(`${ofReport(reportId)}/messages`),
  /** 증거 파일과 대화의 사진. 토큰을 보내야 해서 `<img src>` 로 바로 부를 수 없다 */
  file: async (url: string) => (await http.download(url)).blob,
  handle: ({ reportId, request }: { reportId: number; request: HandleRequest }) =>
    http.post<ReportDetail, HandleRequest>(`${ofReport(reportId)}/handle`, request),
  /** 1차 검토한 사람은 할 수 없다 (403) */
  confirm: ({ reportId, request }: { reportId: number; request: ConfirmRequest }) =>
    http.post<ReportDetail, ConfirmRequest>(`${ofReport(reportId)}/confirm`, request),
};
