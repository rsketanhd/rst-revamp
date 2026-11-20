import { useNavigate } from 'react-router-dom'
import { getMatchScoreMeta, type MyJob } from '../../data/myJobs'
import { Button } from '../ui'
import { SectionHeading } from './SectionHeading'

export type RecommendedJobsProps = {
  jobs: MyJob[]
}

/**
 * Highest-match open roles from the candidate job list.
 */
export function RecommendedJobs({ jobs }: RecommendedJobsProps) {
  const navigate = useNavigate()

  return (
    <section>
      <SectionHeading title="Recommended for you" to="/my-jobs" />
      <ul className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {jobs.map((job) => {
          const match = getMatchScoreMeta(job.resumeMatchScore)
          return (
            <li key={job.id}>
              <article className="flex h-full flex-col rounded-xl border border-[#E8E6F0] bg-white px-4 py-3.5">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-bold leading-snug text-[#2D2061]">
                    {job.title}
                  </h3>
                  <span
                    className="shrink-0 text-xs font-bold tabular-nums"
                    style={{ color: match.color }}
                  >
                    {match.score}%
                  </span>
                </div>
                <p className="mt-1 line-clamp-2 text-xs text-[#8B8B9E]">
                  {job.company} · {job.workMode}
                </p>
                <p className="mt-2 text-[11px] text-[#A0A0B2]">{job.postedAgo}</p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => navigate('/my-jobs')}
                  className="mt-3 !h-8 !rounded-md border-[#D5D2E2] px-3 text-xs font-semibold text-[#2D2061]"
                >
                  Apply
                </Button>
              </article>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
