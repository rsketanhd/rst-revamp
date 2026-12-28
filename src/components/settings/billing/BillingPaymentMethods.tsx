import { useState } from 'react'
import { CreditCard, Lock, Plus } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { ConfirmDeleteModal, toast } from '../../ui'
import {
  MAX_CARDS,
  billingActions,
  formatBillingDate,
  formatCardExpiry,
  formatMoney,
  getRenewalAmount,
  isCardExpiringSoon,
  planById,
  useBilling,
  type PaymentCard,
} from '../../../data/billing'
import { SettingsPanel } from '../SettingsPanel'
import { getSettingsSectionPath } from '../settingsNavConfig'
import { CardPanel, type CardPanelMode } from './CardPanel'
import { BILLING_EYEBROW, OutlineButton, PrimaryButton, Section, Tag, seatsLabel } from './shared'

const cardName = (card: PaymentCard) => `${card.brand} ending ${card.last4}`

export function BillingPaymentMethods() {
  const billing = useBilling()
  const navigate = useNavigate()
  const { cards, defaultCardId, pending } = billing
  const defaultCard = cards.find((card) => card.id === defaultCardId)!
  const plan = planById(billing.planId)
  const cancelled = pending?.type === 'cancel'
  const nextPlan = pending?.type === 'plan' ? planById(pending.planId) : plan
  const nextSeats = pending && pending.type !== 'cancel' ? pending.seats : billing.seatsTotal
  const renewal = formatBillingDate(billing.renewsOn)
  const full = cards.length >= MAX_CARDS

  const [panel, setPanel] = useState<{ open: boolean; mode: CardPanelMode }>({ open: false, mode: 'add' })
  // A new key gives the panel an empty form each time it opens
  const [formKey, setFormKey] = useState(0)
  const [removing, setRemoving] = useState<PaymentCard | null>(null)

  function openPanel(mode: CardPanelMode) {
    setFormKey((key) => key + 1)
    setPanel({ open: true, mode })
  }

  return (
    <SettingsPanel
      eyebrow={BILLING_EYEBROW}
      title="Payment methods"
      description="The cards you use for your plan and credits."
      actions={
        <PrimaryButton disabled={full} onClick={() => openPanel('add')}>
          <Plus className="size-4" aria-hidden="true" />
          Add card
        </PrimaryButton>
      }
    >
      <Section
        title="Saved cards"
        description={`${cards.length} of ${MAX_CARDS} cards saved${full ? '. Remove one to add another.' : ''}`}
      >
        <ul className="mt-4 flex flex-col gap-3">
          {[defaultCard, ...cards.filter((card) => card.id !== defaultCardId)].map((card) => {
            const isDefault = card.id === defaultCardId
            return (
              <li key={card.id} className="flex flex-wrap items-center gap-4 rounded-lg border border-[var(--sx-neutral-200)] p-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-[var(--sx-neutral-100)] text-[var(--sx-neutral-900)]">
                  <CreditCard className="size-5" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1 basis-52">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-sm font-bold text-[var(--sx-neutral-900)]">{cardName(card)}</h4>
                    {isDefault ? <Tag tone="green">Default</Tag> : null}
                    {isCardExpiringSoon(card) ? <Tag tone="amber">Expires soon</Tag> : null}
                  </div>
                  <p className="mt-1 text-sm text-[var(--sx-neutral-600)] [overflow-wrap:anywhere]">
                    {card.nickname}. Expires {formatCardExpiry(card.expires)}
                  </p>
                  {isDefault ? (
                    <p className="mt-0.5 text-sm text-[var(--sx-neutral-600)]">Pays for your {plan.name} plan and credit purchases</p>
                  ) : null}
                </div>
                {isDefault ? (
                  <OutlineButton onClick={() => openPanel('replace')}>Replace card</OutlineButton>
                ) : (
                  <div className="flex items-center gap-2">
                    <OutlineButton
                      aria-label={`Make default: ${cardName(card)}`}
                      onClick={() => {
                        billingActions.setDefaultCard(card.id)
                        toast.success(`${cardName(card)} is now the default card.`, { title: 'Payment methods' })
                      }}
                    >
                      Make default
                    </OutlineButton>
                    <button
                      type="button"
                      aria-label={`Remove ${cardName(card)}`}
                      onClick={() => setRemoving(card)}
                      className="h-10 rounded-md px-3 text-sm font-semibold text-[var(--sx-danger-600)] transition-colors hover:bg-[var(--sx-danger-50)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sx-danger-600)]/30"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
        <p className="mt-4 flex items-start gap-2.5 text-[13px] leading-relaxed text-[var(--sx-neutral-600)]">
          <Lock className="mt-0.5 size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          Stripe stores your card details. Recruitment Smart never sees them. To remove your default card, make another
          card the default first.
        </p>
      </Section>

      <Section title="Next payment">
        <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-sm text-[var(--sx-neutral-600)]">
              <span className="text-2xl font-bold tabular-nums text-[var(--sx-neutral-900)]">
                {formatMoney(getRenewalAmount(billing))}
              </span>{' '}
              {cancelled ? null : 'before tax'}
            </p>
            <p className="mt-1 text-sm text-[var(--sx-neutral-600)]">
              {cancelled
                ? `Your ${plan.name} plan ends on ${renewal}. You will not be charged again.`
                : `${nextPlan.name}, ${seatsLabel(nextSeats)}. Taken from ${cardName(defaultCard)} on ${renewal}.`}
            </p>
          </div>
          <OutlineButton onClick={() => navigate(getSettingsSectionPath('billing-plan-credits'))}>View plan</OutlineButton>
        </div>
      </Section>

      <CardPanel
        key={formKey}
        open={panel.open}
        mode={panel.mode}
        replacing={cardName(defaultCard)}
        onClose={() => setPanel((current) => ({ ...current, open: false }))}
      />

      <ConfirmDeleteModal
        open={removing != null}
        onClose={() => setRemoving(null)}
        title="Remove card"
        confirmLabel="Remove"
        message={removing ? `Remove ${cardName(removing)}? You can add it again later.` : ''}
        onConfirm={() => {
          if (!removing) return
          billingActions.removeCard(removing.id)
          toast.success(`${cardName(removing)} removed.`, { title: 'Payment methods' })
          setRemoving(null)
        }}
      />
    </SettingsPanel>
  )
}
