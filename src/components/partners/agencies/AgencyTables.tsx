import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  DataTable,
  DataTableBody,
  DataTableEmpty,
  DataTableHead,
  DataTableRow,
  DataTableTd,
  SegmentedControl,
  ThreeDotsMenu,
  toast,
} from '../../ui'
import {
  formatPartnerDate,
  tierOf,
  usePartners,
  type Agency,
  type Assignment,
  type Submission,
} from '../../../data/partners'
import { FormSelect, InfoTh, ROW, Tag } from '../shared'
import { closedReason } from './agencyStats'

function RowMenu({ agency, subject, showAgency }: { agency?: Agency; subject: string; showAgency?: boolean }) {
  const navigate = useNavigate()
  if (!agency) return <>—</>
  const email = agency.contacts[0]?.email
  return (
    <ThreeDotsMenu
      triggerLabel={`Actions for ${subject}`}
      items={[
        ...(showAgency ? [{ id: 'agency', label: 'View agency', onSelect: () => navigate(`/agencies/${agency.id}`) }] : []),
        {
          id: 'email',
          label: 'Email the agency',
          disabled: !email,
          onSelect: () => toast.success(`Email sent to ${email}.`, { title: agency.name }),
        },
      ]}
    />
  )
}

const jobLabel = (job?: { code: string; title: string }) => (job ? `${job.code} - ${job.title}` : '—')

/** Job assignments, with an optional agency column. */
export function AssignmentsTable({ rows, showAgency }: { rows: Assignment[]; showAgency?: boolean }) {
  const { jobs, clients, agencies, tiers, submissions } = usePartners()
  const [status, setStatus] = useState('')
  const decorated = rows.map((row) => {
    const agency = agencies.find((item) => item.id === row.agencyId)
    const reason = closedReason(row, agency, jobs)
    return { row, agency, reason, open: !reason }
  })
  const shown = decorated.filter((item) => !status || (status === 'open') === item.open)
  const columns = showAgency ? 9 : 8

  return (
    <div className="flex flex-col gap-3">
      <div className="w-48">
        <FormSelect
          aria-label="Assignment status"
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          placeholder="Any status"
          options={[
            { value: 'open', label: 'Open' },
            { value: 'closed', label: 'Closed' },
          ]}
        />
      </div>
      <p className="text-sm font-semibold text-[#1A1A2E]">Showing {shown.length}</p>
      <DataTable minWidthClassName="min-w-[56rem]">
        <DataTableHead className="bg-[#F7F6FA]">
          <InfoTh label="Job Title" tip="Job code and title." />
          <InfoTh label="Client" tip="The client the job is for." />
          {showAgency ? <InfoTh label="Agency" tip="The agency working on the job." /> : null}
          <InfoTh label="Tier" tip="The agency’s tier." />
          <InfoTh label="Commission" tip="What the agency earns per hire." />
          <InfoTh label="Deadline" tip="Last day the agency can submit." />
          <InfoTh label="Submissions / Limit" tip="Candidates sent, and the most allowed." />
          <InfoTh label="Status" tip="Open assignments accept candidates." />
          <InfoTh label="Action" />
        </DataTableHead>
        <DataTableBody>
          {shown.length === 0 ? (
            <DataTableEmpty colSpan={columns}>No jobs assigned yet.</DataTableEmpty>
          ) : (
            shown.map(({ row, agency, reason }) => {
              const job = jobs.find((item) => item.id === row.jobId)
              const tier = agency ? tierOf(agency, tiers) : undefined
              const pct = agency?.commissionPct || tier?.commissionPct
              const count = submissions.filter((item) => item.jobId === row.jobId && item.agencyId === row.agencyId).length
              return (
                <DataTableRow key={row.id} className={ROW}>
                  <DataTableTd strong>{jobLabel(job)}</DataTableTd>
                  <DataTableTd>{clients.find((item) => item.id === job?.clientId)?.name ?? '—'}</DataTableTd>
                  {showAgency ? (
                    <DataTableTd>
                      {agency ? (
                        <Link to={`/agencies/${agency.id}`} className="font-semibold text-[#2D2061] hover:underline">
                          {agency.name}
                        </Link>
                      ) : (
                        '—'
                      )}
                      <span className="block text-xs text-[#6B6B80]">{agency?.login ? 'Can sign in' : 'No login · by email'}</span>
                    </DataTableTd>
                  ) : null}
                  <DataTableTd>{tier?.name ?? '—'}</DataTableTd>
                  <DataTableTd>{pct ? `${pct}% of CTC` : '—'}</DataTableTd>
                  <DataTableTd>{formatPartnerDate(row.deadline, '—')}</DataTableTd>
                  <DataTableTd className="tabular-nums">
                    {count} / {row.limit || '∞'}
                  </DataTableTd>
                  <DataTableTd>
                    {reason ? (
                      <>
                        <Tag>Closed</Tag>
                        <span className="mt-1 block text-xs text-[#6B6B80]">{reason}</span>
                      </>
                    ) : (
                      <Tag tone="green">Open</Tag>
                    )}
                  </DataTableTd>
                  <DataTableTd>
                    <RowMenu agency={agency} subject={`${job?.code ?? 'job'} at ${agency?.name ?? 'agency'}`} showAgency={showAgency} />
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

const CHIPS = [
  { value: 'all', label: 'All submissions' },
  { value: 'review', label: 'Needs review' },
  { value: 'consent', label: 'Consent pending' },
  { value: 'duplicates', label: 'Duplicates blocked' },
  { value: 'disputed', label: 'Disputed' },
  { value: 'email', label: 'Email inbox' },
] as const

type Chip = (typeof CHIPS)[number]['value']

function matches(row: Submission, chip: Chip) {
  if (chip === 'review') return row.needsReview
  if (chip === 'consent') return row.consent === 'Consent Pending'
  if (chip === 'duplicates') return row.flag === 'Duplicate blocked'
  if (chip === 'disputed') return row.flag === 'Disputed'
  if (chip === 'email') return row.viaEmail
  return true
}

/** Submissions with filter chips; the agency column only on the list page. */
export function SubmissionsTable({ rows, showAgency }: { rows: Submission[]; showAgency?: boolean }) {
  const { jobs, agencies } = usePartners()
  const [chip, setChip] = useState<Chip>('all')
  const chips = showAgency ? CHIPS : CHIPS.filter((item) => item.value !== 'email')
  const shown = rows.filter((row) => matches(row, chip))
  const columns = showAgency ? 10 : 9

  return (
    <div className="flex flex-col gap-3">
      <SegmentedControl className="shrink-0 self-start" aria-label="Filter submissions" value={chip} options={[...chips]} onChange={setChip} />
      <p className="text-sm font-semibold text-[#1A1A2E]">Showing {shown.length}</p>
      <DataTable minWidthClassName="min-w-[60rem]">
        <DataTableHead className="bg-[#F7F6FA]">
          <InfoTh label="Candidate" tip="The candidate the agency sent." />
          <InfoTh label="Job" tip="The job they were sent for." />
          {showAgency ? <InfoTh label="Agency" tip="Agency, and who submitted." /> : null}
          <InfoTh label="Submitted On" tip="When the candidate arrived." />
          <InfoTh label="Sniper Score" tip="AI score, shown after consent." />
          <InfoTh label="AI Verdict" tip="The AI’s short view of the match." />
          <InfoTh label="Consent" tip="Whether the candidate agreed to be processed." />
          <InfoTh label="Ownership" tip="Whether this agency owns the candidate for the ownership window." />
          <InfoTh label="Stage" tip="Where the candidate is in the pipeline." />
          <InfoTh label="Action" />
        </DataTableHead>
        <DataTableBody>
          {shown.length === 0 ? (
            <DataTableEmpty colSpan={columns}>No submissions here.</DataTableEmpty>
          ) : (
            shown.map((row) => {
              const agency = agencies.find((item) => item.id === row.agencyId)
              return (
                <DataTableRow key={row.id} className={ROW}>
                  <DataTableTd strong>
                    {row.candidate}
                    {row.flag ? (
                      <span className="mt-1 block">
                        <Tag tone={row.flag === 'Disputed' ? 'amber' : 'red'}>{row.flag}</Tag>
                      </span>
                    ) : null}
                  </DataTableTd>
                  <DataTableTd>{jobLabel(jobs.find((item) => item.id === row.jobId))}</DataTableTd>
                  {showAgency ? (
                    <DataTableTd>
                      {agency?.name ?? '—'}
                      <span className="block text-xs text-[#6B6B80]">{row.by}</span>
                    </DataTableTd>
                  ) : null}
                  <DataTableTd>
                    {formatPartnerDate(row.submittedOn)}
                    {showAgency ? null : <span className="block text-xs text-[#6B6B80]">by {row.by}</span>}
                  </DataTableTd>
                  <DataTableTd>{row.score ?? '—'}</DataTableTd>
                  <DataTableTd>{row.verdict || '—'}</DataTableTd>
                  <DataTableTd>
                    {row.consent ? <Tag tone={row.consent === 'Given' ? 'green' : 'amber'}>{row.consent}</Tag> : '—'}
                  </DataTableTd>
                  <DataTableTd>{row.ownership || '—'}</DataTableTd>
                  <DataTableTd>{row.stage || '—'}</DataTableTd>
                  <DataTableTd>
                    <RowMenu agency={agency} subject={row.candidate} showAgency={showAgency} />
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
