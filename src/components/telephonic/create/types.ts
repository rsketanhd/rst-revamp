import type { TelephonicSetKind } from '../../../data/telephonicInterviews'

export const CREATE_TELEPHONIC_STEPS = [
  { id: 'details', label: 'Details' },
  { id: 'questions', label: 'Questions' },
  { id: 'review', label: 'Review' },
] as const

/** '' means "Company language" — follows the company setting. */
export type TelephonicSetLanguage = '' | 'English' | 'Hindi' | 'Arabic'

export const TELEPHONIC_LANGUAGE_OPTIONS = [
  { value: 'English', label: 'English' },
  { value: 'Hindi', label: 'Hindi' },
  { value: 'Arabic', label: 'Arabic' },
]

export type TelephonicAnswer = 'yes' | 'no'

export type TelephonicQuestion = {
  id: string
  text: string
  expectedAnswer: TelephonicAnswer
  /** Pre-screening: a clear different answer ends the call. */
  knockout: boolean
  /** Assessment: points awarded for the expected answer. */
  points: number
}

export const MAX_TELEPHONIC_QUESTIONS = 20

export const PERSONALIZATION_TOKENS = [
  '[FIRST_NAME]',
  '[CANDIDATE_NAME]',
  '[JOB_TITLE]',
  '[COMPANY_NAME]',
  '[RECRUITER_NAME]',
  '[LOCATION]',
] as const

export const DEFAULT_OPENING_PLACEHOLDER =
  "Hi [FIRST_NAME], this is [COMPANY_NAME]'s hiring assistant calling about the [JOB_TITLE] role. Are you still interested?"

export const DEFAULT_CLOSING_PLACEHOLDER =
  'Thank you for your time [FIRST_NAME]. This concludes our call. Goodbye.'

export function createTelephonicQuestion(
  text = '',
  patch: Partial<TelephonicQuestion> = {},
): TelephonicQuestion {
  return {
    id: `tq-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    text,
    expectedAnswer: 'yes',
    knockout: false,
    points: 1,
    ...patch,
  }
}

export type CreateTelephonicSetForm = {
  name: string
  language: TelephonicSetLanguage
  kind: TelephonicSetKind
  isDefault: boolean
  openingMessage: string
  closingMessage: string
  questions: TelephonicQuestion[]
  /** Assessment only: minimum points needed to pass. */
  passMark: number
}

export const defaultCreateTelephonicForm: CreateTelephonicSetForm = {
  name: '',
  language: '',
  kind: 'pre-screening',
  isDefault: false,
  openingMessage: '',
  closingMessage: '',
  questions: [],
  passMark: 1,
}

export const TELEPHONIC_KIND_BANNER: Record<TelephonicSetKind, string> = {
  'pre-screening':
    'Yes / no questions with an expected answer; a knockout answer ends the call. The agent confirms interest and recording consent first, then asks the questions in order.',
  assessment:
    'Yes / no knowledge questions with points and a pass mark; scored, never ends the call. The agent confirms interest and recording consent first, then asks the questions in order.',
}

export const TELEPHONIC_KIND_OPTIONS: Array<{
  value: TelephonicSetKind
  label: string
  description: string
}> = [
  {
    value: 'pre-screening',
    label: 'Pre-screening',
    description:
      'Yes / no questions with an expected answer; a knockout answer ends the call.',
  },
  {
    value: 'assessment',
    label: 'Assessment',
    description:
      'Yes / no knowledge questions with points and a pass mark; scored, never ends the call.',
  },
]
