import type { ReactNode } from 'react'
import { plural } from '../../../data/scoreAccuracy'
import {
  describeEmptyMonths,
  formatMonth,
  isEmptyMonth,
  type MonthTrend,
} from '../../../data/scoreTrends'
import { LINK_CLASS, NOTE_CLASS } from '../score-accuracy/parts'

export type MonthsCardProps = {
  months: MonthTrend[]
  showEmpty: boolean
  onShowEmptyChange: (show: boolean) => void
  onOpenMonth: (key: string) => void
}

export const getVisibleMonths = ({ months, showEmpty }: MonthsCardProps) =>
  showEmpty ? months : months.filter((month) => !isEmptyMonth(month))

/** "Nov 2026" with a note when only part of the month is counted. */
export function MonthName({ month }: { month: MonthTrend }) {
  return (
    <>
      {formatMonth(month.key, { short: true })}
      {month.partNote ? (
        <span className="font-normal text-[#5C5878]"> {month.partNote}</span>
      ) : null}
    </>
  )
}

export const describeMonth = (month: MonthTrend) =>
  `${formatMonth(month.key)}${month.partNote ? ` (${month.partNote})` : ''}`

/** Opens the people decided in a month. */
export function DecidedButton({
  month,
  onOpen,
  short = false,
}: {
  month: MonthTrend
  onOpen: (key: string) => void
  /** Only the number, for tables */
  short?: boolean
}) {
  const count = month.decisions.length
  if (count === 0) {
    return (
      <span className="inline-block text-[13px] leading-8 text-[#5C5878]">None</span>
    )
  }
  return (
    <button
      type="button"
      aria-label={`See ${plural(count, 'person', 'people')} decided in ${formatMonth(month.key)}`}
      onClick={() => onOpen(month.key)}
      className={`min-h-8 text-[13px] ${LINK_CLASS}`}
    >
      {short ? count : `${count} decided`}
    </button>
  )
}

/** Says which months are hidden, and lets people show them. */
export function EmptyMonthsNote({ months, showEmpty, onShowEmptyChange }: MonthsCardProps) {
  const count = months.filter(isEmptyMonth).length
  if (count === 0) return null
  const them = count === 1 ? 'it' : 'them'
  return (
    <p className={NOTE_CLASS}>
      {describeEmptyMonths(months)}{' '}
      <button
        type="button"
        onClick={() => onShowEmptyChange(!showEmpty)}
        className={`min-h-8 ${LINK_CLASS}`}
      >
        {showEmpty ? 'Hide' : 'Show'} {them}
      </button>
    </p>
  )
}

/** One column for each month, with its name below. Scrolls sideways when there are many. */
export function MonthColumns({
  months,
  chart,
  caption,
}: {
  months: MonthTrend[]
  chart: ReactNode
  caption: (month: MonthTrend) => ReactNode
}) {
  return (
    <div className="overflow-x-auto overscroll-x-contain [scrollbar-width:thin]">
      <div style={{ minWidth: months.length > 4 ? months.length * 74 : undefined }}>
        {chart}
        <ul className="mt-2 flex gap-2">
          {months.map((month) => (
            <li key={month.key} className="min-w-0 flex-1 text-center">
              <p className="text-[13px] font-semibold leading-[18px] text-[#1A1A2E]">
                {formatMonth(month.key, { short: true, year: false })}
              </p>
              <p className="text-xs leading-4 text-[#5C5878]">
                {month.partNote || month.key.slice(0, 4)}
              </p>
              {caption(month)}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
