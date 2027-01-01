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
 * | uploadImage·deleteImage | PUT·DELETE /api/system/v1/admin/displays/{displayId}/images/{lang} |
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
  /** 이미지 종류만. 그 언어의 이미지를 바꾼다 */
  uploadImage: (displayId: number, lang: string, file: File) => {
    const form = new FormData();
    form.append('file', file);
    return http.put<DisplayResponse, FormData>(`${ofDisplay(displayId)}/images/${lang}`, form);
  },
  /** 영어·일본어·중국어만. 지우면 한국어 이미지가 보인다 */
  deleteImage: (displayId: number, lang: string) =>
    http.delete<DisplayResponse>(`${ofDisplay(displayId)}/images/${lang}`),
  changeVisibility: ({ displayId, visible }: { displayId: number; visible: boolean }) =>
    http.put<DisplayResponse, { visible: boolean }>(`${ofDisplay(displayId)}/visibility`, {
      visible,
    }),
};
