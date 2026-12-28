import { useState, type ReactNode } from 'react'
import { Download } from 'lucide-react'
import {
  DataTable,
  DataTableBody,
  DataTableHead,
  DataTableRow,
  DataTableTd,
  DataTableTh,
  toast,
} from '../../ui'
import {
  ALLOWANCE_GROUPS,
  ALLOWANCE_RESET_DATE,
  COLLABORATORS,
  formatBillingDate,
  formatNumber,
  getAllowances,
  getSeatUsage,
  useBilling,
  type Allowance,
} from '../../../data/billing'
import { SettingsPanel } from '../SettingsPanel'
import { ChangeSeatsPanel } from './ChangeSeatsPanel'
import {
  BILLING_EYEBROW,
  BillingLink,
  OutlineButton,
  PrimaryButton,
  ProgressTrack,
  Section,
  Tag,
  csvLine,
  downloadFile,
  seatsLabel,
} from './shared'

export function BillingSeatsLimits() {
  const { seatsTotal } = useBilling()
  const seatsUsed = getSeatUsage().used
  const allowances = getAllowances(seatsTotal)
  const seatsShort = seatsUsed - seatsTotal
  const [changing, setChanging] = useState(false)

  function exportCsv() {
    const rows = allowances.map((item) =>
      csvLine([
        ALLOWANCE_GROUPS.find((group) => group.id === item.group)!.title,
        item.label,
        item.used,
        item.limit ?? 'Unlimited',
        item.limit == null ? 'Unlimited' : item.limit - item.used,
        item.beyond,
      ]),
    )
    downloadFile(
      'plan-allowances.csv',
      [csvLine(['Group', 'Feature', 'Used', 'Included', 'Left', 'Beyond your allowance']), ...rows].join('\n'),
      'text/csv',
    )
    toast.success(`Exported ${rows.length} allowances.`, { title: 'Export CSV' })
  }

  return (
    <SettingsPanel
      eyebrow={BILLING_EYEBROW}
      title="Seats & limits"
      description="Who is using your seats and how much of each allowance is left."
      actions={
        <>
          <OutlineButton onClick={exportCsv}>
            <Download className="size-4" aria-hidden="true" />
            Export CSV
          </OutlineButton>
          <PrimaryButton onClick={() => setChanging(true)}>Change seats</PrimaryButton>
        </>
      }
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <SeatCard title="Recruiter seats" used={seatsUsed} total={seatsTotal} suffix={`of ${formatNumber(seatsTotal)} on your plan`}>
          {seatsShort > 0 ? `Add ${seatsLabel(seatsShort)}, or remove people in ` : 'Add or remove people in '}
          <BillingLink underline to="user-management">
            User Management
          </BillingLink>
          .
        </SeatCard>
        <SeatCard
          title="Free collaborators"
          used={COLLABORATORS.used}
          total={COLLABORATORS.included}
          suffix={`of ${COLLABORATORS.included} included`}
        >
          Collaborators don’t use a paid seat.
        </SeatCard>
      </div>

      <p className="rounded-xl bg-white px-4 py-3.5 text-sm leading-relaxed text-[var(--sx-neutral-900)] border border-line">
        <strong className="font-semibold">How allowances work:</strong> monthly allowances reset on{' '}
        {formatBillingDate(ALLOWANCE_RESET_DATE)}. If you use one up, extra use is paid with credits where a price is
        shown.
      </p>

      {ALLOWANCE_GROUPS.map((group) => (
        <Section key={group.id} title={group.title}>
          <AllowanceTable allowances={allowances.filter((item) => item.group === group.id)} />
        </Section>
      ))}

      <ChangeSeatsPanel open={changing} onClose={() => setChanging(false)} />
    </SettingsPanel>
  )
}

function SeatCard({
  title,
  used,
  total,
  suffix,
  children,
}: {
  title: string
  used: number
  total: number
  suffix: string
  children: ReactNode
}) {
  const left = total - used
  return (
    <Section>
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-base font-bold text-[var(--sx-neutral-900)]">{title}</h3>
        <Tag tone={left < 0 ? 'red' : 'green'}>{left < 0 ? `${-left} over` : `${formatNumber(left)} left`}</Tag>
      </div>
      <p className="mt-2 text-sm text-[var(--sx-neutral-600)]">
        <span className="text-2xl font-bold tabular-nums text-[var(--sx-neutral-900)]">{used} in use</span>{' '}
        {suffix}
      </p>
      <ProgressTrack className="mt-3" label={title} value={used} total={total} />
      <p className="mt-3 text-sm text-[var(--sx-neutral-600)]">{children}</p>
    </Section>
  )
}

function AllowanceTable({ allowances }: { allowances: Allowance[] }) {
  return (
    <div className="mt-4">
      {/* Fixed columns line up across the three tables */}
      <DataTable minWidthClassName="min-w-[44rem] table-fixed">
        <DataTableHead className="bg-[var(--sx-neutral-50)]">
          <DataTableTh className="w-[36%] !py-2.5">Feature</DataTableTh>
          <DataTableTh className="w-[26%] !py-2.5">Used this month</DataTableTh>
          <DataTableTh className="w-[16%] !py-2.5">Left</DataTableTh>
          <DataTableTh className="!py-2.5">Beyond your allowance</DataTableTh>
        </DataTableHead>
        <DataTableBody>
          {allowances.map(({ id, label, hint, used, limit, beyond }) => (
            <DataTableRow key={id} className="border-b border-[var(--sx-neutral-100)] last:border-b-0">
              <DataTableTd className="!whitespace-normal !py-3">
                <span className="block font-semibold text-[var(--sx-neutral-900)]">{label}</span>
                <span className="block text-xs text-[var(--sx-neutral-600)]">{hint}</span>
              </DataTableTd>
              <DataTableTd className="!py-3 tabular-nums">
                {limit == null ? (
                  `${formatNumber(used)} used`
                ) : (
                  <>
                    {formatNumber(used)} of {formatNumber(limit)}
                    <ProgressTrack className="mt-1.5 !h-1.5 max-w-44" label={label} value={used} total={limit} />
                  </>
                )}
              </DataTableTd>
              <DataTableTd className="!py-3 tabular-nums">
                {limit == null ? (
                  <Tag>Unlimited</Tag>
                ) : used > limit ? (
                  <Tag tone="red">{formatNumber(used - limit)} over</Tag>
                ) : (
                  formatNumber(limit - used)
                )}
              </DataTableTd>
              <DataTableTd className="!whitespace-normal !py-3">{beyond}</DataTableTd>
            </DataTableRow>
          ))}
        </DataTableBody>
      </DataTable>
    </div>
  )
}
