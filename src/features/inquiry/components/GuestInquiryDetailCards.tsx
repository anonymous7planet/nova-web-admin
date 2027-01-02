/**
 * 비회원 문의 상세: 문의 내용, 문의한 사람, 답변. 글자는 HTML 로 넣지 않고 글자로만 보여 준다.
 *
 * @example <GuestInquiryDetailCards inquiry={inquiry} />
 */
import { useTranslation } from 'react-i18next';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { Card } from '@/shared/ui/Card';
import { Rows } from '@/shared/ui/Rows';
import type { GuestInquiryDetail } from '../model/types';

export function GuestInquiryDetailCards({ inquiry }: { inquiry: GuestInquiryDetail }) {
  const { t } = useTranslation('inquiry');
  const f = useFormatter();
  const { category, title, inquiredAt, content, name, email, answer, answeredBy, answeredAt } =
    inquiry;

  return (
    <>
      <Card as="section" title={t('content')}>
        <Rows
          items={[
            [t('field.category'), t(`guest.category.${category}`)],
            [t('field.inquiredAt'), f.dateTime(inquiredAt)],
            [t('field.title'), title, 'long'],
            [t('field.content'), content, 'long'],
          ]}
        />
      </Card>
      <Card as="section" title={t('guest.writer')}>
        <Rows
          items={[
            [t('field.name'), name],
            [t('field.email'), email],
          ]}
        />
      </Card>
      {answer !== null && (
        <Card as="section" title={t('answer.title')}>
          <Rows
            items={[
              [t('field.answeredBy'), answeredBy ?? t('none')],
              [t('field.answeredAt'), f.dateTime(answeredAt)],
              [t('field.answer'), answer, 'long'],
            ]}
          />
        </Card>
      )}
    </>
  );
}
