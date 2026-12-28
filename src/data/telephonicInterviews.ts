/**
 * Mock data for Telephonic Interview landing (sets + calls).
 */

export type TelephonicSetKind = 'pre-screening' | 'assessment'
export type TelephonicLanguage = 'English' | 'Hindi'
export type TelephonicCallStatus =
  | 'completed'
  | 'in-progress'
  | 'scheduled'
  | 'failed'
  | 'no-answer'

export type TelephonicInterviewSet = {
  id: string
  name: string
  kind: TelephonicSetKind
  language: TelephonicLanguage
  isDefault: boolean
  savedAt: string
  savedBy: string
  questions: number
  rule: string
  calls: number
  callsCompleted: number
  updatedOn: string
  status: 'active' | 'inactive'
}

export type TelephonicCall = {
  id: string
  setId: string
  setName: string
  candidateName: string
  phone: string
  status: TelephonicCallStatus
  score: string
  duration: string
  calledOn: string
  kind: TelephonicSetKind
}

export type TelephonicSetFilter = 'all' | TelephonicSetKind

export const TELEPHONIC_KIND_META: Record<
  TelephonicSetKind,
  { label: string; className: string }
> = {
  assessment: {
    label: 'Assessment',
    className: 'bg-[var(--sx-danger-50)] text-[var(--sx-danger-600)]',
  },
  'pre-screening': {
    label: 'Pre-screening',
    className: 'bg-[var(--sx-info-50)] text-[var(--sx-info-600)]',
  },
}

export const TELEPHONIC_CALL_STATUS_META: Record<
  TelephonicCallStatus,
  { label: string; className: string }
> = {
  completed: {
    label: 'Completed',
    className: 'bg-[var(--sx-success-50)] text-[var(--sx-success-600)]',
  },
  'in-progress': {
    label: 'In progress',
    className: 'bg-[var(--sx-info-50)] text-[var(--sx-info-500)]',
  },
  scheduled: {
    label: 'Scheduled',
    className: 'bg-[var(--sx-neutral-100)] text-[var(--sx-primary-600)]',
  },
  failed: {
    label: 'Failed',
    className: 'bg-[var(--sx-danger-50)] text-[var(--sx-danger-500)]',
  },
  'no-answer': {
    label: 'No answer',
    className: 'bg-[var(--sx-neutral-100)] text-[var(--sx-neutral-600)]',
  },
}

export const TELEPHONIC_SETS: TelephonicInterviewSet[] = [
  {
    id: 'ti-set-1',
    name: 'test assessment',
    kind: 'assessment',
    language: 'English',
    isDefault: false,
    savedAt: '11 Nov 2026, 19:36',
    savedBy: 'Chiranjeev Parsoya',
    questions: 5,
    rule: 'pass mark 60% · 35 points max',
    calls: 1,
    callsCompleted: 1,
    updatedOn: '11 Nov 2026',
    status: 'active',
  },
  {
    id: 'ti-set-2',
    name: 'test1',
    kind: 'pre-screening',
    language: 'Hindi',
    isDefault: true,
    savedAt: '11 Nov 2026, 16:36',
    savedBy: 'Chiranjeev Parsoya',
    questions: 1,
    rule: '0 knockout(s)',
    calls: 5,
    callsCompleted: 3,
    updatedOn: '11 Nov 2026',
    status: 'active',
  },
  {
    id: 'ti-set-3',
    name: 'data science test',
    kind: 'pre-screening',
    language: 'English',
    isDefault: false,
    savedAt: '11 Nov 2026, 15:41',
    savedBy: 'Chiranjeev Parsoya',
    questions: 5,
    rule: '3 knockout(s)',
    calls: 4,
    callsCompleted: 0,
    updatedOn: '11 Nov 2026',
    status: 'active',
  },
  {
    id: 'ti-set-4',
    name: 'nakul test',
    kind: 'pre-screening',
    language: 'English',
    isDefault: false,
    savedAt: '11 Nov 2026, 15:33',
    savedBy: 'Chiranjeev Parsoya',
    questions: 5,
    rule: '0 knockout(s)',
    calls: 2,
    callsCompleted: 0,
    updatedOn: '11 Nov 2026',
    status: 'active',
  },
  {
    id: 'ti-set-5',
    name: 'Test cp',
    kind: 'pre-screening',
    language: 'English',
    isDefault: false,
    savedAt: '06 Nov 2026, 12:49',
    savedBy: 'Chiranjeev Parsoya',
    questions: 2,
    rule: '0 knockout(s)',
    calls: 1,
    callsCompleted: 0,
    updatedOn: '06 Nov 2026',
    status: 'active',
  },
]

export const TELEPHONIC_CALLS: TelephonicCall[] = [
  {
    id: 'ti-call-1',
    setId: 'ti-set-1',
    setName: 'test assessment',
    candidateName: 'Priya Nair',
    phone: '+91 98765 43210',
    status: 'completed',
    score: '72%',
    duration: '4m 12s',
    calledOn: '11 Nov 2026, 19:40',
    kind: 'assessment',
  },
  {
    id: 'ti-call-2',
    setId: 'ti-set-2',
    setName: 'test1',
    candidateName: 'Aarav Mehta',
    phone: '+91 98111 22001',
    status: 'completed',
    score: 'Pass',
    duration: '2m 05s',
    calledOn: '11 Nov 2026, 17:10',
    kind: 'pre-screening',
  },
  {
    id: 'ti-call-3',
    setId: 'ti-set-2',
    setName: 'test1',
    candidateName: 'Neha Kapoor',
    phone: '+91 98222 33002',
    status: 'completed',
    score: 'Pass',
    duration: '1m 48s',
    calledOn: '11 Nov 2026, 17:22',
    kind: 'pre-screening',
  },
  {
    id: 'ti-call-4',
    setId: 'ti-set-2',
    setName: 'test1',
    candidateName: 'Rohan Das',
    phone: '+91 98333 44003',
    status: 'completed',
    score: 'Fail',
    duration: '2m 31s',
    calledOn: '11 Nov 2026, 17:40',
    kind: 'pre-screening',
  },
  {
    id: 'ti-call-5',
    setId: 'ti-set-2',
    setName: 'test1',
    candidateName: 'Isha Verma',
    phone: '+91 98444 55004',
    status: 'in-progress',
    score: '—',
    duration: '—',
    calledOn: '11 Nov 2026, 18:05',
    kind: 'pre-screening',
  },
  {
    id: 'ti-call-6',
    setId: 'ti-set-2',
    setName: 'test1',
    candidateName: 'Kabir Shah',
    phone: '+91 98555 66005',
    status: 'scheduled',
    score: '—',
    duration: '—',
    calledOn: '12 Nov 2026, 10:00',
    kind: 'pre-screening',
  },
  {
    id: 'ti-call-7',
    setId: 'ti-set-3',
    setName: 'data science test',
    candidateName: 'Ananya Iyer',
    phone: '+91 98666 77006',
    status: 'scheduled',
    score: '—',
    duration: '—',
    calledOn: '12 Nov 2026, 11:30',
    kind: 'pre-screening',
  },
  {
    id: 'ti-call-8',
    setId: 'ti-set-4',
    setName: 'nakul test',
    candidateName: 'Vikram Rao',
    phone: '+91 98777 88007',
    status: 'no-answer',
    score: '—',
    duration: '0m 00s',
    calledOn: '11 Nov 2026, 16:00',
    kind: 'pre-screening',
  },
]

export function getTelephonicSets(): TelephonicInterviewSet[] {
  return TELEPHONIC_SETS.map((set) => ({ ...set }))
}

export function getTelephonicCalls(): TelephonicCall[] {
  return TELEPHONIC_CALLS.map((call) => ({ ...call }))
}

export function filterTelephonicSets(
  sets: TelephonicInterviewSet[],
  kind: TelephonicSetFilter,
  query: string,
  status: 'active' | 'inactive' | 'all' = 'all',
): TelephonicInterviewSet[] {
  const q = query.trim().toLowerCase()
  return sets.filter((set) => {
    if (status !== 'all' && set.status !== status) return false
    if (kind !== 'all' && set.kind !== kind) return false
    if (!q) return true
    return (
      set.name.toLowerCase().includes(q) ||
      set.savedBy.toLowerCase().includes(q) ||
      set.language.toLowerCase().includes(q) ||
      set.rule.toLowerCase().includes(q)
    )
  })
}

export function filterTelephonicCalls(
  calls: TelephonicCall[],
  kind: TelephonicSetFilter,
  query: string,
): TelephonicCall[] {
  const q = query.trim().toLowerCase()
  return calls.filter((call) => {
    if (kind !== 'all' && call.kind !== kind) return false
    if (!q) return true
    return (
      call.candidateName.toLowerCase().includes(q) ||
      call.setName.toLowerCase().includes(q) ||
      call.phone.toLowerCase().includes(q) ||
      call.status.toLowerCase().includes(q)
    )
  })
}

export function countTelephonicSetsByKind(
  sets: TelephonicInterviewSet[],
  kind: TelephonicSetFilter,
): number {
  if (kind === 'all') return sets.length
  return sets.filter((set) => set.kind === kind).length
}
