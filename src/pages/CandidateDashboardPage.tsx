import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { PageContainer, PageHeader } from '../components/layout'
import {
  CandidateStatCards,
  DashboardActionBanner,
  DashboardApplications,
  DocumentsToAdd,
  ProfileStrengthCard,
  RecentActivityList,
  RecommendedJobs,
  ReplayCopilotSetupBanner,
  UpcomingInterviewsCard,
} from '../components/candidate-dashboard'
import {
  buildCandidateDashboardStats,
  CANDIDATE_RECENT_ACTIVITY,
  CANDIDATE_UPCOMING_INTERVIEWS,
  dashboardActionApplication,
} from '../data/candidateDashboard'
import { getMyApplications } from '../data/myApplications'
import { getMyJobs } from '../data/myJobs'
import { getMyProfile, getProfileDisplayName } from '../data/myProfile'
import { Button } from '../components/ui'

/**
 * Candidate home — applications, profile strength, and what to do next.
 */
export function CandidateDashboardPage() {
  const navigate = useNavigate()
  const profile = getMyProfile()
  const applications = useMemo(() => getMyApplications(), [])
  const stats = useMemo(
    () => buildCandidateDashboardStats(applications),
    [applications],
  )
  const action = dashboardActionApplication(applications)
  const recommended = useMemo(
    () =>
      [...getMyJobs()]
        .sort((left, right) => right.resumeMatchScore - left.resumeMatchScore)
        .slice(0, 3),
    [],
  )
  const activeCount = applications.filter(
    (application) => application.currentStageId !== 'hired',
  ).length
  const waitingCount = applications.filter(
    (application) => application.currentStageId === 'interview',
  ).length

  return (
    <PageContainer contentClassName="gap-6">
      <PageHeader
        title={greetingTitle(getProfileDisplayName(profile))}
        subtitle={`You have ${activeCount} active ${
          activeCount === 1 ? 'application' : 'applications'
        } and ${waitingCount} ${waitingCount === 1 ? 'step' : 'steps'} waiting for you.`}
        actions={
          <Button
            type="button"
            size="sm"
            className="!rounded-md"
            onClick={() => navigate('/my-jobs')}
          >
            Browse jobs
          </Button>
        }
      />

      <ReplayCopilotSetupBanner />

      <CandidateStatCards stats={stats} />

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(22rem,26rem)]">
        <div className="flex min-w-0 flex-col gap-6">
          {action ? <DashboardActionBanner application={action} /> : null}
          <DashboardApplications applications={applications} />
          <RecommendedJobs jobs={recommended} />
        </div>
        <div className="flex min-w-0 flex-col gap-6">
          <ProfileStrengthCard profile={profile} />
          <UpcomingInterviewsCard interviews={CANDIDATE_UPCOMING_INTERVIEWS} />
          <DocumentsToAdd />
          <RecentActivityList items={CANDIDATE_RECENT_ACTIVITY} />
        </div>
      </div>
    </PageContainer>
  )
}

function greetingTitle(displayName: string): string {
  const greeting = greetingForHour(new Date().getHours())
  if (!displayName || displayName === 'Your Name') return greeting
  const firstName = displayName.split(/\s+/)[0]
  return `${greeting}, ${firstName}`
}

function greetingForHour(hour: number): string {
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}
