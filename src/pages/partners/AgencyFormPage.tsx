import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { PageContainer } from '../../components/layout'
import { Input, MultiSelect, Textarea, toast } from '../../components/ui'
import {
  FormCard,
  FormSelect,
  OutlineButton,
  PrimaryButton,
  WizardShell,
  emailOk,
} from '../../components/partners/shared'
import {
  AGENCY_TYPES,
  COUNTRIES,
  CURRENCIES,
  INDUSTRIES,
  PAYMENT_TERMS,
  TEAM_USERS,
  partnerActions,
  usePartners,
  type Agency,
  type AgencyValues,
  type Contact,
} from '../../data/partners'

const STEPS = ['Agency Details', 'Agency POC & Portal Access', 'Agreement & Commission']

type Errors = Record<string, string>

const EMPTY_CONTACT: Contact = { name: '', email: '', phone: '' }

function blank(tierId: string): AgencyValues {
  return {
    name: '',
    website: '',
    phone: '',
    type: '',
    country: '',
    city: '',
    taxNo: '',
    status: 'active',
    specialisation: [],
    poc: '',
    extraPocs: [],
    contacts: [{ ...EMPTY_CONTACT }],
    login: false,
    tierId,
    currency: 'INR',
    commissionPct: '',
    paymentDays: '',
    replacementDays: '',
    ownershipDays: '',
    agreementStart: '',
    agreementEnd: '',
    agreementNotes: '',
  }
}

function fromAgency(agency: Agency): AgencyValues {
  const { id: _id, partnerSince: _since, ...values } = agency
  return { ...values, contacts: values.contacts.length ? values.contacts : [{ ...EMPTY_CONTACT }] }
}

const isEmptyContact = (contact: Contact) => !contact.name.trim() && !contact.email.trim() && !contact.phone.trim()

function validate(step: number, values: AgencyValues): Errors {
  const errors: Errors = {}
  if (step === 0) {
    if (!values.name.trim()) errors.name = 'Enter the agency name.'
    if (!values.country) errors.country = 'Choose a country.'
    if (!values.poc) errors.poc = 'Choose who looks after this agency.'
    if (values.website.trim() && !/^(https?:\/\/)?[^\s.]+\.[^\s]+$/.test(values.website.trim())) {
      errors.website = 'Enter a web address, like https://agency.com.'
    }
  }
  if (step === 1) {
    values.contacts.forEach((contact, index) => {
      if (isEmptyContact(contact) && values.contacts.length === 1) return
      if (!contact.name.trim()) errors[`contact${index}name`] = 'Enter a name.'
      if (!emailOk(contact.email)) errors[`contact${index}email`] = 'Enter an email address.'
    })
  }
  if (step === 2) {
    if (values.agreementStart && values.agreementEnd && values.agreementEnd < values.agreementStart) {
      errors.agreementEnd = 'The end date must be on or after the start date.'
    }
    const pct = Number(values.commissionPct)
    if (values.commissionPct && !(pct > 0 && pct <= 100)) errors.commissionPct = 'Enter a percentage from 1 to 100.'
    for (const key of ['replacementDays', 'ownershipDays'] as const) {
      if (values[key] && !/^\d+$/.test(values[key])) errors[key] = 'Enter a whole number of days.'
    }
  }
  return errors
}

/** Add an agency, or edit one. */
export function AgencyFormPage() {
  const { agencyId } = useParams()
  const { agencies, tiers } = usePartners()
  const agency = agencyId ? agencies.find((item) => item.id === agencyId) : undefined

  if (agencyId && !agency) {
    return (
      <PageContainer contentClassName="items-start gap-3">
        <h1 className="text-xl font-bold text-[#2D2061]">Agency not found</h1>
        <p className="text-sm text-[#6B6B80]">It may have been removed, or the link is wrong.</p>
        <Link to="/agencies" className="text-sm font-semibold text-[#2D2061] underline underline-offset-2">
          Back to Agencies
        </Link>
      </PageContainer>
    )
  }

  return <AgencyForm key={agency?.id ?? 'new'} agency={agency} defaultTier={tiers[1]?.id ?? tiers[0]?.id ?? ''} />
}

function AgencyForm({ agency, defaultTier }: { agency?: Agency; defaultTier: string }) {
  const { tiers } = usePartners()
  const navigate = useNavigate()
  const editing = Boolean(agency)
  const [values, setValues] = useState<AgencyValues>(() => (agency ? fromAgency(agency) : blank(defaultTier)))
  const [errors, setErrors] = useState<Errors>({})
  const [step, setStep] = useState(0)
  const [reached, setReached] = useState(editing ? STEPS.length - 1 : 0)
  const back = agency ? `/agencies/${agency.id}` : '/agencies'
  const tier = tiers.find((item) => item.id === values.tierId) ?? tiers[0]

  function set<K extends keyof AgencyValues>(key: K, value: AgencyValues[K]) {
    setValues((current) => ({ ...current, [key]: value }))
    setErrors((current) => ({ ...current, [key]: '' }))
  }
  const text = (key: 'name' | 'website' | 'phone' | 'city' | 'taxNo' | 'commissionPct' | 'replacementDays' | 'ownershipDays' | 'agreementStart' | 'agreementEnd') => ({
    value: values[key],
    error: errors[key] || undefined,
    onChange: (event: { target: { value: string } }) => set(key, event.target.value),
  })

  function setContact(index: number, field: keyof Contact, value: string) {
    setValues((current) => ({
      ...current,
      contacts: current.contacts.map((contact, i) => (i === index ? { ...contact, [field]: value } : contact)),
    }))
    setErrors((current) => ({ ...current, [`contact${index}${field}`]: '' }))
  }

  function goTo(index: number) {
    if (index > reached) return
    setStep(index)
    window.scrollTo({ top: 0 })
  }

  function next() {
    const found = validate(step, values)
    setErrors(found)
    if (Object.keys(found).length > 0) return
    const target = Math.min(step + 1, STEPS.length - 1)
    setReached((current) => Math.max(current, target))
    setStep(target)
    window.scrollTo({ top: 0 })
  }

  function save() {
    for (let index = 0; index < STEPS.length; index += 1) {
      const found = validate(index, values)
      if (Object.keys(found).length > 0) {
        setErrors(found)
        setReached((current) => Math.max(current, index))
        setStep(index)
        toast.error(`Check ${STEPS[index]}.`, { title: editing ? 'Edit Agency' : 'Add Agency' })
        return
      }
    }
    const clean: AgencyValues = {
      ...values,
      name: values.name.trim(),
      website: values.website.trim(),
      contacts: values.contacts
        .filter((contact) => !isEmptyContact(contact))
        .map((contact) => ({ name: contact.name.trim(), email: contact.email.trim(), phone: contact.phone.trim() })),
    }
    if (agency) {
      partnerActions.updateAgency(agency.id, clean)
      toast.success(`${clean.name} saved.`, { title: 'Edit Agency' })
      navigate(`/agencies/${agency.id}`)
    } else {
      const id = partnerActions.addAgency(clean)
      toast.success(`${clean.name} added.`, { title: 'Add Agency' })
      navigate(`/agencies/${id}`)
    }
  }

  const last = step === STEPS.length - 1
  const footer = (
    <>
      <OutlineButton className="mr-auto" onClick={() => navigate(back)}>
        Cancel
      </OutlineButton>
      {step > 0 ? <OutlineButton onClick={() => goTo(step - 1)}>Previous</OutlineButton> : null}
      {editing ? (
        last ? (
          <PrimaryButton onClick={save}>Save Changes</PrimaryButton>
        ) : (
          <OutlineButton onClick={save}>Save Changes</OutlineButton>
        )
      ) : null}
      {!last ? <PrimaryButton onClick={next}>Continue</PrimaryButton> : null}
      {!editing && last ? <PrimaryButton onClick={save}>Add Agency</PrimaryButton> : null}
    </>
  )

  return (
    <PageContainer contentClassName="gap-0">
      <WizardShell
        back={back}
        backLabel={editing ? `Back to ${agency!.name}` : 'Back to Agencies'}
        title={editing ? 'Edit Agency' : 'Add New Agency'}
        subtitle={editing ? agency!.name : 'Add the agency, its people and the agreed terms.'}
        steps={STEPS}
        step={step}
        reached={reached}
        onStep={goTo}
        footer={footer}
      >
        {step === 0 ? (
          <>
            <FormCard title="Agency Information">
              <Input label="Agency Name" requiredMark autoComplete="organization" {...text('name')} />
              <Input label="Website" type="url" placeholder="https://" {...text('website')} />
              <Input label="Phone" type="tel" autoComplete="tel" placeholder="+91" {...text('phone')} />
              <FormSelect
                label="Agency Type"
                placeholder="Not set"
                value={values.type}
                onChange={(event) => set('type', event.target.value)}
                options={AGENCY_TYPES}
              />
              <FormSelect
                label="Country"
                requiredMark
                placeholder="Choose a country"
                value={values.country}
                error={errors.country || undefined}
                onChange={(event) => set('country', event.target.value)}
                options={COUNTRIES}
              />
              <Input label="City" {...text('city')} />
              <Input label="GST / Tax No." {...text('taxNo')} />
              <FormSelect
                label="Status"
                placeholder={null}
                value={values.status}
                disabled={editing}
                helperText={editing ? 'To change the status, use Activate or Deactivate on the agency.' : undefined}
                onChange={(event) => set('status', event.target.value as AgencyValues['status'])}
                options={[
                  { value: 'active', label: 'Active' },
                  { value: 'inactive', label: 'Inactive' },
                ]}
              />
              <div className="md:col-span-2">
                <MultiSelect
                  label="Specialisation"
                  placeholder="Choose industries"
                  value={values.specialisation}
                  onChange={(value) => set('specialisation', value)}
                  options={INDUSTRIES}
                />
              </div>
            </FormCard>
            <FormCard title="Ownership" description="Your own users who look after this agency.">
              <FormSelect
                label="Agency POC (internal)"
                requiredMark
                placeholder="Choose a user"
                value={values.poc}
                error={errors.poc || undefined}
                onChange={(event) => {
                  const poc = event.target.value
                  setValues((current) => ({ ...current, poc, extraPocs: current.extraPocs.filter((name) => name !== poc) }))
                  setErrors((current) => ({ ...current, poc: '' }))
                }}
                options={TEAM_USERS}
              />
              <MultiSelect
                label="Additional Agency POCs (internal)"
                placeholder="Choose users"
                value={values.extraPocs}
                onChange={(value) => set('extraPocs', value)}
                options={TEAM_USERS.filter((name) => name !== values.poc)}
              />
            </FormCard>
          </>
        ) : null}

        {step === 1 ? (
          <>
            <section className="rounded-xl border border-[#E4E1EE] bg-white p-4 sm:p-5">
              <h2 className="text-base font-bold text-[#1A1A2E]">Agency Login</h2>
              <p className="mt-1 text-sm text-[#6B6B80]">
                {values.login
                  ? 'People at the agency can sign in. Invite them from the agency’s Users tab.'
                  : 'The agency works with you by email. To let its people sign in as well, save the agency, open it and choose Users.'}
              </p>
            </section>
            <section className="rounded-xl border border-[#E4E1EE] bg-white p-4 sm:p-5">
              <h2 className="text-base font-bold text-[#1A1A2E]">Agency Contacts</h2>
              <p className="mt-1 text-sm text-[#6B6B80]">
                People at the agency. The first one is the primary contact. Each one needs an email address, because the
                agency works by email.
              </p>
              <ul className="mt-4 flex flex-col gap-4">
                {values.contacts.map((contact, index) => (
                  <li key={index} className="rounded-lg border border-[#EEEDF3] p-3 sm:p-4">
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-[#1A1A2E]">
                        {index === 0 ? 'Primary contact' : `Contact ${index + 1}`}
                      </p>
                      {values.contacts.length > 1 ? (
                        <button
                          type="button"
                          aria-label={`Remove contact ${index + 1}`}
                          onClick={() =>
                            setValues((current) => ({ ...current, contacts: current.contacts.filter((_, i) => i !== index) }))
                          }
                          className="flex size-8 items-center justify-center rounded-md text-[#6B6B80] hover:bg-[#FDECEA] hover:text-[#A32A1E]"
                        >
                          <Trash2 className="size-4" aria-hidden="true" />
                        </button>
                      ) : null}
                    </div>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                      <Input
                        label="Name"
                        requiredMark
                        id={`contact-${index}-name`}
                        value={contact.name}
                        error={errors[`contact${index}name`] || undefined}
                        onChange={(event) => setContact(index, 'name', event.target.value)}
                      />
                      <Input
                        label="Email"
                        requiredMark
                        type="email"
                        id={`contact-${index}-email`}
                        value={contact.email}
                        error={errors[`contact${index}email`] || undefined}
                        onChange={(event) => setContact(index, 'email', event.target.value)}
                      />
                      <Input
                        label="Phone"
                        type="tel"
                        id={`contact-${index}-phone`}
                        placeholder="+91"
                        value={contact.phone}
                        onChange={(event) => setContact(index, 'phone', event.target.value)}
                      />
                    </div>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => setValues((current) => ({ ...current, contacts: [...current.contacts, { ...EMPTY_CONTACT }] }))}
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#2D2061] hover:underline"
              >
                <Plus className="size-4" aria-hidden="true" />
                Add contact
              </button>
            </section>
          </>
        ) : null}

        {step === 2 ? (
          <>
            <FormCard title="Agreement">
              <Input label="Agreement Start" type="date" {...text('agreementStart')} />
              <Input label="Agreement End" type="date" min={values.agreementStart || undefined} {...text('agreementEnd')} />
              <div className="md:col-span-2 [&_label]:!text-sm [&_label]:!font-medium [&_label]:!text-ink">
                <Textarea
                  label="Agreement Notes"
                  rows={3}
                  value={values.agreementNotes}
                  onChange={(event) => set('agreementNotes', event.target.value)}
                />
              </div>
            </FormCard>
            <FormCard
              title="Commission & Terms"
              description="A value entered here overrides the tier. Leave a field blank to use the tier’s value."
            >
              <FormSelect
                label="Default Fee Tier"
                placeholder={null}
                value={values.tierId}
                onChange={(event) => set('tierId', event.target.value)}
                options={tiers.map((item) => ({ value: item.id, label: item.name }))}
              />
              <FormSelect
                label="Currency"
                placeholder={null}
                value={values.currency}
                onChange={(event) => set('currency', event.target.value)}
                options={CURRENCIES}
              />
              <Input
                label="Commission %"
                inputMode="decimal"
                placeholder={`From the tier: ${tier?.commissionPct ?? ''}% of CTC`}
                {...text('commissionPct')}
              />
              <FormSelect
                label="Payment Terms"
                placeholder={`From the tier: ${tier?.paymentDays ?? ''} days after joining`}
                value={values.paymentDays}
                onChange={(event) => set('paymentDays', event.target.value)}
                options={PAYMENT_TERMS}
              />
              <Input
                label="Replacement Period (days)"
                inputMode="numeric"
                placeholder={`From the tier: ${tier?.replacementDays ?? ''} days`}
                helperText="If the hire leaves early"
                {...text('replacementDays')}
              />
              <Input
                label="Ownership Window (days)"
                inputMode="numeric"
                placeholder="Account default"
                helperText="How long the agency owns a candidate it sent."
                {...text('ownershipDays')}
              />
            </FormCard>
          </>
        ) : null}
      </WizardShell>
    </PageContainer>
  )
}
