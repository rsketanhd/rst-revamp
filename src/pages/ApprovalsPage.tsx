import { useMemo, useState } from 'react'
import {
  ApprovalDelegationPanel,
  getDelegateLabel,
  type ApprovalDelegationForm,
} from '../components/approvals/ApprovalDelegationPanel'
import { ViewApprovalDelegationPanel } from '../components/approvals/ViewApprovalDelegationPanel'
import { JobViewEditPanel } from '../components/jobs/JobViewEditPanel'
import { CreateOfferPanel } from '../components/offers/CreateOfferPanel'
import { OfferViewPanel } from '../components/offers/OfferViewPanel'
import { PageContainer, PageHeader } from '../components/layout'
import { Button, SegmentedControl, toast } from '../components/ui'
import { SettingsUnderlineTabs } from '../components/settings/SettingsUnderlineTabs'
import {
  countApprovalsByInbox,
  countApprovalsByKind,
  filterApprovals,
  INITIAL_APPROVALS,
  jobListingFromApproval,
  offerRecordFromApproval,
  type ApprovalInbox,
  type ApprovalKindFilter,
  type ApprovalRecord,
} from '../data/approvals'
import type { JobListing } from '../data/jobs'
import type { OfferRecord } from '../data/offers'
import { cn } from '../lib/cn'

const INITIAL_DELEGATION: ApprovalDelegationForm = {
  delegateId: 'heli-shah',
  from: '2026-10-19',
  to: '2026-10-22',
}

type InboxTab = ApprovalInbox

const INBOX_TABS: Array<{ value: InboxTab; label: string }> = [
  { value: 'waiting-for-me', label: 'Waiting for me' },
  { value: 'submitted-by-me', label: 'Submitted by me' },
  { value: 'all-pending', label: 'All pending' },
  { value: 'completed', label: 'Completed' },
]

const KIND_FILTERS: Array<{ value: ApprovalKindFilter; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'job', label: 'Jobs' },
  { value: 'offer', label: 'Offers' },
]

/**
 * Approvals inbox — jobs and offers waiting for a decision.
 */
export function ApprovalsPage() {
  const [approvals] = useState(INITIAL_APPROVALS)
  const [inbox, setInbox] = useState<InboxTab>('waiting-for-me')
  const [kindFilter, setKindFilter] = useState<ApprovalKindFilter>('all')
  const [delegation, setDelegation] = useState<ApprovalDelegationForm | null>(
    INITIAL_DELEGATION,
  )
  const [delegationPanelOpen, setDelegationPanelOpen] = useState(false)
  const [viewDelegationOpen, setViewDelegationOpen] = useState(false)
  const [detailJob, setDetailJob] = useState<JobListing | null>(null)
  const [jobViewFooter, setJobViewFooter] = useState<'default' | 'edit-only'>(
    'default',
  )
  const [approvalDetail, setApprovalDetail] = useState<ApprovalRecord | null>(
    null,
  )
  const [detailOffer, setDetailOffer] = useState<OfferRecord | null>(null)
  const [editingOffer, setEditingOffer] = useState<OfferRecord | null>(null)

  const visible = useMemo(
    () => filterApprovals(approvals, inbox, kindFilter),
    [approvals, inbox, kindFilter],
  )

  const inboxCounts = useMemo(
    () =>
      Object.fromEntries(
        INBOX_TABS.map((tab) => [
          tab.value,
          countApprovalsByInbox(approvals, tab.value),
        ]),
      ) as Record<InboxTab, number>,
    [approvals],
  )

  const kindCounts = useMemo(
    () =>
      Object.fromEntries(
        KIND_FILTERS.map((filter) => [
          filter.value,
          countApprovalsByKind(approvals, inbox, filter.value),
        ]),
      ) as Record<ApprovalKindFilter, number>,
    [approvals, inbox],
  )

  const tabOptions = INBOX_TABS.map((tab) => ({
    value: tab.value,
    label:
      tab.value === 'completed'
        ? tab.label
        : `${tab.label} (${inboxCounts[tab.value]})`,
  }))

  const kindSwitchOptions = KIND_FILTERS.map((filter) => ({
    value: filter.value,
    label: `${filter.label} (${kindCounts[filter.value]})`,
  }))

  return (
    <PageContainer contentClassName="gap-5">
      <PageHeader
        className="sm:items-center"
        title="Approvals"
        subtitle="Jobs and offers waiting for a decision, in one place. Open one to approve, request changes or reject."
        actions={
          delegation ? (
            <div
              className={cn(
                'flex max-w-full flex-wrap items-center gap-2.5 rounded-[8px] border border-[var(--sx-neutral-300)] bg-white px-3 py-1.5',
              )}
            >
              <p className="min-w-0 truncate whitespace-nowrap text-sm text-[var(--sx-neutral-700)]">
                <span className="font-semibold text-[var(--sx-neutral-900)]">
                  {getDelegateLabel(delegation.delegateId)}
                </span>
                <span className="text-[var(--sx-neutral-500)]">
                  {' '}
                  · {delegation.from} – {delegation.to}
                </span>
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="shrink-0 !h-8 !rounded-md !px-3 !text-xs"
                onClick={() => setViewDelegationOpen(true)}
              >
                View Delegate
              </Button>
            </div>
          ) : (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="shrink-0 !h-8 !rounded-md !px-3 !text-xs"
              onClick={() => setDelegationPanelOpen(true)}
            >
              Set delegate
            </Button>
          )
        }
      />

      <div className="flex flex-col gap-4">
        <SettingsUnderlineTabs
          aria-label="Approval inbox"
          value={inbox}
          options={tabOptions}
          onChange={(value) => {
            setInbox(value)
            setKindFilter('all')
          }}
        />

        <SegmentedControl
          aria-label="Filter by type"
          value={kindFilter}
          options={kindSwitchOptions}
          onChange={setKindFilter}
          className="w-auto shrink-0 self-end"
        />
      </div>

      {visible.length === 0 ? (
        <div className="rounded-[10px] border border-[var(--sx-neutral-200)] bg-white px-5 py-10 text-center shadow-[0_4px_18px_rgba(22,22,22,0.04)]">
          <p className="text-sm text-[var(--sx-neutral-600)]">
            No approvals in this view. Try another tab or filter.
          </p>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {visible.map((record) => (
            <li key={record.id}>
              <ApprovalCard
                record={record}
                onView={() => {
                  if (record.kind === 'job') {
                    setDetailOffer(null)
                    setDetailJob(jobListingFromApproval(record))
                    if (inbox === 'submitted-by-me') {
                      setJobViewFooter('edit-only')
                      setApprovalDetail(null)
                    } else if (inbox === 'waiting-for-me') {
                      setJobViewFooter('edit-only')
                      setApprovalDetail(record)
                    } else {
                      setJobViewFooter('default')
                      setApprovalDetail(null)
                    }
                    return
                  }

                  setDetailJob(null)
                  setApprovalDetail(null)
                  setDetailOffer(offerRecordFromApproval(record))
                }}
              />
            </li>
          ))}
        </ul>
      )}

      {delegation ? (
        <ViewApprovalDelegationPanel
          open={viewDelegationOpen}
          delegation={delegation}
          onClose={() => setViewDelegationOpen(false)}
          onSave={(next) => {
            setDelegation(next)
            toast.success('Delegate saved.', { title: 'Approvals' })
          }}
          onEndDelegation={() => {
            setDelegation(null)
            setViewDelegationOpen(false)
            toast.success('Delegation ended.', { title: 'Approvals' })
          }}
        />
      ) : null}

      <ApprovalDelegationPanel
        open={delegationPanelOpen}
        onClose={() => setDelegationPanelOpen(false)}
        initial={null}
        onSave={(next) => {
          setDelegation(next)
          toast.success('Delegate saved.', { title: 'Approvals' })
        }}
      />

      <JobViewEditPanel
        open={Boolean(detailJob)}
        job={detailJob}
        viewFooter={jobViewFooter}
        approvalRecord={approvalDetail}
        onClose={() => {
          setDetailJob(null)
          setApprovalDetail(null)
        }}
        onApprovalDecided={() => {
          setDetailJob(null)
          setApprovalDetail(null)
        }}
        onSave={(job) => {
          toast.success(`“${job.title}” was saved.`, { title: 'Job updated' })
        }}
      />

      <OfferViewPanel
        open={Boolean(detailOffer)}
        offer={detailOffer}
        onClose={() => setDetailOffer(null)}
        onSend={(offer) => {
          toast.success(`Offer sent to ${offer.email}.`, {
            title: 'Approvals',
          })
          setDetailOffer(null)
        }}
        onEdit={(offer) => {
          setDetailOffer(null)
          setEditingOffer(offer)
        }}
      />

      <CreateOfferPanel
        open={Boolean(editingOffer)}
        offer={editingOffer}
        onClose={() => setEditingOffer(null)}
        onSave={(offer) => {
          toast.success(`Offer for ${offer.candidateName} was saved.`, {
            title: 'Approvals',
          })
          setEditingOffer(null)
        }}
      />
    </PageContainer>
  )
}

function ApprovalCard({
  record,
  onView,
}: {
  record: ApprovalRecord
  onView: () => void
}) {
  const kindLabel = record.kind === 'job' ? 'JOB' : 'OFFER'
  const actionLabel = record.kind === 'job' ? 'View Job' : 'View Offer'
  const statusLabel = record.completed
    ? 'APPROVED'
    : `PENDING APPROVAL · ${record.levelLabel}`

  return (
    <article className="rounded-[10px] border border-[var(--sx-neutral-200)] bg-white px-4 py-4 shadow-[0_2px_10px_rgba(22,22,22,0.04)] sm:px-5">
      <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,1.2fr)_minmax(10rem,0.85fr)_minmax(12rem,1fr)_auto] lg:items-center lg:gap-5">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--sx-neutral-500)]">
            {kindLabel}
          </p>
          <h3 className="mt-1 truncate text-[15px] font-bold text-[var(--sx-neutral-900)]">
            {record.title}
          </h3>
          <p className="mt-0.5 truncate text-xs text-[var(--sx-neutral-500)]">
            {record.code} · {record.fromStatus} → {record.toStatus}
          </p>
        </div>

        <div className="min-w-0">
          <span
            className={cn(
              'inline-flex max-w-full items-center truncate rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none tracking-[0.04em]',
              record.completed
                ? 'bg-[var(--sx-success-50)] text-[var(--sx-success-600)]'
                : 'bg-[var(--sx-neutral-50)] text-[var(--sx-warning-600)]',
            )}
          >
            {statusLabel}
          </span>
          <p className="mt-1.5 truncate text-xs text-[var(--sx-neutral-500)]">
            Rule &quot;{record.ruleName}&quot;
          </p>
        </div>

        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-[var(--sx-neutral-700)]">
            {record.completed
              ? 'Completed'
              : `Waiting for ${record.waitingFor}`}
          </p>
          <p className="mt-0.5 truncate text-xs text-[var(--sx-neutral-500)]">
            Submitted {record.submittedAt} by {record.submittedBy}
          </p>
        </div>

        <div className="flex shrink-0 lg:justify-end">
          <Button type="button" onClick={onView}>
            {actionLabel}
          </Button>
        </div>
      </div>
    </article>
  )
}
