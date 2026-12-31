import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { ArrowRight, Gift, Sparkles, X } from 'lucide-react'
import { cn } from '../../lib/cn'
import { Button } from './Button'

export type WelcomeCreditsModalProps = {
  open: boolean
  credits: number
  onClose: () => void
  onStartHiring: () => void
  onShowCosts: () => void
}

/** First sign-in of a new workspace: shows the free credits and a Start hiring CTA. */
export function WelcomeCreditsModal({
  open,
  credits,
  onClose,
  onStartHiring,
  onShowCosts,
}: WelcomeCreditsModalProps) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (!open) {
      setVisible(false)
      return
    }
    const frame = window.requestAnimationFrame(() => setVisible(true))
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.cancelAnimationFrame(frame)
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  if (!open || typeof document === 'undefined') return null

  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-4">
      <button
        type="button"
        aria-label="Close welcome"
        className={cn(
          'absolute inset-0 bg-[var(--sx-overlay-scrim)] transition-opacity duration-[var(--sx-time-modal)]',
          visible ? 'opacity-100' : 'opacity-0',
        )}
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="welcome-credits-title"
        className={cn(
          'relative z-10 w-full max-w-[38rem] overflow-hidden rounded-t-2xl bg-white shadow-[var(--sx-shadow-modal)] transition-[opacity,translate] duration-[var(--sx-time-modal)] sm:rounded-2xl',
          visible ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0',
        )}
      >
        <header className="flex items-center justify-between gap-4 bg-[var(--sx-action)] px-6 py-4 text-white">
          <h2 id="welcome-credits-title" className="text-lg font-bold">
            Welcome to SparXs!
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="-mr-2 inline-flex size-9 items-center justify-center rounded-lg text-white transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <X className="size-5" strokeWidth={2} aria-hidden="true" />
          </button>
        </header>

        <div className="flex flex-col items-center px-6 pb-6 pt-5 text-center sm:px-10">
          <span className="flex size-16 items-center justify-center rounded-full bg-[var(--sx-primary-100)] text-[var(--sx-text-brand)]">
            <Gift className="size-7" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <p className="mt-4 text-4xl font-bold leading-none text-[var(--sx-neutral-900)]">{credits}</p>
          <p className="mt-2 text-sm text-[var(--sx-neutral-600)]">
            {credits} credits are on us — no card needed.
          </p>

          <div className="mt-5 w-full rounded-xl border border-[var(--sx-border)] bg-[var(--sx-bg-menu,#FBF8F2)] p-4 text-left">
            <p className="flex items-center gap-2 text-sm font-bold text-[var(--sx-neutral-900)]">
              <Sparkles className="size-4 text-[var(--sx-text-brand)]" strokeWidth={1.75} aria-hidden="true" />
              What your credits can do
            </p>
            <button
              type="button"
              onClick={onShowCosts}
              className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-[var(--sx-text-brand)] hover:underline"
            >
              What each action costs
              <ArrowRight className="size-3.5" strokeWidth={2} aria-hidden="true" />
            </button>
          </div>

          <p className="mt-5 text-sm leading-relaxed text-[var(--sx-neutral-600)]">
            When they run out, we’ll ask you to add a card so nothing stops. You only pay for what you use.
          </p>

          <Button autoFocus type="button" className="mt-5" onClick={onStartHiring}>
            Start hiring
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
