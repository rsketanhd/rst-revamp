import { getCandidates } from './candidates'
import { JOBS } from './jobs'

/** Decided applications needed before the report draws a conclusion. */
export const DECISIONS_NEEDED = 30
/** Decided applications a job needs before its top scorers are measured. */
const TOP_SCORERS_JOB_MINIMUM = 10
/** Pairs needed before "right order" is shown as a percentage for one job. */
export const PAIRS_FOR_PERCENT = 20

export const LOW_SCORE = 50
export const HIGH_SCORE = 75

export type SuccessLevel = '1' | '2' | '3' | '4'
export type ScoreSource = 'applicants' | 'ai'
export type ScorePeriod = 'any' | '7' | '30' | '90' | '3m' | '6m' | '12m' | 'custom'
export type DisagreementKind = 'low' | 'high' | 'rating'
export type FitReason = 'Missing key skills' | 'Qualifications or certifications'

export type ScoreAccuracyFilters = {
  success: SuccessLevel
  source: ScoreSource
  category: string
  /** Job code, or empty for all jobs */
  job: string
  period: ScorePeriod
  from: string
  to: string
}

export const DEFAULT_SCORE_FILTERS: ScoreAccuracyFilters = {
  success: '1',
  source: 'applicants',
  category: '',
  job: '',
  period: 'any',
  from: '',
  to: '',
}

export const SUCCESS_LABELS: Record<SuccessLevel, string> = {
  '1': 'Moved forward',
  '2': 'Reached interview',
  '3': 'Got an offer',
  '4': 'Hired',
}

export const SOURCE_LABELS: Record<ScoreSource, string> = {
  applicants: 'Applicants',
  ai: 'AI recommendations',
}

export const PERIOD_LABELS: Record<ScorePeriod, string> = {
  any: 'Any time',
  '7': 'Last 7 days',
  '30': 'Last 30 days',
  '90': 'Last 90 days',
  '3m': 'Last 3 months',
  '6m': 'Last 6 months',
  '12m': 'Last 12 months',
  custom: 'Choose dates',
}

export type ReportJob = { code: string; title: string; category: string }

/** An application with a score and a decision that can be about fit. */
export type ScoredApplication = {
  kind: 'scored'
  candidateId: string
  candidateName: string
  job: ReportJob
  score: number
  /** Furthest stage: 0 none, 1 moved forward, 2 interview, 3 offer, 4 hired */
  stage: number
  /** Set when the person was rejected for fit */
  fitReason: FitReason | null
  /** Recruiter's CV rating, 0 when not rated */
  stars: number
  /** The score came back within an hour of applying */
  scoredFast: boolean
  date: string
}

/** Everything else: it can't test the score, but it explains what's missing. */
export type OtherApplication = {
  kind: 'open' | 'before-score' | 'no-reason' | 'other-reason'
  job: ReportJob
  hasScore: boolean
  scoredFast: boolean
  date: string
}

export type ScoreApplication = ScoredApplication | OtherApplication

/* ------------------------------------------------------------------ dates */

const DAY_MS = 86_400_000

export function dayAgo(days: number): string {
  const date = new Date()
  date.setDate(date.getDate() - days)
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')
}

/** First day of the month, counting the current month as one. */
function monthsAgoStart(months: number): string {
  const [year, month] = dayAgo(0).split('-').map(Number)
  return new Date(Date.UTC(year, month - months, 1)).toISOString().slice(0, 10)
}

const toUtc = (iso: string) => Date.parse(`${iso}T00:00:00Z`)

export function formatReportDate(iso: string, withYear = true): string {
  return new Date(toUtc(iso)).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    ...(withYear ? { year: 'numeric' } : {}),
    timeZone: 'UTC',
  })
}

/** Monday of the week a date falls in. */
function weekStart(iso: string): number {
  const time = toUtc(iso)
  return time - ((new Date(time).getUTCDay() + 6) % 7) * DAY_MS
}

/* ------------------------------------------------------------------ sample data */

/** Jobs in this report. They come from the shared jobs list so links work. */
const REPORT_JOBS: ReportJob[] = JOBS.filter((job) => job.status !== 'draft')
  .slice(0, 14)
  .map((job) => ({ code: job.code, title: job.title, category: job.jobCategory }))

const SKILLS: FitReason = 'Missing key skills'
const QUALIFICATIONS: FitReason = 'Qualifications or certifications'

/** job index, score, stage, stars, days ago, fit reason */
type ScoredRow = [number, number, number, number, number, FitReason?]

const APPLICANT_ROWS: ScoredRow[] = [
  [0, 14, 1, 0, 12],
  [0, 17, 1, 0, 12],
  [0, 31, 3, 0, 49],
  [0, 62, 0, 0, 12, SKILLS],
  [1, 0, 1, 0, 26],
  [1, 14, 3, 0, 62],
  [1, 44, 4, 0, 58],
  [2, 91, 2, 0, 18],
  [2, 94, 3, 4, 35],
  [3, 88, 2, 5, 14],
  [3, 92, 2, 0, 28],
  [4, 0, 3, 0, 15],
  [4, 33, 4, 0, 32],
  [5, 14, 3, 0, 59],
  [6, 5, 3, 0, 49],
  [7, 0, 1, 0, 26],
  [8, 0, 1, 0, 26],
  [9, 0, 3, 0, 21],
  [10, 37, 2, 0, 1],
  [11, 15, 1, 5, 1, QUALIFICATIONS],
]

const AI_ROWS: ScoredRow[] = [
  [2, 96, 2, 0, 8],
  [3, 93, 2, 4, 12],
  [1, 91, 1, 0, 20],
  [10, 84, 1, 0, 25],
  [11, 78, 1, 0, 33],
]

function toScored(rows: ScoredRow[], firstCandidate: number): ScoredApplication[] {
  const candidates = getCandidates()
  return rows.map(([job, score, stage, stars, days, fitReason], index) => {
    const candidate = candidates[firstCandidate + index]
    return {
      kind: 'scored',
      candidateId: candidate.id,
      candidateName: candidate.name,
      job: REPORT_JOBS[job],
      score,
      stage,
      stars,
      fitReason: fitReason ?? null,
      scoredFast: index % 9 !== 4,
      date: dayAgo(days),
    }
  })
}

function buildApplicants(): ScoreApplication[] {
  const others: OtherApplication[] = []
  /** counts[i] applications for job i, with dates spread over two months */
  const add = (counts: number[], kind: OtherApplication['kind'], hasScore: boolean) => {
    counts.forEach((count, job) => {
      for (let i = 0; i < count; i += 1) {
        others.push({
          kind,
          hasScore,
          scoredFast: hasScore && others.length % 9 !== 4,
          job: REPORT_JOBS[job],
          date: dayAgo((others.length * 11) % 62),
        })
      }
    })
  }
  add([5, 4, 3, 3, 3, 2, 3, 2, 2, 2, 2, 2, 2, 1], 'open', true)
  add([3, 3, 2, 1, 2, 1, 2, 1, 1, 2, 1, 2, 1, 1], 'open', false)
  add([1, 0, 0, 1], 'no-reason', true)
  add([2, 1, 1, 0, 1, 1, 1, 0, 0, 1, 1], 'before-score', false)
  return [...toScored(APPLICANT_ROWS, 0), ...others]
}

function buildRecommendations(): ScoreApplication[] {
  const others: OtherApplication[] = Array.from({ length: 73 }, (_, index) => ({
    kind: 'open',
    hasScore: true,
    scoredFast: index % 9 !== 4,
    job: REPORT_JOBS[index % REPORT_JOBS.length],
    date: dayAgo((index * 7) % 62),
  }))
  const unscored = { kind: 'before-score', hasScore: false, scoredFast: false } as const
  others.push(
    { ...unscored, job: REPORT_JOBS[1], date: dayAgo(48) },
    { ...unscored, job: REPORT_JOBS[3], date: dayAgo(46) },
  )
  return [...toScored(AI_ROWS, APPLICANT_ROWS.length), ...others]
}

export function getScoreApplications(source: ScoreSource): ScoreApplication[] {
  switch (source) {
    case 'applicants':
      return buildApplicants()
    case 'ai':
      return buildRecommendations()
    default: {
      const _exhaustive: never = source
      return _exhaustive
    }
  }
}

export function getReportJobs(category = ''): ReportJob[] {
  return category ? REPORT_JOBS.filter((job) => job.category === category) : REPORT_JOBS
}

export function getReportCategories(): string[] {
  return [...new Set(REPORT_JOBS.map((job) => job.category))].sort()
}

/* ------------------------------------------------------------------ filters */

/** "From" after "To". The report then ignores the dates instead of emptying. */
export function hasWrongDates(filters: ScoreAccuracyFilters): boolean {
  return (
    filters.period === 'custom' &&
    Boolean(filters.from && filters.to) &&
    filters.from > filters.to
  )
}

export function countScoreFilters(
  filters: ScoreAccuracyFilters,
  defaultPeriod: ScorePeriod = DEFAULT_SCORE_FILTERS.period,
): number {
  return [
    filters.success !== DEFAULT_SCORE_FILTERS.success,
    filters.source !== DEFAULT_SCORE_FILTERS.source,
    filters.category !== '',
    filters.job !== '',
    filters.period !== defaultPeriod,
  ].filter(Boolean).length
}

export function inPeriod(date: string, filters: ScoreAccuracyFilters): boolean {
  switch (filters.period) {
    case 'any':
      return true
    case '7':
    case '30':
    case '90':
      return date >= dayAgo(Number(filters.period))
    case '3m':
    case '6m':
    case '12m':
      return date >= monthsAgoStart(Number.parseInt(filters.period, 10))
    case 'custom':
      if (hasWrongDates(filters)) return true
      return (!filters.from || date >= filters.from) && (!filters.to || date <= filters.to)
    default: {
      const _exhaustive: never = filters.period
      return _exhaustive
    }
  }
}

/* ------------------------------------------------------------------ calculations */

export type PairResult = { right: number; total: number }

export type Decision = ScoredApplication & {
  succeeded: boolean
  disagreement: DisagreementKind | null
}

export type ScoreBand = {
  label: string
  total: number
  succeeded: number
}

export type WeekCount = { start: string; total: number; succeeded: number }

export type JobAccuracy = {
  job: ReportJob
  decisions: Decision[]
  succeeded: number
  pairs: PairResult
  topScorers: { succeeded: number; total: number }
  disagreements: number
}

export type MinimumLevel = {
  minimum: number
  kept: number
  succeeded: number
  /** People who succeeded but scored below this level */
  missed: number
}

export type JobGap = { job: ReportJob; count: number }

export type ScoreAccuracyReport = {
  decisions: Decision[]
  succeeded: Decision[]
  rejected: Decision[]
  /** Share of decided applications that succeeded, 0 to 1 */
  average: number
  enough: boolean
  pairs: PairResult
  topScorers: { succeeded: number; total: number }
  disagreements: Decision[]
  bands: ScoreBand[]
  weeks: WeekCount[]
  jobs: JobAccuracy[]
  total: number
  withScore: number
  scoredWithinHour: number
  open: number
  beforeScore: number
  noReason: number
  otherReason: number
  rejections: number
  rated: number
  fitReasons: Array<{ reason: FitReason; count: number }>
  jobsWithoutScore: JobGap[]
  jobsWithoutReason: JobGap[]
}

/** Every success against every fit rejection on the same job. */
function comparePairs(decisions: Decision[]): PairResult {
  let right = 0
  let total = 0
  for (const winner of decisions) {
    if (!winner.succeeded) continue
    for (const other of decisions) {
      if (other.succeeded || other.job.code !== winner.job.code) continue
      total += 1
      if (winner.score > other.score) right += 1
      else if (winner.score === other.score) right += 0.5
    }
  }
  return { right, total }
}

/** The 10 highest scores on each job, or the top half on small jobs. */
function measureTopScorers(decisions: Decision[]) {
  let succeeded = 0
  let total = 0
  for (const group of groupByJob(decisions).values()) {
    if (group.length < TOP_SCORERS_JOB_MINIMUM) continue
    const top = [...group]
      .sort((a, b) => b.score - a.score)
      .slice(0, Math.min(10, Math.floor(group.length / 2)))
    total += top.length
    succeeded += top.filter((item) => item.succeeded).length
  }
  return { succeeded, total }
}

function groupByJob<T extends { job: ReportJob }>(items: T[]): Map<string, T[]> {
  const groups = new Map<string, T[]>()
  for (const item of items) {
    const group = groups.get(item.job.code)
    if (group) group.push(item)
    else groups.set(item.job.code, [item])
  }
  return groups
}

function countByJob(items: ScoreApplication[]): JobGap[] {
  return [...groupByJob(items).values()]
    .map((group) => ({ job: group[0].job, count: group.length }))
    .sort((a, b) => b.count - a.count || a.job.code.localeCompare(b.job.code))
}

function findDisagreement(
  item: ScoredApplication,
  succeeded: boolean,
): DisagreementKind | null {
  if (succeeded && item.score < LOW_SCORE) return 'low'
  if (!succeeded && item.score >= HIGH_SCORE) return 'high'
  if (item.stars === 0) return null
  if (item.score >= HIGH_SCORE && item.stars <= 2) return 'rating'
  if (item.score < LOW_SCORE && item.stars >= 4) return 'rating'
  return null
}

const BANDS: Array<[label: string, from: number, to: number]> = [
  ['90 and above', 90, 101],
  ['75 to 89', 75, 90],
  ['60 to 74', 60, 75],
  ['40 to 59', 40, 60],
  ['Below 40', 0, 40],
]

function countWeeks(decisions: Decision[]): WeekCount[] {
  if (decisions.length === 0) return []
  const starts = decisions.map((item) => weekStart(item.date))
  const weeks: WeekCount[] = []
  for (let week = Math.min(...starts); week <= Math.max(...starts); week += 7 * DAY_MS) {
    const inWeek = decisions.filter((_, index) => starts[index] === week)
    weeks.push({
      start: new Date(week).toISOString().slice(0, 10),
      total: inWeek.length,
      succeeded: inWeek.filter((item) => item.succeeded).length,
    })
  }
  return weeks
}

/** How far a decision sits from what its score suggested. */
const gapSize = (item: Decision) => (item.succeeded ? 100 - item.score : item.score)

export function buildScoreAccuracyReport(
  applications: ScoreApplication[],
  filters: ScoreAccuracyFilters,
): ScoreAccuracyReport {
  const kept = applications.filter(
    (item) =>
      (!filters.category || item.job.category === filters.category) &&
      (!filters.job || item.job.code === filters.job) &&
      inPeriod(item.date, filters),
  )
  const scored = kept.filter((item): item is ScoredApplication => item.kind === 'scored')
  const others = kept.filter((item): item is OtherApplication => item.kind !== 'scored')
  const level = Number(filters.success)

  const decisions: Decision[] = scored
    .filter((item) => item.stage >= level || item.fitReason !== null)
    .map((item) => {
      const success = item.stage >= level
      return { ...item, succeeded: success, disagreement: findDisagreement(item, success) }
    })
  const succeeded = decisions.filter((item) => item.succeeded)
  const rejected = decisions.filter((item) => !item.succeeded)

  const countKind = (kind: OtherApplication['kind']) =>
    others.filter((item) => item.kind === kind).length
  const noReason = countKind('no-reason')
  const otherReason = countKind('other-reason')
  const rejectedForFit = scored.filter((item) => item.fitReason !== null)

  return {
    decisions,
    succeeded,
    rejected,
    average: decisions.length ? succeeded.length / decisions.length : 0,
    enough: decisions.length >= DECISIONS_NEEDED,
    pairs: comparePairs(decisions),
    topScorers: measureTopScorers(decisions),
    disagreements: decisions
      .filter((item) => item.disagreement !== null)
      .sort((a, b) => gapSize(b) - gapSize(a)),
    bands: BANDS.map(([label, from, to]) => {
      const inBand = decisions.filter((item) => item.score >= from && item.score < to)
      return {
        label,
        total: inBand.length,
        succeeded: inBand.filter((item) => item.succeeded).length,
      }
    }),
    weeks: countWeeks(decisions),
    jobs: [...groupByJob(decisions).values()].map((group) => ({
      job: group[0].job,
      decisions: group,
      succeeded: group.filter((item) => item.succeeded).length,
      pairs: comparePairs(group),
      topScorers: measureTopScorers(group),
      disagreements: group.filter((item) => item.disagreement !== null).length,
    })),
    total: kept.length,
    withScore: scored.length + others.filter((item) => item.hasScore).length,
    scoredWithinHour: kept.filter((item) => item.scoredFast).length,
    open: countKind('open') + scored.length - decisions.length,
    beforeScore: countKind('before-score'),
    noReason,
    otherReason,
    rejections: rejectedForFit.length + noReason + otherReason,
    rated: decisions.filter((item) => item.stars > 0).length,
    fitReasons: [SKILLS, QUALIFICATIONS].map((reason) => ({
      reason,
      count: rejectedForFit.filter((item) => item.fitReason === reason).length,
    })),
    jobsWithoutScore: countByJob(
      others.filter((item) => !item.hasScore),
    ),
    jobsWithoutReason: countByJob(others.filter((item) => item.kind === 'no-reason')),
  }
}

export const MINIMUM_LEVELS = [30, 40, 50, 60, 65, 70, 75, 80, 85, 90, 95]

export function measureMinimum(
  report: ScoreAccuracyReport,
  minimum: number,
): MinimumLevel {
  const kept = report.decisions.filter((item) => item.score >= minimum)
  const succeeded = kept.filter((item) => item.succeeded).length
  return {
    minimum,
    kept: kept.length,
    succeeded,
    missed: report.succeeded.length - succeeded,
  }
}

/** The lowest level that is clearly better than average and keeps most successes. */
export function suggestMinimum(report: ScoreAccuracyReport): MinimumLevel | null {
  if (!report.enough) return null
  return (
    MINIMUM_LEVELS.map((level) => measureMinimum(report, level)).find(
      (level) =>
        level.kept >= 10 &&
        level.succeeded / level.kept >= report.average + 0.15 &&
        level.succeeded / Math.max(1, report.succeeded.length) >= 0.5,
    ) ?? null
  )
}

export function middleScore(items: Decision[]): number {
  const scores = items.map((item) => item.score).sort((a, b) => a - b)
  const middle = scores.length >> 1
  return scores.length % 2
    ? scores[middle]
    : Math.round((scores[middle - 1] + scores[middle]) / 2)
}

/* ------------------------------------------------------------------ wording */

export function percent(part: number, whole: number): string {
  return whole ? `${Math.round((part / whole) * 100)}%` : '0%'
}

export function plural(count: number, one: string, many = `${one}s`): string {
  return `${count} ${count === 1 ? one : many}`
}

/** "a, b and c" */
export function joinWords(parts: string[]): string {
  if (parts.length < 2) return parts.join('')
  return `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`
}

export function describeResult(item: Decision, success: SuccessLevel): string {
  if (!item.succeeded) return 'Rejected for fit'
  return item.fitReason
    ? `${SUCCESS_LABELS[success]}, later rejected for fit`
    : SUCCESS_LABELS[success]
}

/* ------------------------------------------------------------------ settings */

export const BLIND_SHARES = [0, 5, 10, 15, 20] as const
export const SCORED_SHARE_RANGE = { min: 50, max: 99 }
export const ORDER_DROP_RANGE = { min: 3, max: 30 }

export type ScoreReportSettings = {
  /** Percent of new applications where recruiters don't see the score */
  blindShare: number
  alertsOn: boolean
  /** Alert when fewer than this percent of yesterday's applications have a score */
  scoredShare: number
  /** Alert when "right order" falls by at least this many points */
  orderDrop: number
}

const DEFAULT_SETTINGS: ScoreReportSettings = {
  blindShare: 0,
  alertsOn: true,
  scoredShare: 80,
  orderDrop: 10,
}

const SETTINGS_KEY = 'rst_score_accuracy_settings'

export function loadScoreReportSettings(): ScoreReportSettings {
  if (typeof sessionStorage === 'undefined') return DEFAULT_SETTINGS
  const raw = sessionStorage.getItem(SETTINGS_KEY)
  if (!raw) return DEFAULT_SETTINGS
  try {
    return { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<ScoreReportSettings>) }
  } catch {
    return DEFAULT_SETTINGS
  }
}

export function saveScoreReportSettings(settings: ScoreReportSettings): void {
  if (typeof sessionStorage === 'undefined') return
  sessionStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
}

/** Yesterday's applications with a score, for "Check for alerts now". */
export function getYesterdayCoverage(): { scored: number; total: number } {
  const yesterday = dayAgo(1)
  const items = getScoreApplications('applicants').filter((item) => item.date === yesterday)
  return {
    total: items.length,
    scored: items.filter((item) => item.kind === 'scored' || item.hasScore).length,
  }
}
