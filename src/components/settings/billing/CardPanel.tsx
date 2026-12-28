import { useState, type FormEvent } from 'react'
import { ShieldCheck } from 'lucide-react'
import { Input, SidePanel, Switch, toast } from '../../ui'
import { BILLING_TODAY, billingActions } from '../../../data/billing'
import { OutlineButton, PrimaryButton } from './shared'

export type CardPanelMode = 'add' | 'replace'

function brandOf(digits: string) {
  if (/^4/.test(digits)) return 'Visa'
  if (/^(5[1-5]|2[2-7])/.test(digits)) return 'Mastercard'
  if (/^3[47]/.test(digits)) return 'American Express'
  return 'Card'
}

/** Luhn check: catches mistyped card numbers. */
function isCardNumberValid(digits: string) {
  if (!/^\d{13,19}$/.test(digits)) return false
  const sum = [...digits].reverse().reduce((total, char, index) => {
    const value = index % 2 === 1 ? Number(char) * 2 : Number(char)
    return total + (value > 9 ? value - 9 : value)
  }, 0)
  return sum % 10 === 0
}

type CardField = 'name' | 'number' | 'expires' | 'cvc'

export function CardPanel({
  open,
  mode,
  replacing,
  onClose,
}: {
  open: boolean
  mode: CardPanelMode
  /** Name of the card a new one takes over from */
  replacing: string
  onClose: () => void
}) {
  const [values, setValues] = useState<Record<CardField, string>>({ name: '', number: '', expires: '', cvc: '' })
  const [errors, setErrors] = useState<Partial<Record<CardField, string>>>({})
  const [makeDefault, setMakeDefault] = useState(false)
  const complete = Object.values(values).every((value) => value.trim())

  function change(field: CardField, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    const digits = values.number.replace(/\s/g, '')
    const [month, year] = values.expires.split('/')
    const expires = `20${year}-${month}`
    const next: Partial<Record<CardField, string>> = {}
    if (!values.name.trim()) next.name = 'Enter the name on the card.'
    if (!isCardNumberValid(digits)) next.number = 'Enter a valid card number.'
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(values.expires)) next.expires = 'Use MM/YY.'
    else if (expires < BILLING_TODAY.slice(0, 7)) next.expires = 'This card has expired.'
    if (!/^\d{3,4}$/.test(values.cvc)) next.cvc = 'Enter 3 or 4 digits.'
    setErrors(next)
    if (Object.keys(next).length > 0) return

    // Only the name, brand, last 4 digits and expiry are kept
    const card = { brand: brandOf(digits), last4: digits.slice(-4), expires, nickname: values.name.trim() }
    if (mode === 'replace') billingActions.replaceDefaultCard(card)
    else billingActions.addCard(card, makeDefault)
    const name = `${card.brand} ending ${card.last4}`
    toast.success(mode === 'replace' ? `${name} is now your default card.` : `${name} added.`, {
      title: 'Payment methods',
    })
    onClose()
  }

  return (
    <SidePanel
      open={open}
      onClose={onClose}
      title={mode === 'replace' ? 'Replace card' : 'Add card'}
      titleAside={
        <span className="shrink-0 rounded-full border border-[var(--sx-warning-200)] bg-[var(--sx-warning-50)] px-2.5 py-1 text-[10px] font-bold uppercase leading-none tracking-[0.06em] text-[var(--sx-warning-700)]">
          Test mode
        </span>
      }
      widthClassName="w-full max-w-[28rem]"
      headerClassName="border-b border-[var(--sx-neutral-100)] bg-white"
      titleClassName="!text-lg !font-bold text-[var(--sx-neutral-900)]"
      closeButtonClassName="text-[var(--sx-neutral-600)] hover:bg-[var(--sx-neutral-100)] hover:text-[var(--sx-neutral-900)]"
      footer={
        <>
          <OutlineButton className="flex-1 !border-[var(--sx-neutral-300)]" onClick={onClose}>
            Cancel
          </OutlineButton>
          <PrimaryButton className="flex-[2]" type="submit" form="card-form" disabled={!complete}>
            Save card
          </PrimaryButton>
        </>
      }
    >
      <form id="card-form" noValidate autoComplete="off" onSubmit={submit} className="flex flex-col gap-5">
        <CardPreview name={values.name} number={values.number} expires={values.expires} />
        <p className="text-sm leading-relaxed text-[var(--sx-neutral-600)]">
          {mode === 'replace' ? `This card replaces ${replacing}. ` : null}
          Nothing is charged now. Your bank may ask you to confirm the card.
        </p>
        <Input
          label="Name on card"
          placeholder="e.g. Priya Sharma"
          maxLength={40}
          value={values.name}
          error={errors.name}
          onChange={(event) => change('name', event.target.value)}
        />
        <Input
          label="Card number"
          inputMode="numeric"
          placeholder="1234 1234 1234 1234"
          value={values.number}
          error={errors.number}
          onChange={(event) =>
            change(
              'number',
              event.target.value.replace(/\D/g, '').slice(0, 19).replace(/(\d{4})(?=\d)/g, '$1 '),
            )
          }
        />
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Expiry"
            inputMode="numeric"
            placeholder="MM/YY"
            value={values.expires}
            error={errors.expires}
            onChange={(event) =>
              change('expires', event.target.value.replace(/\D/g, '').slice(0, 4).replace(/^(\d{2})(\d)/, '$1/$2'))
            }
          />
          <Input
            label="CVC"
            inputMode="numeric"
            placeholder="123"
            value={values.cvc}
            error={errors.cvc}
            onChange={(event) => change('cvc', event.target.value.replace(/\D/g, '').slice(0, 4))}
          />
        </div>
        {mode === 'add' ? (
          <Switch
            className="!items-center rounded-xl bg-white px-4 py-3.5 border border-line"
            label="Make this my default card"
            description="Used for plan renewals and credit top-ups"
            checked={makeDefault}
            onCheckedChange={setMakeDefault}
          />
        ) : null}
        <p className="flex items-start gap-2 text-xs leading-relaxed text-[var(--sx-neutral-600)]">
          <ShieldCheck className="mt-px size-4 shrink-0 text-[var(--sx-primary-600)]" strokeWidth={1.75} aria-hidden="true" />
          Card details go straight to Stripe and are never seen by Recruitment Smart.
        </p>
      </form>
    </SidePanel>
  )
}

/** Picture of the card that fills in while typing. It only repeats the fields, so it is hidden from screen readers. */
function CardPreview({ name, number, expires }: { name: string; number: string; expires: string }) {
  const digits = number.replace(/\s/g, '')
  const brand = brandOf(digits)
  const groups = digits.padEnd(brand === 'American Express' ? 15 : 16, '•').match(/.{1,4}/g)!

  return (
    <div
      aria-hidden="true"
      className="relative flex aspect-[1.75] flex-col justify-between overflow-hidden rounded-2xl bg-[var(--sx-bg-inverse)] p-5 text-white shadow-[0_10px_24px_rgba(22,22,22,0.22)] sm:p-6"
    >
      <span className="absolute -right-12 -top-16 size-52 rounded-full bg-white/10" />
      <div className="relative flex items-start justify-between">
        <span className="h-8 w-11 rounded-md bg-gradient-to-br from-[var(--sx-warning-200)] to-[var(--sx-warning-500)]" />
        <span className="text-lg font-bold uppercase italic leading-none">{brand}</span>
      </div>
      <p className="relative flex flex-wrap gap-x-4 text-lg font-semibold tabular-nums tracking-[0.12em] sm:text-xl">
        {groups.map((group, index) => (
          <span key={index}>{group}</span>
        ))}
      </p>
      <div className="relative flex items-end justify-between gap-4 text-sm font-semibold uppercase">
        <div className="min-w-0">
          <p className="text-[10px] font-medium tracking-[0.08em] text-white/75">Card holder</p>
          <p className="mt-0.5 truncate">{name.trim() || 'Your name'}</p>
        </div>
        <div className="shrink-0">
          <p className="text-[10px] font-medium tracking-[0.08em] text-white/75">Expires</p>
          <p className="mt-0.5 tabular-nums">{expires || 'MM/YY'}</p>
        </div>
      </div>
    </div>
  )
}
