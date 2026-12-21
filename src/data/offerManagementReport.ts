import type { ReportMetricGridItem } from '../components/reports'

/**
 * Offer Management report (Reports → Module Reports). Demo figures; filters
 * scale the counts so the cards react to the selection.
 */

const pad = (n: number) => String(n).padStart(2, '0')
const formatDate = (d: Date) =>
  `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`

function rangeLabel(daysBack: number): string {
  const end = new Date()
  const start = new Date(end)
  start.setDate(end.getDate() - daysBack)
  return `${formatDate(start)} – ${formatDate(end)}`
}

function yearToDateLabel(): string {
  const end = new Date()
  return `${formatDate(new Date(end.getFullYear(), 0, 1))} – ${formatDate(end)}`
}

/** "Offer created" ranges, ending today. */
export const OFFER_CREATED_RANGE_OPTIONS = [
  { value: 'last-30', label: rangeLabel(30) },
  { value: 'last-90', label: rangeLabel(89) },
  { value: 'last-180', label: rangeLabel(180) },
  { value: 'ytd', label: yearToDateLabel() },
]

export const DEFAULT_OFFER_CREATED_RANGE = 'last-90'

export const OFFER_REPORT_DEPARTMENTS = [
  { value: 'all', label: 'All departments' },
  { value: 'technology', label: 'Technology' },
  { value: 'finance', label: 'Finance' },
  { value: 'marketing', label: 'Marketing' },
  { value: 'hr', label: 'HR' },
]

export const OFFER_REPORT_RECRUITERS = [
  { value: 'all', label: 'All recruiters' },
  { value: 'alex-mercer', label: 'Alex Mercer' },
  { value: 'elena-diaz', label: 'Elena Diaz' },
  { value: 'tina-wong', label: 'Tina Wong' },
  { value: 'markus-vogel', label: 'Markus Vogel' },
]

const RANGE_FACTOR: Record<string, number> = {
  'last-30': 0.4,
  'last-90': 1,
  'last-180': 1.9,
  ytd: 3.1,
}

export type OfferReportFilters = {
  range: string
  department: string
  recruiter: string
  /** Multiplier from the Additional filters panel */
  extraFactor: number
}

/** Baseline for the default view (last 90 days, everyone). */
const BASE = {
  created: 15,
  sent: 7,
  accepted: 1,
  revised: 4,
  timeToOfferDays: 0.6,
  timeToAcceptDays: 0.8,
}

function formatDays(days: number): string {
  if (days < 1) return '<1d'
  return `${Math.round(days)}d`
}

const percent = (part: number, whole: number) =>
  whole > 0 ? `${Math.round((part / whole) * 100)}%` : '0%'

export function getOfferManagementMetrics(
  filters: OfferReportFilters,
): ReportMetricGridItem[] {
  const factor =
    (RANGE_FACTOR[filters.range] ?? 1) *
    (filters.department === 'all' ? 1 : 0.45) *
    (filters.recruiter === 'all' ? 1 : 0.35) *
    filters.extraFactor
  const scale = (n: number) => Math.max(0, Math.round(n * factor))

  const created = scale(BASE.created)
  const sent = Math.min(created, scale(BASE.sent))
  const accepted = Math.min(sent, scale(BASE.accepted))
  const revised = Math.min(sent, scale(BASE.revised))
  // Longer ranges include older, slower offers
  const timeFactor = Math.max(1, (RANGE_FACTOR[filters.range] ?? 1) * 0.9)

  return [
    { id: 'created', label: 'Offers Created', value: String(created) },
    { id: 'sent', label: 'Offers Sent', value: String(sent) },
    { id: 'accepted', label: 'Accepted', value: String(accepted) },
    {
      id: 'acceptance-rate',
      label: 'Acceptance Rate',
      value: percent(accepted, sent),
      help: 'Accepted offers as a share of offers sent to candidates.',
    },
    {
      id: 'revision-rate',
      label: 'Revision Rate',
      value: percent(revised, sent),
      help: 'Share of sent offers that were revised at least once before a decision.',
    },
    {
      id: 'time-to-offer',
      label: 'Time to Offer',
      value: formatDays(BASE.timeToOfferDays * timeFactor),
      help: 'Average time from creating an offer to sending it to the candidate.',
    },
    {
      id: 'time-to-accept',
      label: 'Time to Accept',
      value: formatDays(BASE.timeToAcceptDays * timeFactor),
      help: 'Average time from sending an offer to the candidate accepting it.',
    },
  ]
}

/** Days a sent offer can sit unopened before the report flags it. */
export const UNOPENED_OFFER_DAYS = 7

/** Sent offers not opened within UNOPENED_OFFER_DAYS (demo: 1 in the default view). */
export function getUnopenedSentOffers(filters: OfferReportFilters): number {
  const factor =
    (RANGE_FACTOR[filters.range] ?? 1) *
    (filters.department === 'all' ? 1 : 0.45) *
    (filters.recruiter === 'all' ? 1 : 0.35) *
    filters.extraFactor
  return Math.round(1 * factor)
}

/* ------------------------------------------------ where offers ended up */

export type OfferFunnelChip = {
  id: string
  label: string
  count: number
  /** Warning tone for outcomes that need attention */
  tone: 'warning' | 'neutral'
}

export type OfferFunnelStep = {
  id: 'created' | 'sent' | 'accepted'
  title: string
  count: number
  /** Heading for what happened to offers that stopped here */
  outcomeTitle: string
  outcomes: OfferFunnelChip[]
}

export type OfferFunnelBasis = 'created' | 'previous'

export const OFFER_FUNNEL_BASIS_OPTIONS: Array<{
  value: OfferFunnelBasis
  label: string
}> = [
  { value: 'created', label: '% of created' },
  { value: 'previous', label: '% of previous step' },
]

/** Created → Sent → Accepted, with where the others stopped at each step. */
export function getOfferFunnel(filters: OfferReportFilters): OfferFunnelStep[] {
  const factor =
    (RANGE_FACTOR[filters.range] ?? 1) *
    (filters.department === 'all' ? 1 : 0.45) *
    (filters.recruiter === 'all' ? 1 : 0.35) *
    filters.extraFactor
  const scale = (n: number) => Math.max(0, Math.round(n * factor))

  const created = scale(BASE.created)
  const sent = Math.min(created, scale(BASE.sent))
  const accepted = Math.min(sent, scale(BASE.accepted))

  const notSent = created - sent
  const awaitingApproval = Math.round((notSent * 5) / 8)
  const draft = notSent - awaitingApproval

  const noHire = sent - accepted
  const expired = Math.round(noHire / 3)
  const withdrawn = Math.round(noHire / 3)
  const declined = 0
  const awaitingReply = noHire - expired - withdrawn - declined

  const rescinded = Math.min(accepted, scale(1))

  return [
    {
      id: 'created',
      title: 'Created',
      count: created,
      outcomeTitle: 'Not sent yet',
      outcomes: [
        { id: 'not-sent', label: 'not sent', count: notSent, tone: 'warning' },
        { id: 'awaiting-approval', label: 'awaiting approval', count: awaitingApproval, tone: 'neutral' },
        { id: 'draft', label: 'draft', count: draft, tone: 'neutral' },
      ],
    },
    {
      id: 'sent',
      title: 'Sent to candidate',
      count: sent,
      outcomeTitle: 'Sent but no hire',
      outcomes: [
        { id: 'expired', label: 'expired', count: expired, tone: 'warning' },
        { id: 'withdrawn', label: 'withdrawn', count: withdrawn, tone: 'warning' },
        { id: 'declined', label: 'declined', count: declined, tone: 'neutral' },
        { id: 'awaiting-reply', label: 'awaiting reply', count: awaitingReply, tone: 'neutral' },
      ],
    },
    {
      id: 'accepted',
      title: 'Accepted',
      count: accepted,
      outcomeTitle: 'After acceptance',
      outcomes: [
        { id: 'rescinded', label: 'rescinded', count: rescinded, tone: 'warning' },
      ],
    },
  ]
}

/* ------------------------------------------------ who and where offers come from */

export type OfferSourceGrouping = 'recruiter' | 'department' | 'legal-entity'

export const OFFER_SOURCE_GROUPING_OPTIONS: Array<{
  value: OfferSourceGrouping
  label: string
}> = [
  { value: 'recruiter', label: 'By recruiter' },
  { value: 'department', label: 'By department' },
  { value: 'legal-entity', label: 'By legal entity' },
]

export const OFFER_SOURCE_DISPLAY_OPTIONS = [
  { value: 'diagram', label: 'Diagram' },
  { value: 'table', label: 'Table' },
]

/** Relative share of offers per row (default view: 10 / 2 / 1 / 1 / 1). */
const SOURCE_WEIGHTS: Record<
  OfferSourceGrouping,
  Array<{ id: string; label: string; weight: number }>
> = {
  recruiter: [
    { id: 'alex-mercer', label: 'Alex Mercer', weight: 10 },
    { id: 'elena-diaz', label: 'Elena Diaz', weight: 2 },
    { id: 'tina-wong', label: 'Tina Wong', weight: 1 },
    { id: 'markus-vogel', label: 'Markus Vogel', weight: 1 },
    { id: 'priya-nair', label: 'Priya Nair', weight: 1 },
  ],
  department: [
    { id: 'technology', label: 'Technology', weight: 8 },
    { id: 'finance', label: 'Finance', weight: 4 },
    { id: 'marketing', label: 'Marketing', weight: 2 },
    { id: 'hr', label: 'HR', weight: 1 },
  ],
  'legal-entity': [
    { id: 'rst-uk', label: 'Recruitment Smart UK Ltd', weight: 9 },
    { id: 'rst-uae', label: 'Recruitment Smart FZ-LLC (UAE)', weight: 4 },
    { id: 'rst-india', label: 'Recruitment Smart India Pvt Ltd', weight: 2 },
  ],
}

export type OfferSourceRow = {
  id: string
  label: string
  offers: number
  /** Share of all offers in the view, 0–100 */
  share: number
}

/**
 * Offers per recruiter / department / legal entity, largest first. Rows
 * always add up to the "Offers Created" total. A Department or Recruiter
 * filter narrows its own grouping to that one row.
 */
export function getOfferSources(
  filters: OfferReportFilters,
  grouping: OfferSourceGrouping,
): OfferSourceRow[] {
  const total = getOfferFunnel(filters)[0].count
  let rows = SOURCE_WEIGHTS[grouping]
  if (grouping === 'department' && filters.department !== 'all') {
    rows = rows.filter((r) => r.id === filters.department)
  }
  if (grouping === 'recruiter' && filters.recruiter !== 'all') {
    rows = rows.filter((r) => r.id === filters.recruiter)
  }
  if (total === 0 || rows.length === 0) return []

  // Largest-remainder split so the rows sum exactly to the total
  const weightSum = rows.reduce((sum, r) => sum + r.weight, 0)
  const exact = rows.map((r) => (r.weight / weightSum) * total)
  const counts = exact.map(Math.floor)
  let left = total - counts.reduce((a, b) => a + b, 0)
  exact
    .map((value, index) => ({ index, rest: value - Math.floor(value) }))
    .sort((a, b) => b.rest - a.rest)
    .forEach(({ index }) => {
      if (left > 0) {
        counts[index] += 1
        left -= 1
      }
    })

  return rows
    .map((r, i) => ({
      id: r.id,
      label: r.label,
      offers: counts[i],
      share: Math.round((counts[i] / total) * 1000) / 10,
    }))
    .filter((r) => r.offers > 0)
    .sort((a, b) => b.offers - a.offers)
}

/* ------------------------------------------------ why offers didn't go through */

export type OfferStopReason = {
  id: string
  reason: string
  /** Rows the system records itself (no reason entered) read muted */
  systemRecorded: boolean
  outcome: 'withdrawn' | 'rescinded' | 'expired' | 'declined'
  /** When it happened, e.g. "before acceptance" */
  timing?: string
  offers: number
}

/**
 * Every offer that stopped, by recorded reason. Counts match the
 * "Where offers ended up" chips for the same filters.
 */
export function getOfferStopReasons(filters: OfferReportFilters): OfferStopReason[] {
  const [, sent, accepted] = getOfferFunnel(filters)
  const count = (step: OfferFunnelStep, id: string) =>
    step.outcomes.find((o) => o.id === id)?.count ?? 0

  const withdrawn = count(sent, 'withdrawn')
  const issuedInError = Math.ceil(withdrawn / 2)
  const filledElsewhere = withdrawn - issuedInError
  const rescinded = count(accepted, 'rescinded')
  const expired = count(sent, 'expired')
  const declined = count(sent, 'declined')

  const rows: OfferStopReason[] = [
    {
      id: 'issued-in-error',
      reason: 'Offer issued in error',
      systemRecorded: false,
      outcome: 'withdrawn',
      timing: 'before acceptance',
      offers: issuedInError,
    },
    {
      id: 'filled-elsewhere',
      reason: 'Role filled by another candidate',
      systemRecorded: false,
      outcome: 'withdrawn',
      timing: 'before acceptance',
      offers: filledElsewhere,
    },
    {
      id: 'position-closed',
      reason: 'Position closed after budget review',
      systemRecorded: false,
      outcome: 'rescinded',
      timing: 'after acceptance',
      offers: rescinded,
    },
    {
      id: 'expired',
      reason: 'No reason needed: the candidate didn’t reply in time',
      systemRecorded: true,
      outcome: 'expired',
      offers: expired,
    },
    {
      id: 'declined',
      reason:
        declined > 0
          ? 'Candidate declined the offer'
          : 'No offers were declined',
      systemRecorded: declined === 0,
      outcome: 'declined',
      offers: declined,
    },
  ]
  // Hide empty entered reasons; keep the system rows so a zero still reads clearly
  return rows.filter((row) => row.offers > 0 || row.systemRecorded)
}
