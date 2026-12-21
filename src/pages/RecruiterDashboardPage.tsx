import { useState } from 'react'
import { Plus } from 'lucide-react'
import { AiCreateJobFlow } from '../components/jobs/create/AiCreateJobFlow'
import { PageContainer, PageHeader } from '../components/layout'
import { Button } from '../components/ui'
import {
  ActiveCandidatesPanel,
  ActivityStatusPanel,
  DashboardKpiStrip,
  GrowthTrendsPanel,
  HiringVelocityPanel,
  LatestApplicantsPanel,
  PipelineBreakdownPanel,
  PlatformEngagementPanel,
  RecruiterJobOverviewPanel,
  SystemLicensePanel,
  UpcomingActivitiesPanel,
} from '../components/recruiter-dashboard'

/**
 * Recruiter home — full analytics dashboard matching product design.
 * Wrapped in a single shrink-0 column so tall sections are not flex-clipped
 * inside PageContainer's scrollable flex layout.
 */
export function RecruiterDashboardPage() {
  const [createJobOpen, setCreateJobOpen] = useState(false)

  return (
    <PageContainer
      className="bg-[#F7F7FA]"
      contentClassName="!bg-[#F7F7FA] !gap-0"
    >
      <div className="flex w-full min-w-0 shrink-0 flex-col gap-5 pb-6 sm:gap-6">
        <PageHeader
          title="Dashboard"
          subtitle="At a glance you can see all of this."
          actions={
            <Button
              type="button"
              onClick={() => setCreateJobOpen(true)}
              className="!h-10 !rounded-md !bg-[#2D2061] !px-4 text-sm font-semibold hover:!bg-[#241a52]"
            >
              <Plus className="size-4" strokeWidth={2} aria-hidden="true" />
              Create New Job
            </Button>
          }
        />

        <DashboardKpiStrip />

        <div className="grid grid-cols-1 items-stretch gap-4 xl:grid-cols-3">
          <LatestApplicantsPanel />
          <RecruiterJobOverviewPanel />
          <ActivityStatusPanel />
        </div>

        <HiringVelocityPanel />

        <div className="grid grid-cols-1 items-stretch gap-4 xl:grid-cols-2">
          <SystemLicensePanel />
          <PlatformEngagementPanel />
        </div>

        <GrowthTrendsPanel />

        <PipelineBreakdownPanel />

        <ActiveCandidatesPanel />

        <UpcomingActivitiesPanel />
      </div>

      <AiCreateJobFlow
        open={createJobOpen}
        onClose={() => setCreateJobOpen(false)}
      />
    </PageContainer>
  )
}
