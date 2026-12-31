import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '../../lib/cn'

/**
 * SparXs style guide buttons.
 * - primary: the one main action (orange), one per view
 * - secondary: a strong second action (black)
 * - outline: cancel, back, less important actions
 * - ghost: text only (clear, reset, show more)
 * - danger: actions that cannot be undone, inside a modal
 */
type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'outline' | 'danger'
type ButtonSize = 'sm' | 'md' | 'lg'

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant
  size?: ButtonSize
  fullWidth?: boolean
  children: ReactNode
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-[var(--sx-action)] text-white hover:bg-[var(--sx-action-hover)] active:bg-[var(--sx-action-pressed)]',
  secondary:
    'bg-[var(--sx-action-secondary)] text-white hover:bg-[var(--sx-neutral-700)] active:bg-[var(--sx-neutral-600)]',
  outline:
    'border border-[var(--sx-border-control)] bg-white text-[var(--sx-neutral-900)] hover:border-[var(--sx-neutral-900)] hover:bg-[var(--sx-bg-menu)] active:bg-[var(--sx-sand)]',
  ghost:
    'bg-transparent text-[var(--sx-text-brand)] hover:bg-[var(--sx-bg-selected)] active:bg-[var(--sx-primary-100)]',
  danger:
    'bg-[var(--sx-action-danger)] text-white hover:bg-[var(--sx-action-danger-hover)] active:bg-[var(--sx-action-danger-hover)]',
}

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-9 px-3.5 gap-2',
  md: 'h-11 px-5 gap-2',
  lg: 'h-[3.25rem] px-6 gap-2',
}

export function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className,
  type = 'button',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex items-center justify-center rounded-lg text-[15px] font-semibold leading-5',
        'focus-visible:outline-none focus-visible:shadow-[var(--sx-focus-ring)]',
        'disabled:pointer-events-none disabled:border-transparent disabled:bg-[var(--sx-action-disabled)] disabled:text-[var(--sx-neutral-500)]',
        variant === 'ghost' && 'disabled:bg-transparent',
        variantClasses[variant],
        sizeClasses[size],
        fullWidth && 'w-full',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}
