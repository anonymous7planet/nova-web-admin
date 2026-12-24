import { toast } from 'sonner';
import { eventBus } from '@/shared/lib/eventBus';
import { useDialogStore } from '@/shared/ui/dialog/dialogStore';
import { handleApiError } from './errorHandler';
import { NovaApiError } from './NovaApiError';
import type { DisplayType } from './types';

vi.mock('sonner', () => ({ toast: { error: vi.fn() } }));

function apiError(displayType: DisplayType, code = 'SYSTEM-400-01') {
  return new NovaApiError({
    status: 400,
    error: { code, message: '오류 문구', displayType, violations: [] },
    traceId: 'abc',
  });
}

describe('handleApiError: displayType 대로 보여 준다', () => {
  beforeEach(() => {
    vi.mocked(toast.error).mockClear();
    useDialogStore.setState({ queue: [] });
  });

  it('TOAST → 토스트 (문의 번호 포함)', () => {
    handleApiError(apiError('TOAST'));
    expect(toast.error).toHaveBeenCalledWith('오류 문구', { description: '문의 번호: abc' });
  });

  it('ALERT → 경고창', () => {
    handleApiError(apiError('ALERT'));
    expect(useDialogStore.getState().queue[0]).toMatchObject({
      type: 'alert',
      message: '오류 문구',
    });
  });

  it('PAGE → error:page 이벤트', () => {
    const onPage = vi.fn();
    eventBus.on('error:page', onPage);
    handleApiError(apiError('PAGE', 'SYSTEM-500-01'));
    expect(onPage).toHaveBeenCalledWith({
      code: 'SYSTEM-500-01',
      message: '오류 문구',
      traceId: 'abc',
    });
  });

  it('NONE → 화면에 보이지 않음', () => {
    handleApiError(apiError('NONE'));
    expect(toast.error).not.toHaveBeenCalled();
    expect(useDialogStore.getState().queue).toHaveLength(0);
  });
});
