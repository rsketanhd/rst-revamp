import { useMemo, useRef, useState } from 'react'
import { Check, CircleAlert, Copy, FileUp, Loader2, Plus, Search, Sparkles, Upload, X } from 'lucide-react'
import { Button, toast } from '../../ui'
import {
  FieldError,
  RequiredMark,
  fieldControlBase,
  fieldErrorControl,
  fieldLabelClass,
} from '../../ui/fieldStyles'
import { cn } from '../../../lib/cn'
import { JOBS, type JobListing } from '../../../data/jobs'
import { getExtraJobs } from '../../../data/jobStore'
import {
  AI_PROMPT_MAX_CHARS,
  JD_MAX_CHARS,
  type CreateJobFormState,
  type CreateMethod,
  type CreateStepErrors,
} from './types'
import { jobListingToCreateForm } from './jobListingToForm'
import { AI_PROMPT_SUGGESTIONS, detectPromptDetails, draftFromPrompt } from './jobFormHelpers'
import { FieldInput, StepHeader } from './StepChrome'
import { RichTextEditor } from './RichTextEditor'

type Props = {
  value: CreateJobFormState
  onChange: (patch: Partial<CreateJobFormState>) => void
  /** Messages shown beside the fields that stopped Continue */
  errors?: CreateStepErrors
  /** Editing an existing job: no creation method, only the fields */
  editing?: boolean
}

const METHODS: Array<{ id: CreateMethod; title: string; description: string; icon: typeof Copy }> = [
  { id: 'ai', title: 'AI prompt', description: 'Describe the role and SniperAI drafts it', icon: Sparkles },
  { id: 'copy', title: 'Copy an existing job', description: 'Start from a job you already have', icon: Copy },
  { id: 'scratch', title: 'Create from scratch', description: 'Fill in every field yourself', icon: Plus },
  { id: 'upload', title: 'Upload JD', description: 'Use a job description file', icon: FileUp },
]

const COPY_LIST_LIMIT = 20

function templateCatalog(): JobListing[] {
  const extras = getExtraJobs()
  const extraIds = new Set(extras.map((job) => job.id))
  return [...extras, ...JOBS.filter((job) => !extraIds.has(job.id))]
}

/** Quiet area (bg/surface) inside the form */
const panelClass = 'mb-8 rounded-2xl border border-[var(--sx-border)] bg-[var(--sx-bg-surface)] p-4 sm:p-6'

export function StepCreateJob({ value, onChange, errors, editing = false }: Props) {
  return (
    <div>
      <StepHeader title="Job Information" description="Choose how to start, then check the job title and description." />

      {!editing ? (
        <>
          <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4" role="radiogroup" aria-label="How to create the job">
            {METHODS.map((method) => {
              const active = value.method === method.id
              const Icon = method.icon
              return (
                <button
                  key={method.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => onChange({ method: method.id })}
                  className={cn(
                    'flex h-full items-center gap-3 rounded-2xl border p-4 text-left text-[var(--sx-neutral-900)] transition-colors focus-visible:outline-none focus-visible:shadow-[var(--sx-focus-ring)]',
                    active
                      ? 'border-[var(--sx-primary-300)] bg-[var(--sx-bg-selected)]'
                      : 'border-[var(--sx-border)] bg-white hover:border-[var(--sx-border-control)] hover:bg-[var(--sx-bg-surface)]',
                  )}
                >
                  <span
                    className={cn(
                      'inline-flex size-10 shrink-0 items-center justify-center rounded-lg transition-colors',
                      active ? 'bg-[var(--sx-action)] text-white' : 'bg-[var(--sx-bg-surface)] text-[var(--sx-neutral-900)]',
                    )}
                  >
                    <Icon className="size-5" strokeWidth={2} aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className={cn('block text-sm font-semibold leading-5', active && 'text-[var(--sx-text-brand)]')}>
                      {method.title}
                    </span>
                    <span className="mt-0.5 block text-sm leading-5 text-[var(--sx-text-secondary)]">
                      {method.description}
                    </span>
                  </span>
                </button>
              )
            })}
          </div>

          {value.method === 'ai' ? <AiPromptPanel value={value} onChange={onChange} errors={errors} /> : null}
          {value.method === 'copy' ? <CopyPanel value={value} onChange={onChange} errors={errors} /> : null}
          {value.method === 'scratch' ? <StartFasterRow onPick={(text) => onChange({ method: 'ai', aiPrompt: text })} /> : null}
          {value.method === 'upload' ? <UploadPanel value={value} onChange={onChange} /> : null}
        </>
      ) : null}

      <div className="flex flex-col gap-5">
        <FieldInput
          label="Job Req ID"
          requiredMark
          placeholder="For example RST1378"
          maxLength={40}
          error={errors?.jobReqId}
          value={value.jobReqId}
          onChange={(event) => onChange({ jobReqId: event.target.value })}
        />
        <FieldInput
          label="Job title"
          requiredMark
          placeholder="For example AI Engineer"
          maxLength={120}
          error={errors?.jobTitle}
          value={value.jobTitle}
          onChange={(event) => onChange({ jobTitle: event.target.value })}
        />
        <RichTextEditor
          label="Job description"
          requiredMark
          placeholder="What will this person do?"
          maxChars={JD_MAX_CHARS}
          error={errors?.jobDescription}
          value={value.jobDescription}
          onChange={(jobDescription) => onChange({ jobDescription })}
        />
      </div>
    </div>
  )
}

function StartFasterRow({ onPick }: { onPick: (text: string) => void }) {
  return (
    <div className="mb-8 flex flex-wrap items-center gap-2 rounded-2xl border border-[var(--sx-border)] bg-[var(--sx-bg-surface)] px-4 py-3">
      <span className="mr-1 inline-flex items-center gap-2 text-sm font-semibold text-[var(--sx-text-brand)]">
        <Sparkles className="size-4" strokeWidth={2} aria-hidden="true" />
        Start faster with SniperAI
      </span>
      {AI_PROMPT_SUGGESTIONS.map((item) => (
        <button
          key={item.title}
          type="button"
          onClick={() => onPick(item.text)}
          className="inline-flex h-8 items-center rounded-full border border-[var(--sx-border-control)] bg-white px-3 text-sm font-medium text-[var(--sx-neutral-900)] transition-colors hover:border-[var(--sx-neutral-900)] hover:bg-[var(--sx-bg-surface)] focus-visible:outline-none focus-visible:shadow-[var(--sx-focus-ring)]"
        >
          {item.title}
        </button>
      ))}
    </div>
  )
}

function AiPromptPanel({ value, onChange, errors }: Props) {
  const [busy, setBusy] = useState(false)
  const details = detectPromptDetails(value.aiPrompt)
  const chips = [
    details.location && `Location: ${details.location}`,
    details.experience && `Experience: ${details.experience}`,
    details.workType && `Work type: ${details.workType}`,
    details.openings && `Openings: ${details.openings}`,
  ].filter(Boolean) as string[]
  const prompt = value.aiPrompt.trim()

  function generate() {
    if (!prompt || busy) return
    setBusy(true)
    window.setTimeout(() => {
      onChange(draftFromPrompt(prompt))
      setBusy(false)
      toast.success('Check it before you continue.', { title: 'Draft ready below' })
    }, 900)
  }

  return (
    <div className={panelClass}>
      <label htmlFor="ai-role-prompt" className={fieldLabelClass}>
        Describe the role
        <RequiredMark />
      </label>
      <div className="relative mt-2">
        <textarea
          id="ai-role-prompt"
          rows={3}
          maxLength={AI_PROMPT_MAX_CHARS}
          value={value.aiPrompt}
          aria-invalid={errors?.aiPrompt ? true : undefined}
          onChange={(event) => onChange({ aiPrompt: event.target.value })}
          placeholder="For example: Senior Data Engineer in Bengaluru, 5–10 years with Spark and AWS, hybrid, 2 openings"
          className={cn('block max-h-60 resize-y px-3.5 py-2.5 pb-7', fieldControlBase, errors?.aiPrompt && fieldErrorControl)}
        />
        <span className="pointer-events-none absolute bottom-2 right-3.5 text-xs tabular-nums text-[var(--sx-text-secondary)]">
          {value.aiPrompt.length} / {AI_PROMPT_MAX_CHARS}
        </span>
      </div>
      {chips.length ? (
        <div className="mt-2 flex flex-wrap gap-2" aria-label="Details your prompt covers">
          {chips.map((chip) => (
            <span key={chip} className="inline-flex h-7 items-center gap-1 rounded-full bg-[var(--sx-blush)] px-3 text-xs font-medium text-[var(--sx-neutral-900)]">
              <Check className="size-3.5 text-[var(--sx-text-brand)]" strokeWidth={2.5} aria-hidden="true" />
              {chip}
            </span>
          ))}
        </div>
      ) : (
        <p className="mt-2 text-sm leading-5 text-[var(--sx-text-secondary)]">As you type, the details your prompt covers show here.</p>
      )}

      <p className="mt-6 text-sm leading-5 text-[var(--sx-text-secondary)]">
        <span className="font-semibold text-[var(--sx-text-brand)]">AI suggested prompts</span> from your company’s recent jobs
      </p>
      <div className="mt-2 grid grid-cols-1 gap-3 md:grid-cols-3">
        {AI_PROMPT_SUGGESTIONS.map((item) => (
          <button
            key={item.title}
            type="button"
            onClick={() => onChange({ aiPrompt: item.text })}
            className="flex items-start gap-2.5 rounded-[10px] border border-[var(--sx-border)] bg-white p-3 text-left transition-colors hover:border-[var(--sx-border-control)] focus-visible:outline-none focus-visible:shadow-[var(--sx-focus-ring)]"
          >
            <Sparkles className="mt-0.5 size-4 shrink-0 text-[var(--sx-text-brand)]" strokeWidth={2} aria-hidden="true" />
            <span className="min-w-0">
              <span className="block text-sm font-semibold leading-5 text-[var(--sx-neutral-900)]">{item.title}</span>
              <span className="mt-1 block text-sm leading-5 text-[var(--sx-text-secondary)]">{item.text}</span>
            </span>
          </button>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm leading-5 text-[var(--sx-text-secondary)]">
          {prompt ? 'Add location, experience, work type and openings for a better first draft.' : 'Describe the role to generate a draft.'}
        </p>
        {/* Second button (black): the page keeps one orange button, Continue */}
        <Button
          variant="secondary"
          size="sm"
          onClick={generate}
          disabled={!prompt || busy}
          aria-busy={busy || undefined}
          className="min-w-[11rem]"
        >
          {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Sparkles className="size-4" aria-hidden="true" />}
          {busy ? 'Writing the draft…' : 'Generate with AI'}
        </Button>
      </div>
    </div>
  )
}

function CopyPanel({ value, onChange, errors }: Props) {
  const [query, setQuery] = useState('')
  const catalog = useMemo(() => templateCatalog(), [])
  const matches = useMemo(() => {
    const q = query.trim().toLowerCase()
    return q ? catalog.filter((job) => job.title.toLowerCase().includes(q) || job.code.toLowerCase().includes(q)) : catalog
  }, [catalog, query])
  const shown = matches.slice(0, COPY_LIST_LIMIT)

  function pick(job: JobListing) {
    const mapped = jobListingToCreateForm(job)
    // A copy is a new requisition: keep this job's Req ID and leave the expiry date empty
    onChange({ ...mapped, method: 'copy', sourceJobId: job.id, jobReqId: value.jobReqId, jobExpiryDate: '' })
    toast.success('Change anything you need below.', { title: `“${job.title}” copied` })
  }

  return (
    <div className={panelClass}>
      <p id="copy-job-label" className={fieldLabelClass}>
        Job to copy
        <RequiredMark />
      </p>
      <label className="relative mt-2 block">
        <span className="sr-only">Search by Job Req ID or title</span>
        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-[var(--sx-neutral-900)]" strokeWidth={1.75} aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by Job Req ID or title"
          aria-invalid={errors?.sourceJobId ? true : undefined}
          aria-describedby={errors?.sourceJobId ? 'copy-job-error' : undefined}
          className={cn('h-11 pl-11 pr-3.5', fieldControlBase, errors?.sourceJobId && fieldErrorControl)}
        />
      </label>
      {errors?.sourceJobId ? (
        <div className="mt-2">
          <FieldError id="copy-job-error">{errors.sourceJobId}</FieldError>
        </div>
      ) : null}
      {shown.length === 0 ? (
        <div className="mt-2 rounded-[10px] border border-[var(--sx-border)] bg-white px-4 py-6 text-center">
          <p className="text-sm font-semibold leading-5 text-[var(--sx-neutral-900)]">No jobs match “{query.trim()}”</p>
          <p className="mt-1 text-sm leading-5 text-[var(--sx-text-secondary)]">Try a Job Req ID or fewer words.</p>
        </div>
      ) : (
        <ul role="listbox" aria-labelledby="copy-job-label" className="mt-2 max-h-80 overflow-y-auto rounded-[10px] border border-[var(--sx-border)] bg-white p-1">
          {shown.map((job) => {
            const selected = value.sourceJobId === job.id
            return (
              <li key={job.id}>
                <button
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => pick(job)}
                  className={cn(
                    'flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm transition-colors focus-visible:outline-none focus-visible:shadow-[var(--sx-focus-ring)]',
                    selected ? 'bg-[var(--sx-bg-selected)] text-[var(--sx-text-brand)]' : 'text-[var(--sx-neutral-900)] hover:bg-[var(--sx-bg-surface)]',
                  )}
                >
                  <span className="shrink-0 font-semibold">{job.code}</span>
                  <span aria-hidden="true">–</span>
                  <span className="min-w-0 truncate">{job.title}</span>
                  {selected ? (
                    <span className="ml-auto inline-flex shrink-0 items-center gap-1 text-xs font-semibold">
                      <Check className="size-4" strokeWidth={2.5} aria-hidden="true" />
                      Copied
                    </span>
                  ) : null}
                </button>
              </li>
            )
          })}
        </ul>
      )}
      <p className="mt-2 text-sm leading-5 text-[var(--sx-text-secondary)]">
        Showing {shown.length} of {matches.length} {matches.length === 1 ? 'job' : 'jobs'}
        {matches.length > shown.length ? '. Type to narrow the list' : ''}. Everything is copied except the Job Req ID and
        expiry date, so the copy is a new job.
      </p>
    </div>
  )
}

const JD_MAX_BYTES = 10 * 1024 * 1024
const JD_FILE_PATTERN = /\.(pdf|doc|docx|txt|rtf|md)$/i
const TEXT_FILE_PATTERN = /\.(txt|md)$/i

function UploadPanel({ value, onChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState<{ title: string; hint: string } | null>(null)

  function handleFile(file: File) {
    setError(null)
    if (!JD_FILE_PATTERN.test(file.name)) {
      setError({ title: 'This file type can’t be used', hint: 'Choose a PDF, DOC, DOCX, TXT, RTF or MD file up to 10 MB' })
      return
    }
    if (file.size > JD_MAX_BYTES) {
      const mb = Math.ceil(file.size / (1024 * 1024))
      setError({ title: `This file is too large (${mb} MB)`, hint: 'Choose a file up to 10 MB' })
      return
    }
    if (!TEXT_FILE_PATTERN.test(file.name)) {
      onChange({ jdFileName: file.name })
      toast.success('Its text is read when the job is created. To edit it now, paste it below.', { title: 'File attached' })
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result.trim() : ''
      if (!text) {
        setError({ title: 'This file is empty', hint: 'Choose another file, or paste the job description below' })
        return
      }
      const firstLine = text.split('\n')[0]?.replace(/^#+\s*/, '').trim().slice(0, 120) ?? ''
      onChange({
        jdFileName: file.name,
        jobDescription: text,
        ...(value.jobTitle.trim() ? {} : { jobTitle: firstLine }),
      })
    }
    reader.onerror = () =>
      setError({ title: 'We couldn’t read this file', hint: 'Choose another file, or paste the job description below' })
    reader.readAsText(file)
  }

  return (
    <div className="mb-8">
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.doc,.docx,.txt,.rtf,.md"
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(event) => {
          const file = event.target.files?.[0]
          event.target.value = ''
          if (file) handleFile(file)
        }}
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDragOver={(event) => {
          event.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault()
          setDragging(false)
          const file = event.dataTransfer.files?.[0]
          if (file) handleFile(file)
        }}
        aria-describedby={error ? 'jd-upload-error' : undefined}
        className={cn(
          'flex w-full flex-col items-center justify-center rounded-[10px] border border-dashed px-4 py-8 text-center transition-colors',
          'focus-visible:outline-none focus-visible:shadow-[var(--sx-focus-ring)]',
          error
            ? 'border-[var(--sx-danger-600)] bg-[var(--sx-danger-50)]'
            : dragging
              ? 'border-[var(--sx-action)] bg-[var(--sx-bg-selected)]'
              : 'border-[var(--sx-border-control)] bg-[var(--sx-bg-surface)] hover:border-[var(--sx-neutral-900)]',
        )}
      >
        {error ? (
          <>
            <CircleAlert className="size-6 text-[var(--sx-danger-600)]" strokeWidth={2} aria-hidden="true" />
            <span id="jd-upload-error" role="alert" className="mt-2 text-sm font-semibold leading-5 text-[var(--sx-danger-600)]">
              {error.title}
            </span>
            <span className="mt-1 text-sm leading-5 text-[var(--sx-text-secondary)]">{error.hint}</span>
          </>
        ) : (
          <>
            <Upload className="size-6 text-[var(--sx-text-brand)]" strokeWidth={2} aria-hidden="true" />
            <span className="mt-2 text-sm font-semibold leading-5 text-[var(--sx-neutral-900)]">
              {dragging ? 'Drop to upload' : 'Drop a file here or choose from your computer'}
            </span>
            <span className="mt-1 text-sm leading-5 text-[var(--sx-text-secondary)]">PDF, DOC, DOCX, TXT, RTF or MD, up to 10 MB</span>
          </>
        )}
      </button>
      {value.jdFileName ? (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="inline-flex h-8 items-center gap-1.5 rounded-full bg-[var(--sx-blush)] pl-3 pr-1 text-sm font-medium text-[var(--sx-neutral-900)]">
            <FileUp className="size-4" strokeWidth={2} aria-hidden="true" />
            {value.jdFileName}
            <button
              type="button"
              aria-label={`Remove ${value.jdFileName}`}
              onClick={() => onChange({ jdFileName: '' })}
              className="inline-flex size-6 items-center justify-center rounded-full text-[var(--sx-neutral-900)] hover:bg-[var(--sx-neutral-900)]/10 focus-visible:outline-none focus-visible:shadow-[var(--sx-focus-ring)]"
            >
              <X className="size-3.5" strokeWidth={2.5} aria-hidden="true" />
            </button>
          </span>
        </div>
      ) : null}
      <p className="mt-2 text-sm leading-5 text-[var(--sx-text-secondary)]">You can also paste the text into Job description below.</p>
    </div>
  )
}
