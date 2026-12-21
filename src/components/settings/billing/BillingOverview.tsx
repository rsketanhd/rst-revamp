import { useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { cn } from '../../../lib/cn'
import {
  CREDIT_CAP_RESET_DATE,
  describePending,
  formatBillingDate,
  formatMoney,
  formatNumber,
  getAllowances,
  getCreditBuckets,
  getCurrentCredits,
  getRenewalAmount,
  getSeatUsage,
  planById,
  useBilling,
} from '../../../data/billing'
import {
  DataTable,
  DataTableBody,
  DataTableHead,
  DataTableRow,
  DataTableTd,
  DataTableTh,
} from '../../ui'
import { SettingsPanel } from '../SettingsPanel'
import { getSettingsSectionPath } from '../settingsNavConfig'
import { ChangeSeatsPanel } from './ChangeSeatsPanel'
import { AllowanceCard } from './AllowanceCard'
import {
  AlertBanner,
  BILLING_EYEBROW,
  BillingLink,
  OutlineButton,
  PrimaryButton,
  ProgressTrack,
  peopleLabel,
  seatsLabel,
  seatsShortTitle,
} from './shared'

const PLAN_PATH = getSettingsSectionPath('billing-plan-credits')

export function BillingOverview() {
  const navigate = useNavigate()
  const billing = useBilling()
  const [changingSeats, setChangingSeats] = useState(false)
  const plan = planById(billing.planId)
  const credits = getCurrentCredits(billing)
  const { promotional } = getCreditBuckets(billing)
  const seatsUsed = getSeatUsage().used
  const seatsShort = seatsUsed - billing.seatsTotal
  const card = billing.cards.find((item) => item.id === billing.defaultCardId)!
  const allowances = getAllowances(billing.seatsTotal)

  return (
    <SettingsPanel
      eyebrow={BILLING_EYEBROW}
      title="Overview"
      description="Your plan, credits, seats and recent billing activity."
      actions={
        <>
          <OutlineButton onClick={() => navigate(`${PLAN_PATH}#buy-credits`)}>Buy Credits</OutlineButton>
          <PrimaryButton onClick={() => navigate(PLAN_PATH)}>Change Plan</PrimaryButton>
        </>
      }
    >
      {seatsShort > 0 ? (
        <AlertBanner
          title={seatsShortTitle(seatsUsed, billing.seatsTotal)}
          text={`Add ${seatsLabel(seatsShort)} to ${plan.name}, or remove ${peopleLabel(seatsShort)} in User Management.`}
          action="Add seats"
          onAction={() => setChangingSeats(true)}
        />
      ) : null}
      {credits.left < billing.lowBalanceWarning ? (
        <AlertBanner
          title={`Only ${formatNumber(credits.left)} credits left`}
          text={`Your balance is below your warning level of ${formatNumber(billing.lowBalanceWarning)}.`}
          action="Buy credits"
          onAction={() => navigate(`${PLAN_PATH}#buy-credits`)}
        />
      ) : null}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Plan" value={plan.name}>
          {seatsLabel(billing.seatsTotal)}, billed {billing.cycle === 'annual' ? 'annually' : 'monthly'}
          {billing.pending ? `. ${describePending(billing)}` : null}
        </StatCard>
        <StatCard label="Next payment" value={formatMoney(getRenewalAmount(billing))}>
          {formatBillingDate(billing.renewsOn)}, before tax. {card.brand} ending {card.last4}
        </StatCard>
        <StatCard label="Credit balance" value={formatNumber(credits.left)}>
          {formatNumber(promotional.credits)} expire on {formatBillingDate(promotional.expires)}
        </StatCard>
        <StatCard
          label="Credits used this month"
          value={formatNumber(credits.used)}
          suffix={`of ${formatNumber(billing.creditCap)} cap`}
        >
          <ProgressTrack
            className="mb-1.5 mt-2.5"
            label="Credits used this month"
            value={credits.used}
            total={billing.creditCap}
          />
          Cap resets on {formatBillingDate(CREDIT_CAP_RESET_DATE)}
        </StatCard>
      </div>

      <OverviewSection
        title="Allowances to watch"
        description="Your plan covers these first. Anything extra is paid with credits."
        link={
          <BillingLink underline to="billing-seats-limits">
            See all {allowances.length} allowances
          </BillingLink>
        }
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {allowances.filter((item) => item.watch).map((item) => (
            <AllowanceCard key={item.id} allowance={item} />
          ))}
        </div>
      </OverviewSection>

      <OverviewSection
        title="Recent billing activity"
        link={
          <BillingLink underline to="billing-invoices">
            See all invoices
          </BillingLink>
        }
      >
        <DataTable minWidthClassName="min-w-[38rem]">
          <DataTableHead className="bg-[#F7F6FA]">
            <DataTableTh className="!py-2.5">Date</DataTableTh>
            <DataTableTh className="!py-2.5">What happened</DataTableTh>
            <DataTableTh className="!py-2.5 !text-right">Amount</DataTableTh>
            <DataTableTh className="w-[16%] !py-2.5">By</DataTableTh>
          </DataTableHead>
          <DataTableBody>
            {billing.activity.slice(0, 5).map((item) => (
              <DataTableRow key={item.id} className="border-b border-[#EEEDF3] last:border-b-0">
                <DataTableTd className="!py-3" strong>
                  {formatBillingDate(item.date)}
                </DataTableTd>
                <DataTableTd className="!py-3">
                  {item.title}
                  {item.detail ? <span className="block text-xs text-[#6B6B80]">{item.detail}</span> : null}
                </DataTableTd>
                <DataTableTd className="!py-3 text-right tabular-nums">
                  {item.amount != null ? formatMoney(item.amount) : null}
                </DataTableTd>
                <DataTableTd className="!py-3">{item.by}</DataTableTd>
              </DataTableRow>
            ))}
          </DataTableBody>
        </DataTable>
      </OverviewSection>

      <ChangeSeatsPanel open={changingSeats} onClose={() => setChangingSeats(false)} />
    </SettingsPanel>
  )
}

function StatCard({
  label,
  value,
  suffix,
  children,
}: {
  label: string
  value: string
  suffix?: string
  children: ReactNode
}) {
  return (
    <div className="min-w-0 rounded-xl border border-[#E4E1EE] bg-white p-4">
      <p className="text-[13px] text-[#6B6B80]">{label}</p>
      <p className="mt-1.5 text-2xl font-bold leading-tight tabular-nums text-[#1A1A2E]">
        {value}
        {suffix ? <span className="ml-1.5 text-sm font-normal text-[#6B6B80]">{suffix}</span> : null}
      </p>
      <div className="mt-1.5 text-[13px] leading-snug text-[#6B6B80]">{children}</div>
    </div>
  )
}

function OverviewSection({
  title,
  description,
  link,
  children,
}: {
  title: string
  description?: string
  link: ReactNode
  children: ReactNode
}) {
  return (
    <section className="min-w-0 rounded-xl border border-[#E4E1EE] bg-white p-4 sm:p-5">
      <div className={cn('mb-4 flex flex-wrap justify-between gap-x-4 gap-y-1', description && 'items-start')}>
        <div className="min-w-0">
          <h3 className="text-base font-bold text-[#1A1A2E]">{title}</h3>
          {description ? <p className="mt-1 text-[13px] text-[#6B6B80]">{description}</p> : null}
        </div>
        {link}
      </div>
      {children}
    </section>
  )
}
