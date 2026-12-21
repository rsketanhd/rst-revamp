import { TALENT_POOLS } from './talentCrm'
import { INITIAL_BADGE_RULES } from './talentCrmSettings'
import type { CampaignChannel, CampaignStatus } from './campaigns'

/**
 * Talent CRM report (Reports → Module Reports). Demo campaign sends are
 * stored per day so every filter, the KPI cards, the daily chart and the
 * per-campaign table all add up to the same numbers.
 */

/* ------------------------------------------------ dates */

const DAY_MS = 24 * 60 * 60 * 1000
const pad = (n: number) => String(n).padStart(2, '0')

export const formatShortDate = (d: Date) =>
  d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })

export const formatLongDate = (d: Date) =>
  d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

const formatDate = (d: Date) =>
  `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`

/** Start of today, so "days ago" maps to whole calendar days. */
function today(): Date {
  const now = new Date()
  return new Date(now.getFullYear(), now.getMonth(), now.getDate())
}

export function daysAgoDate(daysAgo: number): Date {
  return new Date(today().getTime() - daysAgo * DAY_MS)
}

export type TalentCrmRange = 'last-7' | 'last-30' | 'last-90'

const RANGE_DAYS: Record<TalentCrmRange, number> = {
  'last-7': 7,
  'last-30': 30,
  'last-90': 90,
}

function rangeLabel(days: number): string {
  return `${formatDate(daysAgoDate(days - 1))} – ${formatDate(today())}`
}

export const TALENT_CRM_RANGE_OPTIONS: Array<{ value: TalentCrmRange; label: string }> = [
  { value: 'last-7', label: rangeLabel(7) },
  { value: 'last-30', label: rangeLabel(30) },
  { value: 'last-90', label: rangeLabel(90) },
]

export const DEFAULT_TALENT_CRM_RANGE: TalentCrmRange = 'last-30'

export function rangeDays(range: TalentCrmRange): number {
  return RANGE_DAYS[range]
}

/* ------------------------------------------------ campaigns */

export type ReportCampaign = {
  id: string
  name: string
  talentPool: string
  channel: CampaignChannel
  status: CampaignStatus
  owner: string
  /** [days ago, messages sent that day] */
  sends: Array<[number, number]>
  /** Share of sent messages that were delivered (0–100) */
  deliveredPercent: number
  replied: number
  /** Messages the communication rules held back */
  skippedByRules: number
  /** Candidates who went further after the messages (whole campaign) */
  engagement?: {
    opened: number
    clicked: number
    applied: number
    interviewed: number
    hired: number
  }
}

const POOL = TALENT_POOLS.map((p) => p.name)

export const REPORT_CAMPAIGNS: ReportCampaign[] = [
  {
    id: 'rc-1',
    name: 'Weekly Outreach for Senior Software Engineers',
    talentPool: POOL[1],
    channel: 'Email',
    status: 'completed',
    owner: 'Olivia Mackenzie',
    sends: [[0, 5], [7, 4], [12, 3]],
    deliveredPercent: 92,
    replied: 0,
    skippedByRules: 0,
    engagement: { opened: 6, clicked: 2, applied: 0, interviewed: 0, hired: 0 },
  },
  {
    id: 'rc-2',
    name: 'Finance Analyst Skip Wait Test',
    talentPool: POOL[0],
    channel: 'Email',
    status: 'completed',
    owner: 'Olivia Mackenzie',
    sends: [[0, 3]],
    deliveredPercent: 100,
    replied: 0,
    skippedByRules: 0,
    engagement: { opened: 2, clicked: 0, applied: 0, interviewed: 0, hired: 0 },
  },
  {
    id: 'rc-3',
    name: 'Product Manager Intro Flow',
    talentPool: POOL[5],
    channel: 'Email',
    status: 'completed',
    owner: 'Priya Nair',
    sends: [[4, 3]],
    deliveredPercent: 100,
    replied: 1,
    skippedByRules: 0,
    engagement: { opened: 2, clicked: 1, applied: 1, interviewed: 0, hired: 0 },
  },
  {
    id: 'rc-4',
    name: 'Weekly Outreach for Senior Software Engineers (copy)',
    talentPool: POOL[1],
    channel: 'Email',
    status: 'active',
    owner: 'Olivia Mackenzie',
    sends: [[0, 1], [4, 2]],
    deliveredPercent: 67,
    replied: 0,
    skippedByRules: 4,
    engagement: { opened: 1, clicked: 0, applied: 0, interviewed: 0, hired: 0 },
  },
  {
    id: 'rc-5',
    name: 'Sales Leadership Warm-up',
    talentPool: POOL[2],
    channel: 'Email',
    status: 'completed',
    owner: 'Alexander Mathew',
    sends: [[12, 2]],
    deliveredPercent: 100,
    replied: 2,
    skippedByRules: 0,
    engagement: { opened: 2, clicked: 1, applied: 1, interviewed: 1, hired: 0 },
  },
  {
    id: 'rc-6',
    name: 'Field Technician Email Campaign',
    talentPool: POOL[4],
    channel: 'Email',
    status: 'active',
    owner: 'James Okafor',
    sends: [[4, 1]],
    deliveredPercent: 100,
    replied: 0,
    skippedByRules: 2,
  },
  {
    id: 'rc-7',
    name: 'Intern Applicants Lead Outreach',
    talentPool: POOL[3],
    channel: 'Email',
    status: 'completed',
    owner: 'Sarah Johnson',
    sends: [[7, 1]],
    deliveredPercent: 100,
    replied: 0,
    skippedByRules: 0,
  },
  {
    id: 'rc-8',
    name: 'Finance Analyst Reply + Click Test',
    talentPool: POOL[0],
    channel: 'Email',
    status: 'completed',
    owner: 'Olivia Mackenzie',
    sends: [[1, 1]],
    deliveredPercent: 100,
    replied: 1,
    skippedByRules: 0,
    engagement: { opened: 1, clicked: 1, applied: 0, interviewed: 0, hired: 0 },
  },
  {
    id: 'rc-9',
    name: 'Product Manager Follow-up',
    talentPool: POOL[5],
    channel: 'Email',
    status: 'active',
    owner: 'Priya Nair',
    sends: [],
    deliveredPercent: 0,
    replied: 0,
    skippedByRules: 3,
  },
  {
    id: 'rc-10',
    name: 'Field Technician Email Campaign (Northeast)',
    talentPool: POOL[4],
    channel: 'Email',
    status: 'paused',
    owner: 'Olivia Mackenzie',
    sends: [],
    deliveredPercent: 0,
    replied: 0,
    skippedByRules: 0,
  },
  {
    id: 'rc-11',
    name: 'Remote PM SMS Nudge',
    talentPool: POOL[5],
    channel: 'SMS',
    status: 'draft',
    owner: 'Alexander Mathew',
    sends: [],
    deliveredPercent: 0,
    replied: 0,
    skippedByRules: 0,
  },
  {
    id: 'rc-12',
    name: 'Sales Leadership Event Invite',
    talentPool: POOL[2],
    channel: 'SMS',
    status: 'draft',
    owner: 'Sarah Johnson',
    sends: [],
    deliveredPercent: 0,
    replied: 0,
    skippedByRules: 0,
  },
]

/* ------------------------------------------------ filters */

export type TalentCrmFiltersState = {
  range: TalentCrmRange
  pool: string
  owner: string
  channel: '' | CampaignChannel
}

const uniqueSorted = (values: string[]) => [...new Set(values)].sort()

export const TALENT_CRM_POOL_OPTIONS = [
  { value: '', label: 'All talent pools' },
  ...uniqueSorted(REPORT_CAMPAIGNS.map((c) => c.talentPool)).map((p) => ({ value: p, label: p })),
]

export const TALENT_CRM_OWNER_OPTIONS = [
  { value: '', label: 'All owners' },
  ...uniqueSorted(REPORT_CAMPAIGNS.map((c) => c.owner)).map((o) => ({ value: o, label: o })),
]

export const TALENT_CRM_CHANNEL_OPTIONS: Array<{ value: '' | CampaignChannel; label: string }> = [
  { value: '', label: 'All channels' },
  { value: 'Email', label: 'Email' },
  { value: 'SMS', label: 'SMS' },
]

/** Campaigns matching the pool / owner / channel filters (any date). */
export function filterReportCampaigns(filters: TalentCrmFiltersState): ReportCampaign[] {
  return REPORT_CAMPAIGNS.filter(
    (c) =>
      (!filters.pool || c.talentPool === filters.pool) &&
      (!filters.owner || c.owner === filters.owner) &&
      (!filters.channel || c.channel === filters.channel),
  )
}

/** Messages a campaign sent between `fromDaysAgo` (inclusive) and `toDaysAgo` (exclusive). */
export function sentBetween(campaign: ReportCampaign, toDaysAgo: number, fromDaysAgo: number): number {
  return campaign.sends
    .filter(([daysAgo]) => daysAgo >= toDaysAgo && daysAgo < fromDaysAgo)
    .reduce((sum, [, count]) => sum + count, 0)
}

/* ------------------------------------------------ outreach usage */

export type UsageStat = {
  id: 'email' | 'sms' | 'campaigns' | 'total'
  label: string
  value: number
  previous: number
}

/** KPI cards: this period vs the previous period of the same length. */
export function getOutreachUsage(filters: TalentCrmFiltersState): UsageStat[] {
  const days = rangeDays(filters.range)
  const campaigns = filterReportCampaigns(filters)
  const sum = (channel: CampaignChannel, from: number, to: number) =>
    campaigns
      .filter((c) => c.channel === channel)
      .reduce((total, c) => total + sentBetween(c, from, to), 0)
  const runs = (from: number, to: number) =>
    campaigns.filter((c) => sentBetween(c, from, to) > 0).length

  const email = sum('Email', 0, days)
  const sms = sum('SMS', 0, days)
  const emailPrev = sum('Email', days, days * 2)
  const smsPrev = sum('SMS', days, days * 2)

  return [
    { id: 'email', label: 'Emails Sent', value: email, previous: emailPrev },
    { id: 'sms', label: 'SMS Sent', value: sms, previous: smsPrev },
    { id: 'campaigns', label: 'Campaigns Run', value: runs(0, days), previous: runs(days, days * 2) },
    { id: 'total', label: 'Total Sent', value: email + sms, previous: emailPrev + smsPrev },
  ]
}

export type ChannelLimits = {
  channel: CampaignChannel
  planLimit: number
  dailyLimit: number
  alertPercent: number
}

export const CHANNEL_LIMITS: Record<CampaignChannel, ChannelLimits> = {
  Email: { channel: 'Email', planLimit: 60000, dailyLimit: 400, alertPercent: 80 },
  SMS: { channel: 'SMS', planLimit: 6000, dailyLimit: 200, alertPercent: 80 },
}

export type ChannelUsage = ChannelLimits & {
  /** Sent in the filtered period */
  sentInPeriod: number
  /** Whole company, all time — plan usage ignores filters */
  usedAllTime: number
  /** Whole company, this calendar month */
  thisMonth: number
  /** One value per day of the period, oldest first */
  daily: Array<{ date: Date; value: number }>
}

export function getChannelUsage(
  filters: TalentCrmFiltersState,
  channel: CampaignChannel,
): ChannelUsage {
  const days = rangeDays(filters.range)
  const all = REPORT_CAMPAIGNS.filter((c) => c.channel === channel)
  const filtered = filterReportCampaigns(filters).filter((c) => c.channel === channel)
  const dayOfMonth = today().getDate()

  const daily = Array.from({ length: days }, (_, i) => {
    const daysAgo = days - 1 - i
    return {
      date: daysAgoDate(daysAgo),
      value: filtered.reduce((sum, c) => sum + sentBetween(c, daysAgo, daysAgo + 1), 0),
    }
  })

  return {
    ...CHANNEL_LIMITS[channel],
    sentInPeriod: daily.reduce((sum, d) => sum + d.value, 0),
    usedAllTime: all.reduce((sum, c) => sum + sentBetween(c, 0, Number.MAX_SAFE_INTEGER), 0),
    thisMonth: all.reduce((sum, c) => sum + sentBetween(c, 0, dayOfMonth), 0),
    daily,
  }
}

/* ------------------------------------------------ talent pool limits */

export const TALENT_POOL_PLAN_LIMIT = 50
export const CANDIDATES_PER_POOL_LIMIT = 5000

export function getTalentPoolLimits() {
  const largest = [...TALENT_POOLS].sort((a, b) => b.candidateCount - a.candidateCount)[0]
  return {
    pools: TALENT_POOLS.length,
    poolLimit: TALENT_POOL_PLAN_LIMIT,
    largestPool: largest,
    candidateLimit: CANDIDATES_PER_POOL_LIMIT,
  }
}

/* ------------------------------------------------ per-campaign breakdown */

export type CampaignMonth = 'whole' | 'this-month' | 'last-month'

export const CAMPAIGN_MONTH_OPTIONS: Array<{ value: CampaignMonth; label: string }> = [
  { value: 'whole', label: 'Whole period' },
  {
    value: 'this-month',
    label: today().toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }),
  },
  {
    value: 'last-month',
    label: new Date(today().getFullYear(), today().getMonth() - 1, 1).toLocaleDateString(
      'en-GB',
      { month: 'long', year: 'numeric' },
    ),
  },
]

export type CampaignBreakdownRow = {
  id: string
  name: string
  talentPool: string
  channel: CampaignChannel
  status: CampaignStatus
  owner: string
  emailsSent: number
  smsSent: number
  /** null when nothing was sent */
  deliveredPercent: number | null
  replied: number
  skippedByRules: number
}

/**
 * Campaigns that sent in the period, plus drafts and live or paused ones,
 * most messages first.
 */
export function getCampaignBreakdown(
  filters: TalentCrmFiltersState,
  month: CampaignMonth,
): CampaignBreakdownRow[] {
  const days = rangeDays(filters.range)
  const dayOfMonth = today().getDate()
  // Month narrows the period to that calendar month
  const window: [number, number] =
    month === 'this-month'
      ? [0, Math.min(days, dayOfMonth)]
      : month === 'last-month'
        ? [dayOfMonth, days]
        : [0, days]

  return filterReportCampaigns(filters)
    .map((c) => {
      const sent = window[1] > window[0] ? sentBetween(c, window[0], window[1]) : 0
      return {
        id: c.id,
        name: c.name,
        talentPool: c.talentPool,
        channel: c.channel,
        status: c.status,
        owner: c.owner,
        emailsSent: c.channel === 'Email' ? sent : 0,
        smsSent: c.channel === 'SMS' ? sent : 0,
        deliveredPercent: sent > 0 ? c.deliveredPercent : null,
        replied: sent > 0 ? c.replied : 0,
        skippedByRules: c.skippedByRules,
      }
    })
    .filter(
      (row) =>
        row.emailsSent + row.smsSent > 0 ||
        ['draft', 'active', 'paused'].includes(row.status),
    )
    .sort((a, b) => b.emailsSent + b.smsSent - (a.emailsSent + a.smsSent))
}

/* ------------------------------------------------ communication rules */

export type RuleOutcomeId =
  | 'attempted'
  | 'sent'
  | 'cooldown'
  | 'rescheduled'
  | 'priority'
  | 'blocked'
  | 'unsubscribed'
  | 'weeklyCap'

type RuleHolds = {
  /** Waited: contacted too recently, still not sent */
  cooldown: number
  /** Held at first, then sent later (already counted in sent) */
  rescheduled: number
  priority: number
  blocked: number
  unsubscribed: number
  weeklyCap: number
}

/**
 * What the rules did per campaign. Everything except `rescheduled` stopped a
 * message, so those add up to the campaign's "Skipped by rules".
 */
const RULE_HOLDS: Record<string, RuleHolds> = {
  'rc-1': { cooldown: 0, rescheduled: 2, priority: 0, blocked: 0, unsubscribed: 0, weeklyCap: 0 },
  'rc-4': { cooldown: 3, rescheduled: 1, priority: 0, blocked: 0, unsubscribed: 1, weeklyCap: 0 },
  'rc-6': { cooldown: 0, rescheduled: 0, priority: 0, blocked: 1, unsubscribed: 0, weeklyCap: 1 },
  'rc-9': { cooldown: 2, rescheduled: 0, priority: 1, blocked: 0, unsubscribed: 0, weeklyCap: 0 },
}

export type RuleOutcome = { id: RuleOutcomeId; label: string; value: number; description: string }

export function getCommunicationRuleOutcomes(filters: TalentCrmFiltersState): RuleOutcome[] {
  const days = rangeDays(filters.range)
  const campaigns = filterReportCampaigns(filters)
  const sent = campaigns.reduce((sum, c) => sum + sentBetween(c, 0, days), 0)
  const holds = campaigns.reduce<RuleHolds>(
    (sum, c) => {
      const h = RULE_HOLDS[c.id]
      if (!h) return sum
      return {
        cooldown: sum.cooldown + h.cooldown,
        rescheduled: sum.rescheduled + h.rescheduled,
        priority: sum.priority + h.priority,
        blocked: sum.blocked + h.blocked,
        unsubscribed: sum.unsubscribed + h.unsubscribed,
        weeklyCap: sum.weeklyCap + h.weeklyCap,
      }
    },
    { cooldown: 0, rescheduled: 0, priority: 0, blocked: 0, unsubscribed: 0, weeklyCap: 0 },
  )
  const attempted =
    sent + holds.cooldown + holds.priority + holds.blocked + holds.unsubscribed + holds.weeklyCap

  return [
    { id: 'attempted', label: 'Attempted', value: attempted, description: 'Messages campaigns tried to send.' },
    { id: 'sent', label: 'Sent', value: sent, description: 'Messages that went out.' },
    {
      id: 'cooldown',
      label: 'Held by cooldown',
      value: holds.cooldown,
      description: 'Waited because the candidate was contacted too recently.',
    },
    {
      id: 'rescheduled',
      label: 'Rescheduled & sent',
      value: holds.rescheduled,
      description: 'Held at first, then sent later.',
    },
    {
      id: 'priority',
      label: 'Skipped for priority',
      value: holds.priority,
      description: 'Gave way to a higher-priority campaign.',
    },
    {
      id: 'blocked',
      label: 'Blocked — prevented',
      value: holds.blocked,
      description: 'Not sent: the candidate is blocked.',
    },
    {
      id: 'unsubscribed',
      label: 'Unsubscribed — prevented',
      value: holds.unsubscribed,
      description: 'Not sent: the candidate unsubscribed.',
    },
    {
      id: 'weeklyCap',
      label: 'Weekly cap reached',
      value: holds.weeklyCap,
      description: 'Waited for the weekly maximum per candidate.',
    },
  ]
}

export type RuleInsight = {
  id: string
  message: string
  basis: string
  /** Candidates the insight is about */
  candidates: Array<{ id: string; name: string }>
}

const INSIGHT_ADVICE: Partial<Record<RuleOutcomeId, string>> = {
  cooldown:
    'Fewer follow-ups, or a shorter cooldown in Communication Rules, would reach these candidates sooner.',
  priority:
    'Review campaign priorities so lower-priority campaigns are not crowded out.',
  weeklyCap:
    'Spread sends across the week, or raise the weekly maximum per candidate.',
  blocked: 'Check whether these candidates should stay blocked.',
  unsubscribed: 'Remove unsubscribed candidates from the pool to keep it campaign ready.',
}

/** Up to three insights, drawn only from the outcome numbers. */
export function getRuleInsights(
  outcomes: RuleOutcome[],
  candidates: Array<{ id: string; name: string }>,
): RuleInsight[] {
  const attempted = outcomes.find((o) => o.id === 'attempted')?.value ?? 0
  if (attempted === 0) return []
  let next = 0
  const pick = (count: number) =>
    Array.from({ length: count }, () => candidates[next++ % Math.max(1, candidates.length)]).filter(Boolean)

  return outcomes
    .filter((o) => INSIGHT_ADVICE[o.id] && o.value > 0)
    .sort((a, b) => b.value - a.value)
    .slice(0, 3)
    .map((o) => {
      const share = Math.round((o.value / attempted) * 100)
      const what = o.label.split(' — ')[0].toLowerCase()
      return {
        id: o.id,
        message: `${o.label.split(' — ')[0]} affected ${share}% of attempts. ${INSIGHT_ADVICE[o.id]}`,
        basis: `Based on ${o.value} ${what} of ${attempted} attempts`,
        candidates: pick(o.value),
      }
    })
}

/* ------------------------------------------------ campaign performance */

export type FunnelStepId =
  | 'sent'
  | 'delivered'
  | 'opened'
  | 'clicked'
  | 'replied'
  | 'applied'
  | 'interviewed'
  | 'hired'

export type OutreachFunnelStep = { id: FunnelStepId; label: string; value: number }

/** Days after the first message in which a job move still counts. */
export const ATTRIBUTION_WINDOW_DAYS = 60

/**
 * Sent → Hired for campaigns that sent in the period. Each campaign's
 * engagement is counted in proportion to how much of it was sent in the period.
 */
export function getOutreachFunnel(filters: TalentCrmFiltersState): OutreachFunnelStep[] {
  const days = rangeDays(filters.range)
  const totals = { sent: 0, delivered: 0, opened: 0, clicked: 0, replied: 0, applied: 0, interviewed: 0, hired: 0 }

  for (const c of filterReportCampaigns(filters)) {
    const inPeriod = sentBetween(c, 0, days)
    if (inPeriod === 0) continue
    const share = inPeriod / sentBetween(c, 0, Number.MAX_SAFE_INTEGER)
    const part = (n: number) => Math.round(n * share)
    const e = c.engagement ?? { opened: 0, clicked: 0, applied: 0, interviewed: 0, hired: 0 }
    totals.sent += inPeriod
    totals.delivered += Math.round((inPeriod * c.deliveredPercent) / 100)
    totals.opened += c.channel === 'Email' ? part(e.opened) : 0
    totals.clicked += part(e.clicked)
    totals.replied += part(c.replied)
    totals.applied += part(e.applied)
    totals.interviewed += part(e.interviewed)
    totals.hired += part(e.hired)
  }

  return [
    { id: 'sent', label: 'Sent', value: totals.sent },
    { id: 'delivered', label: 'Delivered', value: totals.delivered },
    { id: 'opened', label: 'Opened (email)', value: totals.opened },
    { id: 'clicked', label: 'Clicked', value: totals.clicked },
    { id: 'replied', label: 'Replied', value: totals.replied },
    { id: 'applied', label: 'Applied', value: totals.applied },
    { id: 'interviewed', label: 'Interviewed', value: totals.interviewed },
    { id: 'hired', label: 'Hired', value: totals.hired },
  ]
}

/** Campaigns in scope (pool / owner / channel), archived ones left out. */
export function getCampaignStatusCounts(filters: TalentCrmFiltersState) {
  const order: CampaignStatus[] = ['active', 'paused', 'completed', 'draft']
  const campaigns = filterReportCampaigns(filters).filter((c) => c.status !== 'archived')
  return {
    total: campaigns.length,
    statuses: order.map((status) => ({
      status,
      count: campaigns.filter((c) => c.status === status).length,
    })),
  }
}

/** Fewest messages a campaign must send to be ranked by reply rate. */
export const TOP_CAMPAIGN_MIN_SENT = 5

export type TopReplyCampaign = {
  id: string
  name: string
  sent: number
  replied: number
  replyRate: number
}

/** Best three reply rates among campaigns that sent enough messages. */
export function getTopCampaignsByReplyRate(filters: TalentCrmFiltersState): TopReplyCampaign[] {
  const days = rangeDays(filters.range)
  return filterReportCampaigns(filters)
    .map((c) => {
      const sent = sentBetween(c, 0, days)
      const share = sent / Math.max(1, sentBetween(c, 0, Number.MAX_SAFE_INTEGER))
      const replied = Math.round(c.replied * share)
      return {
        id: c.id,
        name: c.name,
        sent,
        replied,
        replyRate: sent > 0 ? (replied / sent) * 100 : 0,
      }
    })
    .filter((c) => c.sent >= TOP_CAMPAIGN_MIN_SENT)
    .sort((a, b) => b.replyRate - a.replyRate || b.sent - a.sent)
    .slice(0, 3)
}

/* ------------------------------------------------ talent pools */

export type PoolHealthBand = 'good' | 'fair' | 'poor'

export type TalentPoolReportRow = {
  id: string
  name: string
  candidates: number
  newInPeriod: number
  /** % of profiles updated within the freshness window */
  freshPercent: number
  /** % not blocked or unsubscribed, with an email or phone number */
  campaignReadyPercent: number
  /** % who clicked or replied to a campaign message */
  engagedPercent: number
  applied: number
  hired: number
  health: number
  healthBand: PoolHealthBand
}

/** Per-pool demo signals, keyed by pool id (pools themselves come from Talent CRM). */
const POOL_SIGNALS: Record<
  string,
  { newShare: number; fresh: number; ready: number; engaged: number; applied: number; hired: number }
> = {
  'tp-finance-analysts': { newShare: 0.04, fresh: 72, ready: 88, engaged: 9, applied: 14, hired: 2 },
  'tp-1': { newShare: 0.3, fresh: 100, ready: 80, engaged: 10, applied: 2, hired: 0 },
  'tp-2': { newShare: 0.02, fresh: 64, ready: 91, engaged: 6, applied: 8, hired: 1 },
  'tp-3': { newShare: 0.12, fresh: 95, ready: 97, engaged: 18, applied: 11, hired: 0 },
  'tp-4': { newShare: 0.05, fresh: 58, ready: 76, engaged: 4, applied: 3, hired: 0 },
  'tp-5': { newShare: 0.09, fresh: 86, ready: 100, engaged: 24, applied: 5, hired: 1 },
}

export function poolHealthBand(score: number): PoolHealthBand {
  if (score >= 80) return 'good'
  if (score >= 50) return 'fair'
  return 'poor'
}

/** Pools the user can see, narrowed by the Talent pool and Owner filters. */
function visiblePools(filters: TalentCrmFiltersState) {
  return TALENT_POOLS.filter(
    (p) =>
      (!filters.pool || p.name === filters.pool) &&
      (!filters.owner || p.owners.includes(filters.owner)),
  )
}

export function getTalentPoolRows(filters: TalentCrmFiltersState): TalentPoolReportRow[] {
  const periodFactor = rangeDays(filters.range) / 30
  return visiblePools(filters).map((pool) => {
    const s = POOL_SIGNALS[pool.id] ?? { newShare: 0.05, fresh: 70, ready: 85, engaged: 8, applied: 0, hired: 0 }
    // Freshness, reachability and engagement make up the health score
    const health = Math.round(s.fresh * 0.3 + s.ready * 0.4 + Math.min(100, s.engaged * 3) * 0.3)
    return {
      id: pool.id,
      name: pool.name,
      candidates: pool.candidateCount,
      newInPeriod: Math.min(pool.candidateCount, Math.round(pool.candidateCount * s.newShare * periodFactor)),
      freshPercent: s.fresh,
      campaignReadyPercent: s.ready,
      engagedPercent: s.engaged,
      applied: s.applied,
      hired: s.hired,
      health,
      healthBand: poolHealthBand(health),
    }
  })
}

export type SourcingSlice = { id: string; label: string; value: number; color: string }

const SOURCE_WEIGHTS: Array<{ id: string; label: string; weight: number; color: string }> = [
  { id: 'database', label: 'Candidate database', weight: 46, color: '#2D2061' },
  { id: 'auto-update', label: 'Auto update', weight: 22, color: '#6D5BD0' },
  { id: 'applications', label: 'Job applications', weight: 15, color: '#9B8CE8' },
  { id: 'referral', label: 'Referral', weight: 8, color: '#C4B8F5' },
  { id: 'import', label: 'LinkedIn import', weight: 5, color: '#E08AB0' },
  { id: 'others', label: 'Others', weight: 4, color: '#C9C6D6' },
]

/** Where pool candidates first entered the Talent CRM — top 5 sources plus Others. */
export function getCandidateSourcing(filters: TalentCrmFiltersState): SourcingSlice[] {
  const total = visiblePools(filters).reduce((sum, p) => sum + p.candidateCount, 0)
  const weightSum = SOURCE_WEIGHTS.reduce((sum, s) => sum + s.weight, 0)
  let left = total
  return SOURCE_WEIGHTS.map((s, i) => {
    const value =
      i === SOURCE_WEIGHTS.length - 1 ? left : Math.round((s.weight / weightSum) * total)
    left -= value
    return { id: s.id, label: s.label, value: Math.max(0, value), color: s.color }
  }).filter((s) => s.value > 0)
}

export type PoolBadgeCount = { id: string; badge: string; members: number }

/** Unique pool members holding each badge (badge rules from Talent CRM settings). */
export function getBadgesAcrossPools(filters: TalentCrmFiltersState): PoolBadgeCount[] {
  const pools = visiblePools(filters)
  const total = pools.reduce((sum, p) => sum + p.candidateCount, 0)
  const share = total / Math.max(1, TALENT_POOLS.reduce((sum, p) => sum + p.candidateCount, 0))
  return INITIAL_BADGE_RULES.map((rule) => ({
    id: rule.id,
    badge: rule.badge,
    members: Math.min(total, Math.round(rule.badgedCount * share)),
  }))
    .filter((b) => b.members > 0)
    .sort((a, b) => b.members - a.members)
}
