import { useMemo, useRef, useState } from 'react'
import { Copy, FileUp, Loader2, Plus, Search, Sparkles, X } from 'lucide-react'
import { toast } from '../../ui'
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
  { id: 'ai', title: 'AI Prompt', description: 'Describe the role', icon: Sparkles },
  { id: 'copy', title: 'Copy from Existing Jobs', description: 'Use an existing job as your starting point.', icon: Copy },
  { id: 'scratch', title: 'Create From Scratch', description: 'Build a completely custom job from the ground up.', icon: Plus },
  { id: 'upload', title: 'Upload JD', description: 'Upload a job description or paste the text.', icon: FileUp },
]

const COPY_LIST_LIMIT = 20

function templateCatalog(): JobListing[] {
  const extras = getExtraJobs()
  const extraIds = new Set(extras.map((job) => job.id))
  return [...extras, ...JOBS.filter((job) => !extraIds.has(job.id))]
}

const panelClass = 'mb-6 rounded-xl border border-[var(--sx-neutral-200)] bg-[var(--sx-neutral-50)] p-4 sm:p-5'

export function StepCreateJob({ value, onChange, errors, editing = false }: Props) {
  return (
    <div>
      <StepHeader title="Job Information" description="Provide key information about the job." />

      {!editing ? (
        <>
          <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4 xl:gap-2.5" role="radiogroup" aria-label="How to create the job">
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
                    'flex h-full items-center gap-3 rounded-xl border px-4 py-3.5 xl:gap-2.5 xl:px-3 text-left text-[var(--sx-neutral-900)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sx-action)]/30',
                    active
                      ? 'border-[color-mix(in_srgb,var(--sx-action)_40%,white)] bg-[color-mix(in_srgb,var(--sx-action)_6%,white)]'
                      : 'border-[var(--sx-neutral-200)] bg-white hover:border-[color-mix(in_srgb,var(--sx-action)_30%,white)] hover:bg-[var(--sx-neutral-50)]',
                  )}
                >
                  <span
                    className={cn(
                      'inline-flex size-10 shrink-0 items-center justify-center rounded-lg transition-colors xl:size-9',
                      active ? 'bg-[var(--sx-action)] text-white' : 'bg-[var(--sx-neutral-50)] text-[var(--sx-neutral-900)]',
                    )}
                  >
                    <Icon className="size-5" strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold">{method.title}</span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-[var(--sx-neutral-600)]">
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

      <div className="flex flex-col gap-4">
        <FieldInput
          label="Job Req ID"
          requiredMark
          placeholder="Enter Job Req ID"
          maxLength={40}
          error={errors?.jobReqId}
          value={value.jobReqId}
          onChange={(event) => onChange({ jobReqId: event.target.value })}
        />
        <FieldInput
          label="Job Title"
          requiredMark
          placeholder="Enter job title"
          maxLength={120}
          error={errors?.jobTitle}
          value={value.jobTitle}
          onChange={(event) => onChange({ jobTitle: event.target.value })}
        />
        <RichTextEditor
          label="Job Description"
          requiredMark
          placeholder="Enter job description"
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
    <div className="mb-6 flex flex-wrap items-center gap-2 rounded-xl border border-[var(--sx-neutral-200)] bg-[var(--sx-neutral-50)] px-4 py-3">
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--sx-primary-600)]">
        <Sparkles className="size-3.5" strokeWidth={2} aria-hidden="true" />
        Start faster with AI
      </span>
      {AI_PROMPT_SUGGESTIONS.map((item) => (
        <button
          key={item.title}
          type="button"
          onClick={() => onPick(item.text)}
          className="rounded-full border border-[var(--sx-neutral-300)] bg-white px-3 py-1 text-xs font-medium text-[var(--sx-neutral-900)] transition-colors hover:border-[var(--sx-neutral-900)]/50"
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
      toast.success('A first draft is ready below. Check it before you continue.', { title: 'Generate with AI' })
    }, 900)
  }

  return (
    <div className={panelClass}>
      <label htmlFor="ai-role-prompt" className="text-xs font-medium text-[var(--sx-neutral-900)]">
        Describe the role
        <span className="ml-0.5 text-[var(--sx-danger-500)]" aria-hidden="true">*</span>
      </label>
      <div className="relative mt-1.5">
        <textarea
          id="ai-role-prompt"
          rows={3}
          maxLength={AI_PROMPT_MAX_CHARS}
          value={value.aiPrompt}
          aria-invalid={errors?.aiPrompt ? true : undefined}
          onChange={(event) => onChange({ aiPrompt: event.target.value })}
          placeholder="e.g. Senior Data Engineer in Bengaluru, 5–10 years with Spark and AWS, hybrid, 2 openings."
          className="w-full resize-y rounded-md border border-[var(--sx-neutral-300)] bg-white px-3 py-2.5 pb-6 text-sm text-[var(--sx-neutral-900)] outline-none placeholder:text-[var(--sx-neutral-600)] focus:border-[var(--sx-neutral-900)] focus:ring-2 focus:ring-[var(--sx-neutral-900)]/10"
        />
        <span className="pointer-events-none absolute bottom-2.5 right-3 text-[11px] tabular-nums text-[var(--sx-neutral-600)]">
          {value.aiPrompt.length} / {AI_PROMPT_MAX_CHARS}
        </span>
      </div>
      {chips.length ? (
        <div className="mt-2 flex flex-wrap gap-1.5" aria-label="Details your prompt covers">
          {chips.map((chip) => (
            <span key={chip} className="rounded-full bg-white px-2.5 py-1 text-xs font-medium text-[var(--sx-neutral-900)] ring-1 ring-[var(--sx-neutral-200)]">
              {chip}
            </span>
          ))}
        </div>
      ) : (
        <p className="mt-2 text-xs text-[var(--sx-neutral-600)]">Start typing — the details your prompt already covers show here.</p>
      )}

      <p className="mt-4 text-xs text-[var(--sx-neutral-600)]">
        <span className="font-semibold text-[var(--sx-primary-600)]">AI Suggested Prompts</span> from your company’s recent jobs
      </p>
      <div className="mt-2 grid grid-cols-1 gap-3 md:grid-cols-3">
        {AI_PROMPT_SUGGESTIONS.map((item) => (
          <button
            key={item.title}
            type="button"
            onClick={() => onChange({ aiPrompt: item.text })}
            className="flex flex-col items-start justify-start rounded-lg border border-[var(--sx-neutral-200)] bg-white p-3 text-left transition-colors hover:border-[var(--sx-neutral-900)]/40"
          >
            <span className="flex items-center gap-1.5 text-[13px] font-semibold text-[var(--sx-primary-600)]">
              <Sparkles className="size-3.5" strokeWidth={2} aria-hidden="true" />
              {item.title}
            </span>
            <span className="mt-1 block text-xs leading-relaxed text-[var(--sx-neutral-700)]">{item.text}</span>
          </button>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-[var(--sx-neutral-600)]">Tip: add location, experience, work type and openings for a better first draft.</p>
        <button
          type="button"
          onClick={generate}
          disabled={!prompt || busy}
          className="inline-flex h-10 items-center gap-2 rounded-md bg-[var(--sx-action)] px-4 text-sm font-semibold text-white transition-colors hover:bg-[var(--sx-action-hover)] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Sparkles className="size-4" aria-hidden="true" />}
          {busy ? 'Generating…' : 'Generate with AI'}
        </button>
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
    toast.success(`Copied “${job.title}”. Change anything you need below.`, { title: 'Copy from Existing Jobs' })
  }

  return (
    <div className={panelClass}>
      <p id="copy-job-label" className="text-xs font-medium text-[var(--sx-neutral-900)]">Job to copy</p>
      <label className="relative mt-1.5 block">
        <span className="sr-only">Search by Job Req ID or title</span>
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--sx-neutral-600)]" strokeWidth={1.75} aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by Job Req ID or title"
          aria-invalid={errors?.sourceJobId ? true : undefined}
          aria-describedby={errors?.sourceJobId ? 'copy-job-error' : undefined}
          className="h-11 w-full rounded-md border border-[var(--sx-neutral-300)] bg-white py-2 pl-10 pr-3 text-sm text-[var(--sx-neutral-900)] outline-none placeholder:text-[var(--sx-neutral-600)] focus:border-[var(--sx-neutral-900)] focus:ring-2 focus:ring-[var(--sx-neutral-900)]/10"
        />
      </label>
      {errors?.sourceJobId ? (
        <p id="copy-job-error" className="mt-1.5 text-xs text-[var(--sx-danger-500)]">{errors.sourceJobId}</p>
      ) : null}
      {shown.length === 0 ? (
        <p className="mt-3 rounded-md border border-[var(--sx-neutral-200)] bg-white px-4 py-6 text-center text-sm text-[var(--sx-neutral-600)]">
          No jobs match “{query.trim()}”.
        </p>
      ) : (
        <ul role="listbox" aria-labelledby="copy-job-label" className="mt-2 max-h-[17rem] overflow-y-auto rounded-md border border-[var(--sx-neutral-200)] bg-white">
          {shown.map((job) => {
            const selected = value.sourceJobId === job.id
            return (
              <li key={job.id} className="border-b border-[var(--sx-neutral-100)] last:border-b-0">
                <button
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => pick(job)}
                  className={cn(
                    'flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm transition-colors',
                    selected ? 'bg-[var(--sx-neutral-900)] text-white' : 'text-[var(--sx-neutral-900)] hover:bg-[var(--sx-neutral-50)]',
                  )}
                >
                  <span className="shrink-0 font-semibold">{job.code}</span>
                  <span aria-hidden="true">–</span>
                  <span className="min-w-0 truncate">{job.title}</span>
                  {selected ? <span className="ml-auto shrink-0 text-xs font-semibold">Copied</span> : null}
                </button>
              </li>
            )
          })}
        </ul>
      )}
      <p className="mt-2 text-xs text-[var(--sx-neutral-600)]">
        Showing {shown.length} of {matches.length} {matches.length === 1 ? 'job' : 'jobs'}
        {matches.length > shown.length ? ' — type to narrow the list' : ''}. Everything is copied except the Req ID and the
        job expiry date — the copy is a new requisition.
      </p>
    </div>
  )
}

const JD_MAX_BYTES = 10 * 1024 * 1024
const JD_FILE_PATTERN = /\.(pdf|doc|docx|txt|rtf|md)$/i
const TEXT_FILE_PATTERN = /\.(txt|md)$/i

function UploadPanel({ value, onChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)

  function handleFile(file: File) {
    if (!JD_FILE_PATTERN.test(file.name)) {
      toast.error('Choose a PDF, DOC, DOCX, TXT, RTF or MD file.', { title: 'Upload JD' })
      return
    }
    if (file.size > JD_MAX_BYTES) {
      toast.error('The file must be 10 MB or smaller.', { title: 'Upload JD' })
      return
    }
    if (!TEXT_FILE_PATTERN.test(file.name)) {
      onChange({ jdFileName: file.name })
      toast.success('File attached. Its text is read when the job is created — paste it below to edit it now.', { title: 'Upload JD' })
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result.trim() : ''
      if (!text) {
        toast.error('That file is empty. Paste the job description instead.', { title: 'Upload JD' })
        return
      }
      const firstLine = text.split('\n')[0]?.replace(/^#+\s*/, '').trim().slice(0, 120) ?? ''
      onChange({
        jdFileName: file.name,
        jobDescription: text,
        ...(value.jobTitle.trim() ? {} : { jobTitle: firstLine }),
      })
    }
    reader.onerror = () => toast.error('That file couldn’t be read. Paste the job description instead.', { title: 'Upload JD' })
    reader.readAsText(file)
  }

  return (
    <div className={panelClass}>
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
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="inline-flex h-10 items-center gap-2 rounded-md border border-[var(--sx-neutral-900)]/40 bg-white px-4 text-sm font-semibold text-[var(--sx-neutral-900)] transition-colors hover:bg-[var(--sx-neutral-50)]"
        >
          <FileUp className="size-4" strokeWidth={1.75} aria-hidden="true" />
          Choose file
        </button>
        {value.jdFileName ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-medium text-[var(--sx-neutral-900)] ring-1 ring-[var(--sx-neutral-200)]">
            {value.jdFileName}
            <button
              type="button"
              aria-label={`Remove ${value.jdFileName}`}
              onClick={() => onChange({ jdFileName: '' })}
              className="text-[var(--sx-neutral-600)] hover:text-[var(--sx-neutral-900)]"
            >
              <X className="size-3.5" aria-hidden="true" />
            </button>
          </span>
        ) : null}
      </div>
      <p className="mt-2 text-xs text-[var(--sx-neutral-600)]">
        Supported files: PDF, DOC, DOCX, TXT, RTF or MD, up to 10 MB. Or paste the JD text into Job Description below.
      </p>
    </div>
  )
}
