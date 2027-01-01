/** 반려 사유와 그 사유가 정하는 반려 종류 */
import type { ReviewStage } from './approval';
import type { RejectType } from './types';

const BOTH: readonly ReviewStage[] = ['signup', 'dating'];

/** `type` 이 없는 "기타"는 심사자가 종류를 직접 고른다 */
export const REJECT_REASONS: readonly {
  code: string;
  type?: RejectType;
  stages: readonly ReviewStage[];
}[] = [
  { code: 'FACE', type: 'RETRY', stages: BOTH },
  { code: 'NICKNAME', type: 'RETRY', stages: ['signup'] },
  { code: 'INTRODUCTION', type: 'RETRY', stages: ['dating'] },
  { code: 'PHOTO_RULE', type: 'RETRY', stages: ['dating'] },
  { code: 'INFO', type: 'RETRY', stages: ['dating'] },
  { code: 'FALSE_INFO', type: 'DAYS30', stages: BOTH },
  { code: 'ADVERTISING', type: 'DAYS30', stages: BOTH },
  { code: 'INAPPROPRIATE_PHOTO', type: 'DAYS30', stages: BOTH },
  { code: 'OTHERS_PHOTO', type: 'PERMANENT', stages: BOTH },
  { code: 'BANNED_HISTORY', type: 'PERMANENT', stages: BOTH },
  { code: 'OTHER', stages: BOTH },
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
