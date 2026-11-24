import type { Applicant } from './applications'

/**
 * Scoring model for the Compare Candidates side panel (Job → Applications →
 * bulk "Compare"). Overall scores are derived from the weighted criteria.
 */

export type ComparisonCriterionId =
  | 'skills'
  | 'experience'
  | 'interview'
  | 'assessment'
  | 'communication'

export type ComparisonCriterion = {
  id: ComparisonCriterionId
  /** Row label in the comparison table */
  label: string
  /** Lower-case name used in sentences */
  phrase: string
  /** Weight in the overall score (all weights sum to 1) */
  weight: number
}

export const COMPARISON_CRITERIA: ComparisonCriterion[] = [
  { id: 'skills', label: 'Skills match', phrase: 'skills', weight: 0.3 },
  { id: 'experience', label: 'Experience', phrase: 'experience', weight: 0.25 },
  {
    id: 'interview',
    label: 'V-Screen interview',
    phrase: 'interview',
    weight: 0.2,
  },
  { id: 'assessment', label: 'Assessment', phrase: 'assessment', weight: 0.15 },
  {
    id: 'communication',
    label: 'Communication',
    phrase: 'communication',
    weight: 0.1,
  },
]

/** Resume-to-job match areas used by Match conditions. */
export type MatchAreaId = 'jobTitle' | 'duties' | 'industry' | 'location'

export const MATCH_AREAS: Array<{ id: MatchAreaId; label: string }> = [
  { id: 'jobTitle', label: 'Job Title' },
  { id: 'duties', label: 'Job Duties and Responsibilities' },
  { id: 'industry', label: 'Industry' },
  { id: 'location', label: 'Location' },
]

export type ComparisonCandidate = {
  id: string
  name: string
  /** Current application status, shown under the name */
  stage: string
  scores: Record<ComparisonCriterionId, number>
  matches: Record<MatchAreaId, number>
}

/** Anything a Match condition can test: match areas, then scored criteria. */
export type ConditionFieldId = MatchAreaId | ComparisonCriterionId

export const CONDITION_FIELDS: Array<{ id: ConditionFieldId; label: string }> = [
  ...MATCH_AREAS,
  ...COMPARISON_CRITERIA.map((c) => ({ id: c.id, label: c.label })),
]

export function conditionValue(
  candidate: ComparisonCandidate,
  field: ConditionFieldId,
): number {
  return field in candidate.matches
    ? candidate.matches[field as MatchAreaId]
    : candidate.scores[field as ComparisonCriterionId]
}

/** Thresholds offered in each condition's dropdown. */
export const CONDITION_THRESHOLDS = [50, 60, 70, 80, 90]
export const DEFAULT_CONDITION_THRESHOLD = 70

/** Most candidates that can be compared at once. */
export const MAX_COMPARE = 5
/** Fewest candidates that make a comparison. */
export const MIN_COMPARE = 2

/** Weighted overall score out of 100. */
export function overallScore(candidate: ComparisonCandidate): number {
  return Math.round(
    COMPARISON_CRITERIA.reduce(
      (sum, criterion) => sum + candidate.scores[criterion.id] * criterion.weight,
      0,
    ),
  )
}

/** "Skills 30% + Experience 25% + …" for the scoring note. */
export const COMPARISON_WEIGHT_NOTE = COMPARISON_CRITERIA.map(
  (c) => `${c.label.replace(' match', '')} ${Math.round(c.weight * 100)}%`,
).join(' + ')

/** 80+ strong · 65–79 moderate · under 65 weak */
export type ScoreBand = 'strong' | 'moderate' | 'weak'

export function scoreBand(score: number): ScoreBand {
  if (score >= 80) return 'strong'
  if (score >= 65) return 'moderate'
  return 'weak'
}

/** Score at which a criterion counts as a candidate's strength. */
export const STRENGTH_THRESHOLD = 75
/** Score at which a criterion "stands out" in the plain-words summary. */
export const STANDOUT_THRESHOLD = 85
export const WEAK_THRESHOLD = 65

/* ------------------------------------------------ applicant → scores */

/** Small stable hash so the same applicant always gets the same scores. */
function hash(text: string): number {
  let h = 0
  for (let i = 0; i < text.length; i += 1) {
    h = (h * 31 + text.charCodeAt(i)) >>> 0
  }
  return h
}

const clampScore = (n: number) => Math.max(40, Math.min(99, Math.round(n)))

/** "7+ Years" / "5 Years" → years as a number. */
function yearsOf(experience: string): number {
  const match = experience.match(/\d+/)
  return match ? Number(match[0]) : 0
}

/**
 * Per-criterion scores for an applicant. Skills follow the applicant's
 * suitability and experience follows their years; the other scores and the
 * resume match areas are not stored on applicants yet, so they are derived
 * deterministically around suitability until real scores are available.
 */
export function toComparisonCandidate(
  applicant: Applicant,
  stageLabel: string,
): ComparisonCandidate {
  const h = hash(applicant.id)
  const spread = (shift: number) => (((h >> shift) & 0x1f) % 25) - 12
  const years = yearsOf(applicant.experience)
  const yearsScore = applicant.experience.includes('+')
    ? 92
    : 50 + years * 5

  return {
    id: applicant.id,
    name: applicant.name,
    stage: stageLabel,
    matches: {
      jobTitle: clampScore(applicant.suitability + spread(15)),
      duties: clampScore(applicant.suitability + spread(20)),
      industry: clampScore(applicant.suitability + spread(25)),
      location: clampScore(applicant.suitability + spread(3)),
    },
    scores: {
      skills: clampScore(applicant.suitability),
      experience: clampScore(yearsScore),
      interview: clampScore(applicant.suitability + spread(0)),
      assessment: clampScore(applicant.suitability + spread(5)),
      communication: clampScore(applicant.suitability + spread(10)),
    },
  }
}
