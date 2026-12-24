import { useState, type FormEvent } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { PageContainer } from '../../components/layout'
import { Input, MultiSelect, Switch, toast } from '../../components/ui'
import {
  FormCard,
  FormSelect,
  OutlineButton,
  PrimaryButton,
  WizardShell,
  emailOk,
} from '../../components/partners/shared'
import {
  CURRENCIES,
  INDUSTRIES,
  PAYMENT_TERMS,
  TEAM_USERS,
  partnerActions,
  usePartners,
  type Client,
  type ClientValues,
  type FeeModel,
} from '../../data/partners'

const STEPS = ['Client Details', 'Users & Access', 'End Clients', 'Agreement & Fee Terms']

const EMPTY: ClientValues = {
  name: '',
  industry: '',
  status: 'active',
  contacts: [{ name: '', email: '', phone: '' }],
  domains: ['', ''],
  locations: ['', ''],
  website: '',
  poc: '',
  leadRecruiter: '',
  extraPocs: [],
  endClients: [],
  agreementStart: '',
  agreementEnd: '',
  feeModel: 'variable',
  fixedFee: '',
  variablePct: '',
  currency: 'INR',
  paymentTerms: '',
  replacementDays: '',
  subVendors: false,
  login: true,
}

const FEE_MODELS: { value: FeeModel; label: string; text: string }[] = [
  { value: 'fixed', label: 'Fixed fee', text: 'A set amount per hire.' },
  { value: 'variable', label: 'Variable fee', text: 'A percentage of the hire’s pay.' },
  { value: 'both', label: 'Fixed + Variable', text: 'A set amount per hire plus a percentage.' },
]

type Errors = Partial<Record<string, string>>

function toValues(client: Client): ClientValues {
  const { id: _id, addedOn: _addedOn, ...values } = client
  return {
    ...values,
    contacts: values.contacts.length ? values.contacts.map((item) => ({ ...item })) : [{ name: '', email: '', phone: '' }],
    endClients: values.endClients.map((item) => ({ ...item })),
  }
}

function detailErrors(values: ClientValues): Errors {
  const errors: Errors = {}
  if (!values.name.trim()) errors.name = 'Enter the client’s name.'
  if (!values.domains[0].trim()) errors.domain = 'Enter at least one domain.'
  if (!values.locations[0].trim()) errors.location = 'Enter at least one location.'
  if (!values.website.trim()) errors.website = 'Enter the website.'
  else if (!/^https?:\/\/\S+\.\S+/.test(values.website.trim())) errors.website = 'Start with https:// — for example https://example.com.'
  if (!values.poc) errors.poc = 'Choose the client POC.'
  if (!values.leadRecruiter) errors.leadRecruiter = 'Choose the lead recruiter.'
  values.contacts.forEach((item, index) => {
    if (item.email && !emailOk(item.email)) errors[`email${index}`] = 'Enter a valid email address.'
  })
  return errors
}

function termErrors(values: ClientValues): Errors {
  const errors: Errors = {}
  if (values.agreementStart && values.agreementEnd && values.agreementEnd < values.agreementStart)
    errors.agreementEnd = 'The end date can’t be before the start date.'
  if (values.feeModel !== 'variable' && values.fixedFee && !(Number(values.fixedFee) > 0))
    errors.fixedFee = 'Enter an amount above 0.'
  if (values.feeModel !== 'fixed' && values.variablePct) {
    const pct = Number(values.variablePct)
    if (!(pct > 0 && pct <= 100)) errors.variablePct = 'Enter a percentage from 0.1 to 100.'
  }
  if (values.replacementDays && !(Number.isInteger(Number(values.replacementDays)) && Number(values.replacementDays) >= 0))
    errors.replacementDays = 'Enter a whole number of days.'
  return errors
}

/** Recruitment Partners → Clients → add or edit a client. */
export function ClientFormPage() {
  const { clientId } = useParams()
  const { clients } = usePartners()
  const existing = clientId ? clients.find((item) => item.id === clientId) : undefined

  if (clientId && !existing) {
    return (
      <PageContainer contentClassName="items-start gap-3">
        <h1 className="text-xl font-bold text-[#2D2061]">Client not found</h1>
        <Link to="/clients" className="text-sm font-semibold text-[#2D2061] underline underline-offset-2">
          Back to Clients
        </Link>
      </PageContainer>
    )
  }
  return <ClientWizard key={clientId ?? 'new'} existing={existing} />
}

function ClientWizard({ existing }: { existing?: Client }) {
  const navigate = useNavigate()
  const editing = Boolean(existing)
  const [values, setValues] = useState<ClientValues>(() => (existing ? toValues(existing) : EMPTY))
  const [step, setStep] = useState(0)
  const [showErrors, setShowErrors] = useState(false)

  const errors = { ...detailErrors(values), ...termErrors(values) }
  const detailsOk = Object.keys(detailErrors(values)).length === 0
  const shown = showErrors ? errors : {}
  const back = existing ? `/clients/${existing.id}` : '/clients'

  const set = <K extends keyof ClientValues>(key: K, value: ClientValues[K]) =>
    setValues((current) => ({ ...current, [key]: value }))

  function cleaned(): ClientValues {
    return {
      ...values,
      name: values.name.trim(),
      website: values.website.trim(),
      contacts: values.contacts
        .map((item) => ({ name: item.name.trim(), email: item.email.trim(), phone: item.phone.trim() }))
        .filter((item) => item.name || item.email || item.phone),
      domains: [values.domains[0].trim(), values.domains[1].trim()],
      locations: [values.locations[0].trim(), values.locations[1].trim()],
      endClients: values.endClients
        .map((item) => ({ ...item, name: item.name.trim() }))
        .filter((item) => item.name),
      extraPocs: values.extraPocs.filter((name) => name !== values.poc),
      fixedFee: values.feeModel === 'variable' ? '' : values.fixedFee,
      variablePct: values.feeModel === 'fixed' ? '' : values.variablePct,
    }
  }

  function firstBadStep() {
    if (!detailsOk) return 0
    if (Object.keys(termErrors(values)).length) return 3
    return -1
  }

  function save() {
    setShowErrors(true)
    const bad = firstBadStep()
    if (bad >= 0) {
      setStep(bad)
      toast.error('Fix the highlighted fields first.', { title: editing ? 'Edit Client' : 'Add Client' })
      return
    }
    const next = cleaned()
    if (existing) {
      partnerActions.updateClient(existing.id, next)
      toast.success(`${next.name} is saved.`, { title: 'Edit Client' })
      navigate(`/clients/${existing.id}`)
    } else {
      const id = partnerActions.addClient(next)
      toast.success(`${next.name} is added.`, { title: 'Add Client' })
      navigate(`/clients/${id}`)
    }
  }

  function goTo(index: number) {
    if (index > 0 && !detailsOk) {
      setShowErrors(true)
      setStep(0)
      return
    }
    setStep(index)
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault()
    if (step === 0 && !detailsOk) {
      setShowErrors(true)
      return
    }
    if (step < STEPS.length - 1) goTo(step + 1)
    else save()
  }

  const last = step === STEPS.length - 1

  return (
    <PageContainer contentClassName="gap-0">
      <form noValidate onSubmit={onSubmit} className="flex min-h-0 flex-1 flex-col" aria-label={editing ? 'Edit Client' : 'Add New Client'}>
        <WizardShell
          back={back}
          backLabel={editing ? 'Back to Client' : 'Back to Clients'}
          title={editing ? 'Edit Client' : 'Add New Client'}
          subtitle={editing ? existing!.name : 'Only the first step is required. You can fill in the rest later.'}
          steps={STEPS}
          step={step}
          reached={detailsOk || editing ? STEPS.length - 1 : 0}
          onStep={goTo}
          footer={
            <>
              <OutlineButton onClick={() => navigate(back)}>Cancel</OutlineButton>
              {step > 0 ? <OutlineButton onClick={() => setStep(step - 1)}>Previous</OutlineButton> : null}
              {editing || last ? (
                <PrimaryButton type={last ? 'submit' : 'button'} onClick={last ? undefined : save}>
                  {editing ? 'Save Changes' : 'Add Client'}
                </PrimaryButton>
              ) : null}
              {!last ? (
                <PrimaryButton type="submit" className={editing ? '!bg-white !text-[#2D2061] ring-1 ring-[#D5D2E2] ring-inset hover:!bg-[#F7F6FA]' : undefined}>
                  Continue
                </PrimaryButton>
              ) : null}
            </>
          }
        >
          {step === 0 ? <DetailsStep values={values} set={set} errors={shown} editing={editing} /> : null}
          {step === 1 ? (
            <FormCard title="Client Login">
              <p className="text-sm text-[#6B6B80] md:col-span-2">
                Add the client’s people as contacts in the first step and save. Then open the client and choose Users
                &amp; Access to decide who may sign in.
              </p>
              <div className="md:col-span-2">
                <Switch
                  checked={values.login}
                  onCheckedChange={(checked) => set('login', checked)}
                  label="Allow client login"
                  description="Client users can sign in and see the jobs given to them."
                />
              </div>
            </FormCard>
          ) : null}
          {step === 2 ? <EndClientsStep values={values} set={set} /> : null}
          {step === 3 ? <TermsStep values={values} set={set} errors={shown} /> : null}
        </WizardShell>
      </form>
    </PageContainer>
  )
}

type StepProps = {
  values: ClientValues
  set: <K extends keyof ClientValues>(key: K, value: ClientValues[K]) => void
  errors?: Errors
}

function DetailsStep({ values, set, errors = {}, editing }: StepProps & { editing: boolean }) {
  const setContact = (index: number, key: 'name' | 'email' | 'phone', value: string) =>
    set(
      'contacts',
      values.contacts.map((item, i) => (i === index ? { ...item, [key]: value } : item)),
    )
  return (
    <>
      <FormCard title="Client Information">
        <div className="md:col-span-2">
          <Input
            label="Full Name"
            requiredMark
            value={values.name}
            maxLength={120}
            onChange={(event) => set('name', event.target.value)}
            error={errors.name}
          />
        </div>
        <FormSelect
          label="Client Industry"
          value={values.industry}
          onChange={(event) => set('industry', event.target.value)}
          options={INDUSTRIES}
          placeholder="Select industry"
        />
        <FormSelect
          label="Status"
          value={values.status}
          disabled={editing}
          helperText={editing ? 'Change it with Activate or Deactivate on the client page.' : undefined}
          onChange={(event) => set('status', event.target.value as ClientValues['status'])}
          options={[
            { value: 'active', label: 'Active' },
            { value: 'inactive', label: 'Inactive' },
          ]}
          placeholder={null}
        />
      </FormCard>

      <FormCard title="Client Contacts" description="People at the client. They don’t need a sign-in.">
        <div className="flex flex-col gap-4 md:col-span-2">
          {values.contacts.map((item, index) => (
            <fieldset key={index} className="grid grid-cols-1 gap-3 rounded-lg border border-[#EEEDF3] p-3 md:grid-cols-[1fr_1fr_1fr_auto] md:items-start">
              <legend className="sr-only">Contact {index + 1}</legend>
              <Input
                label={index === 0 ? 'Core Contact Name' : 'Contact Name'}
                value={item.name}
                onChange={(event) => setContact(index, 'name', event.target.value)}
              />
              <Input
                label={index === 0 ? 'Core Contact Email' : 'Contact Email'}
                type="email"
                value={item.email}
                onChange={(event) => setContact(index, 'email', event.target.value)}
                error={errors[`email${index}`]}
              />
              <Input
                label="Phone"
                type="tel"
                value={item.phone}
                placeholder="+91"
                onChange={(event) => setContact(index, 'phone', event.target.value)}
              />
              {values.contacts.length > 1 ? (
                <button
                  type="button"
                  aria-label={`Remove contact ${index + 1}`}
                  onClick={() => set('contacts', values.contacts.filter((_, i) => i !== index))}
                  className="mt-0 inline-flex size-10 items-center justify-center self-end rounded-lg text-[#6B6B80] hover:bg-[#FDECEA] hover:text-[#A32A1E] md:mt-7"
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                </button>
              ) : (
                <span className="hidden md:block md:w-10" />
              )}
            </fieldset>
          ))}
          <div>
            <OutlineButton
              disabled={values.contacts.length >= 5}
              onClick={() => set('contacts', [...values.contacts, { name: '', email: '', phone: '' }])}
            >
              <Plus className="size-4" aria-hidden="true" />
              Add contact
            </OutlineButton>
          </div>
        </div>
      </FormCard>

      <FormCard title="Domains & Locations">
        <Input
          label="Domain 1"
          requiredMark
          value={values.domains[0]}
          placeholder="e.g. Finance"
          onChange={(event) => set('domains', [event.target.value, values.domains[1]])}
          error={errors.domain}
        />
        <Input
          label="Domain 2"
          value={values.domains[1]}
          onChange={(event) => set('domains', [values.domains[0], event.target.value])}
        />
        <Input
          label="Location 1"
          requiredMark
          value={values.locations[0]}
          placeholder="e.g. Ahmedabad"
          onChange={(event) => set('locations', [event.target.value, values.locations[1]])}
          error={errors.location}
        />
        <Input
          label="Location 2"
          value={values.locations[1]}
          onChange={(event) => set('locations', [values.locations[0], event.target.value])}
        />
        <div className="md:col-span-2">
          <Input
            label="Website Link 1"
            requiredMark
            type="url"
            value={values.website}
            placeholder="https://"
            onChange={(event) => set('website', event.target.value)}
            error={errors.website}
          />
        </div>
      </FormCard>

      <FormCard title="Ownership" description="Only users marked “Can be Client POC” in User Management are listed.">
        <FormSelect
          label="Client POC"
          requiredMark
          value={values.poc}
          onChange={(event) => set('poc', event.target.value)}
          options={TEAM_USERS}
          placeholder="Select a user"
          error={errors.poc}
        />
        <FormSelect
          label="Lead Recruiter"
          requiredMark
          value={values.leadRecruiter}
          onChange={(event) => set('leadRecruiter', event.target.value)}
          options={TEAM_USERS}
          placeholder="Select a user"
          error={errors.leadRecruiter}
        />
        <div className="md:col-span-2">
          <MultiSelect
            label="Additional Client POCs"
            value={values.extraPocs}
            onChange={(value) => set('extraPocs', value)}
            options={TEAM_USERS.filter((name) => name !== values.poc)}
            placeholder="Select users"
          />
        </div>
      </FormCard>
    </>
  )
}

function EndClientsStep({ values, set }: StepProps) {
  const update = (index: number, key: 'name' | 'industry', value: string) =>
    set(
      'endClients',
      values.endClients.map((item, i) => (i === index ? { ...item, [key]: value } : item)),
    )
  return (
    <FormCard title="End Clients" description="Companies this client hires for. Each one belongs to this client only.">
      <div className="flex flex-col gap-3 md:col-span-2">
        {values.endClients.length === 0 ? <p className="text-sm text-[#6B6B80]">No end clients added.</p> : null}
        {values.endClients.map((item, index) => (
          <fieldset key={item.id} className="grid grid-cols-1 gap-3 rounded-lg border border-[#EEEDF3] p-3 md:grid-cols-[1fr_1fr_auto] md:items-start">
            <legend className="sr-only">End client {index + 1}</legend>
            <Input label="End Client Name" value={item.name} onChange={(event) => update(index, 'name', event.target.value)} />
            <FormSelect
              label="Industry"
              value={item.industry}
              onChange={(event) => update(index, 'industry', event.target.value)}
              options={INDUSTRIES}
              placeholder="Select industry"
            />
            <button
              type="button"
              aria-label={`Remove ${item.name || `end client ${index + 1}`}`}
              onClick={() => set('endClients', values.endClients.filter((_, i) => i !== index))}
              className="inline-flex size-10 items-center justify-center self-end rounded-lg text-[#6B6B80] hover:bg-[#FDECEA] hover:text-[#A32A1E] md:mt-7"
            >
              <Trash2 className="size-4" aria-hidden="true" />
            </button>
          </fieldset>
        ))}
        <div>
          <OutlineButton
            onClick={() =>
              set('endClients', [...values.endClients, { id: `ec${Date.now().toString(36)}`, name: '', industry: '' }])
            }
          >
            <Plus className="size-4" aria-hidden="true" />
            Add end client
          </OutlineButton>
        </div>
      </div>
    </FormCard>
  )
}

function TermsStep({ values, set, errors = {} }: StepProps) {
  const fixed = values.feeModel !== 'variable'
  const variable = values.feeModel !== 'fixed'
  const salary = 1_200_000
  const fixedAmount = fixed ? Number(values.fixedFee) || 0 : 0
  const pct = variable ? Number(values.variablePct) || 0 : 0
  const total = fixedAmount + (salary * pct) / 100
  const money = (amount: number) => `${values.currency} ${amount.toLocaleString('en-GB', { maximumFractionDigits: 2 })}`
  const parts = [fixed && fixedAmount ? `Fixed ${money(fixedAmount)}` : '', variable && pct ? `${pct}% of CTC` : ''].filter(Boolean)

  return (
    <>
      <FormCard
        title="Agreement"
        description="The agreement period with this client, shown on the client Overview. Add the signed agreement, NDA and other documents from the client’s Documents tab after saving."
      >
        <Input
          label="Agreement Start"
          type="date"
          value={values.agreementStart}
          onChange={(event) => set('agreementStart', event.target.value)}
        />
        <Input
          label="Agreement End"
          type="date"
          min={values.agreementStart || undefined}
          value={values.agreementEnd}
          onChange={(event) => set('agreementEnd', event.target.value)}
          error={errors.agreementEnd}
        />
        <p className="text-[13px] text-[#6B6B80] md:col-span-2">
          The Overview shows “Ends in N days” from 30 days before (Settings › Clients › Documents).
        </p>
      </FormCard>

      <FormCard
        title="Fee Terms"
        description="The default fee for this client’s jobs, used for margins. Visible only with “See fee and commission terms”."
      >
        <fieldset className="md:col-span-2">
          <legend className="mb-2 text-sm font-medium text-[#1A1A2E]">
            Fee model<span className="text-[#A32A1E]">*</span>
          </legend>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {FEE_MODELS.map((model) => {
              const on = values.feeModel === model.value
              return (
                <label
                  key={model.value}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#6D5BD0]/40 ${
                    on ? 'border-[#6D5BD0] bg-[#F6F4FD]' : 'border-[#E4E1EE] bg-white hover:border-[#D9D3F2]'
                  }`}
                >
                  <input
                    type="radio"
                    name="feeModel"
                    value={model.value}
                    checked={on}
                    onChange={() => set('feeModel', model.value)}
                    className="mt-0.5 size-4 accent-[#2D2061]"
                  />
                  <span>
                    <span className="block text-sm font-semibold text-[#1A1A2E]">{model.label}</span>
                    <span className="block text-[13px] text-[#6B6B80]">{model.text}</span>
                  </span>
                </label>
              )
            })}
          </div>
        </fieldset>
        {fixed ? (
          <Input
            label="Fixed fee per hire"
            type="number"
            min={0}
            inputMode="decimal"
            value={values.fixedFee}
            onChange={(event) => set('fixedFee', event.target.value)}
            error={errors.fixedFee}
          />
        ) : null}
        {variable ? (
          <Input
            label="Variable fee (%)"
            type="number"
            min={0}
            max={100}
            step="0.1"
            inputMode="decimal"
            value={values.variablePct}
            onChange={(event) => set('variablePct', event.target.value)}
            error={errors.variablePct}
          />
        ) : null}
        {variable ? (
          <FormSelect label="Variable fee based on" value="ctc" onChange={() => undefined} options={[{ value: 'ctc', label: '% of CTC' }]} placeholder={null} />
        ) : null}
        <FormSelect
          label="Currency"
          value={values.currency}
          onChange={(event) => set('currency', event.target.value)}
          options={CURRENCIES}
          placeholder={null}
        />
        <FormSelect
          label="Payment Terms"
          value={values.paymentTerms}
          onChange={(event) => set('paymentTerms', event.target.value)}
          options={PAYMENT_TERMS}
          placeholder="Not set"
        />
        <Input
          label="Replacement Period (days)"
          type="number"
          min={0}
          step={1}
          value={values.replacementDays}
          onChange={(event) => set('replacementDays', event.target.value)}
          error={errors.replacementDays}
        />
        <p className="rounded-lg bg-[#F6F4FD] px-4 py-3 text-[13px] text-[#1A1A2E] md:col-span-2">
          Example for a hire on {money(salary)} a year:{' '}
          {parts.length ? `${parts.join(' + ')} = ${money(total)}.` : 'enter a fee to see it here.'}
        </p>
        <div className="md:col-span-2">
          <Switch
            checked={values.subVendors}
            onCheckedChange={(checked) => set('subVendors', checked)}
            label="Allow sub-vendor agencies"
            description="Agencies may work on this client’s jobs."
          />
        </div>
      </FormCard>
    </>
  )
}
