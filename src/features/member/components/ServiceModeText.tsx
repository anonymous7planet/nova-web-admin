/**
 * 이용 서비스 이름 (소개팅, 맞선 등). 소개팅/맞선을 켜지 않았으면 "소개팅/맞선 안 함".
 * 개인정보가 지워진 회원(닉네임이 null)은 켰는지 알 수 없어 "-" 로 보여 준다.
 *
 * @example <ServiceModeText member={member} />
 */
import { useTranslation } from 'react-i18next';
import type { MemberSummary } from '../model/types';

export interface ServiceModeTextProps {
  member: Pick<MemberSummary, 'serviceMode' | 'nickname'>;
}

export function ServiceModeText({ member: { serviceMode, nickname } }: ServiceModeTextProps) {
  const { t } = useTranslation('member');
  if (serviceMode === null && nickname === null) return t('none');
  return t(`serviceMode.${serviceMode ?? 'OFF'}`);
}
