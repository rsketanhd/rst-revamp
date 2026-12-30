import {
  AlertTriangle,
  Check,
  ChevronDown,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react'
import { useState, type KeyboardEvent } from 'react'
import {
  Button,
  ConfirmDeleteModal,
  PercentSlider,
  SegmentedToggle,
  Tooltip,
  toast,
} from '../../ui'
import { FieldInput } from './StepChrome'
import { CriteriaWeightPill, CriteriaWeightWarning } from './CriteriaWeightTotal'
import {
  jobTitleAnalyzerTags,
  type AnalyzerCriteria,
  type CreateJobFormState,
} from './types'
import { cn } from '../../../lib/cn'

type Props = {
  value: CreateJobFormState
  onChange: (patch: Partial<CreateJobFormState>) => void
}

type PendingDelete = {
  kind: 'general' | 'penalty'
  row: AnalyzerCriteria
}

export function StepJobAnalyzer({ value, onChange }: Props) {
  const [generalOpen, setGeneralOpen] = useState(true)
  const [penaltyOpen, setPenaltyOpen] = useState(true)
  const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(null)
  const [draftValueInput, setDraftValueInput] = useState<Record<string, string>>(
    {},
  )
  const [editingIds, setEditingIds] = useState<string[]>([])
  const editing = (id: string) => editingIds.includes(id)
  const setEditing = (id: string, on: boolean) =>
    setEditingIds((ids) => (on ? [...ids.filter((item) => item !== id), id] : ids.filter((item) => item !== id)))

  function updateCriteria(id: string, patch: Partial<AnalyzerCriteria>) {
    onChange({
      criteria: value.criteria.map((row) =>
        row.id === id ? { ...row, ...patch } : row,
      ),
    })
  }

  function updatePenalty(id: string, patch: Partial<AnalyzerCriteria>) {
    onChange({
      penaltyCriteria: value.penaltyCriteria.map((row) =>
        row.id === id ? { ...row, ...patch } : row,
      ),
    })
  }

  function removeCriteria(kind: 'general' | 'penalty', id: string) {
    if (kind === 'general') {
      onChange({
        criteria: value.criteria.filter((row) => row.id !== id),
      })
      return
    }
    onChange({
      penaltyCriteria: value.penaltyCriteria.filter((row) => row.id !== id),
    })
    setDraftValueInput((current) => {
      const next = { ...current }
      delete next[id]
      return next
    })
  }

  function addCriteria() {
    const next: AnalyzerCriteria = {
      id: `custom-${Date.now()}`,
      label: '',
      source: 'new',
      value: '',
      tags: [],
      weight: 10,
    }
    onChange({ criteria: [...value.criteria, next] })
    setEditing(next.id, true)
    setGeneralOpen(true)
  }

  function addGeneralValue(id: string, raw: string) {
    const row = value.criteria.find((item) => item.id === id)
    if (!row) return
    const merged = [...(row.tags ?? [])]
    for (const piece of raw.split(',').map((part) => part.trim()).filter(Boolean)) {
      if (!merged.some((tag) => tag.toLowerCase() === piece.toLowerCase())) merged.push(piece)
    }
    updateCriteria(id, { tags: merged, value: merged.join(', ') })
    setDraftValueInput((current) => ({ ...current, [id]: '' }))
  }

  function removeGeneralValue(id: string, tag: string) {
    const row = value.criteria.find((item) => item.id === id)
    if (!row) return
    const nextTags = (row.tags ?? []).filter((item) => item !== tag)
    updateCriteria(id, { tags: nextTags, value: nextTags.join(', ') })
  }

  function saveGeneral(row: AnalyzerCriteria) {
    const draft = (draftValueInput[row.id] ?? '').trim()
    if (draft) addGeneralValue(row.id, draft)
    if (!row.label.trim()) {
      toast.error('Enter a name for the criterion.', { title: 'Job Analyzer' })
      return
    }
    if (!(row.tags?.length || row.value.trim() || draft)) {
      toast.error('Add at least one value to look for.', { title: 'Job Analyzer' })
      return
    }
    setEditing(row.id, false)
    toast.success(`“${row.label.trim()}” saved.`, { title: 'Job Analyzer' })
  }

  function addPenalty() {
    const next: AnalyzerCriteria = {
      id: `penalty-${Date.now()}`,
      label: 'Penalty Criterion',
      source: 'new',
      value: '',
      tags: [],
      weight: 10,
    }
    onChange({ penaltyCriteria: [...value.penaltyCriteria, next] })
    setPenaltyOpen(true)
  }

  function addPenaltyValue(id: string, raw: string) {
    const pieces = raw
      .split(',')
      .map((part) => part.trim())
      .filter(Boolean)
    if (pieces.length === 0) return
    const row = value.penaltyCriteria.find((item) => item.id === id)
    if (!row) return
    const existing = row.tags ?? []
    const merged = [...existing]
    for (const piece of pieces) {
      if (
        !merged.some((tag) => tag.toLowerCase() === piece.toLowerCase())
      ) {
        merged.push(piece)
      }
    }
    updatePenalty(id, { tags: merged, value: merged.join(', ') })
    setDraftValueInput((current) => ({ ...current, [id]: '' }))
  }

  function removePenaltyValue(id: string, tag: string) {
    const row = value.penaltyCriteria.find((item) => item.id === id)
    if (!row) return
    const nextTags = (row.tags ?? []).filter((item) => item !== tag)
    updatePenalty(id, { tags: nextTags, value: nextTags.join(', ') })
  }

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[var(--sx-neutral-900)]">
            Job Analyzer
          </h2>
          <p className="mt-0.5 text-sm text-[var(--sx-neutral-600)]">
            Market benchmark and standard analysis
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            onClick={addCriteria}
            className="h-9 !bg-[var(--sx-action)] hover:!bg-[var(--sx-action-hover)]"
          >
            <Plus className="size-4" aria-hidden="true" />
            Add New
          </Button>
        </div>
      </div>

      <CriteriaWeightWarning
        criteria={value.criteria}
        onBalance={(criteria) => onChange({ criteria })}
      />

      <div className="rounded-xl border border-[var(--sx-neutral-200)] bg-[var(--sx-neutral-50)]">
        <button
          type="button"
          onClick={() => setGeneralOpen((v) => !v)}
          className="flex w-full items-center justify-between gap-3 px-5 py-3.5 text-left"
        >
          <span className="text-[15px] font-bold text-[var(--sx-neutral-900)]">
            General Criteria
          </span>
          <div className="flex items-center gap-2">
            <CriteriaWeightPill criteria={value.criteria} />
            <ChevronDown
              className={cn(
                'size-5 text-[var(--sx-neutral-600)] transition-transform',
                !generalOpen && '-rotate-90',
              )}
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </div>
        </button>

        {generalOpen ? (
          <div className="flex flex-col gap-3 border-t border-[var(--sx-neutral-100)] px-5 pb-5 pt-4">
            {value.criteria.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[var(--sx-neutral-300)] bg-white px-4 py-8 text-center text-sm text-[var(--sx-neutral-600)]">
                No criteria yet. Add them with Add New, or they will be generated when the job is created.
              </p>
            ) : null}
            {value.criteria.map((row) =>
              editing(row.id) ? (
                <PenaltyCriteriaForm
                  key={row.id}
                  tone="neutral"
                  row={row}
                  valueDraft={draftValueInput[row.id] ?? ''}
                  onValueDraftChange={(next) =>
                    setDraftValueInput((current) => ({ ...current, [row.id]: next }))
                  }
                  onCommitValue={(raw) => addGeneralValue(row.id, raw)}
                  onRemoveValue={(tag) => removeGeneralValue(row.id, tag)}
                  onChange={(patch) => updateCriteria(row.id, patch)}
                  onSave={() => saveGeneral(row)}
                  onRemove={() => setPendingDelete({ kind: 'general', row })}
                />
              ) : (
                <CriteriaRow
                  key={row.id}
                  row={row}
                  onChange={(patch) => updateCriteria(row.id, patch)}
                  onEdit={() => {
                    if (!row.tags?.length && row.value) updateCriteria(row.id, { tags: [row.value] })
                    setEditing(row.id, true)
                  }}
                  onRemove={() => setPendingDelete({ kind: 'general', row })}
                />
              ),
            )}
          </div>
        ) : null}
      </div>

      <div className="mt-4 overflow-hidden rounded-xl border border-[var(--sx-danger-200)] bg-[var(--sx-neutral-50)]">
        <div className="flex flex-wrap items-start justify-between gap-3 px-5 py-3.5">
          <button
            type="button"
            onClick={() => setPenaltyOpen((v) => !v)}
            className="flex min-w-0 flex-1 items-start gap-3 text-left"
          >
            <span className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-[var(--sx-danger-50)]">
              <AlertTriangle
                className="size-4 text-[var(--sx-danger-500)]"
                strokeWidth={2}
                aria-hidden="true"
              />
            </span>
            <span className="min-w-0">
              <span className="inline-flex flex-wrap items-center gap-2">
                <span className="text-[15px] font-bold text-[var(--sx-danger-500)]">
                  Penalty Criteria
                </span>
                {value.penaltyCriteria.length > 0 ? (
                  <span className="inline-flex size-5 items-center justify-center rounded-full bg-[var(--sx-danger-500)] text-[11px] font-bold text-white">
                    {value.penaltyCriteria.length}
                  </span>
                ) : null}
              </span>
              <span className="mt-0.5 block text-sm text-[var(--sx-neutral-600)]">
                Criteria that count against a candidate.
              </span>
            </span>
          </button>

          <div className="flex shrink-0 items-center gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={addPenalty}
              className="!h-9 !rounded-md !border-[var(--sx-danger-500)] !bg-white !px-3 !text-[var(--sx-danger-500)] hover:!bg-[var(--sx-danger-50)]"
            >
              <Plus className="size-4" strokeWidth={2} aria-hidden="true" />
              Add Penalty
            </Button>
            <button
              type="button"
              onClick={() => setPenaltyOpen((v) => !v)}
              aria-label={penaltyOpen ? 'Collapse penalty criteria' : 'Expand penalty criteria'}
              className="inline-flex size-8 items-center justify-center rounded-md text-[var(--sx-danger-500)] transition-colors hover:bg-[var(--sx-danger-50)]"
            >
              <ChevronDown
                className={cn(
                  'size-5 transition-transform',
                  !penaltyOpen && '-rotate-90',
                )}
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>

        {penaltyOpen ? (
          <div className="border-t border-[var(--sx-danger-200)] bg-white px-5 py-4">
            {value.penaltyCriteria.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[var(--sx-danger-200)] bg-white px-4 py-8 text-center">
                <p className="text-sm text-[var(--sx-neutral-600)]">
                  No penalty criteria yet — add one for anything that should
                  lower a candidate&apos;s score.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  onClick={addPenalty}
                  className="mt-4 !h-9 !border-[var(--sx-danger-500)] !text-[var(--sx-danger-500)] hover:!bg-[var(--sx-danger-50)]"
                >
                  <Plus className="size-4" aria-hidden="true" />
                  Add Penalty
                </Button>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {value.penaltyCriteria.map((row) => (
                  <PenaltyCriteriaForm
                    key={row.id}
                    row={row}
                    valueDraft={draftValueInput[row.id] ?? ''}
                    onValueDraftChange={(next) =>
                      setDraftValueInput((current) => ({
                        ...current,
                        [row.id]: next,
                      }))
                    }
                    onCommitValue={(raw) => addPenaltyValue(row.id, raw)}
                    onRemoveValue={(tag) => removePenaltyValue(row.id, tag)}
                    onChange={(patch) => updatePenalty(row.id, patch)}
                    onSave={() =>
                      toast.success(`“${row.label.trim() || 'Penalty'}” saved.`, {
                        title: 'Job Analyzer',
                      })
                    }
                    onRemove={() =>
                      setPendingDelete({ kind: 'penalty', row })
                    }
                  />
                ))}
              </div>
            )}
          </div>
        ) : null}
      </div>

      <ConfirmDeleteModal
        open={Boolean(pendingDelete)}
        title={
          pendingDelete?.kind === 'penalty'
            ? 'Delete Penalty Criteria'
            : 'Delete Criteria'
        }
        itemName={pendingDelete?.row.label}
        onClose={() => setPendingDelete(null)}
        onConfirm={() => {
          if (!pendingDelete) return
          removeCriteria(pendingDelete.kind, pendingDelete.row.id)
          setPendingDelete(null)
        }}
      />
    </div>
  )
}

function PenaltyCriteriaForm({
  tone = 'danger',
  row,
  valueDraft,
  onValueDraftChange,
  onCommitValue,
  onRemoveValue,
  onChange,
  onSave,
  onRemove,
}: {
  tone?: 'danger' | 'neutral'
  row: AnalyzerCriteria
  valueDraft: string
  onValueDraftChange: (value: string) => void
  onCommitValue: (raw: string) => void
  onRemoveValue: (tag: string) => void
  onChange: (patch: Partial<AnalyzerCriteria>) => void
  onSave: () => void
  onRemove: () => void
}) {
  function handleValueKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault()
      onCommitValue(valueDraft)
    }
  }

  return (
    <div
      className={cn(
        'rounded-xl border bg-white p-4 sm:p-5',
        tone === 'danger'
          ? 'border-[var(--sx-danger-200)] border-l-4 border-l-[var(--sx-danger-500)]'
          : 'border-[var(--sx-neutral-200)]',
      )}
    >
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:gap-5">
        <div className="min-w-0 flex-1 space-y-3">
          <FieldInput
            label="Criterion name"
            value={row.label}
            onChange={(e) => onChange({ label: e.target.value })}
            placeholder={tone === 'danger' ? 'Penalty Criterion' : 'New Criterion'}
            autoFocus={!row.label}
          />

          <div className="flex min-w-0 flex-col gap-1.5">
            <label className="text-xs font-medium text-[var(--sx-neutral-900)]">Value</label>
            <div
              className={cn(
                'flex min-h-11 flex-wrap items-center gap-1.5 rounded-md border border-[var(--sx-neutral-300)] bg-white px-2.5 py-1.5 focus-within:ring-2',
                tone === 'danger'
                  ? 'focus-within:border-[var(--sx-danger-500)] focus-within:ring-[var(--sx-danger-500)]/10'
                  : 'focus-within:border-[var(--sx-neutral-900)] focus-within:ring-[var(--sx-neutral-900)]/10',
              )}
            >
              {(row.tags ?? []).map((tag) => (
                <span
                  key={tag}
                  className={cn(
                    'inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium',
                    tone === 'danger'
                      ? 'bg-[var(--sx-danger-50)] text-[var(--sx-danger-500)]'
                      : 'bg-[var(--sx-neutral-100)] text-[var(--sx-neutral-900)]',
                  )}
                >
                  {tag}
                  <button
                    type="button"
                    aria-label={`Remove ${tag}`}
                    onClick={() => onRemoveValue(tag)}
                        className="inline-flex opacity-70 hover:opacity-100"
                  >
                    <X className="size-3" strokeWidth={2.25} aria-hidden="true" />
                  </button>
                </span>
              ))}
              <input
                type="text"
                value={valueDraft}
                onChange={(e) => onValueDraftChange(e.target.value)}
                onKeyDown={handleValueKeyDown}
                onBlur={() => {
                  if (valueDraft.trim()) onCommitValue(valueDraft)
                }}
                placeholder={
                  (row.tags?.length ?? 0) > 0
                    ? 'Add another value'
                    : tone === 'danger'
                      ? 'Add what to look for — e.g. “No work permit for the UK”'
                      : 'Criterion value'
                }
                className="min-w-[12rem] flex-1 border-0 bg-transparent py-1 text-sm text-[var(--sx-neutral-900)] outline-none placeholder:text-[var(--sx-neutral-600)]"
              />
            </div>
            <p className="text-xs text-[var(--sx-neutral-600)]">
              Press Enter or a comma to add each value
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-col gap-2 sm:flex-row sm:items-end sm:gap-4">
          <div className="w-full sm:w-[11rem]">
            <p className="mb-1 text-xs font-medium text-[var(--sx-neutral-900)]">Weight</p>
            <PercentSlider
              value={row.weight}
              onChange={(weight) => onChange({ weight })}
              tone={tone === 'danger' ? 'danger' : undefined}
              aria-label={`${row.label || 'New criterion'} weight`}
              className="max-w-none"
            />
          </div>

          <div className="flex items-center gap-2 pb-1">
            <Button
              type="button"
              onClick={onSave}
              className={cn(
                '!h-10 !rounded-full !px-5 text-sm font-semibold text-white',
                tone === 'danger'
                  ? '!bg-[var(--sx-danger-500)] hover:!bg-[var(--sx-danger-600)]'
                  : '!bg-[var(--sx-action)] hover:!bg-[var(--sx-action-hover)]',
              )}
            >
              <Check className="size-4" strokeWidth={2.25} aria-hidden="true" />
              Save
            </Button>
            <button
              type="button"
              aria-label={`Delete ${row.label || 'new criterion'}`}
              onClick={onRemove}
              className="inline-flex size-9 items-center justify-center rounded-full border border-[var(--sx-danger-200)] bg-white text-[var(--sx-danger-500)] transition-colors hover:bg-[var(--sx-danger-50)]"
            >
              <Trash2 className="size-4" strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function CriteriaInfoIcon({ content }: { content: string }) {
  return (
    <Tooltip content={content} side="top" align="start" maxWidth={288}>
      <button
        type="button"
        aria-label="More information"
        className="inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-[var(--sx-neutral-200)] text-[10px] font-bold leading-none text-[var(--sx-neutral-600)] outline-none transition-colors hover:bg-[var(--sx-neutral-300)] hover:text-[var(--sx-neutral-900)] focus-visible:ring-2 focus-visible:ring-[var(--sx-neutral-900)]/25"
      >
        <span aria-hidden="true" className="translate-y-px">
          i
        </span>
      </button>
    </Tooltip>
  )
}

function CriteriaRow({
  row,
  onChange,
  onEdit,
  onRemove,
}: {
  row: AnalyzerCriteria
  onChange: (patch: Partial<AnalyzerCriteria>) => void
  onEdit: () => void
  onRemove: () => void
}) {
  const tags =
    row.tags && row.tags.length > 0
      ? row.tags
      : row.id === 'jobTitle'
        ? jobTitleAnalyzerTags(row.value)
        : []

  return (
    <div className="rounded-xl border border-[var(--sx-neutral-200)] bg-white px-4 py-4 sm:px-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between lg:gap-6">
        <div className="min-w-0 flex-1">
          <SegmentedToggle
            aria-label={`${row.label} source`}
            value={row.source}
            options={[
              { value: 'old', label: 'Keep Existing' },
              { value: 'new', label: 'Accept New' },
            ]}
            onChange={(source) => onChange({ source })}
          />

          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <span className="text-[13px] font-semibold text-[var(--sx-neutral-600)]">
              {row.label}
            </span>
            <CriteriaInfoIcon
              content={
                row.info ??
                `Additional information about ${row.label.toLowerCase()}.`
              }
            />
            {row.badge ? (
              <span className="inline-flex items-center rounded-full bg-[var(--sx-neutral-900)] px-2 py-0.5 text-[10px] font-semibold leading-none text-white">
                {row.badge}
              </span>
            ) : null}
          </div>
        </div>

        <div className="flex shrink-0 items-start gap-3 sm:gap-4">
          <div className="w-full min-w-[9rem] sm:w-[12rem] lg:w-[13.5rem]">
            <PercentSlider
              value={row.weight}
              onChange={(weight) => onChange({ weight })}
              aria-label={`${row.label} weight`}
              className="max-w-none"
            />
          </div>
          <div className="flex shrink-0 items-center gap-2 pt-5">
            <button
              type="button"
              aria-label={`Edit ${row.label}`}
              onClick={onEdit}
              className="inline-flex size-9 items-center justify-center rounded-full bg-[var(--sx-neutral-100)] text-[var(--sx-neutral-900)] transition-colors hover:bg-[var(--sx-neutral-200)]"
            >
              <Pencil className="size-4" strokeWidth={1.75} aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label={`Delete ${row.label}`}
              onClick={onRemove}
              className="inline-flex size-9 items-center justify-center rounded-full bg-[var(--sx-danger-50)] text-[var(--sx-danger-500)] transition-colors hover:bg-[var(--sx-danger-50)]"
            >
              <Trash2 className="size-4" strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {tags.length > 0 ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {tags.map((tag) => (
            <span
              key={tag}
              className="inline-flex rounded-md bg-[var(--sx-neutral-100)] px-2.5 py-1.5 text-xs font-medium text-[var(--sx-neutral-700)]"
            >
              {tag}
            </span>
          ))}
        </div>
      ) : (
        <p className="mt-3 text-sm leading-snug text-[var(--sx-neutral-900)]">
          {row.value || '—'}
        </p>
      )}
    </div>
  )
}
