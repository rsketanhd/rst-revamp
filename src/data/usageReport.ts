/**
 * Usage Report (Reports → Leadership Reports). Demo consumption events
 * against plan limits, plus the sensitive data access log. Events are built
 * deterministically so "consumed after" and "remaining" always add up.
 */

const DAY_MS = 24 * 60 * 60 * 1000
const MINUTE_MS = 60 * 1000

export type UsageFeatureId =
  | 'job-activations'
  | 'rs-plus'
  | 'email-limit'
  | 'phone-unlock'
  | 'email-unlock'
  | 'screening-chatbot'

export type UsageFeature = {
  id: UsageFeatureId
  label: string
  action: string
  /** Plan limit; null = unlimited */
  limit: number | null
  /** Units used per event */
  unitsPerEvent: number
}

export const USAGE_FEATURES: UsageFeature[] = [
  { id: 'job-activations', label: 'Job Activations', action: 'Job Created', limit: null, unitsPerEvent: 1 },
  { id: 'rs-plus', label: 'RS Plus Recommendations', action: 'Recommendations Fetched', limit: 500, unitsPerEvent: 2 },
  { id: 'email-limit', label: 'Email Limit', action: 'Email Sent', limit: null, unitsPerEvent: 1 },
  { id: 'phone-unlock', label: 'Phone Unlock allowed', action: 'Phone Unlocked', limit: 50, unitsPerEvent: 1 },
  { id: 'email-unlock', label: 'Email Unlocks allowed', action: 'Email Unlocked', limit: 75, unitsPerEvent: 1 },
  { id: 'screening-chatbot', label: 'Screening Chatbot Limit', action: 'Screening Chatbot', limit: 20, unitsPerEvent: 1 },
]

export type UsageUser = { id: string; name: string; email: string | null }

export const USAGE_USERS: UsageUser[] = [
  { id: 'olivia', name: 'Olivia Mackenzie', email: 'olivia.mackenzie@recruitmentsmart.com' },
  { id: 'sarah', name: 'Sarah Johnson', email: 'sarah.johnson@recruitmentsmart.com' },
  { id: 'alexander', name: 'Alexander Mathew', email: 'alexander.mathew@recruitmentsmart.com' },
  { id: 'priya', name: 'Priya Nair', email: 'priya.nair@recruitmentsmart.com' },
  { id: 'james', name: 'James Okafor', email: 'james.okafor@recruitmentsmart.com' },
  { id: 'system', name: 'System', email: null },
]

export type UsageEvent = {
  id: string
  at: Date
  user: UsageUser
  feature: UsageFeature
  quantity: number
  /** Running total for the feature after this event */
  consumedAfter: number
  /** null when the feature is unlimited */
  remaining: number | null
  breach: boolean
}

/** Small stable pseudo-random sequence so the demo log never changes between renders. */
function seeded(seed: number) {
  let s = seed
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648
    return s / 2147483648
  }
}

/** How often each feature shows up in the log. */
const FEATURE_WEIGHTS: Record<UsageFeatureId, number> = {
  'job-activations': 2,
  'rs-plus': 5,
  'email-limit': 4,
  'phone-unlock': 2,
  'email-unlock': 1,
  'screening-chatbot': 2,
}

function buildUsageEvents(): UsageEvent[] {
  const rand = seeded(42)
  const pool = USAGE_FEATURES.flatMap((f) => Array(FEATURE_WEIGHTS[f.id]).fill(f) as UsageFeature[])
  const people = USAGE_USERS.filter((u) => u.id !== 'system')
  const now = Date.now()

  // Oldest first, so running totals build up in time order
  const raw = Array.from({ length: 160 }, (_, i) => {
    const feature = pool[Math.floor(rand() * pool.length)]
    const user =
      feature.id === 'job-activations' && rand() < 0.4
        ? USAGE_USERS[USAGE_USERS.length - 1]
        : people[Math.floor(rand() * people.length)]
    const daysAgo = 60 - (i * 60) / 160
    const at = new Date(now - daysAgo * DAY_MS - Math.floor(rand() * 600) * MINUTE_MS)
    return { feature, user, at }
  })

  const consumed = new Map<UsageFeatureId, number>()
  const events = raw.map((e, i) => {
    const after = (consumed.get(e.feature.id) ?? 0) + e.feature.unitsPerEvent
    consumed.set(e.feature.id, after)
    const remaining = e.feature.limit === null ? null : e.feature.limit - after
    return {
      id: `ue-${i + 1}`,
      at: e.at,
      user: e.user,
      feature: e.feature,
      quantity: e.feature.unitsPerEvent,
      consumedAfter: after,
      remaining: remaining === null ? null : Math.max(0, remaining),
      breach: remaining !== null && remaining < 0,
    }
  })
  return events.reverse()
}

export const USAGE_EVENTS: UsageEvent[] = buildUsageEvents()

export type UsageRange = 'last-7' | 'last-30' | 'last-90' | 'all'

export const USAGE_RANGE_OPTIONS: Array<{ value: UsageRange; label: string }> = [
  { value: 'last-7', label: 'Last 7 days' },
  { value: 'last-30', label: 'Last 30 days' },
  { value: 'last-90', label: 'Last 90 days' },
  { value: 'all', label: 'All time' },
]

const RANGE_DAYS: Record<UsageRange, number> = {
  'last-7': 7,
  'last-30': 30,
  'last-90': 90,
  all: Number.POSITIVE_INFINITY,
}

export function inRange(at: Date, range: UsageRange): boolean {
  return Date.now() - at.getTime() <= RANGE_DAYS[range] * DAY_MS
}

export const USAGE_FEATURE_OPTIONS = [
  { value: '', label: 'All features' },
  ...USAGE_FEATURES.map((f) => ({ value: f.id, label: f.label })),
]

export const USAGE_USER_OPTIONS = [
  { value: '', label: 'All users' },
  ...USAGE_USERS.map((u) => ({ value: u.id, label: u.name })),
]

export type UsageFilters = { range: UsageRange; feature: string; user: string }

export function filterUsageEvents(filters: UsageFilters): UsageEvent[] {
  return USAGE_EVENTS.filter(
    (e) =>
      inRange(e.at, filters.range) &&
      (!filters.feature || e.feature.id === filters.feature) &&
      (!filters.user || e.user.id === filters.user),
  )
}

/** Latest position per feature, for the summary cards. */
export function getFeatureStanding() {
  return USAGE_FEATURES.map((feature) => {
    const latest = USAGE_EVENTS.find((e) => e.feature.id === feature.id)
    return {
      feature,
      consumed: latest?.consumedAfter ?? 0,
      remaining: feature.limit === null ? null : feature.limit - (latest?.consumedAfter ?? 0),
    }
  })
}

/* ------------------------------------------------ sensitive data access log */

export type SensitiveItemType =
  | 'Offer compensation'
  | 'Candidate PII'
  | 'Internal notes'
  | 'Rejection reasons'
  | 'Interview assessments'

const SENSITIVE_TYPES: SensitiveItemType[] = [
  'Candidate PII',
  'Offer compensation',
  'Interview assessments',
  'Internal notes',
  'Rejection reasons',
]

export type SensitiveAccessEntry = {
  id: string
  at: Date
  user: UsageUser
  itemType: SensitiveItemType
  /** The record opened, e.g. a candidate */
  record: string
}

function buildSensitiveLog(candidateNames: string[]): SensitiveAccessEntry[] {
  const rand = seeded(7)
  const people = USAGE_USERS.filter((u) => u.id !== 'system')
  const now = Date.now()
  return Array.from({ length: 140 }, (_, i) => ({
    id: `sa-${i + 1}`,
    at: new Date(now - (i * 60 * DAY_MS) / 140 - Math.floor(rand() * 300) * MINUTE_MS),
    user: people[Math.floor(rand() * people.length)],
    itemType: SENSITIVE_TYPES[Math.floor(rand() * SENSITIVE_TYPES.length)],
    record: candidateNames[Math.floor(rand() * candidateNames.length)] ?? 'Candidate',
  }))
}

let sensitiveCache: SensitiveAccessEntry[] | null = null

/** One entry per person, item and 10 minutes — newest first. */
export function getSensitiveAccessLog(candidateNames: string[]): SensitiveAccessEntry[] {
  if (!sensitiveCache) sensitiveCache = buildSensitiveLog(candidateNames)
  return sensitiveCache
}

export function formatUsageTimestamp(at: Date): string {
  const date = at.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
  const time = at.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
  return `${date}, ${time}`
}
