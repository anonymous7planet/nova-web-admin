/**
 * 켜기/끄기 스위치. 설정 화면처럼 바로 적용되는 on/off 값에 쓴다.
 * (폼에서 "동의합니다"처럼 제출할 값이면 Checkbox를 쓴다)
 *
 * 화면 읽기 프로그램이 "스위치, 켜짐"으로 읽도록 `role="switch"`와 `aria-checked`를 쓴다.
 *
 * @example
 * <Switch
 *   label={t('settings.notification.enabled')}
 *   description={t('settings.notification.enabledDesc')}
 *   checked={enabled}
 *   onCheckedChange={setEnabled}
 * />
 */
import { useId, type ReactNode } from 'react';
import { cn } from '@/shared/utils/cn';

export interface SwitchProps {
  /** 스위치 왼쪽에 보여 줄 이름 */
  label: ReactNode;
  /** 이름 아래 작은 설명 */
  description?: ReactNode;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
  className?: string;
}

export function Switch({
  label,
  description,
  checked,
  onCheckedChange,
  disabled,
  className,
}: SwitchProps) {
  const id = useId();
  const descriptionId = description ? `${id}-desc` : undefined;

  return (
    <div
      className={cn(
        'flex min-h-12 items-center justify-between gap-4',
        disabled && 'opacity-50',
        className,
      )}
    >
      <div className="min-w-0">
        <label id={`${id}-label`} htmlFor={id} className="block cursor-pointer text-base">
          {label}
        </label>
        {description && (
          <p id={descriptionId} className="text-sm text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={`${id}-label`}
        aria-describedby={descriptionId}
        disabled={disabled}
        onClick={() => onCheckedChange(!checked)}
        className={cn(
          'relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed',
          checked ? 'bg-primary' : 'bg-input',
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            'inline-block size-5 rounded-full bg-card shadow transition-transform',
            checked ? 'translate-x-6' : 'translate-x-1',
          )}
        />
      </button>
    </div>
  );
}
