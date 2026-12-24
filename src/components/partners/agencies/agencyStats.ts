import { toast } from '../../ui'
import {
  agencyTerms,
  partnerActions,
  type Agency,
  type Assignment,
  type PartnerJob,
  type Placement,
  type Submission,
  type Tier,
} from '../../../data/partners'

type Store = {
  assignments: Assignment[]
  submissions: Submission[]
  placements: Placement[]
  jobs: PartnerJob[]
}

const pct = (part: number, whole: number) => (whole > 0 ? `${Math.round((part / whole) * 100)}%` : '—')

/** Figures for one agency, from the shared store. */
export function agencyFigures(agency: Agency, store: Store) {
  const assignments = store.assignments.filter((item) => item.agencyId === agency.id)
  const submissions = store.submissions.filter((item) => item.agencyId === agency.id)
  const placements = store.placements.filter((item) => item.agencyId === agency.id)
  const duplicates = submissions.filter((item) => item.flag === 'Duplicate blocked').length
  const owned = submissions.filter((item) => item.ownership === 'Owned').length
  const scored = submissions.filter((item) => item.score !== null)
  const matched = scored.filter((item) => (item.score ?? 0) >= 70).length
  const interviewed = submissions.filter((item) => /interview/i.test(item.stage)).length
  const offers = submissions.filter((item) => /offer/i.test(item.stage)).length
  return {
    assignments,
    submissions,
    placements,
    jobsAssigned: assignments.length,
    activeAssignments: assignments.filter((item) => isAssignmentOpen(item, agency, store.jobs)).length,
    duplicateRate: pct(duplicates, submissions.length),
    ownedPct: submissions.length ? pct(owned, submissions.length) : '0%',
    aiMatchRate: pct(matched, scored.length),
    // Only candidates who gave consent can be interviewed
    interviewRate: pct(interviewed, submissions.filter((item) => item.consent === 'Given').length),
    offers,
    commissionDue: placements
      .filter((item) => item.status === 'Confirmed')
      .reduce((sum, item) => sum + item.agencyCommission, 0),
    // Time from assignment to first submission is not tracked in the demo data
    firstSubmission: submissions.length ? '0 hours' : '—',
    timeToHire: '—',
  }
}

export function isAssignmentOpen(assignment: Assignment, agency: Agency | undefined, jobs: PartnerJob[]) {
  const job = jobs.find((item) => item.id === assignment.jobId)
  return agency?.status === 'active' && job?.status === 'Open'
}

/** Why an assignment is closed, if it is. */
export function closedReason(assignment: Assignment, agency: Agency | undefined, jobs: PartnerJob[]) {
  const job = jobs.find((item) => item.id === assignment.jobId)
  if (agency?.status !== 'active') return 'The agency is inactive'
  if (job?.status !== 'Open') return 'The job is closed'
  return ''
}

export function termsLabel(agency: Agency, tiers: Tier[]) {
  const terms = agencyTerms(agency, tiers)
  return { line: `${terms.commissionPct}% of CTC · ${terms.replacementDays} d`, tier: terms.tier.name, terms }
}

export const AGENCY_TIPS = {
  name: 'The agency and whether its people can sign in.',
  contact: 'The first contact at the agency.',
  location: 'City and country of the agency.',
  terms: 'Commission and replacement period. A value set on the agency overrides its tier.',
  jobs: 'Jobs given to this agency.',
  submissions: 'Candidates the agency has sent you.',
  placements: 'Hires that came from this agency.',
  agreement: 'When the agreement with the agency ends.',
  login: 'Whether the agency’s people can sign in, or work by email.',
  status: 'Only active agencies get jobs.',
  action: 'What you can do with this row.',
}

export function emailPerformanceReport(agency: Agency) {
  const email = agency.contacts[0]?.email
  if (!email) {
    toast.error('Add a contact with an email address first.', { title: 'Email Performance Report' })
    return
  }
  toast.success(`The performance report was sent to ${email}.`, { title: 'Email Performance Report' })
}

export function toggleAgencyStatus(agency: Agency) {
  const next = agency.status === 'active' ? 'inactive' : 'active'
  partnerActions.setAgencyStatus(agency.id, next)
  toast.success(`${agency.name} is ${next} now.`, { title: 'Agencies' })
}
