import { ArrowRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import type { MyApplication } from '../../data/myApplications'
import { Button } from '../ui'

export type DashboardActionBannerProps = {
  application: MyApplication
}

/**
 * Navy prompt for the application that needs the candidate next.
 */
export function DashboardActionBanner({ application }: DashboardActionBannerProps) {
  const navigate = useNavigate()

  return (
    <section className="flex flex-col gap-4 rounded-xl bg-[var(--sx-neutral-900)] px-4 py-4 text-white sm:flex-row sm:items-center sm:justify-between sm:px-5">
      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-white/70">
          Action needed
        </p>
        <h2 className="mt-1 text-base font-bold tracking-tight sm:text-[17px]">
          Your interview step is open — {application.jobTitle}
        </h2>
        <p className="mt-1 text-sm text-white/80">
          {application.location} · {application.jobType} — Last update{' '}
          {application.lastUpdated}
        </p>
      </div>
      <Button
        type="button"
        size="sm"
        onClick={() => navigate('/my-applications')}
        className="shrink-0 !rounded-md !bg-white !text-[var(--sx-neutral-900)] hover:!bg-[var(--sx-neutral-50)]"
      >
        View application
        <ArrowRight className="size-4" strokeWidth={2.25} aria-hidden="true" />
      </Button>
    </section>
  )
}
