import { CornerDownRight, FileText } from 'lucide-react'
import {
  Button,
  DataTable,
  DataTableBody,
  DataTableHead,
  DataTableRow,
  DataTableTd,
  DataTableTh,
  toast,
} from '../ui'
import { BILLING_CONTRACT, getSeatUsage, useBilling } from '../../data/billing'
import { FEATURE_QUOTAS } from '../../data/licenseLimits'
import { cn } from '../../lib/cn'
import { SettingsPanel } from './SettingsPanel'

const CONTRACT = {
  ...BILLING_CONTRACT,
  years: 1,
}

const fmt = (n: number) => n.toLocaleString('en-US')

const TH = 'bg-[var(--sx-neutral-50)] !pt-2.5 !pb-2.5 !text-[10px] !font-semibold uppercase tracking-[0.06em] text-[var(--sx-neutral-600)]'

/**
 * Platform Administration → License & Limit Management.
 * Contract period, recruiter seats, and per-feature quota consumption.
 */
export function LicenseLimitsPanel() {
  const { seatsTotal } = useBilling()

  return (
    <SettingsPanel
      title="License & Limit Management"
      description="Manage your user registration credentials and customize active recruiter daily digest parameters."
    >
      {/* Contract period */}
      <section className="flex flex-wrap items-start justify-between gap-4 rounded-[8px] border border-[var(--sx-neutral-200)] bg-white p-5">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--sx-neutral-500)]">
            Current Contract Enrolment Period
          </p>
          <p className="mt-2 text-xl font-bold text-[var(--sx-neutral-900)]">
            {CONTRACT.start} — {CONTRACT.end} ({CONTRACT.years} years)
          </p>
          <p className="mt-1.5 text-xs text-[var(--sx-neutral-500)]">
            Contract active. Seat and feature quotas are in real-time
            synchronization.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex h-9 items-center gap-2 rounded-md border border-[var(--sx-neutral-200)] bg-white px-3">
            <span className="text-[9px] font-semibold uppercase tracking-[0.06em] text-[var(--sx-neutral-500)]">
              Recruiter Licenses
            </span>
            <span className="text-sm font-bold tabular-nums text-[var(--sx-neutral-900)]">
              {getSeatUsage().used} / {seatsTotal}
            </span>
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={() =>
              toast.success('Opening usage log.', { title: 'Usage Log' })
            }
            className="!h-9 !rounded-md border-[var(--sx-neutral-200)] bg-white px-3 text-xs font-medium text-[var(--sx-neutral-900)] hover:bg-[var(--sx-neutral-50)]"
          >
            <FileText className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
            View Usage Log
          </Button>
        </div>
      </section>

      {/* Feature quotas */}
      <section className="rounded-[8px] border border-[var(--sx-neutral-200)] bg-white p-5">
        <h3 className="mb-4 text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--sx-neutral-900)]">
          Feature Quota Allocation &amp; Consumption
        </h3>
        <DataTable minWidthClassName="min-w-[48rem]">
          <DataTableHead className="!border-b-0">
            <DataTableTh className={cn(TH, 'rounded-l-md')}>Feature / Resource</DataTableTh>
            <DataTableTh className={TH}>Overall Quota</DataTableTh>
            <DataTableTh className={TH}>Consumed / Remaining</DataTableTh>
            <DataTableTh className={TH}>Monthly Cap</DataTableTh>
            <DataTableTh className={cn(TH, 'rounded-r-md')}>Per User Allowance</DataTableTh>
          </DataTableHead>
          <DataTableBody>
            {FEATURE_QUOTAS.map((row) => (
              <DataTableRow key={row.id} className="border-b border-[var(--sx-neutral-100)]">
                <DataTableTd className="!py-3">
                  {row.child ? (
                    <span className="inline-flex items-center gap-2 pl-1.5">
                      <CornerDownRight
                        className="size-3.5 text-[var(--sx-neutral-400)]"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                      {row.label}
                    </span>
                  ) : (
                    row.label
                  )}
                </DataTableTd>
                <DataTableTd className="!py-3">
                  {fmt(row.quota)} {row.unit}
                </DataTableTd>
                <DataTableTd className="!py-3">
                  <span className="font-semibold text-[var(--sx-neutral-900)]">
                    {fmt(row.consumed)} consumed
                  </span>
                  <span className="text-[var(--sx-success-500)]">
                    {' '}
                    · {fmt(row.quota - row.consumed)} left
                  </span>
                </DataTableTd>
                <DataTableTd className="!py-3">{fmt(row.monthlyCap)} / mo</DataTableTd>
                <DataTableTd className="!py-3">{fmt(row.perUser)} / user / mo</DataTableTd>
              </DataTableRow>
            ))}
          </DataTableBody>
        </DataTable>
      </section>
    </SettingsPanel>
  )
}
