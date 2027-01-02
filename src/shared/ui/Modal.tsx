/**
 * 내용을 자유롭게 넣는 팝업 (모달)
 *
 * 브라우저 표준 `<dialog>` 의 `showModal()` 을 쓴다. 그래서 아래가 자동으로 된다.
 * - 뒤 화면은 누를 수 없고, 키보드 포커스가 팝업 안에만 머문다
 * - 닫으면 포커스가 열기 전 위치로 돌아간다
 * - Esc 키로 닫힌다 (`onClose` 호출)
 *
 * 글자만 보여 주는 경고·확인 창은 `dialog.alert` / `dialog.confirm` 을 쓴다.
 *
 * @example
 * const [open, setOpen] = useState(false);
 * <Button onClick={() => setOpen(true)}>약관 보기</Button>
 * <Modal
 *   open={open}
 *   onClose={() => setOpen(false)}
 *   title="이용약관"
 *   footer={<Button onClick={() => setOpen(false)}>확인</Button>}
 * >
 *   <TermsText />
 * </Modal>
 */
import { useEffect, useId, useRef, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/shared/utils/cn';

export interface ModalProps {
  /** 열림 여부 (밖에서 관리) */
  open: boolean;
  /** 닫기 요청 (× 버튼, Esc, 바깥 누르기). 여기서 `open` 을 false 로 바꾼다 */
  onClose: () => void;
  /** 제목 (팝업 이름으로도 쓰인다) */
  title: ReactNode;
  children?: ReactNode;
  /** 아래 버튼 영역 */
  footer?: ReactNode;
  /** 너비: sm 24rem, md 32rem(기본), lg 48rem. 화면이 좁으면 화면 너비에 맞춘다 */
  size?: 'sm' | 'md' | 'lg';
  /** 바깥(어두운 부분)을 누르면 닫기 (기본 true). 입력 중인 폼이면 false 를 권장 */
  closeOnBackdrop?: boolean;
  /**
   * 휴대폰(768px 미만)에서 전체 화면으로 연다. 입력 칸이 여러 개이거나 목록이 긴 창에 쓴다.
   * 내용이 `form` 이면 그 마지막 줄(버튼)을 화면 아래에 붙인다.
   */
  fullOnPhone?: boolean;
  className?: string;
}

const FULL =
  'max-md:m-0 max-md:h-dvh max-md:max-h-none max-md:w-screen max-md:max-w-none max-md:rounded-none';

const FULL_BODY = [
  'max-md:flex max-md:flex-1 max-md:flex-col',
  // 버튼 줄이 바닥에 닿게 아래 여백은 버튼 줄이 갖는다
  'max-md:has-[>form]:pb-0 max-md:[&>form]:shrink-0 max-md:[&>form]:grow',
  'max-md:[&>form>:last-child]:sticky max-md:[&>form>:last-child]:bottom-0 max-md:[&>form>:last-child]:mt-auto',
  'max-md:[&>form>:last-child]:-mx-5 max-md:[&>form>:last-child]:border-t max-md:[&>form>:last-child]:border-border',
  'max-md:[&>form>:last-child]:bg-card max-md:[&>form>:last-child]:px-5 max-md:[&>form>:last-child]:py-3',
];

const SIZE = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-3xl' } as const;

export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
  size = 'md',
  closeOnBackdrop = true,
  fullOnPhone,
  className,
}: ModalProps) {
  const { t } = useTranslation();
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  // open 값에 맞춰 표준 dialog 를 열고 닫는다
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  return (
    // 바깥 누르기(onClick)는 마우스·터치용 보조 기능이다. 키보드 사용자는 Esc·× 버튼으로 닫는다.
    // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      className={cn(
        'm-auto max-h-[85vh] w-[calc(100vw-2rem)] flex-col rounded-xl bg-card p-0 shadow-xl backdrop:bg-black/40 open:flex',
        SIZE[size],
        fullOnPhone && FULL,
        className,
      )}
      // Esc: 브라우저가 바로 닫지 않게 막고, 열림 상태는 밖에서 바꾸게 한다
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      // 바깥(::backdrop)을 누르면 이벤트 대상이 dialog 자신이다
      onClick={(event) => {
        if (closeOnBackdrop && event.target === event.currentTarget) onClose();
      }}
    >
      {open && (
        <>
          <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
            <h2 id={titleId} className="text-lg font-semibold">
              {title}
            </h2>
            <button
              type="button"
              aria-label={t('button.close')}
              onClick={onClose}
              className="grid size-8 place-items-center rounded-md text-muted-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-primary"
            >
              <span aria-hidden="true" className="text-xl leading-none">
                ×
              </span>
            </button>
          </div>
          <div className={cn('overflow-y-auto px-5 py-4', fullOnPhone && FULL_BODY)}>
            {children}
          </div>
          {footer && (
            <div className="flex justify-end gap-2 border-t border-border px-5 py-3">{footer}</div>
          )}
        </>
      )}
    </dialog>
  );
}
