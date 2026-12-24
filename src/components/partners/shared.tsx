import { useState, type ReactNode } from 'react'
import { ArrowLeft, Info, Plus, Search } from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  DataTable,
  DataTableBody,
  DataTableEmpty,
  DataTableHead,
  DataTableRow,
  DataTableTd,
  DataTableTh,
  FilterCtaButton,
  Input,
  Modal,
  SidePanel,
  StepsWizard,
  Tooltip,
  toast,
} from '../ui'
import {
  daysUntil,
  formatPartnerDate,
  partnerActions,
  usePartners,
  type ActivityEntry,
  type PartnerStatus,
  type Placement,
} from '../../data/partners'
import { cn } from '../../lib/cn'
import { FormSelect, OutlineButton, PrimaryButton, Tag } from '../settings/billing/shared'

export { FormSelect, OutlineButton, PrimaryButton, Tag }

export const TH = '!py-2.5'
export const ROW = 'border-b border-[#EEEDF3] last:border-b-0'

export function StatusTag({ status }: { status: PartnerStatus }) {
  return status === 'active' ? <Tag tone="green">Active</Tag> : <Tag>Inactive</Tag>
}

/** Small "i" button that explains a label. */
export function InfoTip({ text, label }: { text: string; label: string }) {
  return (
    <Tooltip content={text} side="top" align="start" maxWidth={260}>
      <button
        type="button"
        aria-label={`About ${label}`}
        className="inline-flex shrink-0 text-[#9A98A8] outline-none hover:text-[#2D2061] focus-visible:text-[#2D2061]"
      >
        <Info className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
      </button>
    </Tooltip>
  )
}

/** Table header with an explanation. */
export function InfoTh({ label, tip, className }: { label: string; tip?: string; className?: string }) {
  return (
    <DataTableTh className={cn(TH, className)}>
      <span className="inline-flex items-center gap-1.5">
        {label}
        {tip ? <InfoTip label={label} text={tip} /> : null}
      </span>
    </DataTableTh>
  )
}

export type StatCard = { label: string; value: ReactNode; tip: string; foot?: string; badge?: ReactNode }

export function StatCards({ cards }: { cards: StatCard[] }) {
  return (
    <div
      className={cn(
        'grid grid-cols-2 gap-3',
        cards.length === 5 ? 'xl:grid-cols-5' : cards.length === 6 ? 'xl:grid-cols-6' : 'xl:grid-cols-4',
      )}
    >
      {cards.map((card) => (
        <div key={card.label} className="flex min-w-0 flex-col rounded-xl border border-[#E4E1EE] bg-white p-3 sm:p-4">
          <p className="flex items-start justify-between gap-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#6B6B80]">
            {card.label}
            <InfoTip label={card.label} text={card.tip} />
          </p>
          <p className="mt-1.5 text-2xl font-bold leading-tight tabular-nums text-[#1A1A2E]">{card.value}</p>
          {card.foot ? (
            <p className="mt-auto flex items-center justify-between gap-2 border-t border-[#EEEDF3] pt-2.5 text-[13px] text-[#6B6B80] [margin-top:0.75rem]">
              {card.foot}
              {card.badge !== undefined ? (
                <span className="rounded-full bg-[#EAE7FA] px-2 py-0.5 text-[11px] font-semibold tabular-nums text-[#2D2061]">
                  {card.badge}
                </span>
              ) : null}
            </p>
          ) : null}
        </div>
      ))}
    </div>
  )
}

export function SearchFilterBar({
  value,
  onChange,
  placeholder,
  filterCount,
  onFilter,
  children,
}: {
  value: string
  onChange: (value: string) => void
  placeholder: string
  filterCount?: number
  onFilter?: () => void
  /** Extra controls before Filter By */
  children?: ReactNode
}) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
      <div className="relative min-w-0 flex-1">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#8B8B9E]"
          aria-hidden="true"
        />
        <input
          type="search"
          aria-label={placeholder}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          className="h-11 w-full rounded-lg border border-[#E0DDE8] bg-white py-2 pl-10 pr-3 text-sm text-[#2D2061] outline-none placeholder:text-[#6B6B80] focus:border-[#2D2061] focus:ring-2 focus:ring-[#2D2061]/10"
        />
      </div>
      {children}
      {onFilter ? <FilterCtaButton count={filterCount} onClick={onFilter} /> : null}
    </div>
  )
}

export function BackLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link
      to={to}
      className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-[#6B6B80] transition-colors hover:text-[#2D2061]"
    >
      <ArrowLeft className="size-3.5" strokeWidth={2} aria-hidden="true" />
      {children}
    </Link>
  )
}

/** Breadcrumb line above a list page title. */
export function Crumb({ children }: { children: ReactNode }) {
  return <p className="mb-1 text-[13px] text-[#6B6B80]">Recruitment Partners / {children}</p>
}

export function DetailHeader({
  back,
  backLabel,
  title,
  status,
  meta,
  actions,
}: {
  back: string
  backLabel: string
  title: string
  status: PartnerStatus
  meta: string[]
  actions: ReactNode
}) {
  return (
    <div className="flex flex-col gap-3">
      <BackLink to={back}>{backLabel}</BackLink>
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <h1 className="flex flex-wrap items-center gap-2.5 text-[1.375rem] font-bold leading-tight text-[#2D2061] sm:text-[1.5rem]">
            {title} <StatusTag status={status} />
          </h1>
          <p className="mt-1 text-sm text-[#6B6B80]">{meta.filter(Boolean).join(' · ')}</p>
        </div>
        <div className="flex flex-wrap gap-2.5">{actions}</div>
      </div>
    </div>
  )
}

export type TabItem<T extends string> = { value: T; label: string; count?: number; note?: string }

export function TabBar<T extends string>({
  tabs,
  value,
  onChange,
  label,
}: {
  tabs: TabItem<T>[]
  value: T
  onChange: (value: T) => void
  label: string
}) {
  return (
    <div
      role="tablist"
      aria-label={label}
      className="flex shrink-0 gap-6 overflow-x-auto border-b border-[#E8E6F0] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {tabs.map((tab) => {
        const active = tab.value === value
        return (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.value)}
            className={cn(
              '-mb-px flex shrink-0 items-center gap-1.5 whitespace-nowrap border-b-2 pb-2.5 text-sm',
              active
                ? 'border-[#2D2061] font-semibold text-[#2D2061]'
                : 'border-transparent font-medium text-[#6B6B80] hover:text-[#2D2061]',
            )}
          >
            {tab.label}
            {tab.count !== undefined ? <span className="tabular-nums">({tab.count})</span> : null}
            {tab.note ? (
              <span className="rounded-full bg-[#FFF8E8] px-2 py-0.5 text-[11px] font-semibold text-[#92400E]">
                {tab.note}
              </span>
            ) : null}
          </button>
        )
      })}
    </div>
  )
}

/** Label / value rows in a card. */
export function DetailList({ rows }: { rows: Array<[string, ReactNode]> }) {
  return (
    <dl className="rounded-xl border border-[#E4E1EE] bg-white px-4 py-2 sm:px-5">
      {rows.map(([label, value]) => (
        <div
          key={label}
          className="grid grid-cols-1 gap-1 border-b border-[#EEEDF3] py-2.5 last:border-b-0 sm:grid-cols-[14rem_1fr] sm:gap-4"
        >
          <dt className="text-sm text-[#6B6B80]">{label}</dt>
          <dd className="min-w-0 text-sm text-[#1A1A2E] [overflow-wrap:anywhere]">{value || '—'}</dd>
        </div>
      ))}
    </dl>
  )
}

export function PrimaryMark() {
  return <span className="ml-2 rounded-full bg-[#EAE7FA] px-2 py-0.5 text-[11px] font-semibold text-[#2D2061]">Primary</span>
}

export function TabIntro({ children, actions }: { children: ReactNode; actions?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="min-w-0 flex-1 basis-72 text-sm text-[#6B6B80]">{children}</p>
      {actions ? <div className="flex flex-wrap gap-2.5">{actions}</div> : null}
    </div>
  )
}

/** Agreement dates card with an "Edit dates" dialog. */
export function AgreementCard({
  start,
  end,
  onSave,
}: {
  start: string
  end: string
  onSave: (start: string, end: string) => void
}) {
  const [open, setOpen] = useState(false)
  const [values, setValues] = useState({ start, end })
  const [error, setError] = useState('')
  const left = end ? daysUntil(end) : null
  const status =
    left === null ? (
      <Tag>Not set</Tag>
    ) : left < 0 ? (
      <Tag tone="red">Ended</Tag>
    ) : left <= 30 ? (
      <Tag tone="amber">Ends in {left} days</Tag>
    ) : (
      <Tag tone="green">Active</Tag>
    )

  return (
    <div className="flex flex-wrap items-center gap-x-8 gap-y-3 rounded-xl border border-[#E4E1EE] bg-white p-4 sm:px-5">
      {[
        ['Agreement start', start],
        ['Agreement end', end],
      ].map(([label, value]) => (
        <div key={label}>
          <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#6B6B80]">{label}</p>
          <p className="mt-1 text-base font-bold text-[#1A1A2E]">{formatPartnerDate(value)}</p>
        </div>
      ))}
      <p className="min-w-0 flex-1 basis-40 text-sm text-[#6B6B80]">
        {start || end ? 'Shown on the Overview and in reminders.' : 'No agreement dates yet.'}
      </p>
      <div className="flex items-center gap-3">
        {status}
        <OutlineButton
          className="!border-[#D5D2E2]"
          onClick={() => {
            setValues({ start, end })
            setError('')
            setOpen(true)
          }}
        >
          Edit dates
        </OutlineButton>
      </div>
      <Modal open={open} onClose={() => setOpen(false)} title="Agreement dates" className="max-w-md">
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault()
            if (values.start && values.end && values.end < values.start) {
              setError('The end date must be after the start date.')
              return
            }
            onSave(values.start, values.end)
            toast.success('Agreement dates saved.', { title: 'Agreement' })
            setOpen(false)
          }}
          className="flex flex-col gap-4"
        >
          <Input
            label="Agreement start"
            type="date"
            value={values.start}
            onChange={(event) => setValues((current) => ({ ...current, start: event.target.value }))}
          />
          <Input
            label="Agreement end"
            type="date"
            value={values.end}
            error={error}
            onChange={(event) => {
              setValues((current) => ({ ...current, end: event.target.value }))
              setError('')
            }}
          />
          <div className="mt-2 flex justify-end gap-3">
            <OutlineButton onClick={() => setOpen(false)}>Cancel</OutlineButton>
            <PrimaryButton type="submit">Save dates</PrimaryButton>
          </div>
        </form>
      </Modal>
    </div>
  )
}

const DOCUMENT_CATEGORIES = ['Agreement', 'NDA', 'Rate card', 'Insurance', 'Other']

/** Documents tab, shared by clients and agencies. */
export function DocumentsTab({
  partnerId,
  kind,
  missing,
}: {
  partnerId: string
  kind: 'client' | 'agency'
  /** A required document that is not on file */
  missing?: string
}) {
  const { documents } = usePartners()
  const [category, setCategory] = useState('')
  const [adding, setAdding] = useState(false)
  const rows = documents.filter((item) => item.partnerId === partnerId && (!category || item.category === category))

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="w-48">
            <FormSelect
              aria-label="Category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              placeholder="All categories"
              options={DOCUMENT_CATEGORIES}
            />
          </div>
          <p className="text-sm text-[#6B6B80]">
            Categories, reminders and file rules: Settings › {kind === 'client' ? 'Clients' : 'Agencies'} › Documents.
          </p>
        </div>
        <PrimaryButton onClick={() => setAdding(true)}>
          <Plus className="size-4" aria-hidden="true" />
          Add Document
        </PrimaryButton>
      </div>
      {missing ? (
        <p role="status" className="rounded-lg border border-[#F5C6C0] bg-[#FDECEA] px-4 py-3 text-sm text-[#A32A1E]">
          Required document missing: {missing}.{' '}
          <button type="button" onClick={() => setAdding(true)} className="font-semibold underline underline-offset-2">
            Add it now
          </button>
        </p>
      ) : null}
      <DataTable minWidthClassName="min-w-[48rem]">
        <DataTableHead className="bg-[#F7F6FA]">
          <InfoTh label="Document" />
          <InfoTh label="Category" />
          <InfoTh label="Valid from" />
          <InfoTh label="Valid until" tip="We remind you before this date." />
          <InfoTh label="Status" />
          <InfoTh label="Added by" />
        </DataTableHead>
        <DataTableBody>
          {rows.length === 0 ? (
            <DataTableEmpty colSpan={6}>
              No documents yet. Add the signed agreement, NDA and other {kind} documents here.
            </DataTableEmpty>
          ) : (
            rows.map((item) => {
              const left = item.validUntil ? daysUntil(item.validUntil) : null
              return (
                <DataTableRow key={item.id} className={ROW}>
                  <DataTableTd strong>{item.name}</DataTableTd>
                  <DataTableTd>{item.category}</DataTableTd>
                  <DataTableTd>{formatPartnerDate(item.validFrom, '—')}</DataTableTd>
                  <DataTableTd>{formatPartnerDate(item.validUntil, '—')}</DataTableTd>
                  <DataTableTd>
                    {left !== null && left < 0 ? (
                      <Tag tone="red">Expired</Tag>
                    ) : left !== null && left <= 30 ? (
                      <Tag tone="amber">Expires soon</Tag>
                    ) : (
                      <Tag tone="green">Valid</Tag>
                    )}
                  </DataTableTd>
                  <DataTableTd>{item.addedBy}</DataTableTd>
                </DataTableRow>
              )
            })
          )}
        </DataTableBody>
      </DataTable>
      {adding ? (
        <AddDocumentPanel partnerId={partnerId} defaultName={missing} onClose={() => setAdding(false)} />
      ) : null}
    </div>
  )
}

function AddDocumentPanel({
  partnerId,
  defaultName,
  onClose,
}: {
  partnerId: string
  defaultName?: string
  onClose: () => void
}) {
  const [values, setValues] = useState({
    name: defaultName ?? '',
    category: defaultName ? 'Agreement' : '',
    validFrom: '',
    validUntil: '',
    file: '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const set = (field: keyof typeof values) => (event: { target: { value: string } }) => {
    setValues((current) => ({ ...current, [field]: event.target.value }))
    setErrors((current) => ({ ...current, [field]: '' }))
  }

  function submit() {
    const next: Record<string, string> = {}
    if (!values.name.trim()) next.name = 'Enter a name.'
    if (!values.category) next.category = 'Choose a category.'
    if (!values.file) next.file = 'Choose a file.'
    if (values.validFrom && values.validUntil && values.validUntil < values.validFrom)
      next.validUntil = 'Must be after "Valid from".'
    setErrors(next)
    if (Object.values(next).some(Boolean)) return
    partnerActions.addDocument(partnerId, {
      name: values.name.trim(),
      category: values.category,
      validFrom: values.validFrom,
      validUntil: values.validUntil,
    })
    toast.success(`${values.name.trim()} added.`, { title: 'Documents' })
    onClose()
  }

  return (
    <SidePanel
      open
      onClose={onClose}
      title="Add document"
      footer={
        <>
          <OutlineButton onClick={onClose}>Cancel</OutlineButton>
          <PrimaryButton onClick={submit}>Add document</PrimaryButton>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <Input label="Document name" requiredMark value={values.name} error={errors.name} onChange={set('name')} />
        <FormSelect
          label="Category"
          requiredMark
          value={values.category}
          error={errors.category}
          onChange={set('category')}
          options={DOCUMENT_CATEGORIES}
        />
        <Input label="Valid from" type="date" value={values.validFrom} onChange={set('validFrom')} />
        <Input
          label="Valid until"
          type="date"
          value={values.validUntil}
          error={errors.validUntil}
          onChange={set('validUntil')}
        />
        <Input
          label="File"
          requiredMark
          type="file"
          accept=".pdf,.doc,.docx,.png,.jpg"
          className="py-2.5"
          error={errors.file}
          helperText="PDF, Word or image. The file stays in this browser in this demo."
          onChange={(event) => {
            setValues((current) => ({ ...current, file: event.target.files?.[0]?.name ?? '' }))
            setErrors((current) => ({ ...current, file: '' }))
          }}
        />
      </div>
    </SidePanel>
  )
}

export function ActivityTab({ entries }: { entries: ActivityEntry[] }) {
  return (
    <DataTable minWidthClassName="min-w-[36rem]">
      <DataTableHead className="bg-[#F7F6FA]">
        <InfoTh label="When" className="w-48" />
        <InfoTh label="Who" className="w-48" />
        <InfoTh label="What" />
      </DataTableHead>
      <DataTableBody>
        {entries.length === 0 ? (
          <DataTableEmpty colSpan={3}>Nothing has happened yet.</DataTableEmpty>
        ) : (
          entries.map((entry) => (
            <DataTableRow key={entry.id} className={ROW}>
              <DataTableTd>{entry.when}</DataTableTd>
              <DataTableTd>{entry.who}</DataTableTd>
              <DataTableTd className="!whitespace-normal">{entry.what}</DataTableTd>
            </DataTableRow>
          ))
        )}
      </DataTableBody>
    </DataTable>
  )
}

/** Placements with an optional client or agency column. */
export function PlacementsTable({
  rows,
  showClient,
  showAgency,
}: {
  rows: Placement[]
  showClient?: boolean
  showAgency?: boolean
}) {
  const { jobs, clients, agencies } = usePartners()
  const [status, setStatus] = useState('')
  const shown = rows.filter((row) => !status || row.status === status)
  const columns = 6 + (showClient ? 1 : 0) + (showAgency ? 1 : 0)
  return (
    <div className="flex flex-col gap-3">
      <div className="w-48">
        <FormSelect
          aria-label="Placement status"
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          placeholder="Any status"
          options={['To confirm', 'Confirmed']}
        />
      </div>
      <DataTable minWidthClassName="min-w-[52rem]">
        <DataTableHead className="bg-[#F7F6FA]">
          <InfoTh label="Candidate" />
          <InfoTh label="Job" />
          {showClient ? <InfoTh label="Client" /> : null}
          {showAgency ? <InfoTh label="Agency" /> : null}
          <InfoTh label="Hired and joined" tip="The fee counts from the day you confirm that the candidate joined." />
          <InfoTh label="Client Fee" />
          <InfoTh label="Agency Commission" />
          <InfoTh label="Status" />
        </DataTableHead>
        <DataTableBody>
          {shown.length === 0 ? (
            <DataTableEmpty colSpan={columns}>No placements yet.</DataTableEmpty>
          ) : (
            shown.map((row) => {
              const job = jobs.find((item) => item.id === row.jobId)
              return (
                <DataTableRow key={row.id} className={ROW}>
                  <DataTableTd strong>{row.candidate}</DataTableTd>
                  <DataTableTd>{job ? `${job.code} - ${job.title}` : '—'}</DataTableTd>
                  {showClient ? (
                    <DataTableTd>{clients.find((item) => item.id === job?.clientId)?.name ?? '—'}</DataTableTd>
                  ) : null}
                  {showAgency ? (
                    <DataTableTd>{agencies.find((item) => item.id === row.agencyId)?.name ?? 'Direct'}</DataTableTd>
                  ) : null}
                  <DataTableTd>
                    {formatPartnerDate(row.hiredOn)} · {formatPartnerDate(row.joinedOn, 'not joined yet')}
                  </DataTableTd>
                  <DataTableTd>
                    {row.currency} {row.clientFee.toLocaleString('en-GB')}
                  </DataTableTd>
                  <DataTableTd>
                    {row.currency} {row.agencyCommission.toLocaleString('en-GB')}
                  </DataTableTd>
                  <DataTableTd>
                    <Tag tone={row.status === 'Confirmed' ? 'green' : 'amber'}>{row.status}</Tag>
                  </DataTableTd>
                </DataTableRow>
              )
            })
          )}
        </DataTableBody>
      </DataTable>
    </div>
  )
}

export type FilterField = { key: string; label: string; options: Array<string | { value: string; label: string }> }

/** "Filter By" side panel with selects. */
export function FilterPanel({
  open,
  fields,
  value,
  onApply,
  onClose,
}: {
  open: boolean
  fields: FilterField[]
  value: Record<string, string>
  onApply: (value: Record<string, string>) => void
  onClose: () => void
}) {
  const [draft, setDraft] = useState(value)
  return (
    <SidePanel
      open={open}
      onClose={onClose}
      title="Filter By"
      footerClassName="justify-between"
      footer={
        <>
          <button
            type="button"
            className="text-sm font-semibold text-[#2D2061] underline underline-offset-2"
            onClick={() => setDraft({})}
          >
            Clear filters
          </button>
          <div className="flex gap-3">
            <OutlineButton onClick={onClose}>Cancel</OutlineButton>
            <PrimaryButton
              onClick={() => {
                onApply(draft)
                onClose()
              }}
            >
              Apply Now
            </PrimaryButton>
          </div>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        {fields.map((field) => (
          <FormSelect
            key={field.key}
            label={field.label}
            value={draft[field.key] ?? ''}
            placeholder="Any"
            options={field.options}
            onChange={(event) => setDraft((current) => ({ ...current, [field.key]: event.target.value }))}
          />
        ))}
      </div>
    </SidePanel>
  )
}

export const countFilters = (filters: Record<string, string>) => Object.values(filters).filter(Boolean).length

/** Invite somebody to sign in, from a contact or new. */
export function InvitePanel({
  partnerId,
  kind,
  roles,
  person,
  onClose,
}: {
  partnerId: string
  kind: 'client' | 'agency'
  roles: string[]
  /** A contact to invite; empty for somebody new */
  person?: { name: string; email: string }
  onClose: () => void
}) {
  const [values, setValues] = useState({ name: person?.name ?? '', email: person?.email ?? '', role: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const set = (field: keyof typeof values) => (event: { target: { value: string } }) => {
    setValues((current) => ({ ...current, [field]: event.target.value }))
    setErrors((current) => ({ ...current, [field]: '' }))
  }

  function submit() {
    const next: Record<string, string> = {}
    if (!values.name.trim()) next.name = 'Enter a name.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) next.email = 'Enter an email address.'
    if (!values.role) next.role = 'Choose a role.'
    setErrors(next)
    if (Object.values(next).some(Boolean)) return
    partnerActions.inviteUser(partnerId, { name: values.name.trim(), email: values.email.trim(), role: values.role }, kind)
    toast.success(`Invitation sent to ${values.email.trim()}. The link works for 3 days.`, { title: 'Invite' })
    onClose()
  }

  return (
    <SidePanel
      open
      onClose={onClose}
      title={kind === 'client' ? 'Invite client user' : 'Invite agency user'}
      footer={
        <>
          <OutlineButton onClick={onClose}>Cancel</OutlineButton>
          <PrimaryButton onClick={submit}>Send invite</PrimaryButton>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <Input label="Name" requiredMark value={values.name} error={errors.name} onChange={set('name')} />
        <Input
          label="Email address"
          requiredMark
          type="email"
          value={values.email}
          error={errors.email}
          readOnly={Boolean(person)}
          onChange={set('email')}
        />
        <FormSelect
          label="Role"
          requiredMark
          value={values.role}
          error={errors.role}
          onChange={set('role')}
          options={roles}
          helperText="What they can do comes from this role."
        />
      </div>
    </SidePanel>
  )
}

/** Full-page form with steps on the left and buttons at the bottom. */
export function WizardShell({
  back,
  backLabel,
  title,
  subtitle,
  steps,
  step,
  reached,
  onStep,
  footer,
  children,
}: {
  back: string
  backLabel: string
  title: string
  subtitle: string
  steps: string[]
  step: number
  reached: number
  onStep: (index: number) => void
  footer: ReactNode
  children: ReactNode
}) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex flex-col gap-1 pb-5">
        <BackLink to={back}>{backLabel}</BackLink>
        <h1 className="mt-2 text-[1.375rem] font-bold leading-tight text-[#2D2061] sm:text-[1.5rem]">{title}</h1>
        <p className="text-sm text-[#6B6B80]">{subtitle}</p>
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-5 lg:flex-row">
        <aside className="w-full shrink-0 lg:w-[15.5rem]">
          <StepsWizard
            steps={steps.map((label) => ({ id: label, label }))}
            currentStep={step}
            completedThrough={reached}
            onStepClick={onStep}
          />
        </aside>
        <div className="flex min-w-0 flex-1 flex-col gap-5">{children}</div>
      </div>
      <div className="sticky bottom-0 z-10 -mx-3 mt-6 flex flex-wrap justify-end gap-3 border-t border-[#EEEDF3] bg-white px-3 py-3 sm:-mx-5 sm:px-5 lg:-mx-8 lg:px-8">
        {footer}
      </div>
    </div>
  )
}

/** White form card with a title. */
export function FormCard({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="rounded-xl border border-[#E4E1EE] bg-white p-4 sm:p-5">
      <h2 className="text-base font-bold text-[#1A1A2E]">{title}</h2>
      {description ? <p className="mt-1 text-sm text-[#6B6B80]">{description}</p> : null}
      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">{children}</div>
    </section>
  )
}

export const emailOk = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
