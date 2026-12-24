import { cn } from '../../../lib/cn'
import { Tooltip } from '../../ui'
import { LINK_CLASS } from '../score-accuracy/parts'

/** Which applications the side panel lists. */
export type FunnelPanelView =
  | { kind: 'reached' | 'waiting' | 'rejected'; stage: number }
  | { kind: 'moved-back' }
  | { kind: 'job' | 'job-waiting'; code: string }

export type OpenApplications = (view: FunnelPanelView) => void

/** A count that opens the applications behind it. Plain text when it is 0. */
export function CountButton({
  count,
  label,
  description,
  onOpen,
  className,
}: {
  count: number
  /** Defaults to the number alone */
  label?: string
  /** What the count is, for screen readers, e.g. "waiting at New" */
  description: string
  onOpen: () => void
  className?: string
}) {
  const text = label ?? String(count)
  if (count === 0) return <span className={cn('text-[#5C5878]', className)}>{text}</span>
  return (
    <button
      type="button"
      aria-label={`${text}. See applications ${description}`}
      onClick={onOpen}
      className={cn('min-h-7 text-left', LINK_CLASS, className)}
    >
      {text}
    </button>
  )
}

/** One bar split into parts, as long as its share of the largest bar. */
export function PartsBar({
  parts,
  share,
  label,
  className,
}: {
  parts: Array<{ name: string; count: number; color: string }>
  /** 0 to 1 */
  share: number
  label: string
  className?: string
}) {
  return (
    <Tooltip content={label} className="w-full" maxWidth={320}>
      <span
        role="img"
        tabIndex={-1}
        aria-label={label}
        className="block w-full rounded-md bg-[#F7F6FA] focus:outline-none"
      >
        <span className={cn('flex gap-0.5', className)} style={{ width: `${share * 100}%` }}>
          {parts
            .filter((part) => part.count > 0)
            .map((part) => (
              <span
                key={part.name}
                className="block min-w-[3px] rounded"
                style={{ flex: part.count, backgroundColor: part.color }}
              />
            ))}
        </span>
      </span>
    </Tooltip>
  )
}
