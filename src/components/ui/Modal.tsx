import type { ReactNode } from 'react'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { cn } from '../../lib/cn'

const MODAL_ANIMATION_MS = 200 // --sx-time-modal

export type ModalProps = {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  className?: string
  contentClassName?: string
  /** Overlay z-index class. Defaults to `z-50`. */
  zClassName?: string
}

export function Modal({
  open,
  onClose,
  title,
  children,
  className,
  contentClassName,
  zClassName = 'z-50',
}: ModalProps) {
  // Stay mounted briefly after closing so the exit animation can play
  const [mounted, setMounted] = useState(open)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (open) {
      setMounted(true)
      const frame = window.requestAnimationFrame(() => setVisible(true))
      return () => window.cancelAnimationFrame(frame)
    }
    setVisible(false)
    const timer = window.setTimeout(() => setMounted(false), MODAL_ANIMATION_MS)
    return () => window.clearTimeout(timer)
  }, [open])

  useEffect(() => {
    if (!open) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && !event.defaultPrevented) {
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [open, onClose])

  if (!mounted || typeof document === 'undefined') {
    return null
  }

  return createPortal(
    <div
      className={cn(
        'fixed inset-0 flex items-end justify-center sm:items-center sm:p-4',
        zClassName,
      )}
    >
      <button
        type="button"
        aria-label="Close dialog backdrop"
        className={cn(
          'absolute inset-0 bg-[var(--sx-overlay-scrim)] transition-opacity duration-[var(--sx-time-modal)] ease-[var(--sx-curve)]',
          visible ? 'opacity-100' : 'opacity-0',
        )}
        onClick={onClose}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        className={cn(
          'relative z-10 flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-t-2xl bg-white shadow-[var(--sx-shadow-modal)] sm:rounded-2xl',
          'transition-[opacity,translate] duration-[var(--sx-time-modal)] ease-[var(--sx-curve)]',
          visible ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0',
          className,
        )}
      >
        <header className="flex shrink-0 items-start justify-between gap-4 px-6 pt-6 pb-1">
          <h2 id="modal-title" className="text-xl font-semibold leading-7 text-[var(--sx-neutral-900)]">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="-mr-2 -mt-1.5 inline-flex size-10 shrink-0 items-center justify-center rounded-lg text-[var(--sx-neutral-900)] transition-colors hover:bg-[var(--sx-bg-hover)] focus-visible:outline-none focus-visible:shadow-[var(--sx-focus-ring)]"
          >
            <X className="size-5" strokeWidth={2} aria-hidden="true" />
          </button>
        </header>

        <div className={cn('min-h-0 overflow-y-auto px-6 pt-3 pb-6', contentClassName)}>{children}</div>
      </div>
    </div>,
    document.body,
  )
}
