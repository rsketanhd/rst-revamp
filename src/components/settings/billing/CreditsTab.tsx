import { useState, type FormEvent, type ReactNode } from 'react'
import { CreditCard } from 'lucide-react'
import { cn } from '../../../lib/cn'
import {
  Checkbox,
  DataTable,
  DataTableBody,
  DataTableHead,
  DataTableRow,
  DataTableTd,
  DataTableTh,
  toast,
} from '../../ui'
import {
  CREDIT_CAP_RESET_DATE,
  CREDIT_COSTS,
  CREDIT_PACKS,
  billingActions,
  formatBillingDate,
  formatMoney,
  formatNumber,
  getCreditBuckets,
  getCurrentCredits,
  useBilling,
} from '../../../data/billing'
import { ConfirmModal } from './ConfirmModal'
import { BillingLink, PrimaryButton, Section, SummaryRow } from './shared'

export function CreditsTab() {
  return (
    <>
      <CreditBalance />
      <BuyCredits />
      <SpendingControls />
      <CreditCosts />
    </>
  )
}

function CreditBalance() {
  const billing = useBilling()
  const { promotional, bought } = getCreditBuckets(billing)

  return (
    <Section>
      <div className="flex flex-col gap-x-8 gap-y-4 md:flex-row md:items-center">
        <div className="shrink-0">
          <h3 className="text-[13px] text-[var(--sx-neutral-600)]">Credit balance</h3>
          <p className="mt-0.5 text-3xl font-bold leading-tight tabular-nums text-[var(--sx-danger-500)]">
            {formatNumber(getCurrentCredits(billing).left)}
          </p>
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex h-3 gap-1" aria-hidden="true">
            <div className="min-w-2 rounded-l-full bg-[var(--sx-danger-500)]" style={{ flexGrow: promotional.credits }} />
            <div className="min-w-2 rounded-r-full bg-[var(--sx-neutral-900)]" style={{ flexGrow: bought.credits }} />
          </div>
          <div className="mt-2 flex flex-wrap justify-between gap-x-6 gap-y-1 text-sm text-[var(--sx-neutral-900)]">
            <p>
              <span className="font-semibold text-[var(--sx-danger-500)]">{formatNumber(promotional.credits)}</span> promotional,
              expire {formatBillingDate(promotional.expires)}
            </p>
            <p>
              <span className="font-semibold text-[var(--sx-neutral-900)]">{formatNumber(bought.credits)}</span> bought, expire{' '}
              {formatBillingDate(bought.expires)}
            </p>
          </div>
        </div>
      </div>
      <p className="mt-4 text-sm text-[var(--sx-neutral-600)]">
        Credits that expire first are used first. Each purchase extends all bought credits by 12 months.
      </p>
    </Section>
  )
}

function BuyCredits() {
  const billing = useBilling()
  const card = billing.cards.find((item) => item.id === billing.defaultCardId)!
  const [selected, setSelected] = useState(CREDIT_PACKS[0].credits)
  const [confirming, setConfirming] = useState(false)
  const pack = CREDIT_PACKS.find((item) => item.credits === selected)!
  const credits = formatNumber(pack.credits)

  return (
    <Section title="Buy credits">
      <fieldset className="mt-4 grid grid-cols-2 gap-3 xl:grid-cols-4">
        <legend className="sr-only">Credit pack</legend>
        {CREDIT_PACKS.map((item) => {
          const active = item.credits === selected
          const saving = Math.round((1 - item.price / item.credits) * 100)
          return (
            <label
              key={item.credits}
              className={cn(
                'relative cursor-pointer rounded-lg border-2 p-3.5 transition-colors',
                'has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[var(--sx-neutral-900)]/30 has-[:focus-visible]:ring-offset-2',
                active ? 'border-[var(--sx-neutral-900)] bg-[var(--sx-neutral-100)]' : 'border-[var(--sx-neutral-300)] bg-white hover:border-[var(--sx-neutral-400)]',
              )}
            >
              <input
                type="radio"
                name="credit-pack"
                value={item.credits}
                checked={active}
                onChange={() => setSelected(item.credits)}
                aria-label={`${formatNumber(item.credits)} credits for $${formatNumber(item.price)}`}
                className="absolute right-3.5 top-4 size-4.5 cursor-pointer accent-[var(--sx-neutral-900)] outline-none"
              />
              <span className="block pr-7 text-xl font-bold leading-tight tabular-nums text-[var(--sx-neutral-900)]">
                {formatNumber(item.credits)}
              </span>
              <span className="mt-1.5 block text-sm font-semibold tabular-nums text-[var(--sx-neutral-900)]">
                ${formatNumber(item.price)}
              </span>
              <span className="mt-1 block text-[13px] leading-snug tabular-nums text-[var(--sx-neutral-600)]">
                {formatMoney(item.price / item.credits)} a credit{saving > 0 ? `, save ${saving}%` : null}
              </span>
            </label>
          )
        })}
      </fieldset>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-[var(--sx-neutral-900)]">
          <CreditCard className="size-5 text-[var(--sx-neutral-600)]" strokeWidth={1.75} aria-hidden="true" />
          <span>
            Pay with{' '}
            <span className="font-semibold">
              {card.brand} ending {card.last4}
            </span>
          </span>
          <BillingLink underline to="billing-payment-methods">
            Change
          </BillingLink>
        </p>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <span className="text-sm text-[var(--sx-neutral-600)]">Tax added at checkout</span>
          <PrimaryButton onClick={() => setConfirming(true)}>
            Buy {credits} credits for ${formatNumber(pack.price)}
          </PrimaryButton>
        </div>
      </div>

      <ConfirmModal
        open={confirming}
        title="Buy credits"
        confirmLabel={`Pay ${formatMoney(pack.price)}`}
        onClose={() => setConfirming(false)}
        onConfirm={() => {
          const invoiceId = billingActions.buyCredits(pack)
          toast.success(`${credits} credits added. Invoice ${invoiceId} created.`, { title: 'Credits bought' })
          setConfirming(false)
        }}
      >
        <dl className="divide-y divide-[var(--sx-neutral-200)]">
          <SummaryRow label="Credits">{credits}</SummaryRow>
          <SummaryRow label="Balance after purchase">
            {formatNumber(getCurrentCredits(billing).left + pack.credits)}
          </SummaryRow>
          <SummaryRow label="Card">
            {card.brand} ending {card.last4}
          </SummaryRow>
          <SummaryRow label="Total, before tax" strong>
            {formatMoney(pack.price)}
          </SummaryRow>
        </dl>
      </ConfirmModal>
    </Section>
  )
}

const WHOLE_NUMBER = /^\d+$/

function SpendingControls() {
  const billing = useBilling()
  const { autoTopUp, creditCap, lowBalanceWarning } = billing
  const { used } = getCurrentCredits(billing)
  const topUpPack = CREDIT_PACKS.find((item) => item.credits === autoTopUp.credits)!
  const [topUpOn, setTopUpOn] = useState(autoTopUp.enabled)
  const [cap, setCap] = useState(String(creditCap))
  const [warning, setWarning] = useState(String(lowBalanceWarning))
  const [errors, setErrors] = useState<{ cap?: string; warning?: string }>({})

  function save(event: FormEvent) {
    event.preventDefault()
    const next: typeof errors = {}
    if (!WHOLE_NUMBER.test(cap) || Number(cap) < 1) next.cap = 'Enter a whole number of 1 or more.'
    if (!WHOLE_NUMBER.test(warning)) next.warning = 'Enter a whole number of 0 or more.'
    setErrors(next)
    if (next.cap || next.warning) return
    billingActions.saveSpendingControls({
      autoTopUp: topUpOn,
      creditCap: Number(cap),
      lowBalanceWarning: Number(warning),
    })
    toast.success('Your changes are saved.', { title: 'Spending controls' })
  }

  const buys = `${formatNumber(topUpPack.credits)} credits for $${formatNumber(topUpPack.price)} plus tax each time your balance drops below ${formatNumber(autoTopUp.threshold)}.`

  return (
    <Section title="Spending controls">
      <form noValidate onSubmit={save} className="mt-1">
        <div className="divide-y divide-[var(--sx-neutral-200)]">
          <ControlRow
            title="Auto top-up"
            text={autoTopUp.enabled ? `On. We buy ${buys}` : `Off. When on, we buy ${buys}`}
          >
            <Checkbox
              label="Turn on"
              checked={topUpOn}
              onChange={(event) => setTopUpOn(event.target.checked)}
            />
          </ControlRow>
          <ControlRow
            title="Monthly credit cap"
            text={`${formatNumber(used)} of ${formatNumber(creditCap)} used this month. At the cap, actions that cost credits stop until ${formatBillingDate(CREDIT_CAP_RESET_DATE)}.`}
          >
            <CreditsField
              id="credit-cap"
              label="Monthly credit cap"
              value={cap}
              error={errors.cap}
              onChange={(value) => {
                setCap(value)
                setErrors((current) => ({ ...current, cap: undefined }))
              }}
            />
          </ControlRow>
          <ControlRow
            title="Low balance warning"
            text="We email you and show a banner when your balance drops below this number."
          >
            <CreditsField
              id="low-balance"
              label="Low balance warning"
              value={warning}
              error={errors.warning}
              onChange={(value) => {
                setWarning(value)
                setErrors((current) => ({ ...current, warning: undefined }))
              }}
            />
          </ControlRow>
        </div>
        <div className="mt-1 flex justify-end">
          <PrimaryButton type="submit">Save spending controls</PrimaryButton>
        </div>
      </form>
    </Section>
  )
}

function ControlRow({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-x-6 gap-y-3 py-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 flex-1">
        <h4 className="text-sm font-semibold text-[var(--sx-neutral-900)]">{title}</h4>
        <p className="mt-1 text-sm leading-relaxed text-[var(--sx-neutral-600)]">{text}</p>
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  )
}

function CreditsField({
  id,
  label,
  value,
  error,
  onChange,
}: {
  id: string
  label: string
  value: string
  error?: string
  onChange: (value: string) => void
}) {
  return (
    <div>
      <div className="flex items-center gap-2.5 sm:justify-end">
        <input
          id={id}
          aria-label={label}
          inputMode="numeric"
          value={value}
          onChange={(event) => onChange(event.target.value.trim())}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className={cn(
            'h-11 w-24 rounded-md border border-[var(--sx-neutral-400)] bg-white px-3 text-sm tabular-nums text-[var(--sx-neutral-900)] outline-none focus:border-[var(--sx-neutral-900)] focus:ring-2 focus:ring-[var(--sx-neutral-900)]/10',
            error && '!border-[var(--sx-danger-500)]',
          )}
        />
        <span className="text-sm text-[var(--sx-neutral-600)]">credits</span>
      </div>
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-xs text-[var(--sx-danger-500)]">
          {error}
        </p>
      ) : null}
    </div>
  )
}

function CreditCosts() {
  return (
    <Section title="What each action costs" description="You only pay for actions that succeed.">
      <DataTable className="mt-4" minWidthClassName="min-w-[30rem]">
        <DataTableHead className="bg-[var(--sx-neutral-50)]">
          <DataTableTh className="!py-2.5">Action</DataTableTh>
          <DataTableTh className="!py-2.5 !text-right">Credits</DataTableTh>
          <DataTableTh className="w-[36%] !py-2.5">Charged when</DataTableTh>
        </DataTableHead>
        <DataTableBody>
          {CREDIT_COSTS.map((row) => (
            <DataTableRow key={row.action} className="border-b border-[var(--sx-neutral-100)] last:border-b-0">
              <DataTableTd className="!py-3" strong>
                {row.action}
              </DataTableTd>
              <DataTableTd className="!py-3 text-right tabular-nums">{row.credits}</DataTableTd>
              <DataTableTd className="!py-3">{row.chargedWhen}</DataTableTd>
            </DataTableRow>
          ))}
        </DataTableBody>
      </DataTable>
    </Section>
  )
}
