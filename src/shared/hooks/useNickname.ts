/**
 * 회원 닉네임을 화면에 쓸 글자로 바꾼다.
 * 탈퇴한 뒤 개인정보가 지워진 회원은 닉네임이 null 이라 "(삭제된 회원)" 으로 보여 준다.
 *
 * @example
 * const nicknameOf = useNickname();
 * <h1>{nicknameOf(member.nickname)}</h1>
 */
import { useTranslation } from 'react-i18next';

export function useNickname(): (nickname: string | null) => string {
  const { t } = useTranslation();
  return (nickname) => nickname || t('deletedMember');
}
