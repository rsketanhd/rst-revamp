import { getCandidates } from './candidates'
import {
  SUCCESS_LABELS,
  dayAgo,
  getScoreApplications,
  getReportJobs,
  inPeriod,
  percent,
  plural,
  type ReportJob,
  type ScoreAccuracyFilters,
  type ScoreApplication,
  type ScoreSource,
  type SuccessLevel,
} from './scoreAccuracy'

/** Star ratings needed before the report draws a conclusion. */
export const RATINGS_NEEDED = 30
/** Ratings one recruiter or category needs before it is more than a hint. */
const GROUP_RATINGS_NEEDED = 10
/** Pairs needed before "right order" is shown as a percentage. */
const PAIRS_FOR_PERCENT = 20

export const STARS = [1, 2, 3, 4, 5] as const

/** AI score bands. The position in the list + 1 is the band's star value. */
export const SCORE_BANDS = ['Below 40', '40 to 59', '60 to 74', '75 to 89', '90 and above'] as const

export function scoreToStars(score: number): number {
  if (score >= 90) return 5
  if (score >= 75) return 4
  if (score >= 60) return 3
  if (score >= 40) return 2
  return 1
}

/** Agreeing means the same number of stars, or one star apart. */
export type Side = 'agree' | 'team' | 'ai'

export function sideOf(gap: number): Side {
  if (Math.abs(gap) <= 1) return 'agree'
  return gap > 0 ? 'team' : 'ai'
}

export type StarRating = {
  candidateId: string
  candidateName: string
  job: ReportJob
  score: number
  /** The AI's score turned into stars */
  aiStars: number
  stars: number
  /** Team's stars minus the AI's stars */
  gap: number
  side: Side
  ratedBy: string
  succeeded: boolean
  rejectedForFit: boolean
  date: string
}

/* ------------------------------------------------------------------ sample data */

/** Who rated the decided applications in Score Accuracy, in the same order. */
const RATED_BY: Record<ScoreSource, string[]> = {
  applicants: ['Alex Mercer', 'Tina Wong', 'Elena Diaz'],
  ai: ['Alex Mercer'],
}

/** Rated, but not decided yet: candidate index, job index, score, stars, days ago */
export const OPEN_RATINGS: Record<ScoreSource, Array<[number, number, number, number, number]>> = {
  applicants: [[25, 0, 11, 1, 14]],
  ai: [
    [26, 0, 68, 4, 8],
    [27, 8, 72, 3, 12],
    [28, 1, 84, 2, 20],
    [30, 6, 86, 5, 33],
    [32, 2, 97, 5, 19],
  ],
}

type RatedApplication = Omit<StarRating, 'succeeded' | 'rejectedForFit'> & {
  stage: number
  rejectedForFit: boolean
}

function loadApplications(source: ScoreSource): {
  rated: RatedApplication[]
  unrated: ScoreApplication[]
} {
  const rated: RatedApplication[] = []
  const unrated: ScoreApplication[] = []
  const add = (
    item: Pick<
      RatedApplication,
      | 'candidateId'
      | 'candidateName'
      | 'job'
      | 'score'
      | 'stars'
      | 'ratedBy'
      | 'stage'
      | 'rejectedForFit'
      | 'date'
    >,
  ) => {
    const aiStars = scoreToStars(item.score)
    const gap = item.stars - aiStars
    rated.push({ ...item, aiStars, gap, side: sideOf(gap) })
  }

  for (const item of getScoreApplications(source)) {
    if (item.kind === 'scored' && item.stars > 0) {
      add({
        candidateId: item.candidateId,
        candidateName: item.candidateName,
        job: item.job,
        score: item.score,
        stars: item.stars,
        ratedBy: RATED_BY[source][rated.length] ?? RATED_BY[source][0],
        stage: item.stage,
        rejectedForFit: item.fitReason !== null,
        date: item.date,
      })
    } else {
      unrated.push(item)
    }
  }

  // Each open rating takes the place of one unrated application on the same
  // job, so both reports count the same number of applications.
  const candidates = getCandidates()
  const jobs = getReportJobs()
  for (const [candidateIndex, jobIndex, score, stars, days] of OPEN_RATINGS[source]) {
    const job = jobs[jobIndex]
    const candidate = candidates[candidateIndex]
    const place = unrated.findIndex(
      (item) => item.kind === 'open' && item.hasScore && item.job.code === job.code,
    )
    if (place >= 0) unrated.splice(place, 1)
    add({
      candidateId: candidate.id,
      candidateName: candidate.name,
      job,
      score,
      stars,
      ratedBy: 'Alex Mercer',
      stage: 0,
      rejectedForFit: false,
      date: dayAgo(days),
    })
  }
  return { rated, unrated }
}

/* ------------------------------------------------------------------ calculations */

const average = (values: number[]) =>
  values.reduce((total, value) => total + value, 0) / values.length

/** Equal values share the middle of the places they take up. */
function toRanks(values: number[]): number[] {
  const sorted = [...values].sort((a, b) => a - b)
  return values.map((value) => (sorted.indexOf(value) + sorted.lastIndexOf(value)) / 2 + 1)
}

/** How closely the two orders match, from -1 to 1 (Spearman rank correlation). */
function measureLink(ratings: StarRating[]): number | null {
  if (ratings.length < 3) return null
  const scores = toRanks(ratings.map((item) => item.score))
  const stars = toRanks(ratings.map((item) => item.stars))
  const middle = (ratings.length + 1) / 2
  let both = 0
  let scoreSpread = 0
  let starSpread = 0
  scores.forEach((rank, index) => {
    both += (rank - middle) * (stars[index] - middle)
    scoreSpread += (rank - middle) ** 2
    starSpread += (stars[index] - middle) ** 2
  })
  return scoreSpread && starSpread ? both / Math.sqrt(scoreSpread * starSpread) : null
}

export type PairScore = { right: number; total: number }

/** A success against a fit rejection on the same job. A tie counts as half. */
function comparePairs(ratings: StarRating[], by: 'score' | 'stars'): PairScore {
  let right = 0
  let total = 0
  for (const winner of ratings) {
    if (!winner.succeeded) continue
    for (const other of ratings) {
      if (other.succeeded || !other.rejectedForFit || other.job.code !== winner.job.code) continue
      total += 1
      if (winner[by] > other[by]) right += 1
      else if (winner[by] === other[by]) right += 0.5
    }
  }
  return { right, total }
}

export type RatingGroup = {
  name: string
  ratings: StarRating[]
  agree: number
  disagreements: number
  averageScore: number
  /** Average of the AI's score as stars */
  averageAiStars: number
  averageStars: number
  link: number | null
  aiPairs: PairScore
  teamPairs: PairScore
}

function groupRatings(ratings: StarRating[], nameOf: (item: StarRating) => string): RatingGroup[] {
  const groups = new Map<string, StarRating[]>()
  for (const item of ratings) {
    groups.set(nameOf(item), [...(groups.get(nameOf(item)) ?? []), item])
  }
  return [...groups].map(([name, items]) => {
    const agree = items.filter((item) => item.side === 'agree').length
    return {
      name,
      ratings: items,
      agree,
      disagreements: items.length - agree,
      averageScore: average(items.map((item) => item.score)),
      averageAiStars: average(items.map((item) => item.aiStars)),
      averageStars: average(items.map((item) => item.stars)),
      link: measureLink(items),
      aiPairs: comparePairs(items, 'score'),
      teamPairs: comparePairs(items, 'stars'),
    }
  })
}

export type JobCount = { job: ReportJob; count: number }

export type AiVsRecruiterReport = {
  ratings: StarRating[]
  /** Every application in the filters, rated or not */
  total: number
  unratedByJob: JobCount[]
  enough: boolean
  /** Same stars exactly */
  exact: number
  agree: number
  /** Biggest gaps first */
  disagreements: StarRating[]
  /** Rated people who succeeded or were rejected for fit */
  decided: number
  link: number | null
  aiPairs: PairScore
  teamPairs: PairScore
  recruiters: RatingGroup[]
  categories: RatingGroup[]
}

export function buildAiVsRecruiterReport(filters: ScoreAccuracyFilters): AiVsRecruiterReport {
  const { rated, unrated } = loadApplications(filters.source)
  const matches = (item: { job: ReportJob; date: string }) =>
    (!filters.category || item.job.category === filters.category) &&
    (!filters.job || item.job.code === filters.job) &&
    inPeriod(item.date, filters)

  const ratings = rated
    .filter(matches)
    .map(({ stage, ...item }): StarRating => ({ ...item, succeeded: stage >= Number(filters.success) }))
  const unratedByJob = new Map<string, JobCount>()
  let waiting = 0
  for (const item of unrated.filter(matches)) {
    waiting += 1
    const entry = unratedByJob.get(item.job.code) ?? { job: item.job, count: 0 }
    entry.count += 1
    unratedByJob.set(item.job.code, entry)
  }
  const agree = ratings.filter((item) => item.side === 'agree').length

  return {
    ratings,
    total: ratings.length + waiting,
    unratedByJob: [...unratedByJob.values()].sort(
      (a, b) => b.count - a.count || a.job.code.localeCompare(b.job.code),
    ),
    enough: ratings.length >= RATINGS_NEEDED,
    exact: ratings.filter((item) => item.gap === 0).length,
    agree,
    disagreements: sortByGap(ratings.filter((item) => item.side !== 'agree')),
    decided: ratings.filter((item) => item.succeeded || item.rejectedForFit).length,
    link: measureLink(ratings),
    aiPairs: comparePairs(ratings, 'score'),
    teamPairs: comparePairs(ratings, 'stars'),
    recruiters: groupRatings(ratings, (item) => item.ratedBy),
    categories: groupRatings(ratings, (item) => item.job.category),
  }
}

export function sortByGap(ratings: StarRating[]): StarRating[] {
  return [...ratings].sort(
    (a, b) => Math.abs(b.gap) - Math.abs(a.gap) || b.date.localeCompare(a.date),
  )
}

/* ------------------------------------------------------------------ wording */

/** One decimal at most: 3 or 2.5 */
export const oneDecimal = (value: number) => String(Math.round(value * 10) / 10)

export const starCount = (stars: number) => plural(stars, 'star')

export function describeLink(link: number | null): string {
  return link === null ? 'No result yet' : String(Math.round(link * 100) / 100).replace('-', '−')
}

export function describePairs({ right, total }: PairScore): string {
  if (!total) return 'Can’t compare yet'
  return total < PAIRS_FOR_PERCENT
    ? `${oneDecimal(right)} of ${plural(total, 'pair')}`
    : percent(right, total)
}

export function hasFewPairs({ total }: PairScore): boolean {
  return total < PAIRS_FOR_PERCENT
}

export function isHintOnly(group: RatingGroup): boolean {
  return group.ratings.length < GROUP_RATINGS_NEEDED
}

export function describeOutcome(item: StarRating, success: SuccessLevel): string {
  if (item.succeeded) {
    return `${SUCCESS_LABELS[success]}${item.rejectedForFit ? ', later rejected for fit' : ''}`
  }
  return item.rejectedForFit ? 'Rejected for fit' : 'No decision yet'
}

/** "0.5 stars lower than the AI" */
export function describeAverageGap(group: RatingGroup): string {
  const gap = group.averageStars - group.averageAiStars
  const size = oneDecimal(Math.abs(gap))
  if (size === '0') return 'Same on average'
  return `${size} ${size === '1' ? 'star' : 'stars'} ${gap > 0 ? 'higher' : 'lower'} than the AI`
}
