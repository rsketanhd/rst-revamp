import {
  AlertTriangle,
  Check,
  ChevronDown,
  Info,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react'
import { useState, type KeyboardEvent, type ReactNode } from 'react'
import {
  Button,
  ConfirmDeleteModal,
  PercentSlider,
  SegmentedToggle,
  Tooltip,
  toast,
} from '../../ui'
import { FieldInput } from './StepChrome'
import { fieldLabelClass, fieldWrapperBase } from '../../ui/fieldStyles'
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
      toast.error('Enter a name for the criterion', { title: 'Criterion not saved' })
      return
    }
    if (!(row.tags?.length || row.value.trim() || draft)) {
      toast.error('Add at least one value to look for', { title: 'Criterion not saved' })
      return
    }
    setEditing(row.id, false)
    toast.success(`“${row.label.trim()}” saved`)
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
          <h2 className="text-xl font-semibold leading-7 text-[var(--sx-neutral-900)]">
            Job Analyzer
          </h2>
          <p className="mt-1 text-sm leading-5 text-[var(--sx-text-secondary)]">
            The criteria SniperAI scores candidates against, with market benchmarks. You decide the weights.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="outline" size="sm" onClick={addCriteria}>
            <Plus className="size-5" strokeWidth={2} aria-hidden="true" />
            Add criterion
          </Button>
        </div>
      </div>

      <CriteriaWeightWarning
        criteria={value.criteria}
        onBalance={(criteria) => onChange({ criteria })}
      />

      <div className="rounded-2xl border border-[var(--sx-border)] bg-[var(--sx-bg-surface)]">
        <button
          type="button"
          onClick={() => setGeneralOpen((v) => !v)}
          aria-expanded={generalOpen}
          className="flex w-full items-center justify-between gap-3 rounded-2xl px-4 py-4 text-left focus-visible:outline-none focus-visible:shadow-[var(--sx-focus-ring)] sm:px-6"
        >
          <span className="text-base font-semibold leading-6 text-[var(--sx-neutral-900)]">
            General criteria
          </span>
          <div className="flex items-center gap-2">
            <CriteriaWeightPill criteria={value.criteria} />
            <ChevronDown
              className={cn(
                'size-5 text-[var(--sx-neutral-900)] transition-transform duration-200',
                generalOpen && 'rotate-180',
              )}
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </div>
        </button>

        {generalOpen ? (
          <div className="flex flex-col gap-3 border-t border-[var(--sx-border)] px-4 pb-4 pt-4 sm:px-6 sm:pb-6">
            {value.criteria.length === 0 ? (
              <div className="rounded-2xl border border-[var(--sx-border)] bg-white px-4 py-8 text-center">
                <p className="text-base font-semibold leading-6 text-[var(--sx-neutral-900)]">No criteria yet</p>
                <p className="mt-1 text-sm leading-5 text-[var(--sx-text-secondary)]">
                  Add one with Add criterion, or SniperAI suggests them when the job is created.
                </p>
              </div>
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

      <div className="mt-4 overflow-hidden rounded-2xl border border-[var(--sx-border)] bg-[var(--sx-bg-surface)]">
        <div className="flex flex-wrap items-start justify-between gap-3 px-4 py-4 sm:px-6">
          <button
            type="button"
            onClick={() => setPenaltyOpen((v) => !v)}
            aria-expanded={penaltyOpen}
            className="flex min-w-0 flex-1 items-start gap-3 rounded-lg text-left focus-visible:outline-none focus-visible:shadow-[var(--sx-focus-ring)]"
          >
            <span className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-[var(--sx-warning-50)]">
              <AlertTriangle
                className="size-4 text-[var(--sx-warning-600)]"
                strokeWidth={2}
                aria-hidden="true"
              />
            </span>
            <span className="min-w-0">
              <span className="inline-flex flex-wrap items-center gap-2">
                <span className="text-base font-semibold leading-6 text-[var(--sx-neutral-900)]">
                  Penalty criteria
                </span>
                {value.penaltyCriteria.length > 0 ? (
                  <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--sx-sand)] px-1.5 text-xs font-medium text-[var(--sx-neutral-900)]">
                    {value.penaltyCriteria.length}
                  </span>
                ) : null}
              </span>
              <span className="mt-0.5 block text-sm leading-5 text-[var(--sx-text-secondary)]">
                Criteria that lower a candidate’s match score.
              </span>
            </span>
          </button>

          <div className="flex shrink-0 items-center gap-2">
            <Button type="button" variant="outline" size="sm" onClick={addPenalty}>
              <Plus className="size-5" strokeWidth={2} aria-hidden="true" />
              Add penalty
            </Button>
            <button
              type="button"
              onClick={() => setPenaltyOpen((v) => !v)}
              aria-label={penaltyOpen ? 'Collapse penalty criteria' : 'Expand penalty criteria'}
              className="inline-flex size-9 items-center justify-center rounded-lg text-[var(--sx-neutral-900)] transition-colors hover:bg-[var(--sx-bg-hover)] focus-visible:outline-none focus-visible:shadow-[var(--sx-focus-ring)]"
            >
              <ChevronDown
                className={cn(
                  'size-5 transition-transform duration-200',
                  penaltyOpen && 'rotate-180',
                )}
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>

        {penaltyOpen ? (
          <div className="border-t border-[var(--sx-border)] px-4 py-4 sm:px-6 sm:pb-6">
            {value.penaltyCriteria.length === 0 ? (
              <div className="rounded-2xl border border-[var(--sx-border)] bg-white px-4 py-8 text-center">
                <p className="text-base font-semibold leading-6 text-[var(--sx-neutral-900)]">No penalty criteria yet</p>
                <p className="mt-1 text-sm leading-5 text-[var(--sx-text-secondary)]">
                  Add one for anything that should lower a candidate’s match score.
                </p>
                <Button type="button" variant="outline" size="sm" onClick={addPenalty} className="mt-4">
                  <Plus className="size-5" strokeWidth={2} aria-hidden="true" />
                  Add penalty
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
                      toast.success(`“${row.label.trim() || 'Penalty'}” saved`)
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
            ? 'Delete this penalty?'
            : 'Delete this criterion?'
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
        'rounded-2xl border border-[var(--sx-border)] bg-white p-4 sm:p-6',
        tone === 'danger' && 'border-l-4 border-l-[var(--sx-warning-500)]',
      )}
    >
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:gap-5">
        <div className="min-w-0 flex-1 space-y-3">
          <FieldInput
            label="Criterion name"
            value={row.label}
            onChange={(e) => onChange({ label: e.target.value })}
            placeholder={tone === 'danger' ? 'For example Work permit' : 'For example Leadership'}
            autoFocus={!row.label}
          />

          <div className="flex min-w-0 flex-col gap-2">
            <label className={fieldLabelClass}>Values</label>
            <div className={cn('flex min-h-11 flex-wrap items-center gap-1.5 px-3 py-1.5', fieldWrapperBase)}>
              {(row.tags ?? []).map((tag) => (
                <span
                  key={tag}
                  className={cn(
                    'inline-flex h-7 items-center gap-1 rounded-full bg-[var(--sx-blush)] pl-3 pr-1 text-sm font-medium text-[var(--sx-neutral-900)]',
                  )}
                >
                  {tag}
                  <button
                    type="button"
                    aria-label={`Remove ${tag}`}
                    onClick={() => onRemoveValue(tag)}
                    className="inline-flex size-5 items-center justify-center rounded-full hover:bg-[var(--sx-neutral-900)]/10"
                  >
                    <X className="size-3.5" strokeWidth={2.5} aria-hidden="true" />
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
                      ? 'For example: No work permit for the UK'
                      : 'Add a value'
                }
                className="min-w-[12rem] flex-1 border-0 bg-transparent py-1 text-base text-[var(--sx-neutral-900)] outline-none placeholder:text-[var(--sx-text-placeholder)]"
              />
            </div>
            <p className="text-sm leading-5 text-[var(--sx-text-secondary)]">
              Press Enter or a comma after each value
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-col gap-2 sm:flex-row sm:items-end sm:gap-4">
          <div className="w-full sm:w-[11rem]">
            <p className={cn('mb-2', fieldLabelClass)}>Weight</p>
            <PercentSlider
              value={row.weight}
              onChange={(weight) => onChange({ weight })}
              aria-label={`${row.label || 'New criterion'} weight`}
              className="max-w-none"
            />
          </div>

          <div className="flex items-center gap-2 pb-1">
            {/* Second button (black): the page keeps one orange button */}
            <Button type="button" variant="secondary" size="sm" onClick={onSave}>
              <Check className="size-5" strokeWidth={2} aria-hidden="true" />
              Save
            </Button>
            <IconAction label={`Delete ${row.label || 'new criterion'}`} onClick={onRemove}>
              <Trash2 className="size-5" strokeWidth={2} aria-hidden="true" />
            </IconAction>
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
        className="inline-flex size-6 shrink-0 items-center justify-center rounded-md text-[var(--sx-text-secondary)] outline-none transition-colors hover:text-[var(--sx-neutral-900)] focus-visible:shadow-[var(--sx-focus-ring)]"
      >
        <Info className="size-4" strokeWidth={2} aria-hidden="true" />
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
    <div className="rounded-2xl border border-[var(--sx-border)] bg-white p-4 sm:px-6">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between lg:gap-6">
        <div className="min-w-0 flex-1">
          <SegmentedToggle
            aria-label={`${row.label} source`}
            value={row.source}
            options={[
              { value: 'old', label: 'Keep existing' },
              { value: 'new', label: 'Accept new' },
            ]}
            onChange={(source) => onChange({ source })}
          />

          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <span className="text-sm font-semibold leading-5 text-[var(--sx-neutral-900)]">
              {row.label}
            </span>
            <CriteriaInfoIcon
              content={
                row.info ??
                `Additional information about ${row.label.toLowerCase()}.`
              }
            />
            {row.badge ? (
              <span className="inline-flex items-center rounded-md bg-[var(--sx-sand)] px-2 py-0.5 text-xs font-medium text-[var(--sx-neutral-900)]">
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
            <IconAction label={`Edit ${row.label}`} onClick={onEdit}>
              <Pencil className="size-5" strokeWidth={2} aria-hidden="true" />
            </IconAction>
            <IconAction label={`Delete ${row.label}`} onClick={onRemove}>
              <Trash2 className="size-5" strokeWidth={2} aria-hidden="true" />
            </IconAction>
          </div>
        </div>
      </div>

      {tags.length > 0 ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {tags.map((tag) => (
            <span
              key={tag}
              className="inline-flex h-8 items-center rounded-full border border-[var(--sx-border-control)] bg-white px-3 text-sm font-medium text-[var(--sx-neutral-900)]"
            >
              {tag}
            </span>
          ))}
        </div>
      ) : (
        <p className="mt-3 text-base leading-6 text-[var(--sx-neutral-900)]">
          {row.value || '–'}
        </p>
      )}
    </div>
  )
}

/** Outline icon button, 40 wide, with a tooltip (style guide: icon buttons always have one) */
function IconAction({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <Tooltip content={label} side="top">
      <button
        type="button"
        aria-label={label}
        onClick={onClick}
        className="inline-flex size-10 items-center justify-center rounded-lg border border-[var(--sx-border-control)] bg-white text-[var(--sx-neutral-900)] transition-colors hover:border-[var(--sx-neutral-900)] hover:bg-[var(--sx-bg-surface)] focus-visible:outline-none focus-visible:shadow-[var(--sx-focus-ring)]"
      >
        {children}
      </button>
    </Tooltip>
  )
}
