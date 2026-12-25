/**
 * 공통 코드 추가·수정 폼 (팝업 안에서 쓴다)
 *
 * `code` 를 주면 수정이다. 코드 ID·그룹·상위 코드는 만든 뒤 바꿀 수 없어 보여 주기만 한다.
 *
 * @example <CodeForm codes={codes} groupCode="REGION" onDone={close} onCancel={close} />
 * @example <CodeForm codes={codes} code={editing} onDone={close} onCancel={close} />
 */
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { ErrorCode } from '@/shared/api/errorCodes';
import { handleApiError } from '@/shared/api/errorHandler';
import { applyServerViolations } from '@/shared/api/formErrors';
import { isNovaApiError } from '@/shared/api/NovaApiError';
import { useUnsavedChanges } from '@/shared/hooks/useUnsavedChanges';
import { Button } from '@/shared/ui/Button';
import { FormField } from '@/shared/ui/FormField';
import { Input } from '@/shared/ui/Input';
import { Select } from '@/shared/ui/Select';
import { useCreateCode, useUpdateCode } from '../hooks/useCommonCodes';
import {
  codeSchema,
  emptyForm,
  toCreateRequest,
  toFormValues,
  toUpdateRequest,
  type CodeFormValues,
} from '../model/codeForm';
import { flattenCodes, groupsOf } from '../model/codeTree';
import type { CodeResponse } from '../model/types';

export interface CodeFormProps {
  /** 전체 코드 (그룹과 상위 코드 목록을 만든다) */
  codes: readonly CodeResponse[];
  /** 수정할 코드. 없으면 추가 */
  code?: CodeResponse;
  /** 추가할 때 미리 채울 그룹 */
  groupCode?: string;
  onDone: () => void;
  onCancel: () => void;
}

/** 코드 이름 칸 (한국어·영어는 필수) */
const NAMES = [
  { field: 'name', required: true },
  { field: 'nameEn', required: true },
  { field: 'nameJa', required: false },
  { field: 'nameZh', required: false },
] as const;

export function CodeForm({ codes, code, groupCode = '', onDone, onCancel }: CodeFormProps) {
  const { t } = useTranslation('commonCode');
  const { t: tc } = useTranslation();
  const create = useCreateCode();
  const update = useUpdateCode();
  const {
    register,
    control,
    handleSubmit,
    setError,
    setValue,
    formState: { errors, isDirty },
  } = useForm<CodeFormValues>({
    resolver: zodResolver(codeSchema),
    defaultValues: code ? toFormValues(code) : emptyForm(groupCode),
  });
  const allowLeave = useUnsavedChanges(isDirty);
  const group = useWatch({ control, name: 'groupCode' }).trim().toUpperCase();
  const parents = flattenCodes(codes.filter((item) => item.groupCode === group));

  const onSubmit = handleSubmit(async (values) => {
    try {
      if (code) {
        await update.mutateAsync({ codeId: code.codeId, request: toUpdateRequest(values) });
      } else {
        await create.mutateAsync(toCreateRequest(values));
      }
      toast.success(t(code ? 'updated' : 'created'));
      allowLeave();
      onDone();
    } catch (error) {
      if (isNovaApiError(error) && error.code === ErrorCode.DUPLICATE_CODE_ID) {
        setError('codeId', { type: 'server', message: error.message }, { shouldFocus: true });
      } else if (isNovaApiError(error) && error.code === ErrorCode.INVALID_PARENT_CODE) {
        setError('parentCodeId', { type: 'server', message: error.message }, { shouldFocus: true });
      } else if (!applyServerViolations(error, setError)) {
        handleApiError(error);
      }
    }
  });

  return (
    <form onSubmit={(e) => void onSubmit(e)} noValidate className="flex flex-col gap-4">
      {code ? (
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 text-sm">
          {(['codeId', 'groupCode', 'parentCodeId'] as const).map((field) => (
            <div key={field} className="contents">
              <dt className="text-muted-foreground">{t(`field.${field}`)}</dt>
              <dd className="break-all">{code[field] ?? t('none')}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <div className="grid items-start gap-4 sm:grid-cols-2">
          <FormField
            label={t('field.groupCode')}
            htmlFor="groupCode"
            error={errors.groupCode?.message}
            required
          >
            <Input
              id="groupCode"
              list="groupCode-list"
              autoComplete="off"
              spellCheck={false}
              aria-describedby="groupCode-hint"
              className="uppercase"
              invalid={!!errors.groupCode}
              {...register('groupCode', {
                // 상위 코드는 같은 그룹이어야 한다
                onChange: () => setValue('parentCodeId', ''),
              })}
            />
            <datalist id="groupCode-list">
              {groupsOf(codes).map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </datalist>
            <p id="groupCode-hint" className="text-sm text-muted-foreground">
              {t('form.groupHint')}
            </p>
          </FormField>
          <FormField
            label={t('field.codeId')}
            htmlFor="codeId"
            error={errors.codeId?.message}
            required
          >
            <Input
              id="codeId"
              autoComplete="off"
              spellCheck={false}
              aria-describedby="codeId-hint"
              className="uppercase"
              invalid={!!errors.codeId}
              {...register('codeId')}
            />
            <p id="codeId-hint" className="text-sm text-muted-foreground">
              {t('form.idHint')}
            </p>
          </FormField>
          <FormField
            label={t('field.parentCodeId')}
            htmlFor="parentCodeId"
            error={errors.parentCodeId?.message}
            className="sm:col-span-2"
          >
            <Select
              id="parentCodeId"
              placeholder={t('form.noParent')}
              options={parents.map(({ code: item, depth }) => ({
                value: item.codeId,
                label: `${'　'.repeat(depth)}${item.name} (${item.codeId})`,
              }))}
              invalid={!!errors.parentCodeId}
              {...register('parentCodeId')}
            />
          </FormField>
        </div>
      )}
      <div className="grid items-start gap-4 sm:grid-cols-2">
        {NAMES.map(({ field, required }) => (
          <FormField
            key={field}
            label={t(`field.${field}`)}
            htmlFor={field}
            error={errors[field]?.message}
            required={required}
          >
            <Input
              id={field}
              autoComplete="off"
              aria-describedby={required ? undefined : `${field}-hint`}
              invalid={!!errors[field]}
              {...register(field)}
            />
            {!required && (
              <p id={`${field}-hint`} className="text-sm text-muted-foreground">
                {t('form.fallbackHint')}
              </p>
            )}
          </FormField>
        ))}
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
            {t('form.sortHint')}
          </p>
        </FormField>
      </div>
      <div className="mt-2 flex justify-end gap-2">
        <Button variant="outline" onClick={onCancel}>
          {tc('button.cancel')}
        </Button>
        <Button
          type="submit"
          disabled={!!code && !isDirty}
          loading={create.isPending || update.isPending}
        >
          {code ? tc('button.save') : t('form.create')}
        </Button>
      </div>
    </form>
  );
}
