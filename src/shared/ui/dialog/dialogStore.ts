/**
 * 경고창·확인창 상태 (zustand)
 *
 * React 밖(오류 처리 코드 등)에서도 `dialog.alert()` / `dialog.confirm()` 으로 창을 띄울 수 있다.
 * 화면에는 `<DialogHost />` 가 한 번만 있으면 된다 (`AppProviders` 에 이미 있다).
 *
 * @example
 * await dialog.alert({ message: '저장했습니다.' });
 * if (await dialog.confirm({ message: '삭제할까요?' })) { ... }
 */
import { create } from 'zustand';

export interface DialogOptions {
  title?: string;
  message: string;
  /** 작게 덧붙일 문구 (예: 문의 번호) */
  description?: string;
  confirmText?: string;
  cancelText?: string;
}

interface DialogRequest extends DialogOptions {
  id: number;
  type: 'alert' | 'confirm';
  resolve: (confirmed: boolean) => void;
}

interface DialogState {
  /** 열린 창 목록 (먼저 연 창부터 보여 준다) */
  queue: DialogRequest[];
  open: (type: DialogRequest['type'], options: DialogOptions) => Promise<boolean>;
  close: (id: number, confirmed: boolean) => void;
}

let nextId = 1;

export const useDialogStore = create<DialogState>((set, get) => ({
  queue: [],
  open: (type, options) =>
    new Promise<boolean>((resolve) => {
      set((state) => ({ queue: [...state.queue, { ...options, id: nextId++, type, resolve }] }));
    }),
  close: (id, confirmed) => {
    get()
      .queue.find((d) => d.id === id)
      ?.resolve(confirmed);
    set((state) => ({ queue: state.queue.filter((d) => d.id !== id) }));
  },
}));

export const dialog = {
  /** 확인 버튼만 있는 창. 닫히면 끝나는 Promise */
  alert: (options: DialogOptions) =>
    useDialogStore
      .getState()
      .open('alert', options)
      .then(() => {}),
  /** 확인·취소 창. 확인이면 true */
  confirm: (options: DialogOptions) => useDialogStore.getState().open('confirm', options),
  /** 열려 있는 창을 모두 취소로 닫는다 */
  closeAll: () => {
    const { queue, close } = useDialogStore.getState();
    queue.forEach(({ id }) => close(id, false));
  },
};
