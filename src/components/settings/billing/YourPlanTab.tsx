import { useState } from 'react'
import { cn } from '../../../lib/cn'
import { SegmentedControl, StatusPillBadge, toast } from '../../ui'
import {
  BILLING_PLANS,
  billingActions,
  describePending,
  formatBillingDate,
  formatMoney,
  formatNumber,
  getAnnualSwitchCost,
  getSeatUsage,
  planById,
  planPrice,
  useBilling,
  type BillingCycle,
  type BillingPlan,
} from '../../../data/billing'
import { ConfirmModal } from './ConfirmModal'
import { ChangeSeatsPanel } from './ChangeSeatsPanel'
import { AlertBanner, OutlineButton, PrimaryButton, SummaryRow, seatsLabel, seatsShortTitle } from './shared'

type Dialog = 'seats' | 'cancel' | 'annual' | 'plan' | null

export function YourPlanTab() {
  const billing = useBilling()
  const plan = planById(billing.planId)
  const people = getSeatUsage().used
  const card = billing.cards.find((item) => item.id === billing.defaultCardId)!
  const renewal = formatBillingDate(billing.renewsOn)
  const cancelling = billing.pending?.type === 'cancel'
  const [cycle, setCycle] = useState<BillingCycle>(billing.cycle)
  const [dialog, setDialog] = useState<Dialog>(null)
  const [planChoice, setPlanChoice] = useState<BillingPlan | null>(null)
  const close = () => setDialog(null)

  function undo() {
    billingActions.undoPending()
    toast.success(`You will stay on ${plan.name} with ${seatsLabel(billing.seatsTotal)}.`, {
      title: 'Change undone',
    })
  }

  return (
    <>
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--sx-neutral-200)] bg-white p-4 sm:p-5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-bold text-[var(--sx-neutral-900)]">
              {plan.name}, {seatsLabel(billing.seatsTotal)}
            </h3>
            <StatusPillBadge
              option={
                billing.pending
                  ? {
                      value: 'pending',
                      label: describePending(billing),
                      className: 'bg-[var(--sx-warning-50)] text-[var(--sx-warning-700)]',
                      dotClassName: 'bg-[var(--sx-warning-500)]',
                    }
                  : {
                      value: 'active',
                      label: 'Active',
                      className: 'bg-[var(--sx-success-50)] text-[var(--sx-success-600)]',
                      dotClassName: 'bg-[var(--sx-success-600)]',
                    }
              }
            />
          </div>
          <p className="mt-1.5 text-sm text-[var(--sx-neutral-600)]">
            {formatMoney(planPrice(plan, billing.seatsTotal, billing.cycle))} a{' '}
            {billing.cycle === 'annual' ? 'year' : 'month'} before tax.{' '}
            {cancelling
              ? `Ends on ${renewal}. You will not be charged again.`
              : `Renews on ${renewal} with ${card.brand} ending ${card.last4}.`}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {!cancelling ? (
            <button
              type="button"
              onClick={() => setDialog('cancel')}
              className="h-10 rounded-md px-3 text-sm font-medium text-[var(--sx-danger-600)] underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sx-danger-600)]/30"
            >
              Cancel plan
            </button>
          ) : null}
          {billing.pending ? (
            <OutlineButton onClick={undo}>{cancelling ? 'Keep plan' : 'Undo change'}</OutlineButton>
          ) : null}
          <PrimaryButton onClick={() => setDialog('seats')}>Change seats</PrimaryButton>
        </div>
      </section>

      {people > billing.seatsTotal ? (
        <AlertBanner
          title={seatsShortTitle(people, billing.seatsTotal)}
          text={`You need at least ${seatsLabel(people)} to cover everyone.`}
        />
      ) : null}

      <section>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-base font-bold text-[var(--sx-neutral-900)]">Compare plans</h3>
          <SegmentedControl<BillingCycle>
            aria-label="Billing period"
            value={cycle}
            onChange={setCycle}
            options={[
              { value: 'monthly', label: 'Monthly' },
              { value: 'annual', label: 'Annual, save about 17%' },
            ]}
          />
        </div>
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          {BILLING_PLANS.map((item) => (
            <PlanCard
              key={item.id}
              plan={item}
              cycle={cycle}
              people={people}
              onChangeSeats={() => setDialog('seats')}
              onSwitchToAnnual={() => setDialog('annual')}
              onChoose={() => {
                setPlanChoice(item)
                setDialog('plan')
              }}
            />
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-[var(--sx-neutral-200)] bg-white p-4 sm:p-5">
        <h3 className="text-base font-bold text-[var(--sx-neutral-900)]">When plan changes take effect</h3>
        <div className="mt-4 grid grid-cols-1 gap-x-6 gap-y-4 md:grid-cols-3">
          {[
            {
              title: 'More seats or a bigger plan',
              text: 'Starts today. You pay now, less the unused time on your current plan.',
            },
            {
              title: 'Fewer seats or a smaller plan',
              text: `Starts on ${renewal}. Nothing to pay today, and you can undo it until then.`,
            },
            { title: 'Your credits', text: 'Stay in your balance when you change plan.' },
          ].map((item) => (
            <div key={item.title}>
              <h4 className="text-sm font-semibold text-[var(--sx-neutral-900)]">{item.title}</h4>
              <p className="mt-1 text-sm leading-relaxed text-[var(--sx-neutral-600)]">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      <ChangeSeatsPanel open={dialog === 'seats'} onClose={close} />

      <ConfirmModal
        open={dialog === 'cancel'}
        title={`Cancel ${plan.name}`}
        confirmLabel="Cancel plan"
        cancelLabel="Keep plan"
        destructive
        onClose={close}
        onConfirm={() => {
          billingActions.cancelPlan()
          toast.success(`${plan.name} ends on ${renewal}.`, { title: 'Plan cancelled' })
          close()
        }}
      >
        <p className="text-sm leading-relaxed text-[var(--sx-neutral-700)]">
          You can use {plan.name} until {renewal}, and you can undo this until then. Your credits stay in your
          balance.
        </p>
      </ConfirmModal>

      <ConfirmModal
        open={dialog === 'annual'}
        title="Switch to annual billing"
        confirmLabel={`Pay ${formatMoney(getAnnualSwitchCost(billing))}`}
        onClose={close}
        onConfirm={() => {
          billingActions.switchToAnnual()
          toast.success(`${plan.name} is now billed annually.`, { title: 'Billing changed' })
          close()
        }}
      >
        <dl className="divide-y divide-[var(--sx-neutral-200)]">
          <SummaryRow label={`${plan.name}, ${seatsLabel(billing.seatsTotal)}, one year`}>
            {formatMoney(planPrice(plan, billing.seatsTotal, 'annual'))}
          </SummaryRow>
          <SummaryRow label="Unused time on monthly plan">
            −{formatMoney(planPrice(plan, billing.seatsTotal, 'annual') - getAnnualSwitchCost(billing))}
          </SummaryRow>
          <SummaryRow label="Card">
            {card.brand} ending {card.last4}
          </SummaryRow>
          <SummaryRow label="Pay today, before tax" strong>
            {formatMoney(getAnnualSwitchCost(billing))}
          </SummaryRow>
        </dl>
      </ConfirmModal>

      <ConfirmModal
        open={dialog === 'plan'}
        title={planChoice ? `Switch to ${planChoice.name}` : 'Switch plan'}
        confirmLabel="Confirm switch"
        onClose={close}
        onConfirm={() => {
          if (!planChoice) return
          billingActions.schedulePlan(planChoice.id)
          toast.success(`${planChoice.name} starts on ${renewal}.`, { title: 'Plan change scheduled' })
          close()
        }}
      >
        {planChoice ? (
          <p className="text-sm leading-relaxed text-[var(--sx-neutral-700)]">
            {planChoice.name} starts on {renewal}. Nothing to pay today, and you can undo this until then.
          </p>
        ) : null}
      </ConfirmModal>
    </>
  )
}

function PlanCard({
  plan,
  cycle,
  people,
  onChangeSeats,
  onSwitchToAnnual,
  onChoose,
}: {
  plan: BillingPlan
  cycle: BillingCycle
  people: number
  onChangeSeats: () => void
  onSwitchToAnnual: () => void
  onChoose: () => void
}) {
  const billing = useBilling()
  const isCurrent = plan.id === billing.planId
  const isScheduled = billing.pending?.type === 'plan' && billing.pending.planId === plan.id
  const tooSmall = people > plan.maxSeats
  const free = plan.pricePerSeat === 0
  const billed = cycle === 'annual' ? 'Billed annually' : 'Billed monthly'
  const total = `$${formatNumber(planPrice(plan, billing.seatsTotal, cycle))}`

  let action = { label: `Switch to ${plan.name}`, onClick: onChoose as (() => void) | null }
  let note = plan.note
  if (isCurrent) {
    if (cycle === billing.cycle) {
      action = { label: 'Change seats', onClick: onChangeSeats }
    } else if (cycle === 'annual') {
      action =
        billing.pending?.type === 'cancel'
          ? { label: 'Not available', onClick: null }
          : { label: 'Switch to annual', onClick: onSwitchToAnnual }
      if (!action.onClick) note = 'Keep your plan first to switch.'
    } else {
      action = { label: 'Not available', onClick: null }
      note = `You are billed annually until ${formatBillingDate(billing.renewsOn)}.`
    }
  } else if (isScheduled) {
    action = { label: 'Scheduled', onClick: null }
    note = `Starts on ${formatBillingDate(billing.renewsOn)}`
  } else if (tooSmall) {
    action = { label: 'Not available', onClick: null }
    note =
      plan.maxSeats === 1
        ? `Includes 1 recruiter. You have ${people}.`
        : `Covers ${plan.maxSeats} seats. You have ${people}.`
  }

  return (
    <div
      className={cn(
        'flex flex-col rounded-xl bg-white p-4',
        // The thicker current-plan border must not shift the content
        isCurrent ? 'border-2 border-[var(--sx-neutral-900)] sm:p-[17px]' : 'border border-[var(--sx-neutral-200)] sm:p-[18px]',
      )}
    >
      <div className="flex min-h-6 items-center justify-between gap-2">
        <h4 className="text-base font-bold text-[var(--sx-neutral-900)]">{plan.name}</h4>
        {isCurrent ? (
          <span className="shrink-0 rounded-full bg-[var(--sx-neutral-900)] px-2.5 py-1 text-[11px] font-semibold leading-none text-white">
            Your plan
          </span>
        ) : null}
      </div>
      <p className="mt-1.5 text-[13px] leading-snug text-[var(--sx-neutral-600)] xl:min-h-9">{plan.tagline}</p>

      <div className="mt-5 xl:min-h-20">
        <p className="text-xl font-bold leading-tight tabular-nums text-[var(--sx-neutral-900)]">
          {free ? 'Pay as you go' : `$${Math.floor(planPrice(plan, 1, cycle) / (cycle === 'annual' ? 12 : 1))}`}
          {free ? null : (
            <span className="ml-1.5 text-[13px] font-normal text-[var(--sx-neutral-600)]">per seat a month</span>
          )}
        </p>
        <p className="mt-1 text-xs leading-snug text-[var(--sx-neutral-600)]">
          {free
            ? 'No monthly fee. Every action uses credits.'
            : isCurrent
              ? `${billed}: ${total} for ${seatsLabel(billing.seatsTotal)}`
              : billed}
        </p>
      </div>

      <dl className="mb-4 mt-3">
        {plan.included.map((row) => (
          <div
            key={row.label}
            className="flex items-baseline justify-between gap-3 border-b border-[var(--sx-neutral-200)] py-2 text-[13px]"
          >
            <dt className="text-[var(--sx-neutral-600)]">{row.label}</dt>
            <dd className="text-right font-semibold text-[var(--sx-neutral-900)]">{row.value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-auto">
        {action.onClick ? (
          <PrimaryButton fullWidth onClick={action.onClick}>
            {action.label}
          </PrimaryButton>
        ) : (
          <PrimaryButton
            fullWidth
            disabled
            className="border border-[var(--sx-neutral-200)] [&&]:!bg-[var(--sx-neutral-100)] !font-medium !text-[var(--sx-neutral-600)] !opacity-100"
          >
            {action.label}
          </PrimaryButton>
        )}
        <p className="mt-2.5 min-h-4 text-center text-xs text-[var(--sx-neutral-600)]">{note}</p>
      </div>
    </div>
  )
}
