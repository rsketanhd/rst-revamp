import { useMemo, useState } from 'react'
import { X } from 'lucide-react'
import { cn } from '../../lib/cn'
import {
  COMPARISON_WEIGHT_NOTE,
  CONDITION_FIELDS,
  CONDITION_THRESHOLDS,
  DEFAULT_CONDITION_THRESHOLD,
  MATCH_AREAS,
  MAX_COMPARE,
  conditionValue,
  overallScore,
  scoreBand,
  type ComparisonCandidate,
  type ConditionFieldId,
  type ScoreBand,
} from '../../data/candidateComparison'
import { Button, SegmentedControl, Select, SidePanel, toast } from '../ui'

export type CompareCandidatesPanelProps = {
  open: boolean
  onClose: () => void
  /** The job being compared for */
  job: {
    code: string
    title: string
    department?: string
    location?: string
    client?: string
  }
  /** The selected applicants (2–5) */
  candidates: ComparisonCandidate[]
  /** Every applicant for the job, so more can be added while under the max */
  pool: ComparisonCandidate[]
}

type MatchMode = 'all' | 'any'

type MatchCondition = { field: ConditionFieldId; min: number }

const MATCH_MODE_OPTIONS: Array<{ value: MatchMode; label: string }> = [
  { value: 'all', label: 'All conditions (AND)' },
  { value: 'any', label: 'Any condition (OR)' },
]

const MATCH_MODE_HELP: Record<MatchMode, string> = {
  all: 'Shows applications that meet every condition.',
  any: 'Shows applications that meet at least one condition.',
}

const THRESHOLD_OPTIONS = CONDITION_THRESHOLDS.map((n) => ({
  value: String(n),
  label: `at least ${n}`,
}))

/** Starts with the four resume match areas at the default threshold. */
const DEFAULT_CONDITIONS: MatchCondition[] = MATCH_AREAS.map((area) => ({
  field: area.id,
  min: DEFAULT_CONDITION_THRESHOLD,
}))

const fieldLabel = (id: ConditionFieldId) =>
  CONDITION_FIELDS.find((f) => f.id === id)?.label ?? id

/** Theme colours per score band (same palette as skill bars elsewhere). */
const BAND_TEXT: Record<ScoreBand, string> = {
  strong: 'text-[#1F8F57]',
  moderate: 'text-[#B56A00]',
  weak: 'text-[#C44B7A]',
}
const BAND_BAR: Record<ScoreBand, string> = {
  strong: 'bg-[#22C55E]',
  moderate: 'bg-[#F59E0B]',
  weak: 'bg-[#E11D48]',
}

type ScoredCandidate = ComparisonCandidate & { overall: number }

type RowId = 'overall' | ConditionFieldId

/** Table rows: overall score, then only the applied Match conditions. */
function buildRows(conditions: MatchCondition[]): Array<{ id: RowId; label: string }> {
  return [
    { id: 'overall', label: 'Overall score' },
    ...conditions.map((c) => ({ id: c.field, label: fieldLabel(c.field) })),
  ]
}

type AppliedMatch = { mode: MatchMode; conditions: MatchCondition[] }

const DEFAULT_APPLIED: AppliedMatch = {
  mode: 'all',
  conditions: DEFAULT_CONDITIONS,
}

function sameMatch(a: AppliedMatch, b: AppliedMatch) {
  return (
    a.mode === b.mode &&
    a.conditions.length === b.conditions.length &&
    a.conditions.every(
      (c, i) => c.field === b.conditions[i]?.field && c.min === b.conditions[i]?.min,
    )
  )
}

function rowScore(candidate: ScoredCandidate, rowId: RowId) {
  return rowId === 'overall' ? candidate.overall : conditionValue(candidate, rowId)
}

/**
 * Side-by-side comparison of applicants for a job: narrow the pool, pick up
 * to five people, and read the scores and a plain-language summary.
 */
export function CompareCandidatesPanel({
  open,
  onClose,
  job,
  candidates,
  pool,
}: CompareCandidatesPanelProps) {
  // Draft = what the Match section shows; applied = what the comparison uses
  const [matchMode, setMatchMode] = useState<MatchMode>('all')
  const [conditions, setConditions] =
    useState<MatchCondition[]>(DEFAULT_CONDITIONS)
  const [applied, setApplied] = useState<AppliedMatch>(DEFAULT_APPLIED)
  const hasUnapplied = !sameMatch({ mode: matchMode, conditions }, applied)
  /** The compare list: starts with the table selection, then edited here */
  const [list, setList] = useState<ComparisonCandidate[]>(candidates)

  const scored = useMemo<ScoredCandidate[]>(
    () =>
      list
        .map((c) => ({ ...c, overall: overallScore(c) }))
        .sort((a, b) => b.overall - a.overall),
    [list],
  )
  const inListIds = new Set(scored.map((c) => c.id))
  const activeCount = scored.length
  const canAddMore = activeCount < MAX_COMPARE

  // Every applicant for this job, best overall first; ones already on the
  // list stay visible (marked) so picking them explains why nothing happens
  const addOptions = useMemo(
    () =>
      pool
        .map((c) => ({ c, overall: overallScore(c) }))
        .sort((a, b) => b.overall - a.overall)
        .map(({ c, overall }) => ({
          value: c.id,
          label: `${c.name} · ${overall}${inListIds.has(c.id) ? ' (in compare list)' : ''}`,
        })),
    // inListIds is derived from scored
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [pool, scored],
  )

  function addCandidate(id: string) {
    const candidate = pool.find((c) => c.id === id)
    if (!candidate) return
    if (inListIds.has(id)) {
      toast.error(`${candidate.name} is already selected for compare.`, {
        title: 'Compare',
      })
      return
    }
    if (!canAddMore) {
      toast.error(
        `Compare list is full. Remove a candidate to add ${candidate.name}.`,
        { title: 'Compare' },
      )
      return
    }
    setList((prev) => [...prev, candidate])
  }

  function removeCandidate(id: string) {
    setList((prev) => prev.filter((c) => c.id !== id))
  }

  const rows = useMemo(() => buildRows(applied.conditions), [applied])

  // Sort by any applied criterion; falls back to overall when that
  // criterion is no longer applied
  const [sortBy, setSortBy] = useState<RowId>('overall')
  const activeSort: RowId = rows.some((r) => r.id === sortBy) ? sortBy : 'overall'
  const activeSortLabel = rows.find((r) => r.id === activeSort)?.label ?? ''
  /** The sorted-on criterion moves to the top of the table */
  const tableRows = [
    ...rows.filter((r) => r.id === activeSort),
    ...rows.filter((r) => r.id !== activeSort),
  ]
  const sorted = useMemo(
    () =>
      [...scored].sort(
        (a, b) =>
          rowScore(b, activeSort) - rowScore(a, activeSort) ||
          b.overall - a.overall,
      ),
    [scored, activeSort],
  )

  const matching = useMemo(
    () =>
      sorted.filter((c) => {
        if (applied.conditions.length === 0) return true
        const met = applied.conditions.map(
          (cond) => conditionValue(c, cond.field) >= cond.min,
        )
        return applied.mode === 'all' ? met.every(Boolean) : met.some(Boolean)
      }),
    [sorted, applied],
  )

  const unusedFields = CONDITION_FIELDS.filter(
    (f) => !conditions.some((c) => c.field === f.id),
  )

  function updateCondition(field: ConditionFieldId, min: number) {
    setConditions((prev) =>
      prev.map((c) => (c.field === field ? { ...c, min } : c)),
    )
  }

  function removeCondition(field: ConditionFieldId) {
    setConditions((prev) => prev.filter((c) => c.field !== field))
  }

  function addCondition(field: ConditionFieldId) {
    setConditions((prev) => [
      ...prev,
      { field, min: DEFAULT_CONDITION_THRESHOLD },
    ])
  }

  // Everyone on the list who meets the applied conditions is compared
  const compared = matching
  const matchingIds = new Set(matching.map((c) => c.id))

  function applyMatch() {
    setApplied({ mode: matchMode, conditions })
  }

  function clearAllConditions() {
    setMatchMode('all')
    setConditions([])
    setApplied({ mode: 'all', conditions: [] })
  }

  function resetFilters() {
    setMatchMode('all')
    setConditions(DEFAULT_CONDITIONS)
    setApplied(DEFAULT_APPLIED)
    setList(candidates)
    setSortBy('overall')
  }

  return (
    <SidePanel
      open={open}
      onClose={onClose}
      title="Compare Candidates"
      widthClassName="w-full max-w-[76rem]"
      bodyClassName="space-y-5"
      footerClassName="justify-between"
      footer={
        <>
          <Button type="button" variant="outline" onClick={resetFilters}>
            Reset
          </Button>
          <Button type="button" onClick={onClose}>
            Done
          </Button>
        </>
      }
    >
      {/* Job + how the overall score is built */}
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#8B8B9E]">
            {['Job Requisition ' + job.code, job.department, job.location, job.client]
              .filter(Boolean)
              .join(' · ')}
          </p>
          <h2 className="mt-1 text-xl font-bold text-[#2D2061]">{job.title}</h2>
        </div>
        <p className="max-w-md text-[12px] leading-relaxed text-[#6B6B80] sm:text-right">
          Overall score out of 100 = {COMPARISON_WEIGHT_NOTE}
        </p>
      </header>

      {/* Match conditions */}
      <section className="rounded-xl border border-[#E8E6F0] bg-[#F8FAFC] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <h3 className="text-base font-bold text-[#2D2061]">Match</h3>
            <SegmentedControl
              aria-label="Match conditions"
              value={matchMode}
              options={MATCH_MODE_OPTIONS}
              onChange={setMatchMode}
            />
          </div>
          <p className="text-[13px] text-[#6B6B80]">
            {matching.length} of {scored.length} candidates match
          </p>
        </div>
        <p className="mt-2 text-[12px] leading-relaxed text-[#8B8B9E]">
          {MATCH_MODE_HELP[matchMode]} AND / OR only decide which applications
          show — not the score. Only the applied conditions appear in the
          comparison.
        </p>

        <ul className="mt-3 space-y-2">
          {conditions.map((cond) => (
            <li
              key={cond.field}
              className="flex items-center gap-3 rounded-lg border border-[#E8E6F0] bg-[#F7F5FF] py-2 pl-4 pr-2"
            >
              <span className="min-w-0 flex-1 truncate text-sm font-medium text-[#1F1D4F]">
                {fieldLabel(cond.field)}
              </span>
              <div className="w-36 shrink-0">
                <Select
                  aria-label={`${fieldLabel(cond.field)} minimum`}
                  value={String(cond.min)}
                  options={THRESHOLD_OPTIONS}
                  onChange={(e) => updateCondition(cond.field, Number(e.target.value))}
                  className="!h-9 text-[13px]"
                />
              </div>
              <button
                type="button"
                aria-label={`Remove ${fieldLabel(cond.field)} condition`}
                onClick={() => removeCondition(cond.field)}
                className="grid size-8 shrink-0 place-items-center rounded-md text-[#8B8B9E] transition-colors hover:bg-white hover:text-[#2D2061]"
              >
                <X className="size-4" strokeWidth={1.75} />
              </button>
            </li>
          ))}
        </ul>

        {conditions.length === 0 ? (
          <p className="mt-3 rounded-lg border border-dashed border-[#E0DDEA] bg-white px-4 py-4 text-center text-[13px] text-[#8B8B9E]">
            No conditions. Add one to choose what to compare on.
          </p>
        ) : null}

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          {unusedFields.length > 0 ? (
            <div className="w-full max-w-xs">
              <Select
                aria-label="Add a condition"
                value=""
                placeholder="+ Add a condition…"
                options={unusedFields.map((f) => ({ value: f.id, label: f.label }))}
                onChange={(e) => {
                  if (e.target.value) addCondition(e.target.value as ConditionFieldId)
                }}
                className="!h-10 text-[13px] !text-[#2D2061]"
              />
            </div>
          ) : (
            <span />
          )}
          <div className="flex items-center gap-2">
            {hasUnapplied ? (
              <span className="text-[12px] font-medium text-[#B56A00]">
                Changes not applied
              </span>
            ) : null}
            <Button
              type="button"
              variant="outline"
              onClick={clearAllConditions}
              disabled={conditions.length === 0 && applied.conditions.length === 0}
              className="!h-10"
            >
              Clear All
            </Button>
            <Button
              type="button"
              onClick={applyMatch}
              disabled={!hasUnapplied}
              className="!h-10"
            >
              Apply Now
            </Button>
          </div>
        </div>
      </section>

      {/* Who to compare + table */}
      <section className="rounded-xl border border-[#E8E6F0] bg-[#F8FAFC] p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-base font-bold text-[#2D2061]">Who to compare</h3>
            {canAddMore ? (
              <p className="mt-1 text-[12px] text-[#6B6B80]">
                You can compare up to {MAX_COMPARE} candidates ·{' '}
                <span className="font-semibold text-[#2D2061]">
                  {activeCount}/{MAX_COMPARE} selected
                </span>
              </p>
            ) : (
              <span className="mt-1.5 inline-flex items-center gap-1.5 rounded-full border border-[#FDE3A7] bg-[#FFF8E8] px-3 py-1 text-[12px] font-semibold text-[#B45309]">
                <span aria-hidden className="size-1.5 rounded-full bg-current" />
                Compare list is full ({MAX_COMPARE}/{MAX_COMPARE}). Remove someone to add another.
              </span>
            )}
          </div>
        </div>

        {/* Candidate chips on the left, add-a-candidate on the right */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          {scored.length === 0 ? (
            <p className="min-w-0 flex-1 rounded-lg border border-dashed border-[#E0DDEA] bg-white px-4 py-2.5 text-center text-sm text-[#8B8B9E]">
              No candidates in the compare list. Add someone from the list.
            </p>
          ) : (
            <ul className="flex min-w-0 flex-1 flex-wrap gap-2">
            {sorted.map((c) => {
              const matches = matchingIds.has(c.id)
              return (
                <li
                  key={c.id}
                  className={cn(
                    'inline-flex items-center gap-2 rounded-lg border py-1.5 pl-3.5 pr-1.5 text-sm font-semibold',
                    matches
                      ? 'border-[#2D2061] bg-[#EFEBFB] text-[#2D2061]'
                      : 'border-dashed border-[#D5D2E2] bg-white text-[#8B8B9E]',
                  )}
                  title={matches ? undefined : 'Does not meet the applied Match conditions'}
                >
                  {c.name}
                  <span
                    className={cn(
                      'tabular-nums',
                      matches ? BAND_TEXT[scoreBand(c.overall)] : undefined,
                    )}
                  >
                    {c.overall}
                  </span>
                  {!matches ? (
                    <span className="text-[11px] font-medium">· No match</span>
                  ) : null}
                  <button
                    type="button"
                    aria-label={`Remove ${c.name} from compare`}
                    onClick={() => removeCandidate(c.id)}
                    className="grid size-6 place-items-center rounded-md text-current opacity-70 transition hover:bg-white hover:opacity-100"
                  >
                    <X className="size-3.5" strokeWidth={2} />
                  </button>
                </li>
              )
            })}
          </ul>
          )}

          {addOptions.length > 0 ? (
            <div className="w-full shrink-0 sm:w-72">
              <Select
                aria-label="Add a candidate to compare"
                value=""
                placeholder={
                  canAddMore
                    ? '+ Add a candidate…'
                    : 'List full — remove someone to add'
                }
                options={addOptions}
                disabled={!canAddMore}
                onChange={(e) => {
                  if (e.target.value) addCandidate(e.target.value)
                }}
                className="!h-10 text-[13px] !text-[#2D2061] disabled:cursor-not-allowed disabled:bg-[#F4F3F8]"
              />
            </div>
          ) : null}
        </div>

        {scored.length > 0 && matching.length === 0 ? (
          <p className="mt-4 rounded-lg border border-dashed border-[#E0DDEA] bg-white px-4 py-6 text-center text-sm text-[#8B8B9E]">
            No one on the list meets the applied Match conditions.
          </p>
        ) : null}

        {compared.length > 0 ? (
          <div className="mt-5 overflow-hidden rounded-xl border border-[#E8E6F0] bg-white">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8E6F0] px-4 py-3">
              <p className="text-[13px] font-semibold text-[#2D2061]">
                Criteria comparison
                <span className="ml-2 font-normal text-[#8B8B9E]">
                  · sorted by {activeSortLabel.toLowerCase()}, highest first
                </span>
              </p>
              <label className="flex shrink-0 items-center gap-2 text-[12px] font-medium text-[#6B6B80]">
                Sort by
                <div className="w-56">
                  <Select
                    aria-label="Sort candidates by"
                    value={activeSort}
                    options={rows.map((r) => ({ value: r.id, label: r.label }))}
                    onChange={(e) => setSortBy(e.target.value as RowId)}
                    className="!h-9 text-[13px] !text-[#2D2061]"
                  />
                </div>
              </label>
            </div>
            <div className="overflow-x-auto">
            {/* Fixed layout: criteria column is set, candidates share the rest equally */}
            <table
              className="w-full table-fixed border-collapse text-left"
              style={{ minWidth: `${11 + compared.length * 9}rem` }}
            >
              <colgroup>
                <col className="w-44" />
                {compared.map((c) => (
                  <col key={c.id} style={{ width: `${100 / compared.length}%` }} />
                ))}
              </colgroup>
              <thead>
                <tr className="border-b border-[#E8E6F0]">
                  <th
                    scope="col"
                    className="px-4 py-3 align-bottom text-[11px] font-semibold uppercase tracking-[0.08em] text-[#8B8B9E]"
                  >
                    Criteria
                  </th>
                  {compared.map((c, index) => (
                    <th key={c.id} scope="col" className="px-3 py-3 align-bottom">
                      <p className="truncate text-sm font-bold text-[#1F1D4F]" title={c.name}>{c.name}</p>
                      <p className="text-[12px] font-normal text-[#8B8B9E]">
                        {c.stage}
                      </p>
                      {index === 0 && compared.length > 1 ? (
                        <p className="truncate text-[12px] font-semibold text-[#1F8F57]">
                          {activeSort === 'overall'
                            ? 'Top match'
                            : `Highest ${activeSortLabel}`}
                        </p>
                      ) : null}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {tableRows.map((row) => {
                  const isSortRow = row.id === activeSort
                  const best = Math.max(...compared.map((c) => rowScore(c, row.id)))
                  return (
                    <tr
                      key={row.id}
                      className={cn(
                        'border-b border-[#F0EEF5] last:border-b-0',
                        isSortRow && 'bg-[#F7F5FF]',
                      )}
                    >
                      <th
                        scope="row"
                        className={cn(
                          'px-4 py-2 text-[13px] font-semibold',
                          isSortRow ? 'text-[#2D2061]' : 'text-[#4B4A66]',
                        )}
                      >
                        {row.label}
                        {isSortRow ? (
                          <span className="mt-0.5 block text-[11px] font-medium text-[#8B8B9E]">
                            Sorted by
                          </span>
                        ) : null}
                      </th>
                      {compared.map((c) => {
                        const score = rowScore(c, row.id)
                        return (
                          <td key={c.id} className="px-1.5 py-1.5">
                            <ScoreCell
                              score={score}
                              isBest={compared.length > 1 && score === best}
                            />
                          </td>
                        )
                      })}
                    </tr>
                  )
                })}
              </tbody>
            </table>
            </div>
          </div>
        ) : null}

        <p className="mt-3 text-[12px] text-[#8B8B9E]">
          Green highlight = best score in that row. 80+ strong · 65–79 moderate
          · under 65 weak.
        </p>
      </section>

    </SidePanel>
  )
}

function ScoreCell({ score, isBest }: { score: number; isBest: boolean }) {
  const band = scoreBand(score)
  return (
    <div
      className={cn(
        'rounded-lg px-3 py-2',
        isBest && 'bg-[#E8F8EF] ring-1 ring-inset ring-[#BFE8D0]',
      )}
    >
      <div className="flex items-baseline justify-between gap-2">
        <span className={cn('text-lg font-bold tabular-nums', BAND_TEXT[band])}>
          {score}
        </span>
        {isBest ? (
          <span className="text-[11px] font-semibold text-[#1F8F57]">Best</span>
        ) : null}
      </div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#EDEAF6]">
        <div
          className={cn('h-full rounded-full', BAND_BAR[band])}
          style={{ width: `${score}%` }}
        />
      </div>
    </div>
  )
}
