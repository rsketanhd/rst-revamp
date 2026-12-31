import type { CSSProperties, ReactNode } from 'react'
import { useEffect, useId, useState } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { cn } from '../../lib/cn'

/**
 * Shared app side panel (slides in from the right).
 * Reuse for Filter & Sort, forms, and other drawers — keep UI the same; only override width when needed.
 */
export type SidePanelProps = {
  open: boolean
  onClose: () => void
  title: string
  /** Badge or tag shown right after the title */
  titleAside?: ReactNode
  children: ReactNode
  footer?: ReactNode
  /** Extra classes on the panel shell */
  className?: string
  /**
   * Tailwind width classes. Prefer this for per-screen sizing.
   * Default: slightly wide drawer used by most screens.
   */
  widthClassName?: string
  /**
   * Optional fixed width (px number or any CSS length, e.g. `"28rem"`).
   * Applied as `style.width` and wins over the default max-width when set.
   */
  width?: number | string
  /** Classes for the header (default brand navy) */
  headerClassName?: string
  /** Classes for the title text (default white for navy header) */
  titleClassName?: string
  /** Classes for the close button */
  closeButtonClassName?: string
  /** Optional controls rendered before the close button (e.g. Help) */
  headerActions?: ReactNode
  /** Classes for the scrollable body */
  bodyClassName?: string
  /** Classes for the footer row */
  footerClassName?: string
}

const DEFAULT_WIDTH_CLASS = 'w-full max-w-[32rem]'
/** Keep open + close the same length so both feel smooth. */
const ANIMATION_MS = 250 // --sx-time-panel

export function SidePanel({
  open,
  onClose,
  title,
  titleAside,
  children,
  footer,
  className,
  widthClassName = DEFAULT_WIDTH_CLASS,
  width,
  headerClassName,
  titleClassName,
  closeButtonClassName,
  headerActions,
  bodyClassName,
  footerClassName,
}: SidePanelProps) {
  const titleId = useId()
  const [mounted, setMounted] = useState(open)
  const [entered, setEntered] = useState(false)

  useEffect(() => {
    if (open) {
      setMounted(true)
      // Start off-screen, then animate in only after the closed state has painted
      // (double-rAF alone can skip the first frame and make open feel instant).
      setEntered(false)
      let enterFrame = 0
      const startFrame = window.requestAnimationFrame(() => {
        enterFrame = window.requestAnimationFrame(() => {
          setEntered(true)
        })
      })
      return () => {
        window.cancelAnimationFrame(startFrame)
        window.cancelAnimationFrame(enterFrame)
      }
    }

    setEntered(false)
    const timer = window.setTimeout(() => setMounted(false), ANIMATION_MS)
    return () => window.clearTimeout(timer)
  }, [open])

  useEffect(() => {
    if (!mounted) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    function handleKeyDown(event: KeyboardEvent) {
      // An open list inside the panel handles the first Escape itself
      if (event.key === 'Escape' && !event.defaultPrevented) onClose()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [mounted, onClose])

  if (!mounted || typeof document === 'undefined') {
    return null
  }

  const panelStyle: CSSProperties = {
    transitionDuration: `${ANIMATION_MS}ms`,
    ...(width === undefined
      ? {}
      : { width: typeof width === 'number' ? `${width}px` : width }),
  }

  return createPortal(
    <div className="fixed inset-0 z-50 flex justify-end" role="presentation">
      <button
        type="button"
        aria-label="Close panel backdrop"
        style={{ transitionDuration: `${ANIMATION_MS}ms` }}
        className={cn(
          'absolute inset-0 bg-[var(--sx-overlay-scrim)] transition-opacity ease-[var(--sx-curve)]',
          entered ? 'opacity-100' : 'opacity-0',
        )}
        onClick={onClose}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        style={panelStyle}
        className={cn(
          'relative z-10 flex h-full max-h-full flex-col bg-white shadow-[var(--sx-shadow-side-panel)]',
          'transition-transform ease-[var(--sx-curve)] will-change-transform',
          entered ? 'translate-x-0' : 'translate-x-full',
          width ? 'max-w-full' : widthClassName,
          className,
        )}
      >
        <header
          className={cn(
            'flex h-14 shrink-0 items-center justify-between pl-4 pr-2 sm:pl-6 sm:pr-3',
            headerClassName ?? 'bg-[var(--sx-neutral-900)]',
          )}
        >
          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            <h2
              id={titleId}
              className={cn(
                'min-w-0 truncate text-base font-semibold leading-6',
                titleClassName ?? 'text-white',
              )}
            >
              {title}
            </h2>
            {titleAside}
          </div>
          <div className="flex shrink-0 items-center gap-0.5">
            {headerActions}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className={cn(
                'inline-flex size-10 items-center justify-center rounded-lg transition-colors focus-visible:outline-none focus-visible:shadow-[var(--sx-focus-ring)]',
                closeButtonClassName ??
                  'text-white hover:bg-white/10',
              )}
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          </div>
        </header>

        <div
          className={cn(
            'min-h-0 flex-1 overflow-y-auto p-4 sm:p-6',
            bodyClassName,
          )}
        >
          {children}
        </div>

        {footer ? (
          <footer
            className={cn(
              'flex shrink-0 gap-3 border-t border-[var(--sx-border)] bg-white px-4 py-3 sm:px-6 sm:py-4',
              footerClassName ?? 'justify-end',
            )}
          >
            {footer}
          </footer>
        ) : null}
      </aside>
    </div>,
    document.body,
  )
}
