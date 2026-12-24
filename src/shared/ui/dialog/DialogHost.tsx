/**
 * 경고창·확인창을 그리는 컴포넌트. 앱에 한 번만 둔다 (`AppProviders`).
 *
 * 브라우저 표준 `<dialog>` 요소를 써서 포커스 이동·ESC 닫기·배경 차단이 기본으로 된다.
 */
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/ui/Button';
import { useDialogStore } from './dialogStore';

export function DialogHost() {
  const { t } = useTranslation();
  const current = useDialogStore((s) => s.queue[0]);
  const close = useDialogStore((s) => s.close);
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (current && !el.open) el.showModal?.();
    if (!current && el.open) el.close?.();
  }, [current]);

  if (!current) return <dialog ref={ref} hidden />;

  return (
    <dialog
      ref={ref}
      aria-labelledby="nova-dialog-title"
      className="m-auto w-[min(90vw,24rem)] rounded-lg bg-card p-6 shadow-xl backdrop:bg-black/40"
      // ESC 키는 '취소'로 처리한다
      onCancel={(e) => {
        e.preventDefault();
        close(current.id, false);
      }}
    >
      {current.title && (
        <h2 id="nova-dialog-title" className="mb-2 text-lg font-semibold">
          {current.title}
        </h2>
      )}
      <p className="whitespace-pre-line text-foreground">{current.message}</p>
      {current.description && (
        <p className="mt-2 text-xs text-muted-foreground">{current.description}</p>
      )}
      <div className="mt-6 flex justify-end gap-2">
        {current.type === 'confirm' && (
          <Button variant="outline" onClick={() => close(current.id, false)}>
            {current.cancelText ?? t('button.cancel')}
          </Button>
        )}
        <Button autoFocus onClick={() => close(current.id, true)}>
          {current.confirmText ?? t('button.confirm')}
        </Button>
      </div>
    </dialog>
  );
}
