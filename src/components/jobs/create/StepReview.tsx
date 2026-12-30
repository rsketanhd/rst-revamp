import type { ReactNode } from 'react'
import { Pencil } from 'lucide-react'
import { Switch } from '../../ui'
import type { CreateJobFormState } from './types'
import { ReviewField, StepHeader } from './StepChrome'
import { CriteriaWeightPill, CriteriaWeightWarning } from './CriteriaWeightTotal'
import { RichTextView } from './RichTextEditor'
import { LEAD_RECRUITER } from './jobFormHelpers'

type Props = {
  value: CreateJobFormState
  onChange: (patch: Partial<CreateJobFormState>) => void
  /** Read-only view of all step data (no career-page toggle). Used by the Jobs View/Edit side panel. */
  readOnly?: boolean
  hideHeader?: boolean
  /** Jump back to a wizard step (0 Job Information, 1 Job Details, 2 Job Analyzer) */
  onEditStep?: (step: number) => void
}

const text = (value: string | number | null | undefined) =>
  value === null || value === undefined || value === '' || Number.isNaN(value) ? '—' : String(value)
const yesNo = (value: boolean) => (value ? 'Yes' : 'No')
const list = (values: string[]) => (values.length > 0 ? values.join(', ') : '—')
const formatLocation = (city: string, state: string, country: string) =>
  [city, state, country].filter(Boolean).join(', ') || '—'

function formatDate(iso: string) {
  if (!iso) return '—'
  const date = new Date(`${iso}T00:00:00`)
  return Number.isNaN(date.getTime())
    ? iso
    : date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
}

const METHOD_LABELS: Record<CreateJobFormState['method'], string> = {
  ai: 'AI Prompt',
  copy: 'Copy from Existing Jobs',
  scratch: 'Create From Scratch',
  upload: 'Upload JD',
}

function criteriaText(item: CreateJobFormState['criteria'][number]) {
  return item.tags && item.tags.length > 0 ? item.tags.join(', ') : text(item.value)
}

export function StepReview({ value, onChange, readOnly = false, hideHeader = false, onEditStep }: Props) {
  const secondaryLocation = value.sameAsPrimary
    ? formatLocation(value.primaryCity, value.primaryState, value.primaryCountry)
    : formatLocation(value.secondaryCity, value.secondaryState, value.secondaryCountry)

  return (
    <div>
      {!hideHeader ? (
        <StepHeader title="Review" description="Review everything you entered across each step before creating the job." />
      ) : null}

      {readOnly ? (
        <div className="mb-6">
          <ReviewField label="Visible on Career Page" value={yesNo(value.visibleOnCareerPage)} />
        </div>
      ) : (
        <div className="mb-6 rounded-xl border border-[var(--sx-neutral-200)] px-4 py-3.5">
          <Switch
            label="Visible on Career Page"
            description="On: the job is listed on your public careers page and candidates can apply there (only while the job is Active and not expired). Off: it is hidden from the careers page and the candidate portal; recruiters can still add candidates."
            checked={value.visibleOnCareerPage}
            onCheckedChange={(visibleOnCareerPage) => onChange({ visibleOnCareerPage })}
          />
        </div>
      )}

      <ReviewSection title="Job Information" onEdit={onEditStep ? () => onEditStep(0) : undefined}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {!readOnly ? <ReviewField label="Creation Method" value={METHOD_LABELS[value.method]} /> : null}
          <ReviewField label="Job Req. ID" value={text(value.jobReqId)} />
          <ReviewField label="Job Title" value={text(value.jobTitle)} />
        </div>
        <div className="mt-4">
          <p className="text-xs text-[var(--sx-neutral-600)]">Job Description</p>
          <RichTextView html={value.jobDescription} className="mt-1" />
        </div>
      </ReviewSection>

      <ReviewSection title="Job Details" onEdit={onEditStep ? () => onEditStep(1) : undefined}>
        <Group title="Location & Eligibility">
          <ReviewField label="Location (Primary)" value={formatLocation(value.primaryCity, value.primaryState, value.primaryCountry)} />
          <ReviewField label="Location (Secondary)" value={secondaryLocation} />
          <ReviewField label="Same as Primary" value={yesNo(value.sameAsPrimary)} />
          <ReviewField label="Job Radius" value={text(value.jobRadius)} />
          <ReviewField label="Experience" value={`${value.experienceMin}–${value.experienceMax} Years`} />
          <ReviewField label="Work Location Type" value={text(value.locationRequirement)} />
          <ReviewField label="Job Type" value={text(value.jobType)} />
          <ReviewField label="Number of Openings" value={text(value.openings)} />
        </Group>
        <Group title="Organization">
          <ReviewField label="Job Tags" value={list(value.jobTags)} />
          <ReviewField label="Lead Recruiter" value={LEAD_RECRUITER} />
          <ReviewField label="Support Recruiter" value={list(value.recruiters)} />
          <ReviewField label="Hiring Manager" value={list(value.hiringManagers)} />
          <ReviewField label="Job Expiry Date" value={formatDate(value.jobExpiryDate)} />
        </Group>
        {value.jobNote.trim() ? (
          <div className="mb-5">
            <p className="text-xs text-[var(--sx-neutral-600)]">Job Note</p>
            <p className="mt-0.5 whitespace-pre-wrap text-sm text-[var(--sx-neutral-900)]">{value.jobNote}</p>
          </div>
        ) : null}
        <Group title="Classification">
          <ReviewField label="Industry" value={text(value.industry)} />
          <ReviewField label="Job Category" value={text(value.jobCategory)} />
          <ReviewField label="Job Sub Category" value={text(value.jobSubCategory)} />
          <ReviewField label="Department" value={text(value.department)} />
        </Group>
        <Group title="Additional Details">
          <ReviewField label="Notice period" value={text(value.noticePeriod)} />
          <ReviewField label="Client source" value={text(value.extraClient)} />
          <ReviewField label="Bill rate" value={text(value.billRate)} />
        </Group>
        <Group title="Client & Agencies" last>
          <ReviewField label="Client" value={value.client || 'None (internal job)'} />
          <ReviewField label="Agencies" value={list(value.agencyIds)} />
        </Group>
      </ReviewSection>

      <ReviewSection title="Job Analyzer" onEdit={onEditStep ? () => onEditStep(2) : undefined}>
        {value.criteria.length > 0 ? (
          <div className="mb-3">
            <CriteriaWeightPill criteria={value.criteria} />
          </div>
        ) : null}
        <CriteriaWeightWarning criteria={value.criteria} onBalance={readOnly ? undefined : (criteria) => onChange({ criteria })} />
        {value.criteria.length === 0 ? (
          <p className="text-sm text-[var(--sx-neutral-600)]">No criteria yet. They will be generated when the job is created.</p>
        ) : (
          <div className="flex flex-col gap-3">
            {value.criteria.map((item) => (
              <div key={item.id} className="rounded-lg border border-[var(--sx-neutral-100)] bg-white px-3.5 py-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-[var(--sx-neutral-900)]">{item.label || 'Untitled criterion'}</p>
                  <span className="text-xs text-[var(--sx-neutral-600)]">
                    Weight: <span className="font-semibold text-[var(--sx-neutral-900)]">{item.weight}%</span>
                  </span>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--sx-neutral-900)]">{criteriaText(item)}</p>
              </div>
            ))}
          </div>
        )}
        <div className="mt-4">
          <p className="text-xs font-semibold uppercase tracking-[0.04em] text-[var(--sx-neutral-600)]">Penalty criteria</p>
          {value.penaltyCriteria.length === 0 ? (
            <p className="mt-1.5 text-sm text-[var(--sx-neutral-600)]">None</p>
          ) : (
            <div className="mt-2 flex flex-col gap-2">
              {value.penaltyCriteria.map((item) => (
                <p key={item.id} className="text-sm text-[var(--sx-neutral-900)]">
                  <span className="font-semibold">{item.label}</span>
                  {' — '}
                  {criteriaText(item)}
                </p>
              ))}
            </div>
          )}
        </div>
      </ReviewSection>
    </div>
  )
}

function Group({ title, children, last = false }: { title: string; children: ReactNode; last?: boolean }) {
  return (
    <>
      <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-[var(--sx-neutral-600)]">{title}</p>
      <div className={`grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 ${last ? '' : 'mb-5'}`}>{children}</div>
    </>
  )
}

function ReviewSection({ title, children, onEdit }: { title: string; children: ReactNode; onEdit?: () => void }) {
  return (
    <section className="mb-8 last:mb-2">
      <div className="mb-4 flex items-center justify-between gap-3 border-b border-[var(--sx-neutral-100)] pb-2">
        <h3 className="text-sm font-bold text-[var(--sx-neutral-900)]">{title}</h3>
        {onEdit ? (
          <button
            type="button"
            onClick={onEdit}
            aria-label={`Edit ${title}`}
            className="inline-flex size-8 items-center justify-center rounded-md text-[var(--sx-neutral-700)] transition-colors hover:bg-[var(--sx-neutral-50)] hover:text-[var(--sx-neutral-900)]"
          >
            <Pencil className="size-4" strokeWidth={1.75} aria-hidden="true" />
          </button>
        ) : null}
      </div>
      {children}
    </section>
  )
}
