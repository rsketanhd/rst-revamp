import type { ReactNode } from 'react'
import { Pencil } from 'lucide-react'
import { Button, Switch } from '../../ui'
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
  value === null || value === undefined || value === '' || Number.isNaN(value) ? '–' : String(value)
const yesNo = (value: boolean) => (value ? 'Yes' : 'No')
const list = (values: string[]) => (values.length > 0 ? values.join(', ') : '–')
const formatLocation = (city: string, state: string, country: string) =>
  [city, state, country].filter(Boolean).join(', ') || '–'

function formatDate(iso: string) {
  if (!iso) return '–'
  const date = new Date(`${iso}T00:00:00`)
  return Number.isNaN(date.getTime())
    ? iso
    : date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

const METHOD_LABELS: Record<CreateJobFormState['method'], string> = {
  ai: 'AI prompt',
  copy: 'Copy an existing job',
  scratch: 'Create from scratch',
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
        <StepHeader title="Review" description="Check every step before you create the job." />
      ) : null}

      {readOnly ? (
        <div className="mb-6">
          <ReviewField label="Visible on careers page" value={yesNo(value.visibleOnCareerPage)} />
        </div>
      ) : (
        <div className="mb-8 rounded-2xl border border-[var(--sx-border)] bg-[var(--sx-bg-surface)] p-4 sm:px-6">
          <Switch
            label="Visible on careers page"
            description="On: candidates can find the job on your careers page and apply while it is active. Off: it is hidden from the careers page and the candidate portal, and recruiters can still add candidates."
            checked={value.visibleOnCareerPage}
            onCheckedChange={(visibleOnCareerPage) => onChange({ visibleOnCareerPage })}
          />
        </div>
      )}

      <ReviewSection title="Job Information" onEdit={onEditStep ? () => onEditStep(0) : undefined}>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {!readOnly ? <ReviewField label="Created with" value={METHOD_LABELS[value.method]} /> : null}
          <ReviewField label="Job Req ID" value={text(value.jobReqId)} />
          <ReviewField label="Job title" value={text(value.jobTitle)} />
        </div>
        <div className="mt-5">
          <p className="text-sm leading-5 text-[var(--sx-text-secondary)]">Job description</p>
          <RichTextView html={value.jobDescription} className="mt-1 max-w-[75ch]" />
        </div>
      </ReviewSection>

      <ReviewSection title="Job Details" onEdit={onEditStep ? () => onEditStep(1) : undefined}>
        <Group title="Location and eligibility">
          <ReviewField label="Primary location" value={formatLocation(value.primaryCity, value.primaryState, value.primaryCountry)} />
          <ReviewField label="Secondary location" value={secondaryLocation} />
          <ReviewField label="Same as primary" value={yesNo(value.sameAsPrimary)} />
          <ReviewField label="Job radius" value={text(value.jobRadius)} />
          <ReviewField label="Experience" value={`${value.experienceMin}–${value.experienceMax} years`} />
          <ReviewField label="Work location type" value={text(value.locationRequirement)} />
          <ReviewField label="Job type" value={text(value.jobType)} />
          <ReviewField label="Number of openings" value={text(value.openings)} />
        </Group>
        <Group title="Hiring team">
          <ReviewField label="Job tags" value={list(value.jobTags)} />
          <ReviewField label="Lead recruiter" value={LEAD_RECRUITER} />
          <ReviewField label="Support recruiters" value={list(value.recruiters)} />
          <ReviewField label="Hiring manager" value={list(value.hiringManagers)} />
          <ReviewField label="Job expiry date" value={formatDate(value.jobExpiryDate)} />
        </Group>
        {value.jobNote.trim() ? (
          <div className="mb-6">
            <p className="text-sm leading-5 text-[var(--sx-text-secondary)]">Job note</p>
            <p className="mt-0.5 max-w-[75ch] whitespace-pre-wrap text-sm font-semibold leading-5 text-[var(--sx-neutral-900)]">{value.jobNote}</p>
          </div>
        ) : null}
        <Group title="Classification">
          <ReviewField label="Industry" value={text(value.industry)} />
          <ReviewField label="Job category" value={text(value.jobCategory)} />
          <ReviewField label="Job subcategory" value={text(value.jobSubCategory)} />
          <ReviewField label="Department" value={text(value.department)} />
        </Group>
        <Group title="Additional details">
          <ReviewField label="Notice period" value={text(value.noticePeriod)} />
          <ReviewField label="Client source" value={text(value.extraClient)} />
          <ReviewField label="Bill rate" value={text(value.billRate)} />
        </Group>
        <Group title="Client and agencies" last>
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
          <p className="text-sm leading-5 text-[var(--sx-text-secondary)]">No criteria yet. SniperAI suggests them when the job is created.</p>
        ) : (
          <div className="flex flex-col gap-3">
            {value.criteria.map((item) => (
              <div key={item.id} className="rounded-2xl border border-[var(--sx-border)] bg-white px-4 py-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold leading-5 text-[var(--sx-neutral-900)]">{item.label || 'Untitled criterion'}</p>
                  <span className="text-sm leading-5 text-[var(--sx-text-secondary)]">
                    Weight: <span className="font-semibold text-[var(--sx-neutral-900)]">{item.weight}%</span>
                  </span>
                </div>
                <p className="mt-1 text-sm leading-5 text-[var(--sx-neutral-900)]">{criteriaText(item)}</p>
              </div>
            ))}
          </div>
        )}
        <div className="mt-6">
          <p className="text-xs font-semibold uppercase leading-4 tracking-[0.06em] text-[var(--sx-text-secondary)]">Penalty criteria</p>
          {value.penaltyCriteria.length === 0 ? (
            <p className="mt-2 text-sm leading-5 text-[var(--sx-neutral-900)]">–</p>
          ) : (
            <div className="mt-2 flex flex-col gap-2">
              {value.penaltyCriteria.map((item) => (
                <p key={item.id} className="text-sm text-[var(--sx-neutral-900)]">
                  <span className="font-semibold">{item.label}</span>
                  {': '}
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
      <p className="mb-3 text-xs font-semibold uppercase leading-4 tracking-[0.06em] text-[var(--sx-text-secondary)]">{title}</p>
      <div className={`grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2 xl:grid-cols-3 ${last ? '' : 'mb-8'}`}>{children}</div>
    </>
  )
}

function ReviewSection({ title, children, onEdit }: { title: string; children: ReactNode; onEdit?: () => void }) {
  return (
    <section className="mb-10 last:mb-2">
      <div className="mb-5 flex items-center justify-between gap-3 border-b border-[var(--sx-border)] pb-2">
        <h3 className="text-base font-semibold leading-6 text-[var(--sx-neutral-900)]">{title}</h3>
        {onEdit ? (
          <Button variant="ghost" size="sm" onClick={onEdit} aria-label={`Edit ${title.toLowerCase()}`} className="-mr-2">
            <Pencil className="size-4" strokeWidth={2} aria-hidden="true" />
            Edit
          </Button>
        ) : null}
      </div>
      {children}
    </section>
  )
}
