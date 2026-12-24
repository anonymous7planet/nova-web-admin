/**
 * 공통 코드 관리 API (nova-api system 서비스 `AdminCodeController`)
 *
 * 조회는 매니저 이상, 나머지는 관리자 이상. 삭제 API 는 없다 (숨김으로 대신한다).
 *
 * | 함수 | API |
 * |---|---|
 * | list | GET /api/system/v1/admin/codes |
 * | create | POST /api/system/v1/admin/codes |
 * | update | PUT /api/system/v1/admin/codes/{codeId} |
 * | changeVisibility | PUT /api/system/v1/admin/codes/{codeId}/visibility |
 */
import { http } from '@/shared/api/http';
import type { CodeResponse, CreateRequest, UpdateRequest } from '../model/types';

const CODES = '/api/system/v1/admin/codes';
const ofCode = (codeId: string) => `${CODES}/${encodeURIComponent(codeId)}`;

export const commonCodeApi = {
  /** 모든 그룹을 한 번에 받는다 */
  list: () => http.get<CodeResponse[]>(CODES),
  create: (request: CreateRequest) => http.post<CodeResponse, CreateRequest>(CODES, request),
  update: ({ codeId, request }: { codeId: string; request: UpdateRequest }) =>
    http.put<CodeResponse, UpdateRequest>(ofCode(codeId), request),
  changeVisibility: ({ codeId, visible }: { codeId: string; visible: boolean }) =>
    http.put<CodeResponse, { visible: boolean }>(`${ofCode(codeId)}/visibility`, { visible }),
};
