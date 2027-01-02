/**
 * 공통 코드 표. 하위 코드는 상위 코드 아래에 들여 쓴다.
 *
 * @example <CodeTable codes={codes} canEdit={canEdit} onEdit={setEditing} />
 */
import type { TFunction } from 'i18next';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { DataTable, type DataTableColumn } from '@/shared/ui/DataTable';
import { dialog } from '@/shared/ui/dialog/dialogStore';
import { EmptyState } from '@/shared/ui/EmptyState';
import { useChangeCodeVisibility } from '../hooks/useCommonCodes';
import { flattenCodes, type CodeRow } from '../model/codeTree';
import type { CodeResponse } from '../model/types';

export interface CodeTableProps {
  /** 트리 구조 그대로. 받는 중이면 undefined */
  codes: readonly CodeResponse[] | undefined;
  /** 수정·숨김 버튼을 보여 줄지 */
  canEdit: boolean;
  onEdit: (code: CodeResponse) => void;
}

/** 열 정의 (컴포넌트 밖에 둬서 그릴 때마다 새 컴포넌트가 생기지 않게) */
function columnsOf(
  t: TFunction<'commonCode'>,
  renderActions: ((row: CodeRow) => ReactNode) | null,
): DataTableColumn<CodeRow>[] {
  const nowrap = 'whitespace-nowrap';
  const text = (key: 'name' | 'nameEn' | 'nameJa' | 'nameZh'): DataTableColumn<CodeRow> => ({
    key,
    header: t(`field.${key}`),
    className: 'min-w-28 break-words',
    cell: ({ code }) => code[key] ?? t('none'),
  });
  return [
    {
      key: 'groupCode',
      header: t('field.groupCode'),
      className: nowrap,
      cell: ({ code }) => code.groupCode,
    },
    {
      key: 'codeId',
      header: t('field.codeId'),
      className: nowrap,
      cell: ({ code, depth }) => (
        <span style={{ paddingInlineStart: `${depth * 1.25}rem` }}>
          {depth > 0 && (
            <span aria-hidden className="mr-1 text-muted-foreground">
              └
            </span>
          )}
          {code.codeId}
        </span>
      ),
    },
    text('name'),
    text('nameEn'),
    text('nameJa'),
    text('nameZh'),
    {
      key: 'sortOrder',
      header: t('field.sortOrder'),
      align: 'center',
      className: nowrap,
      cell: ({ code }) => code.sortOrder ?? t('none'),
    },
    {
      key: 'status',
      align: 'center',
      header: t('field.status'),
      className: nowrap,
      cell: ({ code, hiddenByParent }) => {
        if (!code.visible) return <Badge variant="neutral">{t('status.hidden')}</Badge>;
        if (hiddenByParent) return <Badge variant="neutral">{t('status.hiddenByParent')}</Badge>;
        return <Badge variant="success">{t('status.visible')}</Badge>;
      },
    },
    ...(renderActions
      ? [
          {
            key: 'actions',
            header: t('field.actions'),
            align: 'center' as const,
            className: nowrap,
            cell: renderActions,
          },
        ]
      : []),
  ];
}

export function CodeTable({ codes, canEdit, onEdit }: CodeTableProps) {
  const { t } = useTranslation('commonCode');
  const { t: tc } = useTranslation();
  const visibility = useChangeCodeVisibility();

  const toggle = async ({ code, hiddenByParent }: CodeRow) => {
    const action = code.visible ? 'hide' : 'show';
    const childCount = flattenCodes(code.children).length;
    const lines = [t(`confirm.${action}.message`, { name: code.name, codeId: code.codeId })];
    if (action === 'hide' && childCount > 0) {
      lines.push(t('confirm.hideChildren', { value: childCount }));
    }
    if (action === 'show' && hiddenByParent) lines.push(t('confirm.hiddenByParent'));
    const confirmed = await dialog.confirm({
      title: t(`confirm.${action}.title`),
      message: lines.join('\n'),
      confirmText: action === 'hide' ? t('action.hide') : tc('button.confirm'),
    });
    if (!confirmed) return;
    // 실패하면 공통 오류 처리기가 서버 문구를 보여 준다
    visibility.mutate(
      { codeId: code.codeId, visible: !code.visible },
      { onSuccess: () => toast.success(t(action === 'hide' ? 'hidden' : 'shown')) },
    );
  };

  const renderActions = (row: CodeRow) => {
    const { code } = row;
    const toggleLabel = t(code.visible ? 'action.hide' : 'action.show');
    return (
      <div className="flex justify-center gap-2">
        <Button
          variant="outline"
          size="sm"
          className="max-md:h-10"
          aria-label={t('action.of', { name: code.name, action: t('action.edit') })}
          onClick={() => onEdit(code)}
        >
          {t('action.edit')}
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="max-md:h-10"
          disabled={visibility.isPending}
          aria-label={t('action.of', { name: code.name, action: toggleLabel })}
          onClick={() => void toggle(row)}
        >
          {toggleLabel}
        </Button>
      </div>
    );
  };

  return (
    <DataTable
      caption={t('list')}
      hideCaption
      columns={columnsOf(t, canEdit ? renderActions : null)}
      rows={codes && flattenCodes(codes)}
      rowKey={({ code }) => code.codeId}
      empty={<EmptyState message={t('empty')} />}
    />
  );
}
