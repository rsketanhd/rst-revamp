import { OPEN_RATINGS } from './aiVsRecruiter'
import {
  FUNNEL_STAGES,
  countMonths,
  getFunnelApplications,
  type FunnelApplication,
} from './pipelineFunnel'
import {
  getReportJobs,
  getScoreApplications,
  inPeriod,
  percent,
  plural,
  type ScoreAccuracyFilters,
  type ScoreSource,
} from './scoreAccuracy'

export type SourceId = 'recruiter' | 'ai' | 'portal' | 'careers' | 'chatbot'

/** Each source's name, and how its people are described in a sentence. */
export const SOURCES: Array<{ id: SourceId; name: string; people: string }> = [
  { id: 'recruiter', name: 'Added by a recruiter', people: 'people added by a recruiter' },
  { id: 'ai', name: 'AI recommendation', people: 'AI recommendations' },
  { id: 'portal', name: 'Candidate Portal', people: 'people from the Candidate Portal' },
  { id: 'careers', name: 'Careers Page', people: 'people from the Careers Page' },
  { id: 'chatbot', name: 'Screening Chatbot', people: 'people from the Screening Chatbot' },
]

/** Below this many applications, one person changes a percentage too much. */
const COUNT_TO_COMPARE = 20
/** Below this many hires, the finding says how few there are. */
const HIRES_NEEDED = 30

const MOVED_FORWARD = 1
const INTERVIEW = FUNNEL_STAGES.indexOf('Interview')
const OFFER = FUNNEL_STAGES.indexOf('Offer')
const HIRED = FUNNEL_STAGES.indexOf('Hired')

export type SourceApplication = FunnelApplication & {
  source: SourceId
  /** AI's Suitability score, or null when not scored */
  suitability: number | null
  /** CV Relevancy stars from the team, 0 when not rated */
  stars: number
  rejectedForFit: boolean
  /** Days from applying to being hired, or null when not hired */
  daysToHire: number | null
}

export type SourceStats = {
  /** null for all sources together */
  id: SourceId | null
  name: string
  applications: number
  /** Applications by the furthest stage they reached */
  byStage: number[]
  movedForward: number
  interview: number
  offer: number
  hired: number
  /** The middle value, or null when no one was hired */
  daysToHire: number | null
  suitability: number | null
  scored: number
  stars: number | null
  ratings: number
  rejectedForFit: number
}

export type SourceEffectivenessReport = {
  applications: SourceApplication[]
  /** Only sources with applications, most applications first */
  sources: SourceStats[]
  all: SourceStats
  months: Array<{ key: string; count: number }>
}

/* ------------------------------------------------------------------ sample data */

/**
 * Where each application came from, by its place in getScoreApplications().
 * Everyone else was added by a recruiter.
 */
const SOURCE_PLACES: Record<ScoreSource, Partial<Record<SourceId, number[]>>> = {
  applicants: {
    ai: [84],
    portal: [3, 18, 24, 35, 46],
    careers: [13, 27, 33, 40, 52],
    chatbot: [30, 43],
  },
  ai: {
    ai: [0, 1, 5, 9, 13, 17, 21, 25, 29, 33, 37, 41, 45, 49, 53, 57, 61, 65, 78, 79],
  },
}

/** Average score of people without a decision, whose score no other report shows. */
const OPEN_SCORES: Record<SourceId, number> = {
  recruiter: 60,
  ai: 81,
  portal: 26,
  careers: 19,
  chatbot: 12,
}
const SCORE_STEPS = [0, 9, -7, 4, -11, 12, -3, -9, 5]

const DAYS_TO_HIRE: Record<SourceId, number[]> = {
  recruiter: [0.2, 0.3, 0.8],
  ai: [22, 12],
  portal: [],
  careers: [],
  chatbot: [],
}

/** Ratings of people without a decision: the same places as in AI vs Recruiter. */
function placeOpenRatings(source: ScoreSource) {
  const items = getScoreApplications(source)
  const jobs = getReportJobs()
  return new Map(
    OPEN_RATINGS[source].map(([, job, score, stars]) => [
      items.findIndex(
        (item) => item.kind === 'open' && item.hasScore && item.job.code === jobs[job].code,
      ),
      { score, stars },
    ]),
  )
}

/** The same applications as Pipeline funnel, with their source. */
function getSourceApplications(): SourceApplication[] {
  const applicantCount = getScoreApplications('applicants').length
  const openRatings = { applicants: placeOpenRatings('applicants'), ai: placeOpenRatings('ai') }
  const hiresSoFar: Partial<Record<SourceId, number>> = {}

  return getFunnelApplications().map((item, index) => {
    const list: ScoreSource = index < applicantCount ? 'applicants' : 'ai'
    const place = list === 'applicants' ? index : index - applicantCount
    const source =
      SOURCES.find(({ id }) => SOURCE_PLACES[list][id]?.includes(place))?.id ?? 'recruiter'
    const { record } = item
    const extra = { source, daysToHire: null as number | null }
    if (item.stage === HIRED) {
      const hire = hiresSoFar[source] ?? 0
      hiresSoFar[source] = hire + 1
      extra.daysToHire = DAYS_TO_HIRE[source][hire] ?? null
    }
    if (record.kind === 'scored') {
      return {
        ...item,
        ...extra,
        suitability: record.score,
        stars: record.stars,
        rejectedForFit: record.fitReason !== null,
      }
    }
    const rating = openRatings[list].get(place)
    const openScore = OPEN_SCORES[source] + SCORE_STEPS[index % SCORE_STEPS.length]
    return {
      ...item,
      ...extra,
      suitability: record.hasScore ? (rating?.score ?? openScore) : null,
      stars: rating?.stars ?? 0,
      rejectedForFit: false,
    }
  })
}

/* ------------------------------------------------------------------ report */

function average(values: number[]): number | null {
  return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null
}

function middle(values: number[]): number | null {
  if (values.length === 0) return null
  const sorted = [...values].sort((a, b) => a - b)
  const half = Math.floor(sorted.length / 2)
  return sorted.length % 2 ? sorted[half] : (sorted[half - 1] + sorted[half]) / 2
}

function measure(id: SourceId | null, name: string, items: SourceApplication[]): SourceStats {
  const reached = (stage: number) => items.filter((item) => item.stage >= stage).length
  const scores = items.flatMap((item) => (item.suitability === null ? [] : [item.suitability]))
  const stars = items.flatMap((item) => (item.stars > 0 ? [item.stars] : []))
  return {
    id,
    name,
    applications: items.length,
    byStage: FUNNEL_STAGES.map((_, index) => items.filter((item) => item.stage === index).length),
    movedForward: reached(MOVED_FORWARD),
    interview: reached(INTERVIEW),
    offer: reached(OFFER),
    hired: reached(HIRED),
    daysToHire: middle(items.flatMap((item) => item.daysToHire ?? [])),
    suitability: average(scores),
    scored: scores.length,
    stars: average(stars),
    ratings: stars.length,
    rejectedForFit: items.filter((item) => item.rejectedForFit).length,
  }
}

export function buildSourceEffectivenessReport(
  filters: ScoreAccuracyFilters,
): SourceEffectivenessReport {
  const applications = getSourceApplications().filter(
    (item) =>
      (!filters.category || item.job.category === filters.category) &&
      (!filters.job || item.job.code === filters.job) &&
      inPeriod(item.date, filters),
  )
  return {
    applications,
    sources: SOURCES.map(({ id, name }) =>
      measure(
        id,
        name,
        applications.filter((item) => item.source === id),
      ),
    )
      .filter((source) => source.applications > 0)
      .sort((a, b) => b.applications - a.applications),
    all: measure(null, 'All sources', applications),
    months: countMonths(applications),
  }
}

export const hasFewApplications = (source: SourceStats) => source.applications < COUNT_TO_COMPARE

/* ------------------------------------------------------------------ finding */

export type SourceFinding = {
  title: string
  detail: string
  /** The source behind the finding, when there is one to show */
  source: SourceStats | null
}

const peopleFrom = (source: SourceStats) =>
  SOURCES.find(({ id }) => id === source.id)?.people ?? 'people'

const capitalize = (text: string) => text[0].toUpperCase() + text.slice(1)

const hireRate = (source: SourceStats) => source.hired / source.applications

function describeNoHires({ sources, all }: SourceEffectivenessReport): string {
  if (all.movedForward === 0) return 'No one has moved past New yet.'
  const start = `${all.movedForward} of ${plural(all.applications, 'application')} moved past New.`
  const [first, second] = [...sources].sort((a, b) => b.movedForward - a.movedForward)
  if (second?.movedForward === first.movedForward) return start
  if (first.movedForward < all.movedForward) return `${start} Most often from “${first.name}”.`
  return `${start} ${all.movedForward === 1 ? 'The source was' : 'All came from'} “${first.name}”.`
}

/** Only compares sources with enough applications to give a fair hire rate. */
export function findBestSource(report: SourceEffectivenessReport): SourceFinding {
  const { sources, all } = report
  if (all.hired === 0) {
    return {
      title: 'No source has brought a hire yet',
      detail: describeNoHires(report),
      source: null,
    }
  }
  if (sources.length === 1) {
    const [only] = sources
    const start =
      only.applications === 1
        ? `The only application came from “${only.name}”`
        : `All ${only.applications} applications came from “${only.name}”`
    return {
      title: 'Everyone here came from one source',
      detail: `${start}, so there is nothing to compare. ${plural(only.hired, 'person was', 'people were')} hired.`,
      source: only,
    }
  }
  const [best, next] = sources
    .filter((source) => !hasFewApplications(source))
    .sort((a, b) => hireRate(b) - hireRate(a))
  if (best && next && hireRate(best) > hireRate(next)) {
    const rate = (source: SourceStats) => percent(source.hired, source.applications)
    const caution =
      all.hired < HIRES_NEEDED
        ? ` That’s only ${plural(best.hired, 'person', 'people')}, so wait for more hires before you drop a source.`
        : ''
    return {
      title: `${capitalize(peopleFrom(best))} are hired most often so far`,
      detail:
        `${best.hired} of ${best.applications} ${peopleFrom(best)} ${best.hired === 1 ? 'was' : 'were'} hired (${rate(best)}), ` +
        `against ${next.hired} of ${next.applications} ${peopleFrom(next)} (${rate(next)}).${caution}`,
      source: best,
    }
  }
  const reason = !best
    ? 'No source has 20 or more applications here.'
    : next
      ? 'The sources with 20 or more applications have the same hire rate.'
      : `Only “${best.name}” has 20 or more applications here.`
  return {
    title: 'It’s too early to compare sources',
    detail: `${reason} Try more jobs or a longer period.`,
    source: null,
  }
}

/** "Only 5 hires so far", so no one reads too much into the finding. */
export function describeHires(hired: number): string {
  if (hired === 0) return 'No hires yet'
  return hired < HIRES_NEEDED ? `Only ${plural(hired, 'hire')} so far` : `${hired} hires`
}

/* ------------------------------------------------------------------ wording */

export function formatDaysToHire(days: number): string {
  return days < 1 ? 'Under 1 day' : plural(Math.round(days), 'day')
}

export function describeStars({ stars, ratings }: SourceStats): string {
  return stars === null
    ? 'No star ratings'
    : `★ ${stars.toFixed(1)} from ${plural(ratings, 'rating')}`
}
