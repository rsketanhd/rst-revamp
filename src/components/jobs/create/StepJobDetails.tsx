import { useState, type FormEvent, type ReactNode } from 'react'
import { Globe, Lock, Plus } from 'lucide-react'
import { Button, Checkbox, Modal, MultiSelect, RangeSlider, Select, toast } from '../../ui'
import { CLIENTS } from '../../../data/clients'
import type { CreateJobFormState, DetailsStepErrors } from './types'
import { FieldInput, FormGrid, SectionTitle, StepHeader } from './StepChrome'
import {
  APPROVED_JOB_TAGS,
  COUNTRIES,
  DEPARTMENTS,
  EXTRA_CLIENT_OPTIONS,
  JOB_CATEGORIES,
  JOB_INDUSTRIES,
  JOB_NOTE_MAX,
  JOB_RADII,
  JOB_TYPES,
  MAX_JOB_TAGS,
  TEAM_MEMBERS,
  WORK_LOCATION_TYPES,
  citiesOf,
  statesOf,
} from './jobFormHelpers'

type Props = {
  value: CreateJobFormState
  onChange: (patch: Partial<CreateJobFormState>) => void
  errors?: DetailsStepErrors
}

/** Agencies that are active and can receive jobs (demo list). */
const DEFAULT_AGENCIES = ['Talentbridge Partners', 'Northstar Staffing']

/** Keep a copied value selectable even when it isn’t in the standard list. */
function withCurrent(options: string[], current: string): string[] {
  return !current || options.includes(current) ? options : [current, ...options]
}

const todayIso = () => {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

export function StepJobDetails({ value, onChange, errors = {} }: Props) {
  const [clients, setClients] = useState(() => CLIENTS.map((client) => client.name))
  const [agencies, setAgencies] = useState(DEFAULT_AGENCIES)
  const [adding, setAdding] = useState<'client' | 'agency' | null>(null)

  function setPrimary(patch: Partial<Pick<CreateJobFormState, 'primaryCountry' | 'primaryState' | 'primaryCity'>>) {
    const next = { primaryCountry: value.primaryCountry, primaryState: value.primaryState, primaryCity: value.primaryCity, ...patch }
    onChange({
      ...next,
      ...(value.sameAsPrimary
        ? { secondaryCountry: next.primaryCountry, secondaryState: next.primaryState, secondaryCity: next.primaryCity }
        : {}),
    })
  }

  function toggleSameAsPrimary(checked: boolean) {
    onChange(
      checked
        ? {
            sameAsPrimary: true,
            secondaryCity: value.primaryCity,
            secondaryState: value.primaryState,
            secondaryCountry: value.primaryCountry,
          }
        : { sameAsPrimary: false },
    )
  }

  /** The analyzer scores against the same industry, so keep both in step. */
  function changeIndustry(industry: string) {
    onChange({
      industry,
      criteria: value.criteria.map((row) =>
        row.id === 'industry' ? { ...row, value: industry, tags: industry ? [industry] : [] } : row,
      ),
    })
  }

  const primaryStates = statesOf(value.primaryCountry)
  const primaryCities = citiesOf(value.primaryCountry, value.primaryState)
  const secondaryStates = statesOf(value.secondaryCountry)
  const secondaryCities = citiesOf(value.secondaryCountry, value.secondaryState)
  const subCategories = JOB_CATEGORIES[value.jobCategory] ?? []

  return (
    <div>
      <StepHeader title="Job Details" description="Capture location, organization, and classification details." />

      <section className="mb-8">
        <SectionTitle>Location &amp; Eligibility</SectionTitle>
        <div className="flex flex-col gap-4">
          <fieldset>
            <legend className="mb-1.5 text-xs font-medium text-[var(--sx-neutral-900)]">
              Location (Primary)
              <span className="ml-0.5 text-[var(--sx-danger-500)]" aria-hidden="true">*</span>
            </legend>
            <FormGrid>
              <Select
                aria-label="Primary country"
                placeholder="Select Country"
                options={withCurrent(COUNTRIES, value.primaryCountry)}
                value={value.primaryCountry}
                error={errors.primaryCountry}
                onChange={(e) => setPrimary({ primaryCountry: e.target.value, primaryState: '', primaryCity: '' })}
              />
              <Select
                aria-label="Primary state"
                placeholder="Select State"
                options={withCurrent(primaryStates, value.primaryState)}
                value={value.primaryState}
                disabled={!value.primaryCountry}
                error={errors.primaryState}
                helperText={!value.primaryCountry ? 'Select a country first' : undefined}
                onChange={(e) => setPrimary({ primaryState: e.target.value, primaryCity: '' })}
              />
              <Select
                aria-label="Primary city"
                placeholder="Select City"
                options={withCurrent(primaryCities, value.primaryCity)}
                value={value.primaryCity}
                disabled={!value.primaryState}
                error={errors.primaryCity}
                helperText={!value.primaryCountry ? 'Select a country first' : !value.primaryState ? 'Select a state first' : undefined}
                onChange={(e) => setPrimary({ primaryCity: e.target.value })}
              />
            </FormGrid>
          </fieldset>

          <fieldset>
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
              <legend className="text-xs font-medium text-[var(--sx-neutral-900)]">Location (Secondary)</legend>
              <Checkbox
                label="Same as Primary"
                checked={value.sameAsPrimary}
                onChange={(e) => toggleSameAsPrimary(e.target.checked)}
              />
            </div>
            <FormGrid>
              <Select
                aria-label="Secondary country"
                placeholder="Select Country"
                options={withCurrent(COUNTRIES, value.secondaryCountry)}
                value={value.secondaryCountry}
                disabled={value.sameAsPrimary}
                onChange={(e) => onChange({ secondaryCountry: e.target.value, secondaryState: '', secondaryCity: '' })}
              />
              <Select
                aria-label="Secondary state"
                placeholder="Select State"
                options={withCurrent(secondaryStates, value.secondaryState)}
                value={value.secondaryState}
                disabled={value.sameAsPrimary || !value.secondaryCountry}
                helperText={!value.sameAsPrimary && !value.secondaryCountry ? 'Select a country first' : undefined}
                onChange={(e) => onChange({ secondaryState: e.target.value, secondaryCity: '' })}
              />
              <Select
                aria-label="Secondary city"
                placeholder="Select City"
                options={withCurrent(secondaryCities, value.secondaryCity)}
                value={value.secondaryCity}
                disabled={value.sameAsPrimary || !value.secondaryState}
                helperText={!value.sameAsPrimary && !value.secondaryCountry ? 'Select a country first' : undefined}
                onChange={(e) => onChange({ secondaryCity: e.target.value })}
              />
            </FormGrid>
          </fieldset>

          <FormGrid cols={2}>
            <Select
              label="Job Radius"
              requiredMark
              placeholder="Select Job Radius"
              options={withCurrent(JOB_RADII, value.jobRadius)}
              value={value.jobRadius}
              error={errors.jobRadius}
              onChange={(e) => onChange({ jobRadius: e.target.value })}
            />
            <RangeSlider
              label="Experience"
              valueLabel={`(${value.experienceMin}–${value.experienceMax} Years)`}
              value={[value.experienceMin, value.experienceMax]}
              min={0}
              max={30}
              step={1}
              showInputs
              accent="brand"
              onChange={([experienceMin, experienceMax]) => onChange({ experienceMin, experienceMax })}
            />
          </FormGrid>
        </div>
      </section>

      <section className="mb-8">
        <SectionTitle>Recruitment Details</SectionTitle>
        <div className="flex flex-col gap-4">
          <MultiSelect
            label="Hiring Manager"
            placeholder="Select Hiring Manager"
            options={TEAM_MEMBERS}
            value={value.hiringManagers}
            onChange={(hiringManagers) => onChange({ hiringManagers })}
          />
          <MultiSelect
            label="Recruiter"
            placeholder="Select Recruiter"
            options={TEAM_MEMBERS}
            value={value.recruiters}
            onChange={(recruiters) => onChange({ recruiters })}
            helperText="You are the Lead Recruiter. Recruiters added here are support recruiters; everyone added can access the job."
          />
          <div className="max-w-full md:max-w-[calc(50%-0.5rem)]">
            <FieldInput
              label="Job Expiry Date"
              requiredMark
              type="date"
              min={todayIso()}
              value={value.jobExpiryDate}
              error={errors.jobExpiryDate}
              onChange={(e) => onChange({ jobExpiryDate: e.target.value })}
            />
          </div>
        </div>
      </section>

      <section className="mb-8">
        <SectionTitle>Classification</SectionTitle>
        <FormGrid>
          <Select
            label="Industry"
            placeholder="Select Industry"
            options={withCurrent(JOB_INDUSTRIES, value.industry)}
            value={value.industry}
            onChange={(e) => changeIndustry(e.target.value)}
          />
          <Select
            label="Job Category"
            requiredMark
            placeholder="Select Job Category"
            options={withCurrent(Object.keys(JOB_CATEGORIES), value.jobCategory)}
            value={value.jobCategory}
            error={errors.jobCategory}
            onChange={(e) => onChange({ jobCategory: e.target.value, jobSubCategory: '' })}
          />
          <Select
            label="Job Sub Category"
            placeholder="Select Job Sub Category"
            options={withCurrent(subCategories, value.jobSubCategory)}
            value={value.jobSubCategory}
            disabled={!value.jobCategory}
            helperText={!value.jobCategory ? 'Select a job category first' : undefined}
            onChange={(e) => onChange({ jobSubCategory: e.target.value })}
          />
          <Select
            label="Department"
            placeholder="Department"
            options={withCurrent(DEPARTMENTS, value.department)}
            value={value.department}
            onChange={(e) => onChange({ department: e.target.value })}
          />
        </FormGrid>
      </section>

      <section className="mb-8">
        <SectionTitle>Job Details</SectionTitle>
        <div className="flex flex-col gap-4">
          <FormGrid>
            <Select
              label="Job Type"
              requiredMark
              placeholder="Select Job Type"
              options={withCurrent(JOB_TYPES, value.jobType)}
              value={value.jobType}
              error={errors.jobType}
              onChange={(e) => onChange({ jobType: e.target.value })}
            />
            <Select
              label="Work Location Type"
              placeholder="Select Work Location Type"
              options={withCurrent(WORK_LOCATION_TYPES, value.locationRequirement)}
              value={value.locationRequirement}
              onChange={(e) => onChange({ locationRequirement: e.target.value })}
            />
            <FieldInput
              label="Number of Openings"
              requiredMark
              type="number"
              min={1}
              max={999}
              step={1}
              inputMode="numeric"
              value={Number.isFinite(value.openings) ? String(value.openings) : ''}
              error={errors.openings}
              onChange={(e) => onChange({ openings: e.target.value === '' ? Number.NaN : Number(e.target.value) })}
            />
          </FormGrid>
          <MultiSelect
            label="Job Tags"
            placeholder="Add Job Tags"
            options={APPROVED_JOB_TAGS}
            value={value.jobTags}
            maxSelections={MAX_JOB_TAGS}
            onChange={(jobTags) => onChange({ jobTags })}
            helperText="Up to 25 tags · 30 characters each · approved tags come from Settings → Tag Library"
          />
          <div className="flex min-w-0 flex-col gap-1.5">
            <label htmlFor="job-note" className="text-xs font-medium text-[var(--sx-neutral-900)]">Job Note</label>
            <textarea
              id="job-note"
              rows={4}
              maxLength={JOB_NOTE_MAX}
              value={value.jobNote}
              onChange={(e) => onChange({ jobNote: e.target.value })}
              placeholder="Anything the hiring team should know that does not belong in the JD"
              className="w-full resize-y rounded-md border border-[var(--sx-neutral-300)] bg-white px-3 py-2.5 text-sm text-[var(--sx-neutral-900)] outline-none placeholder:text-[var(--sx-neutral-600)] focus:border-[var(--sx-neutral-900)] focus:ring-2 focus:ring-[var(--sx-neutral-900)]/10"
            />
            <p className="text-right text-xs tabular-nums text-[var(--sx-neutral-600)]">
              {value.jobNote.length} / {JOB_NOTE_MAX.toLocaleString('en-GB')}
            </p>
          </div>
        </div>
      </section>

      <section className="mb-8">
        <SectionTitle>Additional Details</SectionTitle>
        <p className="-mt-1 mb-4 text-xs text-[var(--sx-neutral-600)]">
          Fields your company added. Candidates see the Public fields on the careers page; Private fields are only for your team.
        </p>
        <FormGrid>
          <ExtraField label="Notice period" visibility="public">
            <FieldInput
              aria-label="Notice period"
              placeholder="e.g. 30 days"
              maxLength={60}
              value={value.noticePeriod}
              onChange={(e) => onChange({ noticePeriod: e.target.value })}
            />
          </ExtraField>
          <ExtraField label="Client source" visibility="private">
            <Select
              aria-label="Client source"
              placeholder="Select"
              options={EXTRA_CLIENT_OPTIONS}
              value={value.extraClient}
              onChange={(e) => onChange({ extraClient: e.target.value })}
            />
          </ExtraField>
          <ExtraField label="Bill rate" visibility="private">
            <FieldInput
              aria-label="Bill rate"
              type="number"
              min={0}
              inputMode="decimal"
              placeholder="0"
              value={value.billRate}
              onChange={(e) => onChange({ billRate: e.target.value })}
            />
          </ExtraField>
        </FormGrid>
      </section>

      <section>
        <SectionTitle>Client &amp; Agencies</SectionTitle>
        <div className="flex max-w-3xl flex-col gap-5">
          <div>
            <Select
              label="Client"
              placeholder={null}
              options={[{ value: '', label: 'None (internal job)' }, ...withCurrent(clients, value.client)]}
              value={value.client}
              onChange={(e) => onChange({ client: e.target.value })}
              helperText="Leave this as None to give the job to agencies only."
            />
            <AddButton onClick={() => setAdding('client')}>Add new client</AddButton>
          </div>
          <div>
            {agencies.length ? (
              <MultiSelect
                label="Agencies"
                placeholder="Select agencies"
                options={agencies}
                value={value.agencyIds}
                onChange={(agencyIds) => onChange({ agencyIds })}
                helperText="Each agency gets an email about the job when the job is active and open to it."
              />
            ) : (
              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-[var(--sx-neutral-900)]">Agencies</span>
                <p className="rounded-md border border-[var(--sx-neutral-300)] px-3 py-2.5 text-sm text-[var(--sx-neutral-600)]">
                  No active agencies yet.
                </p>
              </div>
            )}
            <AddButton onClick={() => setAdding('agency')}>Add new agency</AddButton>
          </div>
        </div>
      </section>

      <QuickAddModal
        kind={adding}
        existing={adding === 'client' ? clients : agencies}
        onClose={() => setAdding(null)}
        onAdd={(name) => {
          if (adding === 'client') {
            setClients((list) => [name, ...list])
            onChange({ client: name })
          } else {
            setAgencies((list) => [name, ...list])
            onChange({ agencyIds: [...value.agencyIds, name] })
          }
          toast.success(`${name} is added to this job. Finish its details in Recruitment Partners.`, {
            title: adding === 'client' ? 'Add new client' : 'Add new agency',
          })
          setAdding(null)
        }}
      />
    </div>
  )
}

function ExtraField({ label, visibility, children }: { label: string; visibility: 'public' | 'private'; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-[var(--sx-neutral-900)]">{label}</span>
        {visibility === 'public' ? (
          <span className="inline-flex items-center gap-1 rounded-full border border-[var(--sx-primary-200,#c7d2fe)] bg-[var(--sx-primary-50,#eef2ff)] px-2 py-0.5 text-[11px] font-semibold text-[var(--sx-primary-600)]">
            <Globe className="size-3" strokeWidth={2} aria-hidden="true" />
            Public · careers page
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full border border-[var(--sx-danger-200)] bg-[var(--sx-danger-50)] px-2 py-0.5 text-[11px] font-semibold text-[var(--sx-danger-500)]">
            <Lock className="size-3" strokeWidth={2} aria-hidden="true" />
            Private
          </span>
        )}
      </div>
      {children}
    </div>
  )
}

function AddButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mt-2 inline-flex h-9 items-center gap-1.5 rounded-md border border-[var(--sx-neutral-900)]/40 bg-white px-3 text-sm font-medium text-[var(--sx-neutral-900)] transition-colors hover:bg-[var(--sx-neutral-50)]"
    >
      <Plus className="size-4" strokeWidth={2} aria-hidden="true" />
      {children}
    </button>
  )
}

function QuickAddModal({
  kind,
  existing,
  onClose,
  onAdd,
}: {
  kind: 'client' | 'agency' | null
  existing: string[]
  onClose: () => void
  onAdd: (name: string) => void
}) {
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const noun = kind === 'agency' ? 'agency' : 'client'

  function submit(event: FormEvent) {
    event.preventDefault()
    const clean = name.trim()
    if (!clean) return setError(`Enter the ${noun} name.`)
    if (existing.some((item) => item.toLowerCase() === clean.toLowerCase())) return setError(`${clean} is already in the list.`)
    onAdd(clean)
    setName('')
    setError('')
  }

  return (
    <Modal
      open={kind !== null}
      onClose={() => {
        setName('')
        setError('')
        onClose()
      }}
      title={kind === 'agency' ? 'Add new agency' : 'Add new client'}
    >
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <p className="text-sm text-[var(--sx-neutral-600)]">
          Add the name now so you can give this job to the {noun}. You can add contacts and terms later.
        </p>
        <FieldInput
          label={kind === 'agency' ? 'Agency name' : 'Client name'}
          requiredMark
          autoFocus
          maxLength={120}
          value={name}
          error={error}
          onChange={(e) => {
            setName(e.target.value)
            setError('')
          }}
        />
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" className="!bg-[var(--sx-action)] hover:!bg-[var(--sx-action-hover)]">
            Add {noun}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
