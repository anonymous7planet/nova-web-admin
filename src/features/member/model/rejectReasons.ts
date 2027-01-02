/** 반려 사유와 그 사유가 정하는 반려 종류 */
import type { ReviewStage } from './approval';
import type { RejectType } from './types';

const ALL: readonly ReviewStage[] = ['signup', 'dating', 'match'];
const PROFILE: readonly ReviewStage[] = ['dating', 'match'];

/** `type` 이 없는 "기타"는 심사자가 종류를 직접 고른다 */
export const REJECT_REASONS: readonly {
  code: string;
  /** 서버에 저장하는 사유 분류 (`RejectCategoryCode`) */
  category: string;
  type?: RejectType;
  stages: readonly ReviewStage[];
}[] = [
  { code: 'FACE', category: 'FACE_NOT_VISIBLE', type: 'RETRY', stages: ['signup', 'dating'] },
  { code: 'NICKNAME', category: 'NICKNAME', type: 'RETRY', stages: ['signup'] },
  { code: 'INTRODUCTION', category: 'INTRODUCTION_SHORT', type: 'RETRY', stages: PROFILE },
  { code: 'PHOTO_RULE', category: 'PHOTO_REQUIREMENT', type: 'RETRY', stages: PROFILE },
  { code: 'INFO', category: 'INFO_MISMATCH', type: 'RETRY', stages: PROFILE },
  { code: 'FALSE_INFO', category: 'FALSE_INFO', type: 'DAYS30', stages: ALL },
  { code: 'ADVERTISING', category: 'CONTACT_AD', type: 'DAYS30', stages: ALL },
  { code: 'INAPPROPRIATE_PHOTO', category: 'INAPPROPRIATE_PHOTO', type: 'DAYS30', stages: ALL },
  { code: 'OTHERS_PHOTO', category: 'STOLEN_PHOTO', type: 'PERMANENT', stages: ALL },
  { code: 'BANNED_HISTORY', category: 'BANNED_HISTORY', type: 'PERMANENT', stages: ALL },
  { code: 'FORGED', category: 'FORGED_DOCUMENT', type: 'PERMANENT', stages: ['match'] },
  { code: 'OTHER', category: 'OTHER', stages: ALL },
];

/** 같은 단계의 3번째 반려부터는 바로 재신청 사유여도 30일이 된다 */
export function rejectTypeOf(
  code: string,
  priorRejections: number,
  chosen: RejectType,
): RejectType {
  const type = REJECT_REASONS.find((r) => r.code === code)?.type ?? chosen;
  return type === 'RETRY' && priorRejections >= 2 ? 'DAYS30' : type;
}
