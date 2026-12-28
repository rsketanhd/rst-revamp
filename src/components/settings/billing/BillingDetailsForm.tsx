import { useState, type FormEvent } from 'react'
import { Input, toast } from '../../ui'
import { DRAFT_BILLING_DETAILS, billingActions, useBilling, type BillingDetails } from '../../../data/billing'
import { BILLING_COUNTRIES, billingAddressLines, billingCountry, taxIdType } from '../../../data/billingCountries'
import { SettingsPanel } from '../SettingsPanel'
import { BILLING_EYEBROW, FormSelect, OutlineButton, PrimaryButton, Section, SummaryRow } from './shared'

type Field = keyof BillingDetails
type Errors = Partial<Record<Field, string>>

const isSame = (a: BillingDetails, b: BillingDetails) => (Object.keys(a) as Field[]).every((key) => a[key] === b[key])

/** Tax IDs are compared without spaces and in capitals. */
const cleanTaxId = (value: string) => value.replace(/\s/g, '').toUpperCase()

function validate(details: BillingDetails): Errors {
  const country = billingCountry(details.country)
  const taxType = taxIdType(details.taxType)
  const errors: Errors = {}
  if (!details.company) errors.company = 'Enter the legal company name.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email)) errors.email = 'Enter a valid email address.'
  if (!country) errors.country = 'Choose a country.'
  if (!details.address) errors.address = 'Enter the address.'
  if (!details.city) errors.city = `Enter the ${(country?.cityLabel ?? 'Town or city').toLowerCase()}.`
  if (country?.regionLabel && !details.region) errors.region = `Enter the ${country.regionLabel.toLowerCase()}.`
  if (country?.postcodeLabel && !details.postcode) errors.postcode = `Enter the ${country.postcodeLabel.replace(/^Post/, 'post')}.`
  if (taxType && !taxType.pattern.test(details.taxId)) {
    errors.taxId = `Enter a valid ${taxType.field}, for example ${taxType.example}.`
  }
  return errors
}

export function BillingDetailsForm() {
  const { details } = useBilling()
  const starting = details ?? DRAFT_BILLING_DETAILS
  const [values, setValues] = useState(starting)
  const [errors, setErrors] = useState<Errors>({})
  const edited = !isSame(values, starting)

  const country = billingCountry(values.country)
  const taxType = taxIdType(values.taxType)
  const taxIdFound = taxType?.pattern.test(cleanTaxId(values.taxId))

  function change(patch: Partial<BillingDetails>) {
    setValues((current) => ({ ...current, ...patch }))
    setErrors((current) => {
      const next = { ...current }
      for (const key of Object.keys(patch) as Field[]) delete next[key]
      return next
    })
  }

  function bind(field: Field) {
    return {
      name: field,
      value: values[field],
      error: errors[field],
      onChange: (event: { target: { value: string } }) => change({ [field]: event.target.value }),
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    const next = Object.fromEntries(
      Object.entries(values).map(([key, value]) => [key, value.trim()]),
    ) as BillingDetails
    next.taxId = cleanTaxId(next.taxId)
    const found = validate(next)
    setErrors(found)
    const [firstError] = Object.keys(found)
    if (firstError) {
      document.getElementsByName(firstError)[0]?.focus()
      return
    }
    billingActions.saveDetails(next)
    setValues(next)
    toast.success('Your next invoice will show these details.', { title: 'Billing details saved' })
  }

  const addressLines = billingAddressLines(values)

  return (
    <SettingsPanel
      eyebrow={BILLING_EYEBROW}
      title="Billing details"
      description="What appears on your invoices and where we send receipts."
    >
      <form noValidate onSubmit={submit} className="flex flex-col gap-4 sm:gap-5">
        <Section title="Company and receipts">
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input label="Legal company name" {...bind('company')} />
            <Input
              label="Receipts go to"
              type="email"
              helperText="Use a shared inbox so receipts don’t depend on one person."
              {...bind('email')}
            />
          </div>
        </Section>

        <Section title="Billing address" description="We use this to work out your tax.">
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <FormSelect
                label="Country"
                placeholder="Select country"
                helperText="Choose this first. The fields below change to match."
                options={BILLING_COUNTRIES.map(({ code, name }) => ({ value: code, label: name }))}
                {...bind('country')}
                onChange={(event) => {
                  // The old region, postcode and tax ID do not fit another country
                  const next = billingCountry(event.target.value)
                  change({
                    country: event.target.value,
                    region: '',
                    postcode: '',
                    taxType: next?.taxTypes[0].value ?? '',
                    taxId: '',
                  })
                }}
              />
            </div>
            <Input label="Address" {...bind('address')} />
            <Input label="Floor, suite or unit (optional)" {...bind('address2')} />
            <Input label={country?.cityLabel ?? 'Town or city'} {...bind('city')} />
            {country?.regionLabel ? <Input label={country.regionLabel} {...bind('region')} /> : null}
            {country?.postcodeLabel ? <Input label={country.postcodeLabel} {...bind('postcode')} /> : null}
          </div>
        </Section>

        <Section title="Tax ID">
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormSelect
              label="Type"
              placeholder="No tax ID"
              options={(country?.taxTypes ?? []).map(({ value, label }) => ({ value, label }))}
              {...bind('taxType')}
              onChange={(event) => change({ taxType: event.target.value, taxId: '' })}
            />
            {taxType ? (
              <Input
                label={taxType.field}
                placeholder={taxType.example}
                helperText={
                  taxIdFound ? (
                    <span className="font-medium text-[var(--sx-success-600)]">Number found. It will appear on your next invoice.</span>
                  ) : undefined
                }
                {...bind('taxId')}
              />
            ) : null}
          </div>
        </Section>

        <Section title="How it looks on your invoices">
          <dl className="mt-4 rounded-lg border border-dashed border-[var(--sx-neutral-300)] bg-white px-4 py-2">
            <SummaryRow label="Bill to">
              {[values.company, ...addressLines].filter(Boolean).map((line, index) => (
                <span key={index} className="block">
                  {line}
                </span>
              ))}
            </SummaryRow>
            {taxType ? <SummaryRow label={taxType.field}>{cleanTaxId(values.taxId) || 'Not added'}</SummaryRow> : null}
            <SummaryRow label="Sent to">{values.email || 'Not added'}</SummaryRow>
          </dl>
        </Section>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-[var(--sx-neutral-600)]">Changes apply to future invoices only.</p>
          <div className="flex flex-wrap gap-3">
            <OutlineButton
              disabled={!edited}
              onClick={() => {
                setValues(starting)
                setErrors({})
              }}
            >
              Discard changes
            </OutlineButton>
            <PrimaryButton type="submit" disabled={details != null && !edited}>
              Save details
            </PrimaryButton>
          </div>
        </div>
      </form>
    </SettingsPanel>
  )
}
