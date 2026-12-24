/**
 * 이메일·휴대폰으로 회원 찾기
 *
 * 입력값은 개인정보라 주소에 담지 않고 요청 본문으로만 보낸다.
 *
 * @example <ContactSearchForm onFound={setFound} />
 */
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { handleApiError } from '@/shared/api/errorHandler';
import { applyServerViolations } from '@/shared/api/formErrors';
import { Button } from '@/shared/ui/Button';
import { FormField } from '@/shared/ui/FormField';
import { Input } from '@/shared/ui/Input';
import { useMemberSearch } from '../hooks/useMembers';
import type { MemberSummary } from '../model/types';

const contactSchema = z.object({
  contact: z.string().trim().min(1, 'validation.required').max(100, 'validation.tooLong'),
});

export interface ContactSearchFormProps {
  /** 찾은 회원. 없으면 빈 배열 */
  onFound: (members: MemberSummary[]) => void;
}

export function ContactSearchForm({ onFound }: ContactSearchFormProps) {
  const { t } = useTranslation('member');
  const search = useMemberSearch();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm({ resolver: zodResolver(contactSchema), defaultValues: { contact: '' } });

  const onSubmit = handleSubmit(async ({ contact }) => {
    try {
      onFound(await search.mutateAsync(contact));
    } catch (error) {
      if (!applyServerViolations(error, setError)) handleApiError(error);
    }
  });

  return (
    <form onSubmit={(e) => void onSubmit(e)} noValidate>
      <FormField label={t('contact.label')} htmlFor="contact" error={errors.contact?.message}>
        <div className="flex max-w-lg gap-2">
          <Input
            id="contact"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            aria-describedby="contact-hint"
            invalid={!!errors.contact}
            {...register('contact')}
          />
          <Button type="submit" className="shrink-0" loading={search.isPending}>
            {t('contact.submit')}
          </Button>
        </div>
        <p id="contact-hint" className="text-sm text-muted-foreground">
          {t('contact.hint')}
        </p>
      </FormField>
    </form>
  );
}
