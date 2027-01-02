/**
 * 공통 코드 화면 (`/codes`, 매니저 이상)
 *
 * 모든 그룹을 한 번에 받아 화면에서 거른다. 고른 그룹은 주소(`?group=`)에 남는다.
 * 추가·수정·숨김은 관리자 이상만 할 수 있다.
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  CodeForm,
  CodeTable,
  flattenCodes,
  groupsOf,
  useCommonCodes,
  type CodeResponse,
} from '@/features/common-code';
import { usePermission } from '@/shared/auth/usePermission';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { useListParams } from '@/shared/hooks/useListParams';
import { confirmLeave } from '@/shared/lib/unsavedChanges';
import { Button } from '@/shared/ui/Button';
import { ErrorState } from '@/shared/ui/ErrorState';
import { Modal } from '@/shared/ui/Modal';
import { Select } from '@/shared/ui/Select';

const QUERY_DEFAULTS = { group: '' };

export default function CommonCodePage() {
  const { t } = useTranslation('commonCode');
  const { t: tc } = useTranslation();
  const f = useFormatter();
  const canEdit = usePermission('commonCode:edit');
  const { data, error, refetch } = useCommonCodes();
  const { params, set } = useListParams(QUERY_DEFAULTS);
  const [form, setForm] = useState<{ code?: CodeResponse } | null>(null);
  const close = () => setForm(null);
  /** 쓰던 내용이 있으면 확인을 받고 닫는다 */
  const cancel = async () => {
    if (await confirmLeave()) close();
  };

  const groups = groupsOf(data ?? []);
  // 주소에 없는 그룹이 적혀 있으면 전체를 보여 준다
  const group = groups.includes(params.group) ? params.group : '';
  const codes = group ? data?.filter(({ groupCode }) => groupCode === group) : data;

  return (
    <div className="flex flex-col gap-4">
      <div className="page-header flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{t('title')}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {t(canEdit ? 'description' : 'readOnly')}
          </p>
        </div>
        {canEdit && data && <Button onClick={() => setForm({})}>{t('action.create')}</Button>}
      </div>
      {error && !data ? (
        <ErrorState message={error.message} onRetry={() => void refetch()} />
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-3">
            <Select
              aria-label={t('field.groupCode')}
              className="sm:w-60"
              placeholder={t('allGroups')}
              options={groups.map((value) => ({ value, label: value }))}
              value={group}
              onChange={(event) => set({ group: event.target.value })}
            />
            <p aria-live="polite" className="text-sm text-muted-foreground">
              {codes
                ? t('total', { value: f.number(flattenCodes(codes).length) })
                : tc('state.loading')}
            </p>
            <p className="text-xs text-muted-foreground">{tc('sortNote.screen')}</p>
          </div>
          <CodeTable codes={codes} canEdit={canEdit} onEdit={(code) => setForm({ code })} />
        </>
      )}
      <Modal
        open={form !== null}
        onClose={() => void cancel()}
        closeOnBackdrop={false}
        size="lg"
        title={form?.code ? `${t('title')} ${t('action.edit')}` : t('action.create')}
        fullOnPhone
      >
        {form && data && (
          <CodeForm
            codes={data}
            code={form.code}
            groupCode={group}
            onDone={close}
            onCancel={() => void cancel()}
          />
        )}
      </Modal>
    </div>
  );
}
