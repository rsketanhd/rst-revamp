import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { BarChart3, HelpCircle, Table2 } from 'lucide-react'
import { cn } from '../../../lib/cn'
import { Tooltip } from '../../ui'
import {
  HIGH_SCORE,
  LOW_SCORE,
  describeResult,
  type Decision,
  type SuccessLevel,
} from '../../../data/scoreAccuracy'

/** One colour per result, everywhere in this report. */
export const SUCCEEDED_COLOR = '#5B46B0'
export const REJECTED_COLOR = '#C9801E'
export const NAVY = '#2D2061'

export type View = 'chart' | 'table'

type ViewStore = {
  views: Record<string, View>
  setView: (card: string, view: View) => void
}

const ViewContext = createContext<ViewStore>({ views: {}, setView: () => {} })

/** Remembers each card's chart / table choice while people move between tabs. */
export function CardViewProvider({ children }: { children: ReactNode }) {
  const [views, setViews] = useState<Record<string, View>>({})
  return (
    <ViewContext.Provider
      value={{
        views,
        setView: (card, view) => setViews((current) => ({ ...current, [card]: view })),
      }}
    >
      {children}
    </ViewContext.Provider>
  )
}

/** Every card opens on its chart. */
export function useCardView(card: string): [View, (view: View) => void] {
  const { views, setView } = useContext(ViewContext)
  return [views[card] ?? 'chart', (view) => setView(card, view)]
}

/** Icon-only chart / table switch. */
export function ViewToggle({
  view,
  onChange,
  subject,
}: {
  view: View
  onChange: (view: View) => void
  /** Names the card for screen readers, e.g. "decisions each week" */
  subject: string
}) {
  const options = [
    { value: 'chart' as const, label: 'Chart view', Icon: BarChart3 },
    { value: 'table' as const, label: 'Table view', Icon: Table2 },
  ]
  return (
    <div
      role="group"
      aria-label={`View ${subject} as`}
      className="inline-flex rounded-full border border-[#E0DDEA] bg-white p-0.5"
    >
      {options.map(({ value, label, Icon }) => (
        <Tooltip key={value} content={label}>
          <button
            type="button"
            aria-label={label}
            aria-pressed={view === value}
            onClick={() => onChange(value)}
            className={cn(
              'inline-flex size-9 items-center justify-center rounded-full transition-colors',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D2061]/40',
              view === value ? 'bg-[#2D2061] text-white' : 'text-[#5C5878] hover:text-[#2D2061]',
            )}
          >
            <Icon className="size-4" strokeWidth={2} aria-hidden="true" />
          </button>
        </Tooltip>
      ))}
    </div>
  )
}

export function Legend({
  items,
  children,
}: {
  items: Array<{ color: string; label: string }>
  children?: ReactNode
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[13px] text-[#1A1A2E]">
      {items.map((item) => (
        <span key={item.label} className="inline-flex items-center gap-2">
          <span
            className="size-3 rounded-[3px]"
            style={{ backgroundColor: item.color }}
            aria-hidden="true"
          />
          {item.label}
        </span>
      ))}
      {children}
    </div>
  )
}

export const RESULT_LEGEND = [
  { color: SUCCEEDED_COLOR, label: 'Succeeded' },
  { color: REJECTED_COLOR, label: 'Rejected for fit' },
]

/** Thin progress bar. The number is always written next to it. */
export function Track({
  part,
  whole,
  color = NAVY,
  marker,
  className,
}: {
  part: number
  whole: number
  color?: string
  /** 0 to 100: draws a tick to compare against */
  marker?: number
  className?: string
}) {
  const width = whole ? (part / whole) * 100 : 0
  return (
    <div className={cn('relative h-2 rounded-full bg-[#E7E4F0]', className)} aria-hidden="true">
      <div className="h-full rounded-full" style={{ width: `${width}%`, backgroundColor: color }} />
      {marker === undefined ? null : (
        <span
          className="absolute -bottom-1 -top-1 w-0.5 bg-[#1A1A2E]"
          style={{ left: `${marker}%` }}
        />
      )}
    </div>
  )
}

/** Succeeded and rejected side by side, with a small gap. */
export function SplitBar({
  succeeded,
  rejected,
  className,
}: {
  succeeded: number
  rejected: number
  className?: string
}) {
  return (
    <div className={cn('flex gap-0.5', className)} aria-hidden="true">
      {succeeded > 0 ? (
        <div className="min-w-1 rounded" style={{ flex: succeeded, backgroundColor: SUCCEEDED_COLOR }} />
      ) : null}
      {rejected > 0 ? (
        <div className="min-w-1 rounded" style={{ flex: rejected, backgroundColor: REJECTED_COLOR }} />
      ) : null}
    </div>
  )
}

export type PillTone = 'good' | 'warn' | 'bad' | 'neutral' | 'violet'

const PILL_CLASSES: Record<PillTone, string> = {
  good: 'bg-[#E7F8EF] text-[#0B6B3A]',
  warn: 'bg-[#FDEFC3] text-[#7A4B00]',
  bad: 'bg-[#FDEEEC] text-[#A3261C]',
  neutral: 'bg-[#EFEEF4] text-[#5C5878]',
  violet: 'bg-[#F3F0FB] text-[#4A3A8A]',
}

export function Pill({ tone, children }: { tone: PillTone; children: ReactNode }) {
  return (
    <span
      className={cn(
        'inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold leading-5',
        PILL_CLASSES[tone],
      )}
    >
      {children}
    </span>
  )
}

/* ---- 0 to 100 score line. The dashed guides are where a disagreement starts. */

const GUIDES = [0, LOW_SCORE, HIGH_SCORE, 100]

export function ScoreAxis({ className }: { className?: string }) {
  return (
    <div className={cn('relative mx-2.5 h-[18px] text-xs text-[#5C5878]', className)} aria-hidden="true">
      {GUIDES.map((value) => (
        <span key={value} className="absolute -translate-x-1/2" style={{ left: `${value}%` }}>
          {value}
        </span>
      ))}
    </div>
  )
}

export function ScoreLane({
  height = 32,
  className,
  children,
}: {
  height?: number
  className?: string
  children: ReactNode
}) {
  return (
    <div className={cn('rounded-md bg-[#F7F6FA] px-2.5', className)}>
      <div className="relative" style={{ height }}>
        {GUIDES.map((value) => (
          <span
            key={value}
            aria-hidden="true"
            className={cn(
              'absolute inset-y-0 border-l',
              value === LOW_SCORE || value === HIGH_SCORE
                ? 'border-dashed border-[#8F8BA6]'
                : 'border-[#DCD8E8]',
            )}
            style={{ left: `${value}%` }}
          />
        ))}
        {children}
      </div>
    </div>
  )
}

/** One dot for each person. People with close scores stack up. */
export function DotPlot({
  decisions,
  success,
  className,
}: {
  decisions: Decision[]
  success: SuccessLevel
  className?: string
}) {
  const stacks = new Map<number, number>()
  const dots = [...decisions]
    .sort((a, b) => a.score - b.score)
    .map((item) => {
      const column = Math.round(item.score / 3)
      const row = stacks.get(column) ?? 0
      stacks.set(column, row + 1)
      return { item, row }
    })
  const rows = Math.max(1, ...stacks.values())

  return (
    <ScoreLane height={Math.max(30, rows * 14 + 8)} className={className}>
      {dots.map(({ item, row }) => {
        const label = `${item.candidateName} · ${item.score}% · ${describeResult(item, success)}`
        return (
          <span
            key={item.candidateId}
            className="absolute -ml-1.5 flex"
            style={{ left: `${item.score}%`, bottom: row * 14 + 5 }}
          >
            <Tooltip content={label}>
              <span
                role="img"
                tabIndex={-1}
                aria-label={label}
                className="block size-3 rounded-full ring-1 ring-white focus:outline-none"
                style={{ backgroundColor: item.succeeded ? SUCCEEDED_COLOR : REJECTED_COLOR }}
              />
            </Tooltip>
          </span>
        )
      })}
    </ScoreLane>
  )
}

/** One headline number with a small bar and a short explanation. */
export function Figure({
  label,
  value,
  note,
  help,
  warn = false,
  action,
  children,
}: {
  label: string
  value: string
  note: string
  help: string
  warn?: boolean
  /** A link under the note, e.g. to see the items behind the number */
  action?: ReactNode
  children?: ReactNode
}) {
  return (
    <div className="min-w-0 rounded-xl border border-[#E4E1EE] bg-white p-4">
      <div className="flex items-start justify-between gap-2">
        <h2 className="text-[13px] font-semibold text-[#5C5878]">{label}</h2>
        <Tooltip content={help} side="bottom" align="end" maxWidth={280}>
          <button
            type="button"
            aria-label={`What is ${label.toLowerCase()}?`}
            className="-mr-1 -mt-1 grid size-7 shrink-0 place-items-center rounded-full text-[#5C5878] transition-colors hover:text-[#2D2061] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D2061]/40"
          >
            <HelpCircle className="size-4" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </Tooltip>
      </div>
      <p className="mt-1 text-[1.375rem] font-bold leading-7 tabular-nums text-[#2D2061]">{value}</p>
      {children ? <div className="my-3">{children}</div> : <div className="h-1.5" />}
      <p className={warn ? 'text-[13px] leading-snug text-[#7A4B00]' : NOTE_CLASS}>{note}</p>
      {action}
    </div>
  )
}

const MINI_BAR_MAX = 28
const MOST_MINI_BARS = 12

/** A small bar for each month, oldest first. */
export function MiniBars({
  bars,
}: {
  /** share: 0 to 1 */
  bars: Array<{ key: string; label: string; share: number }>
}) {
  return (
    <ul className="flex h-7 items-end gap-1">
      {bars.slice(-MOST_MINI_BARS).map(({ key, label, share }) => (
        <li key={key} className="flex h-full min-w-0 flex-1">
          <Tooltip content={label} className="flex h-full w-full items-end">
            <span
              role="img"
              tabIndex={-1}
              aria-label={label}
              className="block w-full rounded-t-[3px] bg-[#2D2061] focus:outline-none"
              style={{ height: Math.max(2, share * MINI_BAR_MAX) }}
            />
          </Tooltip>
        </li>
      ))}
    </ul>
  )
}

/** A count out of a total, such as results so far out of the number needed. */
export function ProgressRing({
  count,
  needed,
  label,
  note = `Reliable from ${needed}`,
}: {
  count: number
  needed: number
  label: string
  note?: string
}) {
  return (
    <div className="flex shrink-0 items-center gap-3 rounded-xl bg-[#F7F6FA] px-3 py-2.5">
      <div className="relative size-16 shrink-0">
        <svg
          viewBox="0 0 100 100"
          className="size-full -rotate-90"
          role="img"
          aria-label={`${count} of ${needed}`}
        >
          <circle cx="50" cy="50" r="42" fill="none" stroke="#DCD8E8" strokeWidth="11" />
          <circle
            cx="50"
            cy="50"
            r="42"
            fill="none"
            stroke="#2D2061"
            strokeWidth="11"
            strokeLinecap="round"
            pathLength={100}
            strokeDasharray={`${Math.min(100, (count / needed) * 100)} 100`}
          />
        </svg>
        <div
          className="absolute inset-0 flex flex-col items-center justify-center"
          aria-hidden="true"
        >
          <span className="text-lg font-bold leading-5 text-[#2D2061]">{count}</span>
          <span className="text-xs leading-[14px] text-[#5C5878]">of {needed}</span>
        </div>
      </div>
      <div className="min-w-0">
        <p className="text-sm font-semibold text-[#1A1A2E]">{label}</p>
        <p className={NOTE_CLASS}>{note}</p>
      </div>
    </div>
  )
}

export const LINK_CLASS =
  'font-semibold text-[#2D2061] underline underline-offset-2 hover:text-[#5B46B0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D2061]/40 rounded-sm'

export const OUTLINE_BUTTON_CLASS =
  '!h-10 !rounded-md !border-[#D5D2E2] bg-white px-4 text-sm font-semibold text-[#2D2061] hover:bg-[#F7F6FB]'

export const PRIMARY_BUTTON_CLASS =
  '!h-10 !rounded-md !bg-[#2D2061] px-4 text-sm font-semibold text-white hover:!bg-[#241a52]'

export const NOTE_CLASS = 'text-[13px] leading-snug text-[#5C5878]'

/** Moves focus into a side panel when it opens, and back when it closes. */
export function usePanelFocus(open: boolean) {
  const contentRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const opener = document.activeElement
    // The panel mounts a moment later, so look again until it is there
    let tries = 0
    const timer = window.setInterval(() => {
      const closeButton = contentRef.current
        ?.closest('[role="dialog"]')
        ?.querySelector<HTMLElement>('[aria-label="Close"]')
      closeButton?.focus()
      tries += 1
      if (closeButton || tries >= 40) window.clearInterval(timer)
    }, 50)
    return () => {
      window.clearInterval(timer)
      if (opener instanceof HTMLElement) opener.focus()
    }
  }, [open])
  return contentRef
}
