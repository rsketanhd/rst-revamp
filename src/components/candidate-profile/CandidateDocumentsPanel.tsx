import { useState, type ReactNode } from 'react'
import { Check, Download, Eye, FileText, Image, Search, Shield } from 'lucide-react'
import {
  DOCUMENT_FILTERS,
  VAULT_DOCUMENTS,
  type DocumentFilterId,
  type DocumentKind,
  type VaultDocument,
} from '../../data/candidateProfileTabs'
import { MetricCard, toast } from '../ui'
import { cn } from '../../lib/cn'

type DocumentDecision = 'pending' | 'accepted' | 'rejected' | 'verified'

const KIND_CLASS: Record<DocumentKind, string> = {
  pdf: 'bg-[var(--sx-danger-50)] text-[var(--sx-danger-500)]',
  image: 'bg-[var(--sx-info-50)] text-[var(--sx-info-500)]',
}

export function CandidateDocumentsPanel() {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<DocumentFilterId>('all')
  const [decisions, setDecisions] = useState<Record<string, DocumentDecision>>({})

  const documents = VAULT_DOCUMENTS.filter((document) => {
    const matchesFilter = filter === 'all' || document.category === filter
    const haystack = `${document.title} ${document.tag} ${document.fileName}`.toLowerCase()
    return matchesFilter && haystack.includes(query.trim().toLowerCase())
  })

  function decide(id: string, decision: DocumentDecision) {
    setDecisions((current) => ({ ...current, [id]: decision }))
  }

  return (
    <div className="flex flex-col gap-3">
      <section className="rounded-xl border border-[var(--sx-neutral-200)] bg-white p-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex min-w-0 gap-3">
            <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg bg-[var(--sx-primary-50)] text-[var(--sx-primary-600)]">
              <Shield className="size-5" strokeWidth={2} aria-hidden="true" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-[15px] font-semibold text-[var(--sx-neutral-900)]">Candidate Document Vault</h3>
                <span className="rounded-full bg-[var(--sx-success-50)] px-2 py-0.5 text-[10px] font-semibold tracking-wide text-[var(--sx-success-600)]">
                  COMPLIANCE READY
                </span>
              </div>
              <p className="mt-1 text-[12px] text-[var(--sx-neutral-500)]">
                All credentials uploaded by John Huber for recruitment onboarding and verification.
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <MetricCard label="Submitted" value="7" className="min-w-[6.5rem]" />
            <MetricCard label="Verified" value="5" className="min-w-[6.5rem]" />
            <MetricCard label="In review" value="2" className="min-w-[6.5rem]" />
          </div>
        </div>
      </section>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <label className="relative min-w-0 lg:max-w-xs lg:flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[var(--sx-neutral-400)]" aria-hidden="true" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search candidate documents..."
            aria-label="Search candidate documents"
            className="h-10 w-full rounded-lg border border-[var(--sx-neutral-200)] bg-white pr-3 pl-9 text-[13px] outline-none placeholder:text-[var(--sx-neutral-400)] focus:border-[var(--sx-neutral-900)]"
          />
        </label>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Document categories">
          {DOCUMENT_FILTERS.map((item) => {
            const selected = item.id === filter
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilter(item.id)}
                className={cn(
                  'h-8 rounded-full px-3 text-[12px] font-semibold',
                  selected
                    ? 'bg-[var(--sx-neutral-900)] text-white'
                    : 'bg-[var(--sx-neutral-100)] text-[var(--sx-neutral-600)] hover:text-[var(--sx-neutral-900)]',
                )}
              >
                {item.label}
              </button>
            )
          })}
        </div>
      </div>

      {documents.length === 0 ? (
        <p className="rounded-xl border border-dashed border-[var(--sx-neutral-200)] bg-white px-4 py-10 text-center text-[13px] text-[var(--sx-neutral-500)]">
          No documents in this category.
        </p>
      ) : (
        <ul className="flex flex-col gap-2.5">
          {documents.map((document) => (
            <DocumentRow
              key={document.id}
              document={document}
              decision={decisions[document.id] ?? 'pending'}
              onAccept={() => decide(document.id, 'accepted')}
              onReject={() => decide(document.id, 'rejected')}
              onVerify={() => decide(document.id, 'verified')}
            />
          ))}
        </ul>
      )}
    </div>
  )
}

function DocumentRow({
  document,
  decision,
  onAccept,
  onReject,
  onVerify,
}: {
  document: VaultDocument
  decision: DocumentDecision
  onAccept: () => void
  onReject: () => void
  onVerify: () => void
}) {
  const rejected = decision === 'rejected'

  return (
    <li className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--sx-neutral-200)] bg-white px-3.5 py-3">
      <div className="flex min-w-0 gap-3">
        <span
          className={cn(
            'inline-flex size-10 shrink-0 items-center justify-center rounded-lg',
            KIND_CLASS[document.kind],
          )}
        >
          {document.kind === 'pdf' ? (
            <FileText className="size-5" strokeWidth={2} aria-hidden="true" />
          ) : (
            <Image className="size-5" strokeWidth={2} aria-hidden="true" />
          )}
        </span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-[14px] font-semibold text-[var(--sx-neutral-900)]">{document.title}</p>
            <span className="rounded-full bg-[var(--sx-neutral-100)] px-2 py-0.5 text-[11px] font-medium text-[var(--sx-neutral-600)]">
              {document.tag}
            </span>
            {rejected ? (
              <span className="text-[12px] font-semibold text-[var(--sx-danger-500)]">Rejected</span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[var(--sx-success-500)]">
                <Check className="size-3.5" strokeWidth={2.5} aria-hidden="true" />
                Verified
              </span>
            )}
          </div>
          <p className="mt-1 text-[12px] text-[var(--sx-neutral-500)]">
            File: {document.fileName} • Size: {document.size} • Uploaded: {document.uploaded}
          </p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <IconAction label={`View ${document.title}`} onClick={() => toast.success('Document preview opened')}>
          <Eye className="size-4" strokeWidth={2} aria-hidden="true" />
        </IconAction>
        <IconAction label={`Download ${document.title}`} onClick={() => toast.success('Download started')}>
          <Download className="size-4" strokeWidth={2} aria-hidden="true" />
        </IconAction>
        <PrimaryAction document={document} decision={decision} onAccept={onAccept} onVerify={onVerify} />
        <button
          type="button"
          onClick={onReject}
          className="h-8 rounded-md border border-[var(--sx-neutral-300)] bg-white px-3 text-[12px] font-semibold text-[var(--sx-neutral-900)] hover:bg-[var(--sx-neutral-50)]"
        >
          {rejected ? 'Rejected' : 'Reject'}
        </button>
      </div>
    </li>
  )
}

function PrimaryAction({
  document,
  decision,
  onAccept,
  onVerify,
}: {
  document: VaultDocument
  decision: DocumentDecision
  onAccept: () => void
  onVerify: () => void
}) {
  switch (document.primary) {
    case 'accept':
      return (
        <button
          type="button"
          onClick={onAccept}
          className="h-8 rounded-md bg-[var(--sx-action)] px-3 text-[12px] font-semibold text-white hover:bg-[var(--sx-action-hover)]"
        >
          {decision === 'accepted' ? 'Accepted' : 'Accept'}
        </button>
      )
    case 'mark-verified':
      return (
        <button
          type="button"
          onClick={onVerify}
          className="h-8 rounded-md bg-[var(--sx-warning-500)] px-3 text-[12px] font-semibold text-[var(--sx-warning-700)] hover:bg-[var(--sx-warning-500)]"
        >
          {decision === 'verified' ? 'Verified' : 'Mark Verified'}
        </button>
      )
    default: {
      const unreachable: never = document.primary
      return unreachable
    }
  }
}

function IconAction({
  label,
  onClick,
  children,
}: {
  label: string
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="inline-flex size-8 items-center justify-center rounded-md bg-[var(--sx-action)] text-white hover:bg-[var(--sx-action-hover)]"
    >
      {children}
    </button>
  )
}
