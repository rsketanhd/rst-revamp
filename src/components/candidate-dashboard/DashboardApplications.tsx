import { Check } from 'lucide-react'
import {
  APPLICATION_PIPELINE_STAGES,
  applicationStageLabel,
  type ApplicationPipelineStageId,
  type MyApplication,
} from '../../data/myApplications'
import { cn } from '../../lib/cn'
import { SectionHeading } from './SectionHeading'

export type DashboardApplicationsProps = {
  applications: MyApplication[]
}

/**
 * Application cards with a shared five-step progress track.
 */
export function DashboardApplications({ applications }: DashboardApplicationsProps) {
  return (
    <section>
      <SectionHeading title="My Applications" to="/my-applications" />
      <ul className="flex flex-col gap-3">
        {applications.map((application) => (
          <li key={application.id}>
            <ApplicationCard application={application} />
          </li>
        ))}
      </ul>
    </section>
  )
}

function ApplicationCard({ application }: { application: MyApplication }) {
  const currentIndex = APPLICATION_PIPELINE_STAGES.findIndex(
    (stage) => stage.id === application.currentStageId,
  )

  return (
    <article className="rounded-xl border border-[#E8E6F0] bg-white px-4 py-4 sm:px-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-sm font-bold text-[#2D2061]">
            {application.jobTitle}
          </h3>
          <p className="mt-0.5 truncate text-xs text-[#8B8B9E]">
            {application.location} · {application.jobType}
          </p>
        </div>
        <span className="shrink-0 rounded-md bg-[#EEF0FB] px-2 py-1 text-[11px] font-semibold text-[#2D2061]">
          {applicationStageLabel(application.currentStageId)}
        </span>
      </div>

      <ol className="mt-4 grid grid-cols-5">
        {APPLICATION_PIPELINE_STAGES.map((stage, index) => (
          <StageStep
            key={stage.id}
            stageId={stage.id}
            index={index}
            currentIndex={currentIndex}
            isLast={index === APPLICATION_PIPELINE_STAGES.length - 1}
          />
        ))}
      </ol>

      <div className="mt-3 flex items-center justify-between gap-3 text-[11px] text-[#8B8B9E] sm:text-xs">
        <p>Applied {application.dateApplied}</p>
        <p className="truncate">Last update {application.lastUpdated}</p>
      </div>
    </article>
  )
}

function StageStep({
  stageId,
  index,
  currentIndex,
  isLast,
}: {
  stageId: ApplicationPipelineStageId
  index: number
  currentIndex: number
  isLast: boolean
}) {
  const visual = stageVisual(index, currentIndex)

  return (
    <li className="relative flex flex-col items-center text-center">
      {index > 0 ? (
        <span
          aria-hidden="true"
          className={cn(
            'absolute top-3 right-1/2 left-0 h-0.5',
            index <= currentIndex ? 'bg-[#1F8A4C]' : 'bg-[#E4E1EE]',
          )}
        />
      ) : null}
      {isLast ? null : (
        <span
          aria-hidden="true"
          className={cn(
            'absolute top-3 right-0 left-1/2 h-0.5',
            index < currentIndex ? 'bg-[#1F8A4C]' : 'bg-[#E4E1EE]',
          )}
        />
      )}
      <span
        className={cn(
          'relative z-10 grid size-6 place-items-center rounded-full',
          stageCircleClass(visual),
        )}
      >
        {visual === 'done' ? (
          <Check className="size-3.5" strokeWidth={2.5} aria-hidden="true" />
        ) : null}
        {visual === 'current' ? (
          <span className="size-2 rounded-full bg-white" />
        ) : null}
      </span>
      <span className="mt-1.5 px-0.5 text-[10px] font-medium leading-tight text-[#5C5878] sm:text-[11px]">
        {shortStageLabel(stageId)}
      </span>
    </li>
  )
}

type StageVisual = 'done' | 'current' | 'upcoming'

function stageVisual(index: number, currentIndex: number): StageVisual {
  if (currentIndex < 0) return 'upcoming'
  if (index < currentIndex) return 'done'
  if (index === currentIndex) return 'current'
  return 'upcoming'
}

function stageCircleClass(visual: StageVisual): string {
  switch (visual) {
    case 'done':
      return 'bg-[#1F8A4C] text-white'
    case 'current':
      return 'bg-[#2D2061] text-white ring-4 ring-[#EEF0FB]'
    case 'upcoming':
      return 'border border-[#D9D6E5] bg-white'
    default: {
      const _exhaustive: never = visual
      return _exhaustive
    }
  }
}

function shortStageLabel(stageId: ApplicationPipelineStageId): string {
  switch (stageId) {
    case 'submitted':
      return 'Applied'
    case 'under-review':
      return 'Screening'
    case 'interview':
      return 'Interview'
    case 'offered':
      return 'Offer'
    case 'hired':
      return 'Hired'
    default: {
      const _exhaustive: never = stageId
      return _exhaustive
    }
  }
}
