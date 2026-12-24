/**
 * 팝업·배너 관리 API (nova-api system 서비스 `AdminDisplayController`)
 *
 * 조회는 매니저 이상, 나머지는 관리자 이상. 삭제 API 는 없다 (끄기로 대신한다).
 *
 * | 함수 | API |
 * |---|---|
 * | list | GET /api/system/v1/admin/displays |
 * | get | GET /api/system/v1/admin/displays/{displayId} |
 * | create | POST /api/system/v1/admin/displays |
 * | update | PUT /api/system/v1/admin/displays/{displayId} |
 * | changeVisibility | PUT /api/system/v1/admin/displays/{displayId}/visibility |
 */
import { http } from '@/shared/api/http';
import type { NovaPagingResponse } from '@/shared/api/types';
import { toRequestParams, type DisplayQuery } from '../model/displayQuery';
import type { DisplayResponse, SaveRequest } from '../model/types';

const DISPLAYS = '/api/system/v1/admin/displays';
const ofDisplay = (displayId: number | string) =>
  `${DISPLAYS}/${encodeURIComponent(String(displayId))}`;

export const displayApi = {
  /** 나중에 만든 것부터 */
  list: (query: DisplayQuery) =>
    http.get<NovaPagingResponse<DisplayResponse>>(DISPLAYS, { params: toRequestParams(query) }),
  get: (displayId: string) => http.get<DisplayResponse>(ofDisplay(displayId)),
  /** 꺼진 상태로 등록된다 */
  create: (request: SaveRequest) => http.post<DisplayResponse, SaveRequest>(DISPLAYS, request),
  update: ({ displayId, request }: { displayId: number; request: SaveRequest }) =>
    http.put<DisplayResponse, SaveRequest>(ofDisplay(displayId), request),
  changeVisibility: ({ displayId, visible }: { displayId: number; visible: boolean }) =>
    http.put<DisplayResponse, { visible: boolean }>(`${ofDisplay(displayId)}/visibility`, {
      visible,
    }),
};
