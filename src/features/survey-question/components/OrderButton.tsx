/**
 * 설문 문항 순서 변경 버튼과 팝업
 *
 * @example <OrderButton question={question} size="sm" />
 */
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Button } from '@/shared/ui/Button';
import { FormField } from '@/shared/ui/FormField';
import { Input } from '@/shared/ui/Input';
import { Modal } from '@/shared/ui/Modal';
import { useChangeSurveyQuestionOrder } from '../hooks/useSurveyQuestions';
import { orderSchema, type OrderFormValues } from '../model/surveyQuestionForm';
import type { SurveyQuestion } from '../model/types';

export interface OrderButtonProps {
  question: SurveyQuestion;
  size?: 'sm' | 'md';
}

export function OrderButton({ question, size = 'md' }: OrderButtonProps) {
  const { t } = useTranslation('surveyQuestion');
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <>
      <Button
        variant="outline"
        size={size}
        className={size === 'sm' ? 'max-md:h-10' : undefined}
        aria-label={t('action.of', { name: question.question, action: t('action.order') })}
        onClick={() => setOpen(true)}
      >
        {t('action.order')}
      </Button>
      <Modal
        open={open}
        onClose={close}
        closeOnBackdrop={false}
        title={t('action.order')}
        // 표 안에서 열어도 표의 오른쪽 정렬과 줄바꿈 금지를 물려받지 않게 한다
        className="text-left whitespace-normal"
      >
        <OrderForm question={question} onClose={close} />
      </Modal>
    </>
  );
}

function OrderForm({ question, onClose }: { question: SurveyQuestion; onClose: () => void }) {
  const { t } = useTranslation('surveyQuestion');
  const { t: tc } = useTranslation();
  const change = useChangeSurveyQuestionOrder();
  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<OrderFormValues>({
    resolver: zodResolver(orderSchema),
    defaultValues: { sortOrder: String(question.sortOrder) },
  });

  const onSubmit = handleSubmit(({ sortOrder }) => {
    // 실패하면 공통 오류 처리기가 서버 문구를 보여 준다
    change.mutate(
      { questionId: question.questionId, sortOrder: Number(sortOrder) },
      {
        onSuccess: () => {
          toast.success(t('order.done'));
          onClose();
        },
      },
    );
  });

  return (
    <form onSubmit={(e) => void onSubmit(e)} noValidate className="flex flex-col gap-4">
      <p className="break-words">{question.question}</p>
      <FormField
        label={t('field.sortOrder')}
        htmlFor="sortOrder"
        error={errors.sortOrder?.message}
        required
      >
        <Input
          id="sortOrder"
          inputMode="numeric"
          autoComplete="off"
          aria-describedby="sortOrder-hint"
          invalid={!!errors.sortOrder}
          {...register('sortOrder')}
        />
        <p id="sortOrder-hint" className="text-sm text-muted-foreground">
          {t('order.hint')}
        </p>
      </FormField>
      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={onClose}>
          {tc('button.cancel')}
        </Button>
        <Button type="submit" disabled={!isDirty} loading={change.isPending}>
          {tc('button.save')}
        </Button>
      </div>
    </form>
  );
}
