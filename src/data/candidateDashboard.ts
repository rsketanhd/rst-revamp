import type { MyApplication } from './myApplications'

export type CandidateDashboardStatId =
  | 'active-applications'
  | 'upcoming-interviews'
  | 'profile-views'
  | 'offers-hired'

export type CandidateDashboardStat = {
  id: CandidateDashboardStatId
  label: string
  value: number
  hint: string
}

export type CandidateActivityKind = 'applied' | 'interview' | 'progressed' | 'rejected'

export type CandidateActivityItem = {
  id: string
  kind: CandidateActivityKind
  title: string
  timeLabel: string
  detail?: string
}

export const CANDIDATE_PROFILE_VIEWS = 90

export type CandidateUpcomingInterview = {
  id: string
  role: string
  format: string
  whenLabel: string
  detail: string
}

export const CANDIDATE_UPCOMING_INTERVIEWS: CandidateUpcomingInterview[] = [
  {
    id: 'interview-data-scientist',
    role: 'Data Scientist',
    format: 'Video interview',
    whenLabel: 'Thu, 20 Nov · 2:00 PM',
    detail: 'Washington · Full Time',
  },
]

export function buildCandidateDashboardStats(
  applications: MyApplication[],
): CandidateDashboardStat[] {
  const active = applications.filter(
    (application) => application.currentStageId !== 'hired',
  )
  const needsAction = applications.filter(
    (application) => application.currentStageId === 'interview',
  ).length
  const offers = applications.filter(
    (application) =>
      application.currentStageId === 'offered' ||
      application.currentStageId === 'hired',
  )

  return [
    {
      id: 'active-applications',
      label: 'Active applications',
      value: active.length,
      hint:
        needsAction === 0
          ? 'In progress'
          : needsAction === 1
            ? '1 needs your action'
            : `${needsAction} need your action`,
    },
    {
      id: 'upcoming-interviews',
      label: 'Upcoming interviews',
      value: CANDIDATE_UPCOMING_INTERVIEWS.length,
      hint:
        CANDIDATE_UPCOMING_INTERVIEWS.length === 0
          ? 'None booked yet'
          : (CANDIDATE_UPCOMING_INTERVIEWS[0]?.whenLabel ?? 'On your calendar'),
    },
    {
      id: 'profile-views',
      label: 'Profile views',
      value: CANDIDATE_PROFILE_VIEWS,
      hint: 'In the last 90 days',
    },
    {
      id: 'offers-hired',
      label: 'Offers / hired',
      value: offers.length,
      hint: offers[0]?.jobTitle ?? 'None yet',
    },
  ]
}

export const CANDIDATE_PROFILE_COMPLETENESS = 60

export const CANDIDATE_RECENT_ACTIVITY: CandidateActivityItem[] = [
  {
    id: 'activity-1',
    kind: 'applied',
    title: 'Applied to Senior Software Engineer at TechCorp',
    timeLabel: '2 hours ago',
  },
  {
    id: 'activity-2',
    kind: 'interview',
    title: 'Interview scheduled with DataSystems Inc.',
    timeLabel: '5 hours ago',
    detail: 'November 5, 2025 at 2:00 PM',
  },
  {
    id: 'activity-3',
    kind: 'progressed',
    title: 'Moved to final round at CloudServe Technologies',
    timeLabel: '2 days ago',
  },
  {
    id: 'activity-4',
    kind: 'rejected',
    title: 'Application not selected for Marketing Lead at BrandCo',
    timeLabel: '3 days ago',
  },
]

export function dashboardActionApplication(
  applications: MyApplication[],
): MyApplication | null {
  return (
    applications.find((application) => application.currentStageId === 'interview') ??
    applications.find((application) => application.currentStageId !== 'hired') ??
    null
  )
}
