import {
  useCallback,
  useId,
  useRef,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import { cn } from '../../lib/cn'

export type PercentSliderTone = 'success' | 'danger'

export type PercentSliderProps = {
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  step?: number
  disabled?: boolean
  className?: string
  /** Accessible name */
  'aria-label'?: string
  /** Green for general criteria; red for penalty criteria. */
  tone?: PercentSliderTone
}

// Style guide slider: orange fill, white thumb with an orange ring, value shown above.
const BRAND_TONE = {
  fill: 'bg-[var(--sx-action)]',
  tip: 'bg-[var(--sx-neutral-900)]',
  caret: 'border-t-[var(--sx-neutral-900)]',
  thumb: 'bg-white border-2 border-[var(--sx-action)]',
  focus: 'focus-visible:shadow-[var(--sx-focus-ring)]',
  shadow: 'shadow-[0_1px_3px_rgba(22,22,22,0.2)]',
}
const TONE_STYLES: Record<
  PercentSliderTone,
  { fill: string; tip: string; caret: string; thumb: string; focus: string; shadow: string }
> = {
  success: BRAND_TONE,
  danger: BRAND_TONE,
}

/**
 * Single-thumb percent slider with fill, solid thumb,
 * and tooltip + caret above the handle (Job Analyzer).
 */
export function PercentSlider({
  value,
  onChange,
  min = 0,
  max = 100,
  step = 5,
  disabled = false,
  className,
  'aria-label': ariaLabel = 'Weight',
  tone = 'success',
}: PercentSliderProps) {
  const toneClass = TONE_STYLES[tone]
  const id = useId()
  const trackRef = useRef<HTMLDivElement>(null)

  const clamp = useCallback(
    (n: number) => Math.min(max, Math.max(min, n)),
    [min, max],
  )

  const snap = useCallback(
    (n: number) => {
      const raw = Math.round((n - min) / step) * step + min
      return clamp(raw)
    },
    [clamp, min, step],
  )

  const pct = ((value - min) / (max - min)) * 100

  function valueFromClientX(clientX: number) {
    const track = trackRef.current
    if (!track) return min
    const rect = track.getBoundingClientRect()
    const ratio = (clientX - rect.left) / rect.width
    return snap(min + ratio * (max - min))
  }

  function startDrag(event: ReactPointerEvent) {
    if (disabled) return
    event.preventDefault()
    const target = event.currentTarget
    target.setPointerCapture(event.pointerId)

    function onMove(moveEvent: PointerEvent) {
      onChange(valueFromClientX(moveEvent.clientX))
    }

    function onUp(upEvent: PointerEvent) {
      target.releasePointerCapture(upEvent.pointerId)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
    }

    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
  }

  function onKey(event: KeyboardEvent<HTMLButtonElement>) {
    if (disabled) return
    const delta =
      event.key === 'ArrowRight' || event.key === 'ArrowUp'
        ? step
        : event.key === 'ArrowLeft' || event.key === 'ArrowDown'
          ? -step
          : 0
    if (!delta) return
    event.preventDefault()
    onChange(clamp(value + delta))
  }

  function onTrackPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (disabled) return
    onChange(valueFromClientX(event.clientX))
  }

  return (
    <div
      className={cn(
        'relative w-full min-w-[9rem] max-w-[14rem] pt-7',
        className,
      )}
    >
      <div
        ref={trackRef}
        className={cn(
          'relative h-6 touch-none select-none',
          disabled && 'pointer-events-none opacity-50',
        )}
        onPointerDown={onTrackPointerDown}
      >
        {/* Track */}
        <div className="absolute left-0 right-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-[var(--sx-sand)]" />
        <div
          className={cn(
            'absolute left-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full',
            toneClass.fill,
          )}
          style={{ width: `${pct}%` }}
        />

        {/* Tooltip + caret above thumb */}
        <div
          className="pointer-events-none absolute bottom-full z-10 flex -translate-x-1/2 flex-col items-center"
          style={{ left: `${pct}%` }}
        >
          <span
            className={cn(
              'inline-flex min-w-[2rem] items-center justify-center rounded-md px-1.5 py-1 text-xs font-medium leading-none text-white',
              toneClass.tip,
            )}
          >
            {value}%
          </span>
          <span
            className={cn(
              'size-0 border-x-[5px] border-t-[5px] border-x-transparent',
              toneClass.caret,
            )}
            aria-hidden="true"
          />
        </div>

        <button
          id={id}
          type="button"
          disabled={disabled}
          aria-label={ariaLabel}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={value}
          role="slider"
          onKeyDown={onKey}
          onPointerDown={startDrag}
          className={cn(
            'absolute top-1/2 size-[18px] -translate-x-1/2 -translate-y-1/2 rounded-full',
            toneClass.thumb,
            toneClass.shadow,
            'focus-visible:outline-none',
            toneClass.focus,
            !disabled && 'cursor-grab active:cursor-grabbing',
          )}
          style={{ left: `${pct}%` }}
        />
      </div>
    </div>
  )
}
