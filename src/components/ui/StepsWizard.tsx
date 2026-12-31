import { Check, Lock } from 'lucide-react'
import { cn } from '../../lib/cn'

export type WizardStep = {
  id: string
  label: string
}

export type StepsWizardProps = {
  steps: WizardStep[]
  /** Zero-based index of the active (current) step */
  currentStep: number
  /**
   * Furthest step that can be opened (inclusive). Steps after it are locked.
   * Defaults to `currentStep`.
   */
  completedThrough?: number
  /**
   * Whether a step is complete. Defaults to every step before
   * `max(currentStep, completedThrough)`.
   */
  isStepComplete?: (index: number) => boolean
  /** Editing a published item: no step is locked. */
  allStepsOpen?: boolean
  onStepClick?: (index: number) => void
  className?: string
}

type StepState = 'current' | 'ready' | 'complete' | 'locked'

const pad = (n: number) => String(n).padStart(2, '0')

/**
 * Inner navigation (SparXs guide): the step rail on the left of a wizard.
 * - You are here: black row, white text, arrow pointing at the content
 * - Ready: number in a black outline, "Ready to open"
 * - Complete: black check, can be opened again
 * - Locked: grey row with a lock, says which step to finish first
 * A step opens when every step before it is complete.
 *
 * Desktop (lg): 256px rail, 56px rows. Below lg: one row above the
 * content where only the current step shows its name.
 *
 * The parent aside must not clip horizontally, or the arrow is cut off.
 */
export function StepsWizard({
  steps,
  currentStep,
  completedThrough = currentStep,
  isStepComplete,
  allStepsOpen = false,
  onStepClick,
  className,
}: StepsWizardProps) {
  const reached = Math.max(currentStep, completedThrough)
  const complete = (index: number) =>
    isStepComplete ? isStepComplete(index) : index < reached

  const items = steps.map((step, index) => {
    const isComplete = complete(index)
    const isCurrent = index === currentStep
    const locked = !allStepsOpen && !isCurrent && !isComplete && index > completedThrough
    const state: StepState = isCurrent
      ? 'current'
      : locked
        ? 'locked'
        : isComplete
          ? 'complete'
          : 'ready'
    const blocker = steps.find((_, i) => i < index && !complete(i)) ?? steps[completedThrough]
    const sublabel =
      state === 'current'
        ? isComplete
          ? 'You are here · complete'
          : 'You are here'
        : state === 'complete'
          ? 'Complete'
          : state === 'ready'
            ? 'Ready to open'
            : `Complete ${blocker?.label ?? 'the step before'} first`
    const clickable = Boolean(onStepClick) && state !== 'locked'
    return { step, index, state, isComplete, sublabel, clickable }
  })

  const marker = (state: StepState, isComplete: boolean, index: number) => {
    const base = 'inline-flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold leading-none tabular-nums'
    if (state === 'current') {
      return <span className={cn(base, 'bg-white text-[var(--sx-neutral-900)]')}>{pad(index + 1)}</span>
    }
    if (state === 'locked') {
      return (
        <span className={cn(base, 'border border-[var(--sx-border-control)] bg-white text-[var(--sx-text-disabled)]')}>
          <Lock className="size-3.5" strokeWidth={2} aria-hidden="true" />
        </span>
      )
    }
    if (isComplete) {
      return (
        <span className={cn(base, 'bg-[var(--sx-neutral-900)] text-white')}>
          <Check className="size-3.5" strokeWidth={2.5} aria-hidden="true" />
        </span>
      )
    }
    return (
      <span className={cn(base, 'border-[1.5px] border-[var(--sx-neutral-900)] bg-white text-[var(--sx-neutral-900)]')}>
        {pad(index + 1)}
      </span>
    )
  }

  const current = items[currentStep]

  return (
    <nav aria-label="Steps" className={cn('w-full min-w-0', className)}>
      {/* Desktop rail */}
      <ol className="hidden w-full min-w-0 flex-col lg:flex">
        {items.map(({ step, index, state, isComplete, sublabel, clickable }) => (
          <li key={step.id} className="relative min-w-0 border-b border-[var(--sx-border)]">
            <button
              type="button"
              disabled={!clickable}
              aria-disabled={state === 'locked' || undefined}
              onClick={() => onStepClick?.(index)}
              aria-current={state === 'current' ? 'step' : undefined}
              className={cn(
                'relative flex h-14 w-full min-w-0 items-center gap-3 px-4 text-left transition-colors duration-[var(--sx-time-fast)]',
                'focus-visible:z-10 focus-visible:outline-none focus-visible:shadow-[inset_0_0_0_2px_var(--sx-border-focus),var(--sx-focus-ring)]',
                state === 'current' && 'bg-[var(--sx-neutral-900)] text-white',
                state === 'locked' && 'cursor-not-allowed bg-[var(--sx-bg-surface)]',
                (state === 'ready' || state === 'complete') && 'bg-white',
                clickable && state !== 'current' && 'hover:bg-[var(--sx-bg-surface)]',
                !clickable && state !== 'locked' && 'cursor-default',
              )}
            >
              {marker(state, isComplete, index)}
              <span className="flex min-w-0 flex-col">
                <span
                  className={cn(
                    'truncate text-sm font-semibold leading-5',
                    state === 'current' && 'text-white',
                    state === 'locked' && 'text-[var(--sx-text-disabled)]',
                    (state === 'ready' || state === 'complete') && 'text-[var(--sx-neutral-900)]',
                  )}
                >
                  {step.label}
                </span>
                <span
                  className={cn(
                    'truncate text-xs leading-4',
                    state === 'current' && 'text-white/75',
                    state === 'ready' && 'font-medium text-[var(--sx-text-brand)]',
                    state === 'complete' && 'text-[var(--sx-text-secondary)]',
                    state === 'locked' && 'text-[var(--sx-text-disabled)]',
                  )}
                >
                  {sublabel}
                </span>
              </span>
              {state === 'current' ? (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 -right-px z-30 size-0 translate-x-full -translate-y-1/2 border-y-[8px] border-l-[8px] border-y-transparent border-l-[var(--sx-neutral-900)]"
                />
              ) : null}
            </button>
          </li>
        ))}
      </ol>

      {/* Phones and tablets: one row, only the current step is named */}
      <ol className="flex h-14 w-full min-w-0 items-center gap-1 overflow-x-auto [scrollbar-width:none] lg:hidden [&::-webkit-scrollbar]:hidden">
        {items.map(({ step, index, state, isComplete, sublabel, clickable }) => (
          <li key={step.id} className="flex shrink-0 items-center gap-1">
            {index > 0 ? (
              <span aria-hidden="true" className="h-px w-3 shrink-0 bg-[var(--sx-border-control)]" />
            ) : null}
            <button
              type="button"
              disabled={!clickable}
              aria-disabled={state === 'locked' || undefined}
              onClick={() => onStepClick?.(index)}
              aria-current={state === 'current' ? 'step' : undefined}
              aria-label={`${pad(index + 1)} ${step.label}, ${sublabel}`}
              className={cn(
                'flex h-10 shrink-0 items-center gap-2 rounded-full transition-colors duration-[var(--sx-time-fast)]',
                'focus-visible:outline-none focus-visible:shadow-[var(--sx-focus-ring)]',
                state === 'current'
                  ? 'bg-[var(--sx-neutral-900)] pr-4 pl-1.5 text-white'
                  : 'p-1.5',
                state === 'locked' && 'cursor-not-allowed',
                clickable && state !== 'current' && 'hover:bg-[var(--sx-bg-surface)]',
              )}
            >
              {marker(state, isComplete, index)}
              {state === 'current' ? (
                <span className="text-sm font-semibold whitespace-nowrap">{step.label}</span>
              ) : null}
            </button>
          </li>
        ))}
      </ol>
      {current ? (
        <p className="sr-only lg:hidden" aria-live="polite">
          Step {currentStep + 1} of {steps.length}: {current.step.label}
        </p>
      ) : null}
    </nav>
  )
}
