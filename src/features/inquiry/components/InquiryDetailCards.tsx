/**
 * 문의 상세: 문의 내용, 첨부 파일, 회원, 답변. 글자는 HTML 로 넣지 않고 글자로만 보여 준다.
 *
 * @example <InquiryDetailCards detail={detail} />
 */
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { useNickname } from '@/shared/hooks/useNickname';
import { AttachmentCard } from '@/shared/ui/AttachmentCard';
import { buttonVariants } from '@/shared/ui/buttonVariants';
import { Card } from '@/shared/ui/Card';
import { Rows } from '@/shared/ui/Rows';
import type { InquiryDetail } from '../model/types';

export function InquiryDetailCards({ detail }: { detail: InquiryDetail }) {
  const { t } = useTranslation('inquiry');
  const { t: tm } = useTranslation('member');
  const f = useFormatter();
  const nicknameOf = useNickname();
  const { inquiry, member, answeredBy } = detail;
  const { summary, content, files, answer } = inquiry;

  return (
    <>
      <Card as="section" title={t('content')}>
        <Rows
          items={[
            [t('field.category'), t(`category.${summary.category}`)],
            [t('field.title'), summary.title],
            [t('field.inquiredAt'), f.dateTime(summary.inquiredAt)],
            [t('field.content'), content],
          ]}
        />
      </Card>
      <AttachmentCard title={t('files')} files={files} />
      <Card
        as="section"
        title={t('field.member')}
        actions={
          <Link
            to={`/members/${member.userUuid}`}
            className={buttonVariants({ variant: 'outline', size: 'sm', className: 'max-md:h-10' })}
          >
            {t('memberDetail')}
          </Link>
        }
      >
        <Rows
          items={[
            [t('field.nickname'), nicknameOf(member.nickname)],
            [t('field.memberStatus'), tm(`status.${member.status}`)],
          ]}
        />
      </Card>
      {answer !== null && (
        <Card as="section" title={t('answer.title')}>
          <Rows
            items={[
              [t('field.answeredBy'), answeredBy ?? t('none')],
              [t('field.answeredAt'), f.dateTime(summary.answeredAt)],
              [t('field.answer'), answer],
            ]}
          />
        </Card>
      )}
    </>
  );
}
