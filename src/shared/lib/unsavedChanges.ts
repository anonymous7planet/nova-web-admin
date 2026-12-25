/**
 * 저장하지 않은 입력이 있는지 기억하는 곳
 *
 * 폼은 `useUnsavedChanges` 로 알리고, 화면 이동(`UnsavedChangesGuard`)·팝업 닫기·로그아웃은
 * `confirmLeave` 로 확인을 받는다.
 */
import i18n from '@/shared/i18n';
import { dialog } from '@/shared/ui/dialog/dialogStore';

/** 입력이 바뀐 폼들 */
const dirtyForms = new Set<object>();
let pending: Promise<boolean> | null = null;

export const unsavedChanges = {
  add: (form: object) => void dirtyForms.add(form),
  remove: (form: object) => void dirtyForms.delete(form),
  exists: () => dirtyForms.size > 0,
};

/**
 * 저장하지 않은 입력이 있으면 떠나도 되는지 묻는다. 없으면 묻지 않고 true.
 * 이미 묻고 있으면 창을 더 띄우지 않고 그 답을 함께 쓴다.
 *
 * @example if (await confirmLeave()) close();
 */
export async function confirmLeave(): Promise<boolean> {
  if (!unsavedChanges.exists()) return true;
  pending ??= dialog
    .confirm({
      title: i18n.t('unsaved.title'),
      message: i18n.t('unsaved.message'),
      confirmText: i18n.t('unsaved.leave'),
      cancelText: i18n.t('unsaved.stay'),
    })
    .finally(() => {
      pending = null;
    });
  return pending;
}
