import { useCallback, useEffect, useState } from 'react';
import { unsavedChanges } from '@/shared/lib/unsavedChanges';

/**
 * 폼에 저장하지 않은 입력이 있음을 알린다. 다른 화면으로 가거나 새로고침·탭 닫기를 하면 확인을 받는다.
 *
 * 돌려받은 함수는 저장에 성공한 뒤, 화면을 옮기기 직전에 부른다. (부르지 않으면 저장했는데도 묻는다)
 *
 * @example
 * const allowLeave = useUnsavedChanges(isDirty);
 * await save(values);
 * allowLeave();
 * void navigate('/notices');
 */
export function useUnsavedChanges(isDirty: boolean): () => void {
  // 이 폼을 가리키는 값 (내용은 없다)
  const [form] = useState(() => ({}));

  useEffect(() => {
    if (!isDirty) return;
    // 새로고침·탭 닫기: 브라우저 기본 확인창을 띄운다
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      if (unsavedChanges.exists()) event.preventDefault();
    };
    unsavedChanges.add(form);
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => {
      unsavedChanges.remove(form);
      window.removeEventListener('beforeunload', onBeforeUnload);
    };
  }, [form, isDirty]);

  return useCallback(() => unsavedChanges.remove(form), [form]);
}
