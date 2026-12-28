import { useEffect, useState, type ReactNode } from 'react'
import { CalendarDays } from 'lucide-react'
import { Button, SearchSelect, SidePanel } from '../ui'
import { cn } from '../../lib/cn'
import {
  OFFER_STATUS_META,
  OFFER_STATUS_OPTIONS,
  countOffersFilters,
  emptyOffersFilters,
  type OfferStatus,
  type OffersFilters,
} from '../../data/offers'

export type OffersFiltersPanelProps = {
  open: boolean
  onClose: () => void
  value: OffersFilters
  jobOptions: string[]
  onApply: (values: OffersFilters) => void
}

/**
 * Offers "Filter By" side panel — Status, Job, Joining Date.
 */
export function OffersFiltersPanel({
  open,
  onClose,
  value,
  jobOptions,
  onApply,
}: OffersFiltersPanelProps) {
  const [draft, setDraft] = useState<OffersFilters>(value)

  useEffect(() => {
    if (!open) return
    setDraft(value)
  }, [open, value])

  function updateField<K extends keyof OffersFilters>(
    key: K,
    next: OffersFilters[K],
  ) {
    setDraft((current) => ({ ...current, [key]: next }))
  }

  function handleCancel() {
    setDraft(value)
    onClose()
  }

  function handleClearFilters() {
    setDraft(emptyOffersFilters)
  }

  function handleApply() {
    onApply(draft)
    onClose()
  }

  const hasDraftFilters = countOffersFilters(draft) > 0
  const statusOptions = OFFER_STATUS_OPTIONS.map((status) => ({
    value: status,
    label: OFFER_STATUS_META[status].label,
  }))

  return (
    <SidePanel
      open={open}
      onClose={onClose}
      title="Filter By"
      widthClassName="w-full max-w-[28rem]"
      footerClassName="justify-between"
      footer={
        <>
          <button
            type="button"
            onClick={handleClearFilters}
            disabled={!hasDraftFilters}
            className="inline-flex h-10 min-w-[5.5rem] items-center justify-center rounded-md px-3 text-sm font-medium text-[var(--sx-neutral-900)] transition-colors hover:bg-[var(--sx-neutral-50)] disabled:cursor-not-allowed disabled:text-[var(--sx-neutral-400)] disabled:hover:bg-transparent"
          >
            Clear filters
          </button>
          <div className="flex gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              className="!h-10 !min-w-[5.5rem] !rounded-md border-[var(--sx-neutral-300)] bg-white px-4 text-sm font-medium text-[var(--sx-neutral-900)] hover:bg-[var(--sx-neutral-50)]"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleApply}
              className="!h-10 !min-w-[6.5rem] !rounded-md bg-[var(--sx-action)] px-4 text-sm font-semibold text-white hover:bg-[var(--sx-action-hover)]"
            >
              Apply Now
            </Button>
          </div>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <h3 className="text-sm font-bold text-[var(--sx-neutral-900)]">Filter By</h3>

        <FieldLabel label="Status">
          <SearchSelect
            value={draft.statuses}
            onChange={(next) => updateField('statuses', next as OfferStatus[])}
            options={statusOptions}
            placeholder="Search and select statuses"
          />
        </FieldLabel>

        <FieldLabel label="Job">
          <SearchSelect
            value={draft.jobs}
            onChange={(next) => updateField('jobs', next)}
            options={jobOptions}
            placeholder="Search and select jobs"
          />
        </FieldLabel>

        <FieldLabel label="Joining Date">
          <div className="relative">
            <input
              type={draft.joiningDate ? 'date' : 'text'}
              value={draft.joiningDate}
              placeholder="Select Date"
              onFocus={(event) => {
                event.currentTarget.type = 'date'
              }}
              onBlur={(event) => {
                if (!event.currentTarget.value) {
                  event.currentTarget.type = 'text'
                }
              }}
              onChange={(event) =>
                updateField('joiningDate', event.target.value)
              }
              className={cn(panelInputClass, 'pr-10')}
            />
            <CalendarDays
              className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-[var(--sx-neutral-500)]"
              aria-hidden="true"
            />
          </div>
        </FieldLabel>
      </div>
    </SidePanel>
  )
}

function FieldLabel({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-xs font-medium text-[var(--sx-neutral-900)]">{label}</span>
      {children}
    </div>
  )
}

const panelInputClass =
  'h-11 w-full rounded-md border border-[var(--sx-neutral-300)] bg-white px-3 text-sm text-[var(--sx-neutral-900)] outline-none transition-colors placeholder:text-[var(--sx-neutral-400)] focus:border-[var(--sx-neutral-900)] focus:ring-2 focus:ring-[var(--sx-neutral-900)]/10'
