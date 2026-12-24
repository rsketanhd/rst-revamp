import { getCandidates } from './candidates'
import {
  dayAgo,
  getScoreApplications,
  inPeriod,
  percent,
  type ReportJob,
  type ScoreAccuracyFilters,
  type ScoreApplication,
  type ScorePeriod,
} from './scoreAccuracy'

/** Periods offered on this report. The first one is the default. */
export const FUNNEL_PERIODS: ScorePeriod[] = ['any', '12m', '6m', '3m', 'custom']

export const FUNNEL_STAGES = [
  'New',
  'Screening',
  'Assessment',
  'Interview',
  'Offer',
  'Hired',
] as const

const SCREENING = 1
const ASSESSMENT = 2
const INTERVIEW = 3
const OFFER = 4
const HIRED = 5

/** Below this many applications, one person changes a percentage too much. */
const COUNT_FOR_PERCENT = 20

export type FunnelApplication = {
  id: string
  candidateId: string
  candidateName: string
  job: ReportJob
  /** Furthest stage reached, as an index of FUNNEL_STAGES */
  stage: number
  rejected: boolean
  /** Now back in New, after reaching a later stage */
  movedBack: boolean
  /** Date applied */
  date: string
  /** The same application in the score reports */
  record: ScoreApplication
}

export type StageCount = {
  index: number
  name: string
  reached: number
  wentOn: number
  /** Got no further, and not rejected. Always 0 for Hired. */
  waiting: number
  rejected: number
}

export type JobFunnel = {
  job: ReportJob
  applications: number
  /** Applications by the furthest stage they reached */
  byStage: number[]
  movedForward: number
  interview: number
  offer: number
  hired: number
  waiting: number
}

export type PipelineFunnelReport = {
  applications: FunnelApplication[]
  stages: StageCount[]
  jobs: JobFunnel[]
  months: Array<{ key: string; count: number }>
  movedForward: number
  waiting: number
  hired: number
  movedBack: number
}

/* ------------------------------------------------------------------ sample data */

/** Score Accuracy's levels (none, moved forward, interview, offer, hired) as stages. */
const STAGE_OF_LEVEL = [0, SCREENING, INTERVIEW, OFFER, HIRED]

/** How far the applications got that moved on before they had a score. */
const BEFORE_SCORE_STAGES = [
  HIRED,
  OFFER,
  OFFER,
  HIRED,
  OFFER,
  OFFER,
  OFFER,
  ASSESSMENT,
  OFFER,
  HIRED,
  OFFER,
]
const BEFORE_SCORE_MOVED_BACK = [1, 4, 6]

/**
 * The same applications as the score reports: applicants and AI
 * recommendations together, as on the live report.
 */
export function getFunnelApplications(): FunnelApplication[] {
  const sources: ScoreApplication[] = [
    ...getScoreApplications('applicants'),
    ...getScoreApplications('ai'),
  ]
  const candidates = getCandidates()
  const scored = sources.filter((item) => item.kind === 'scored')
  const taken = new Set(
    scored.flatMap(({ candidateId, candidateName, job }) => [
      `${candidateId}-${job.code}`,
      `${candidateName}-${job.code}`,
    ]),
  )
  let nextCandidate = scored.length
  /**
   * People can apply for several jobs, but only once for each. Sample names
   * repeat, so this prefers a name the job doesn't have yet.
   */
  function takeCandidate(job: ReportJob) {
    const start = nextCandidate % candidates.length
    const inOrder = [...candidates.slice(start), ...candidates.slice(0, start)]
    const isFree = (value: string) => !taken.has(`${value}-${job.code}`)
    const candidate =
      inOrder.find(({ id, name }) => isFree(name) && isFree(id)) ??
      inOrder.find(({ id }) => isFree(id)) ??
      inOrder[0]
    nextCandidate += 1
    taken.add(`${candidate.id}-${job.code}`)
    taken.add(`${candidate.name}-${job.code}`)
    return candidate
  }

  let beforeScore = 0
  let screeningMovedBack = false
  return sources.map((item) => {
    if (item.kind === 'scored') {
      const stage = STAGE_OF_LEVEL[item.stage]
      const rejected = item.fitReason !== null
      const movedBack = !screeningMovedBack && stage === SCREENING && !rejected
      if (movedBack) screeningMovedBack = true
      return {
        id: `${item.candidateId}-${item.job.code}`,
        candidateId: item.candidateId,
        candidateName: item.candidateName,
        job: item.job,
        stage,
        rejected,
        movedBack,
        date: item.date,
        record: item,
      }
    }
    const candidate = takeCandidate(item.job)
    const early = item.kind === 'before-score' ? beforeScore++ : -1
    return {
      id: `${candidate.id}-${item.job.code}`,
      candidateId: candidate.id,
      candidateName: candidate.name,
      job: item.job,
      stage: early < 0 ? 0 : BEFORE_SCORE_STAGES[early % BEFORE_SCORE_STAGES.length],
      rejected: item.kind === 'no-reason' || item.kind === 'other-reason',
      movedBack: BEFORE_SCORE_MOVED_BACK.includes(early),
      date: item.date,
      record: item,
    }
  })
}

/* ------------------------------------------------------------------ report */

/** Not hired or rejected yet. */
export const isWaiting = (item: FunnelApplication) => !item.rejected && item.stage < HIRED

const countIf = (items: FunnelApplication[], test: (item: FunnelApplication) => boolean) =>
  items.filter(test).length

function countStages(items: FunnelApplication[]): StageCount[] {
  return FUNNEL_STAGES.map((name, index) => {
    const stoppedHere = items.filter((item) => item.stage === index)
    const wentOn = countIf(items, (item) => item.stage > index)
    return {
      index,
      name,
      reached: stoppedHere.length + wentOn,
      wentOn,
      waiting: countIf(stoppedHere, isWaiting),
      rejected: countIf(stoppedHere, (item) => item.rejected),
    }
  })
}

function countJobs(items: FunnelApplication[]): JobFunnel[] {
  const groups = new Map<string, FunnelApplication[]>()
  for (const item of items) {
    const group = groups.get(item.job.code)
    if (group) group.push(item)
    else groups.set(item.job.code, [item])
  }
  return [...groups.values()].map((group) => {
    const reached = (stage: number) => countIf(group, (item) => item.stage >= stage)
    return {
      job: group[0].job,
      applications: group.length,
      byStage: FUNNEL_STAGES.map((_, index) => countIf(group, (item) => item.stage === index)),
      movedForward: reached(SCREENING),
      interview: reached(INTERVIEW),
      offer: reached(OFFER),
      hired: reached(HIRED),
      waiting: countIf(group, isWaiting),
    }
  })
}

export function countMonths(items: FunnelApplication[]) {
  const counts = new Map<string, number>()
  for (const { date } of items) {
    const key = date.slice(0, 7)
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  return [...counts]
    .map(([key, count]) => ({ key, count }))
    .sort((a, b) => a.key.localeCompare(b.key))
}

export function buildPipelineFunnelReport(filters: ScoreAccuracyFilters): PipelineFunnelReport {
  const applications = getFunnelApplications().filter(
    (item) =>
      (!filters.category || item.job.category === filters.category) &&
      (!filters.job || item.job.code === filters.job) &&
      inPeriod(item.date, filters),
  )
  const stages = countStages(applications)
  return {
    applications,
    stages,
    jobs: countJobs(applications),
    months: countMonths(applications),
    movedForward: stages[SCREENING].reached,
    waiting: countIf(applications, isWaiting),
    hired: stages[HIRED].reached,
    movedBack: countIf(applications, (item) => item.movedBack),
  }
}

/** The stage where most applications wait, or null when none do. */
export function findBiggestQueue(report: PipelineFunnelReport): StageCount | null {
  const biggest = report.stages.reduce((most, stage) =>
    stage.waiting > most.waiting ? stage : most,
  )
  return biggest.waiting > 0 ? biggest : null
}

export const isCurrentMonth = (key: string) => key === dayAgo(0).slice(0, 7)

/* ------------------------------------------------------------------ wording */

/** " (21%)", or nothing when there are too few to show a percentage. */
export function percentNote(part: number, whole: number): string {
  return whole >= COUNT_FOR_PERCENT ? ` (${percent(part, whole)})` : ''
}
