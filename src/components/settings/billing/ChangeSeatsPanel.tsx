import { useState } from 'react'
import { Input, SidePanel, toast } from '../../ui'
import {
  billingActions,
  formatBillingDate,
  formatMoney,
  getSeatIncreaseCost,
  getSeatUsage,
  planById,
  planPrice,
  useBilling,
} from '../../../data/billing'
import { OutlineButton, PrimaryButton, SummaryRow, peopleLabel, seatsLabel } from './shared'

export function ChangeSeatsPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <SidePanel
      open={open}
      onClose={onClose}
      title="Change seats"
      footer={
        <>
          <OutlineButton onClick={onClose}>Cancel</OutlineButton>
          <PrimaryButton type="submit" form="change-seats-form">
            Change seats
          </PrimaryButton>
        </>
      }
    >
      {/* The panel unmounts its content when closed, so the form starts fresh each time */}
      <ChangeSeatsForm onClose={onClose} />
    </SidePanel>
  )
}

function ChangeSeatsForm({ onClose }: { onClose: () => void }) {
  const billing = useBilling()
  const plan = planById(billing.planId)
  const current = billing.seatsTotal
  const people = getSeatUsage().used
  // Start from the number that covers everyone
  const [value, setValue] = useState(() => String(Math.max(current, people)))
  const [error, setError] = useState('')

  const seats = /^\d+$/.test(value) ? Number(value) : 0
  const inRange = seats >= plan.minSeats && seats <= plan.maxSeats
  const more = seats > current
  const each = billing.cycle === 'annual' ? 'year' : 'month'
  const renewal = formatBillingDate(billing.renewsOn)

  function save() {
    if (!inRange) {
      setError(`${plan.name} covers ${plan.minSeats} to ${plan.maxSeats} seats.`)
      return
    }
    if (seats === current) {
      setError(`You already have ${seatsLabel(current)}.`)
      return
    }
    if (!more && billing.pending?.type === 'cancel') {
      setError(`Your plan already ends on ${renewal}.`)
      return
    }
    if (!more && seats < people) {
      setError(`${peopleLabel(people)} are using seats. Remove people in User Management first.`)
      return
    }
    billingActions.changeSeats(seats)
    toast.success(more ? `You now have ${seatsLabel(seats)}.` : `You will have ${seatsLabel(seats)} from ${renewal}.`, {
      title: more ? 'Seats added' : 'Seat change scheduled',
    })
    onClose()
  }

  return (
    <form
      id="change-seats-form"
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        save()
      }}
    >
      <Input
        label={`Total seats (${plan.minSeats} to ${plan.maxSeats})`}
        inputMode="numeric"
        value={value}
        error={error}
        onChange={(event) => {
          setValue(event.target.value.trim())
          setError('')
        }}
      />
      <dl className="mt-4 divide-y divide-[var(--sx-neutral-200)]">
        <SummaryRow label="Seats now">{current}</SummaryRow>
        {inRange ? (
          <>
            <SummaryRow label={`New price a ${each}`}>
              {formatMoney(planPrice(plan, seats, billing.cycle))}
            </SummaryRow>
            <SummaryRow label="Starts">{more ? 'Today' : renewal}</SummaryRow>
            <SummaryRow label="Pay today, before tax" strong>
              {formatMoney(more ? getSeatIncreaseCost(billing, seats) : 0)}
            </SummaryRow>
          </>
        ) : null}
      </dl>
      {more && inRange ? (
        <p className="mt-2 text-xs text-[var(--sx-neutral-600)]">
          Today&apos;s charge covers the added seats until {renewal}.
        </p>
      ) : null}
    </form>
  )
}
