/**
 * 공지사항 관리 API (nova-api system 서비스 `AdminNoticeController`)
 *
 * 조회는 매니저 이상, 나머지는 관리자 이상.
 *
 * | 함수 | API |
 * |---|---|
 * | list | GET /api/system/v1/admin/notices |
 * | get | GET /api/system/v1/admin/notices/{noticeId} |
 * | create | POST /api/system/v1/admin/notices |
 * | update | PUT /api/system/v1/admin/notices/{noticeId} |
 * | changeVisibility | PUT /api/system/v1/admin/notices/{noticeId}/visibility |
 * | remove | DELETE /api/system/v1/admin/notices/{noticeId} |
 */
import { http } from '@/shared/api/http';
import type { NovaPagingResponse } from '@/shared/api/types';
import { toRequestParams, type NoticeQuery } from '../model/noticeQuery';
import type { NoticeResponse, SaveRequest } from '../model/types';

const NOTICES = '/api/system/v1/admin/notices';
const ofNotice = (noticeId: number | string) =>
  `${NOTICES}/${encodeURIComponent(String(noticeId))}`;

export const noticeApi = {
  /** 나중에 만든 것부터 */
  list: (query: NoticeQuery) =>
    http.get<NovaPagingResponse<NoticeResponse>>(NOTICES, { params: toRequestParams(query) }),
  get: (noticeId: string) => http.get<NoticeResponse>(ofNotice(noticeId)),
  /** 숨긴 상태로 등록된다 */
  create: (request: SaveRequest) => http.post<NoticeResponse, SaveRequest>(NOTICES, request),
  update: ({ noticeId, request }: { noticeId: number; request: SaveRequest }) =>
    http.put<NoticeResponse, SaveRequest>(ofNotice(noticeId), request),
  changeVisibility: ({ noticeId, visible }: { noticeId: number; visible: boolean }) =>
    http.put<NoticeResponse, { visible: boolean }>(`${ofNotice(noticeId)}/visibility`, { visible }),
  /** 공개 중이어도 바로 지워지고 되돌릴 수 없다 */
  remove: (noticeId: number) => http.delete<void>(ofNotice(noticeId)),
};
