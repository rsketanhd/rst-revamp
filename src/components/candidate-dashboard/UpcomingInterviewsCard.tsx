import { CalendarDays, Video } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import type { CandidateUpcomingInterview } from '../../data/candidateDashboard'
import { Button } from '../ui'

export type UpcomingInterviewsCardProps = {
  interviews: CandidateUpcomingInterview[]
}

/**
 * Booked interviews, or a short empty state when none are scheduled.
 */
export function UpcomingInterviewsCard({
  interviews,
}: UpcomingInterviewsCardProps) {
  const navigate = useNavigate()

  return (
    <section className="rounded-xl border border-[var(--sx-neutral-200)] bg-white px-4 py-4">
      <h2 className="text-base font-bold text-[var(--sx-neutral-900)]">Upcoming interviews</h2>
      {interviews.length === 0 ? (
        <EmptyInterviews />
      ) : (
        <ul className="mt-3 flex flex-col gap-3">
          {interviews.map((interview) => (
            <li key={interview.id}>
              <article className="flex items-center gap-3 rounded-lg border border-[var(--sx-neutral-200)] bg-white px-3 py-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[var(--sx-neutral-100)] text-[var(--sx-neutral-900)]">
                  <Video className="size-4" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-[var(--sx-neutral-900)]">
                    {interview.role}
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--sx-neutral-500)]">{interview.format}</p>
                  <p className="mt-1.5 text-xs font-semibold text-[var(--sx-neutral-900)]">
                    {interview.whenLabel}
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--sx-neutral-500)]">{interview.detail}</p>
                </div>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => navigate('/my-applications')}
                  className="shrink-0 !h-8 !rounded-md px-2.5 text-xs whitespace-nowrap"
                >
                  View application
                </Button>
              </article>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function EmptyInterviews() {
  return (
    <div className="mt-6 flex flex-col items-center px-2 pb-2 text-center">
      <span className="grid size-11 place-items-center rounded-full bg-[var(--sx-neutral-100)] text-[var(--sx-neutral-900)]">
        <CalendarDays className="size-5" strokeWidth={1.75} aria-hidden="true" />
      </span>
      <p className="mt-3 text-sm font-semibold text-[var(--sx-neutral-900)]">
        No interviews scheduled yet
      </p>
      <p className="mt-1 max-w-[16rem] text-xs leading-relaxed text-[var(--sx-neutral-500)]">
        They show up here once a recruiter books one. You’ll also get a
        notification.
      </p>
    </div>
  )
}
