import { useEffect, useId, useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'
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
   * Highest step the user has reached (inclusive).
   * Defaults to `currentStep`.
   */
  completedThrough?: number
  onStepClick?: (index: number) => void
  className?: string
}

/**
 * Vertical multi-step wizard navigation (Create Job design).
 * - Active: square navy fill (no radius), white badge, caret past rail border
 * - Default: light badge + full-width bottom rule
 * - Completed: green check
 *
 * Note: parent rail should not use overflow that clips the caret
 * (see CreateJobPage). Prefer vertical scroll only when needed with scrollbar-none.
 */
export function StepsWizard({
  steps,
  currentStep,
  completedThrough = currentStep,
  onStepClick,
  className,
}: StepsWizardProps) {
  const listId = useId()
  const [expanded, setExpanded] = useState(false)

  useEffect(() => {
    setExpanded(false)
  }, [currentStep])

  return (
    <nav
      aria-label="Wizard steps"
      className={cn('w-full min-w-0', className)}
    >
      {/* Phones: one summary row, so the form starts near the top */}
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls={listId}
        onClick={() => setExpanded((current) => !current)}
        className="flex w-full items-center justify-between gap-3 rounded-md bg-[var(--sx-neutral-900)] px-3.5 py-2.5 text-left text-[13px] text-white sm:hidden"
      >
        <span className="min-w-0 truncate">
          Step {currentStep + 1} of {steps.length}
          <span className="font-semibold"> · {steps[currentStep]?.label}</span>
        </span>
        <ChevronDown
          className={cn(
            'size-4 shrink-0 transition-transform',
            expanded && 'rotate-180',
          )}
          aria-hidden="true"
        />
      </button>
      <ol
        id={listId}
        className={cn(
          'w-full min-w-0 flex-col sm:flex',
          expanded ? 'flex' : 'hidden',
        )}
      >
        {steps.map((step, index) => {
          const isActive = index === currentStep
          const showCompleted = index < currentStep
          const isClickable =
            Boolean(onStepClick) && (showCompleted || index <= completedThrough)
          const stepNumber = String(index + 1).padStart(2, '0')
          const isLast = index === steps.length - 1

          return (
            <li
              key={step.id}
              className={cn(
                'relative min-w-0',
                !isActive && !isLast && 'border-b border-[var(--sx-neutral-200)]',
              )}
            >
              <button
                type="button"
                disabled={!isClickable}
                onClick={() => onStepClick?.(index)}
                aria-current={isActive ? 'step' : undefined}
                className={cn(
                  'relative flex w-full min-w-0 items-center gap-2.5 py-3 pl-3 pr-2.5 text-left sm:pl-3.5',
                  isActive && 'bg-[var(--sx-neutral-900)] text-white',
                  !isActive && 'bg-white text-[var(--sx-neutral-600)]',
                  !isActive && isClickable && 'hover:bg-[var(--sx-neutral-50)]',
                  !isClickable && !isActive && 'cursor-default',
                )}
              >
                {isActive ? (
                  <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-white text-[11px] font-semibold leading-none text-[var(--sx-neutral-900)]">
                    {stepNumber}
                  </span>
                ) : showCompleted ? (
                  <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-[var(--sx-success-500)] text-white">
                    <Check className="size-3.5" strokeWidth={2.5} aria-hidden="true" />
                  </span>
                ) : (
                  <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-[var(--sx-neutral-100)] text-[11px] font-semibold leading-none text-[var(--sx-neutral-600)]">
                    {stepNumber}
                  </span>
                )}

                <span
                  className={cn(
                    'min-w-0 truncate text-[13px] leading-none',
                    isActive && 'font-semibold text-white',
                    !isActive && showCompleted && 'font-medium text-[var(--sx-success-500)]',
                    !isActive && !showCompleted && 'font-medium text-[var(--sx-neutral-600)]',
                  )}
                >
                  {step.label}
                </span>

                {/*
                  Caret is positioned on the right edge and shifted fully past
                  the rail border (parent aside must allow overflow).
                */}
                {isActive ? (
                  <span
                    className="pointer-events-none absolute top-1/2 right-0 z-30 size-0 translate-x-full -translate-y-1/2 border-y-[7px] border-l-[8px] border-y-transparent border-l-[var(--sx-neutral-900)]"
                    aria-hidden="true"
                  />
                ) : null}
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
