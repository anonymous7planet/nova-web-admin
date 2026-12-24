/**
 * 모든 테스트 전에 실행되는 설정 (vite.config.ts 의 test.setupFiles)
 *
 * - jest-dom: `expect(el).toBeInTheDocument()` 같은 DOM 검사 함수 추가
 * - MSW: 가짜 API 서버를 켜고, 테스트마다 초기화한다
 * - 저장소·토큰·언어를 테스트마다 초기 상태로 되돌린다
 */
import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import i18n from '@/shared/i18n';
import { tokenStore } from '@/shared/auth/tokenStore';
import { eventBus } from '@/shared/lib/eventBus';
import { server } from './msw/server';

beforeAll(async () => {
  // 핸들러가 없는 요청은 오류로 처리한다 (실제 네트워크로 나가지 않게)
  server.listen({ onUnhandledFrame: 'error' });
  await i18n.changeLanguage('ko');
});

afterEach(async () => {
  cleanup();
  server.resetHandlers();
  tokenStore.clear();
  eventBus.clear();
  localStorage.clear();
  sessionStorage.clear();
  await i18n.changeLanguage('ko');
});

afterAll(() => server.close());

// jsdom 에 없는 브라우저 기능 보완
if (!window.matchMedia) {
  window.matchMedia = (query: string) =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    }) as MediaQueryList;
}

// 사진 미리보기 주소: 테스트 환경에서는 jsdom File 을 읽지 못하므로 파일 이름으로 가짜 주소를 만든다
URL.createObjectURL = (blob: Blob) => `blob:${(blob as File).name ?? 'file'}`;
URL.revokeObjectURL = () => {};

// jsdom 에는 <dialog> 의 showModal/close 가 없다 (Modal·DialogHost 가 쓴다).
// Esc 키도 흉내 낸다: 브라우저처럼 cancel 이벤트를 보내고, 막지 않았으면 닫는다.
if (!HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function (this: HTMLDialogElement) {
    this.open = false;
  };
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    const dialog = [...document.querySelectorAll('dialog')].findLast((el) => el.open);
    if (dialog && dialog.dispatchEvent(new Event('cancel', { cancelable: true }))) dialog.close();
  });
}
