import { useMemo, useRef, useState } from 'react'
import { Calendar, CloudUpload, Copy, FileUp, MapPin, Plus, Search, Sparkles } from 'lucide-react'
import { StatusPillBadge, Textarea, toast } from '../../ui'
import { cn } from '../../../lib/cn'
import {
  JOBS,
  jobStatusPillOption,
  type JobListing,
} from '../../../data/jobs'
import { getExtraJobs } from '../../../data/jobStore'
import {
  defaultCreateJobForm,
  jobTitleAnalyzerTags,
  type CreateJobFormState,
  type CreateMethod,
  type CreateStepErrors,
} from './types'
import { jobListingToCreateForm } from './jobListingToForm'
import { FieldInput, StepHeader } from './StepChrome'

type Props = {
  value: CreateJobFormState
  onChange: (patch: Partial<CreateJobFormState>) => void
  /** Messages shown beside the fields that stopped Continue */
  errors?: CreateStepErrors
}

const METHODS: Array<{
  id: CreateMethod
  title: string
  description: string
  icon: typeof Copy
}> = [
  {
    id: 'copy',
    title: 'Copy from Existing Jobs',
    description: 'Use an existing job as your starting point.',
    icon: Copy,
  },
  {
    id: 'scratch',
    title: 'Create From Scratch',
    description: 'Build a completely custom job from the ground up.',
    icon: Plus,
  },
  {
    id: 'upload',
    title: 'Upload JD',
    description: 'Upload a job description or paste the text.',
    icon: FileUp,
  },
]

type TemplateRow = {
  id: string
  code: string
  title: string
  location: string
  department: string
  createdAt: string
  listing: JobListing | null
}

function formatCreatedLabel(iso: string): string {
  if (!iso) return ''
  const date = new Date(`${iso}T00:00:00`)
  if (Number.isNaN(date.getTime())) return iso
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function templateCatalog(): JobListing[] {
  const extras = getExtraJobs()
  const extraIds = new Set(extras.map((job) => job.id))
  return [...extras, ...JOBS.filter((job) => !extraIds.has(job.id))]
}

export function StepCreateJob({ value, onChange, errors }: Props) {
  if (value.aiEntry) {
    return (
      <div>
        <StepHeader
          title="Create Job"
          description="Provide key information about the job."
        />
        {value.providedRole ? (
          <ProvidedRoleBanner
            role={value.providedRole}
            onClear={() => onChange({ providedRole: '' })}
          />
        ) : null}
        <ScratchFields
          value={value}
          onChange={onChange}
          errors={errors}
          split
        />
      </div>
    )
  }

  return (
    <div>
      <StepHeader
        title="Create Job"
        description="Provide key information about the job."
      />

      <p className="mb-3 text-sm font-semibold text-[var(--sx-neutral-900)]">
        Select your Method
      </p>

      <div className="mb-6 grid grid-cols-1 gap-3 md:grid-cols-3">
        {METHODS.map((method) => {
          const active = value.method === method.id
          const Icon = method.icon
          return (
            <button
              key={method.id}
              type="button"
              onClick={() => {
                if (
                  method.id === 'upload' &&
                  value.jobDescription === defaultCreateJobForm.jobDescription
                ) {
                  onChange({ method: 'upload', jobDescription: '' })
                  return
                }
                onChange({ method: method.id })
              }}
              className={cn(
                'flex items-start gap-3 rounded-xl border p-4 text-left transition-colors',
                active
                  ? 'border-[var(--sx-neutral-900)] bg-[var(--sx-neutral-900)] text-white'
                  : 'border-[var(--sx-neutral-200)] bg-white text-[var(--sx-neutral-900)] hover:border-[var(--sx-neutral-900)]/40',
              )}
            >
              <span
                className={cn(
                  'inline-flex size-10 shrink-0 items-center justify-center rounded-lg',
                  active ? 'bg-white/15' : 'bg-[var(--sx-neutral-50)]',
                )}
              >
                <Icon className="size-5" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <span>
                <span className="block text-sm font-semibold">{method.title}</span>
                <span
                  className={cn(
                    'mt-0.5 block text-xs leading-relaxed',
                    active ? 'text-white/80' : 'text-[var(--sx-neutral-600)]',
                  )}
                >
                  {method.description}
                </span>
              </span>
            </button>
          )
        })}
      </div>

      <MethodBody value={value} onChange={onChange} errors={errors} />
    </div>
  )
}

function MethodBody({ value, onChange, errors }: Props) {
  switch (value.method) {
    case 'copy':
      return <CopyFromExisting value={value} onChange={onChange} errors={errors} />
    case 'scratch':
      return <ScratchFields value={value} onChange={onChange} errors={errors} />
    case 'upload':
      return <UploadJd value={value} onChange={onChange} errors={errors} />
    default: {
      const exhaustive: never = value.method
      return exhaustive
    }
  }
}

function CopyFromExisting({ value, onChange, errors }: Props) {
  const [query, setQuery] = useState('')
  const catalog = useMemo(() => templateCatalog(), [])

  const rows = useMemo(() => {
    const fromCatalog: TemplateRow[] = catalog.map((job) => ({
      id: job.id,
      code: job.code,
      title: job.title,
      location: job.location,
      department: job.department,
      createdAt: job.createdAt,
      listing: job,
    }))

    const pinnedCode =
      value.jobReqId ||
      (value.sourceJobId.startsWith('dup-') ? '' : value.sourceJobId)
    const pinned =
      value.sourceJobId && !fromCatalog.some((row) => row.id === value.sourceJobId)
        ? [
            {
              id: value.sourceJobId,
              code: pinnedCode,
              title: value.jobTitle,
              location: '',
              department: value.department,
              createdAt: '',
              listing: null,
            } satisfies TemplateRow,
          ]
        : []

    return [...pinned, ...fromCatalog]
  }, [catalog, value])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return rows
    return rows.filter(
      (row) =>
        row.title.toLowerCase().includes(q) ||
        row.code.toLowerCase().includes(q) ||
        row.id.toLowerCase().includes(q),
    )
  }, [query, rows])

  function selectRow(row: TemplateRow) {
    if (row.listing) {
      onChange({
        ...jobListingToCreateForm(row.listing),
        method: 'copy',
        sourceJobId: row.listing.id,
      })
      return
    }
    onChange({
      method: 'copy',
      sourceJobId: row.id,
      jobTitle: row.title,
      department: row.department,
      criteria: value.criteria.map((item) =>
        item.id === 'jobTitle'
          ? {
              ...item,
              value: row.title,
              tags: jobTitleAnalyzerTags(row.title),
            }
          : item,
      ),
    })
  }

  const countLabel = `${filtered.length} ${filtered.length === 1 ? 'job' : 'jobs'}`

  return (
    <div className="rounded-xl border border-[var(--sx-neutral-100)] bg-white p-4 sm:p-5">
      <p className="text-sm font-semibold text-[var(--sx-neutral-900)]">
        Search or select an existing job to use as your template
      </p>

      <label className="relative mt-4 block">
        <span className="sr-only">Search by Job Title OR Job ID</span>
        <Search
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--sx-neutral-600)]"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by Job Title OR Job ID"
          aria-invalid={errors?.sourceJobId ? true : undefined}
          aria-describedby={
            errors?.sourceJobId ? 'copy-job-error' : undefined
          }
          className="h-11 w-full rounded-md border border-[var(--sx-neutral-200)] bg-white py-2 pl-10 pr-3 text-sm text-[var(--sx-neutral-900)] outline-none placeholder:text-[var(--sx-neutral-600)] focus:border-[var(--sx-neutral-900)] focus:ring-2 focus:ring-[var(--sx-neutral-900)]/10"
        />
      </label>

      {errors?.sourceJobId ? (
        <p id="copy-job-error" className="mt-2 text-xs text-[var(--sx-danger-500)]">
          {errors.sourceJobId}
        </p>
      ) : null}

      <p className="mt-3 text-xs text-[var(--sx-neutral-600)]">{countLabel}</p>

      {filtered.length === 0 ? (
        <p className="py-8 text-center text-sm text-[var(--sx-neutral-600)]">
          No jobs match that search.
        </p>
      ) : (
        <ul className="mt-3 flex flex-col gap-3" role="listbox" aria-label="Existing jobs">
          {filtered.map((row) => {
            const selected = value.sourceJobId === row.id
            const created = formatCreatedLabel(row.createdAt)
            return (
              <li key={row.id}>
                <div
                  role="option"
                  aria-selected={selected}
                  className={cn(
                    'flex w-full items-center justify-between gap-4 rounded-xl border bg-white px-4 py-3.5 text-left transition-colors',
                    selected
                      ? 'border-[var(--sx-neutral-900)] ring-1 ring-[var(--sx-neutral-900)]'
                      : 'border-[var(--sx-neutral-200)]',
                  )}
                >
                  <span className="min-w-0">
                    <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="truncate text-sm font-semibold text-[var(--sx-neutral-900)]">
                        {row.title}
                      </span>
                      {row.code ? (
                        <span className="shrink-0 text-sm font-medium text-[var(--sx-neutral-600)]">
                          {row.code}
                        </span>
                      ) : null}
                      {row.listing ? (
                        <StatusPillBadge
                          option={jobStatusPillOption(row.listing.status)}
                        />
                      ) : null}
                    </span>
                    <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--sx-neutral-600)]">
                      {row.location ? (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="size-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                          {row.location}
                        </span>
                      ) : null}
                      {row.location && row.department ? <span aria-hidden="true">•</span> : null}
                      {row.department ? <span>{row.department}</span> : null}
                      {created ? (
                        <>
                          {row.location || row.department ? (
                            <span aria-hidden="true">•</span>
                          ) : null}
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="size-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                            Created {created}
                          </span>
                        </>
                      ) : null}
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => selectRow(row)}
                    className={cn(
                      'inline-flex h-9 shrink-0 items-center rounded-md px-4 text-sm font-semibold transition-colors',
                      selected
                        ? 'bg-[var(--sx-neutral-900)] text-white'
                        : 'border border-[var(--sx-neutral-900)]/40 bg-white text-[var(--sx-neutral-900)] hover:bg-[var(--sx-neutral-50)]',
                    )}
                  >
                    {selected ? 'Selected' : 'Select'}
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

function ProvidedRoleBanner({
  role,
  onClear,
}: {
  role: string
  onClear: () => void
}) {
  return (
    <div className="mb-6 rounded-xl bg-white px-4 py-3 sm:px-5 sm:py-4 border border-line">
      <p className="text-xs font-medium text-[var(--sx-primary-600)]">Your provided job role</p>
      <div className="mt-2 flex items-start gap-3 rounded-lg border border-[var(--sx-neutral-200)] bg-white px-3 py-2.5">
        <p className="min-w-0 flex-1 text-sm leading-relaxed text-[var(--sx-neutral-700)]">{role}</p>
        <button
          type="button"
          onClick={onClear}
          className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[var(--sx-primary-600)] transition-colors hover:text-[var(--sx-neutral-900)]"
        >
          Clear Search
          <Sparkles className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}

function ScratchFields({
  value,
  onChange,
  errors,
  split = false,
}: Props & { split?: boolean }) {
  return (
    <div className="flex flex-col gap-4">
      <div className={cn(split && 'grid grid-cols-1 gap-4 md:grid-cols-2')}>
        <FieldInput
          label="Job Req ID"
          requiredMark
          placeholder="Enter Job Req ID"
          value={value.jobReqId}
          onChange={(event) => onChange({ jobReqId: event.target.value })}
        />
        <FieldInput
          label="Job Title"
          requiredMark
          placeholder="Enter job title"
          error={errors?.jobTitle}
          value={value.jobTitle}
          onChange={(event) => onChange({ jobTitle: event.target.value })}
          helperText="Be specific and use standard industry titles."
        />
      </div>
      <Textarea
        label="Job Descriptions"
        requiredMark
        rows={8}
        value={value.jobDescription}
        onChange={(event) => onChange({ jobDescription: event.target.value })}
      />
    </div>
  )
}

const JD_MAX_BYTES = 10 * 1024 * 1024
const JD_FILE_PATTERN = /\.(pdf|doc|docx|txt)$/i

function UploadJd({ value, onChange, errors }: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [fileName, setFileName] = useState('')
  const [dragging, setDragging] = useState(false)

  function handleFile(file: File) {
    if (!JD_FILE_PATTERN.test(file.name)) {
      toast.error('Upload a PDF, DOC, DOCX, or TXT file.')
      return
    }
    if (file.size > JD_MAX_BYTES) {
      toast.error('File must be 10 MB or smaller.')
      return
    }

    setFileName(file.name)
    const isText = /\.txt$/i.test(file.name) || file.type.startsWith('text/')
    if (!isText) return

    const reader = new FileReader()
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result.trim() : ''
      if (!text) {
        toast.error('Could not read that file. Paste the job description instead.')
        return
      }
      onChange({ method: 'upload', jobDescription: text })
    }
    reader.onerror = () => {
      toast.error('Could not read that file. Paste the job description instead.')
    }
    reader.readAsText(file)
  }

  return (
    <div>
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.doc,.docx,.txt,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
        className="sr-only"
        onChange={(event) => {
          const file = event.target.files?.[0]
          event.target.value = ''
          if (file) handleFile(file)
        }}
      />

      <div
        onDragEnter={(event) => {
          event.preventDefault()
          setDragging(true)
        }}
        onDragOver={(event) => {
          event.preventDefault()
          setDragging(true)
        }}
        onDragLeave={(event) => {
          event.preventDefault()
          setDragging(false)
        }}
        onDrop={(event) => {
          event.preventDefault()
          setDragging(false)
          const file = event.dataTransfer.files?.[0]
          if (file) handleFile(file)
        }}
        className={cn(
          'flex flex-col items-center justify-center rounded-xl border border-dashed px-6 py-12 text-center transition-colors',
          dragging
            ? 'border-[var(--sx-primary-400)] bg-[var(--sx-neutral-50)]'
            : 'border-[var(--sx-neutral-300)] bg-[var(--sx-neutral-50)]',
        )}
      >
        <span className="mb-3 inline-flex size-11 items-center justify-center rounded-xl bg-[var(--sx-neutral-100)] text-[var(--sx-primary-600)]">
          <CloudUpload className="size-5" strokeWidth={1.75} aria-hidden="true" />
        </span>
        <p className="text-sm font-semibold text-[var(--sx-neutral-900)]">
          Drag & drop your JD here
        </p>
        <p className="mt-1 text-xs text-[var(--sx-neutral-600)]">
          PDF, DOC, DOCX or TXT · up to 10 MB
        </p>
        {fileName ? (
          <p className="mt-2 text-xs font-medium text-[var(--sx-neutral-900)]">{fileName}</p>
        ) : null}
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="mt-4 inline-flex h-9 items-center rounded-md border border-[var(--sx-neutral-200)] bg-white px-4 text-sm font-medium text-[var(--sx-neutral-700)] transition-colors hover:bg-[var(--sx-neutral-50)]"
        >
          Browse files
        </button>
      </div>

      <div className="my-6 flex items-center gap-4">
        <span className="h-px flex-1 bg-[var(--sx-neutral-200)]" />
        <span className="text-xs font-medium tracking-wide text-[var(--sx-neutral-600)]">
          OR Paste below
        </span>
        <span className="h-px flex-1 bg-[var(--sx-neutral-200)]" />
      </div>

      <Textarea
        label="Paste JD text"
        error={errors?.jobDescription}
        rows={6}
        value={value.jobDescription}
        placeholder="Paste the job description here..."
        onChange={(event) => onChange({ jobDescription: event.target.value })}
      />
    </div>
  )
}
