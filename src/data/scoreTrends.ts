import { oneDecimal } from './aiVsRecruiter'
import {
  DECISIONS_NEEDED,
  PAIRS_FOR_PERCENT,
  buildScoreAccuracyReport,
  dayAgo,
  formatReportDate,
  getScoreApplications,
  hasWrongDates,
  percent,
  plural,
  type Decision,
  type PairResult,
  type ScoreAccuracyFilters,
  type ScoreApplication,
  type ScorePeriod,
} from './scoreAccuracy'

/** Periods offered on this report. The first one is the default. */
export const TREND_PERIODS: ScorePeriod[] = ['12m', '6m', '3m', 'custom']

const DEFAULT_MONTHS = 12
/** Longest range drawn, so a half-typed year can't ask for thousands of months. */
const LONGEST_RANGE = 60

/** AI model versions, newest last. `since` is the first day a version gave scores. */
const AI_MODEL_VERSIONS = [{ name: 'ai-bunch-v1', since: '0000-00-00' }]

export type MonthTrend = {
  /** Year and month, e.g. "2026-11" */
  key: string
  decisions: Decision[]
  succeeded: number
  pairs: PairResult
  topScorers: { succeeded: number; total: number }
  applications: number
  withScore: number
  /** Set when only part of the month is counted, e.g. "so far" */
  partNote: string
}

export type ModelTrend = {
  name: string
  decisions: Decision[]
  succeeded: number
  pairs: PairResult
  firstDecision: string
  latestDecision: string
}

export type ScoreTrendsReport = {
  from: string
  to: string
  months: MonthTrend[]
  decisions: Decision[]
  enough: boolean
  topScorers: { succeeded: number; total: number }
  applications: number
  withScore: number
  models: ModelTrend[]
}

/* ------------------------------------------------------------------ months */

const monthOf = (date: string) => date.slice(0, 7)

function addMonths(key: string, count: number): string {
  const date = new Date(0)
  date.setUTCFullYear(Number(key.slice(0, 4)), Number(key.slice(5)) - 1 + count, 1)
  return date.toISOString().slice(0, 7)
}

function lastDay(key: string): string {
  const next = Date.parse(`${addMonths(key, 1)}-01T00:00:00Z`)
  return new Date(next - 86_400_000).toISOString().slice(0, 10)
}

/** "November", "Nov", "November 2026" or "Nov 2026" */
export function formatMonth(
  key: string,
  { short = false, year = true }: { short?: boolean; year?: boolean } = {},
): string {
  return new Date(`${key}-01T00:00:00Z`).toLocaleDateString('en-GB', {
    month: short ? 'short' : 'long',
    ...(year ? { year: 'numeric' } : {}),
    timeZone: 'UTC',
  })
}

function describePart(key: string, from: string, to: string, today: string): string {
  const startsLate = from > `${key}-01`
  const endsEarly = to < lastDay(key)
  const day = (date: string) => formatReportDate(date, false)
  if (startsLate && endsEarly) return `${day(from)} to ${day(to)}`
  if (startsLate) return `from ${day(from)}`
  if (endsEarly) return to === today ? 'so far' : `to ${day(to)}`
  return ''
}

function getRange(filters: ScoreAccuracyFilters): { from: string; to: string } {
  const today = dayAgo(0)
  const startOf = (end: string, months: number) => `${addMonths(monthOf(end), 1 - months)}-01`
  switch (filters.period) {
    case '3m':
    case '6m':
    case '12m':
      return { from: startOf(today, Number.parseInt(filters.period, 10)), to: today }
    case 'custom': {
      if (hasWrongDates(filters)) return { from: startOf(today, DEFAULT_MONTHS), to: today }
      const to = filters.to && filters.to < today ? filters.to : today
      const from = filters.from || startOf(to, DEFAULT_MONTHS)
      const earliest = startOf(to, LONGEST_RANGE)
      return { from: from > earliest ? from : earliest, to }
    }
    // Periods this report doesn't offer
    case 'any':
    case '7':
    case '30':
    case '90':
      return { from: startOf(today, DEFAULT_MONTHS), to: today }
    default: {
      const _exhaustive: never = filters.period
      return _exhaustive
    }
  }
}

/* ------------------------------------------------------------------ report */

function groupByModel(
  applications: ScoreApplication[],
  measure: (items: ScoreApplication[]) => ReturnType<typeof buildScoreAccuracyReport>,
): ModelTrend[] {
  return AI_MODEL_VERSIONS.flatMap(({ name, since }, index) => {
    const until = AI_MODEL_VERSIONS[index + 1]?.since
    const { decisions, succeeded, pairs } = measure(
      applications.filter((item) => item.date >= since && (!until || item.date < until)),
    )
    if (decisions.length === 0) return []
    const dates = decisions.map((item) => item.date).sort()
    return [
      {
        name,
        decisions,
        succeeded: succeeded.length,
        pairs,
        firstDecision: dates[0],
        latestDecision: dates[dates.length - 1],
      },
    ]
  })
}

/** Uses the same applications and rules as Score Accuracy, split by month. */
export function buildScoreTrendsReport(filters: ScoreAccuracyFilters): ScoreTrendsReport {
  const today = dayAgo(0)
  const { from, to } = getRange(filters)
  const applications = getScoreApplications(filters.source).filter(
    (item) => item.date >= from && item.date <= to,
  )
  // The dates are already applied above
  const measure = (items: ScoreApplication[]) =>
    buildScoreAccuracyReport(items, { ...filters, period: 'any' })

  const months: MonthTrend[] = []
  for (let key = monthOf(from); key <= monthOf(to); key = addMonths(key, 1)) {
    const month = measure(applications.filter((item) => monthOf(item.date) === key))
    months.push({
      key,
      decisions: month.decisions,
      succeeded: month.succeeded.length,
      pairs: month.pairs,
      topScorers: month.topScorers,
      applications: month.total,
      withScore: month.withScore,
      partNote: describePart(key, from, to, today),
    })
  }

  const all = measure(applications)
  return {
    from,
    to,
    months,
    decisions: all.decisions,
    enough: all.decisions.length >= DECISIONS_NEEDED,
    topScorers: all.topScorers,
    applications: all.total,
    withScore: all.withScore,
    models: groupByModel(applications, measure),
  }
}

export const isEmptyMonth = (month: MonthTrend) => month.applications === 0

/* ------------------------------------------------------------------ wording */

/** Counts for small numbers, a percentage once there are enough pairs. */
export function describeOrder({ right, total }: PairResult): string {
  if (!total) return 'No result'
  return total < PAIRS_FOR_PERCENT
    ? `${oneDecimal(right)} of ${plural(total, 'pair')}`
    : percent(right, total)
}

export function describeTopScorers({ succeeded, total }: MonthTrend['topScorers']): string {
  return total ? `${succeeded} of ${total}` : 'No result'
}

/** "January to September 2026 had no applications." */
export function describeEmptyMonths(months: MonthTrend[]): string {
  const empty = months.filter(isEmptyMonth).map((month) => month.key)
  if (empty.length === 0) return ''
  const first = empty[0]
  const last = empty[empty.length - 1]
  if (empty.length === 1) return `${formatMonth(first)} had no applications.`
  const inARow = addMonths(first, empty.length - 1) === last
  if (!inARow) return `${empty.length} months had no applications.`
  const sameYear = first.slice(0, 4) === last.slice(0, 4)
  return `${formatMonth(first, { year: !sameYear })} to ${formatMonth(last)} had no applications.`
}
