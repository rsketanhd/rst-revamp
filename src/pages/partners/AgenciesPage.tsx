import { useState } from 'react'
import { Download, Plus } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { PageContainer, PageHeader } from '../../components/layout'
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
} from '../../components/ui'
import {
  Crumb,
  FilterPanel,
  FormSelect,
  InfoTh,
  OutlineButton,
  PlacementsTable,
  PrimaryButton,
  ROW,
  SearchFilterBar,
  StatCards,
  StatusTag,
  countFilters,
} from '../../components/partners/shared'
import { csvLine, downloadFile } from '../../components/settings/billing/shared'
import { BulkAssignPanel } from '../../components/partners/agencies/BulkAssignPanel'
import { TierPanel } from '../../components/partners/agencies/TierPanel'
import { AssignmentsTable, SubmissionsTable } from '../../components/partners/agencies/AgencyTables'
import {
  AGENCY_TIPS,
  agencyFigures,
  emailPerformanceReport,
  termsLabel,
  toggleAgencyStatus,
} from '../../components/partners/agencies/agencyStats'
import {
  AGENCY_TYPES,
  INDUSTRIES,
  PARTNERS_TODAY,
  TEAM_USERS,
  daysUntil,
  formatPartnerDate,
  initialsOf,
  usePartners,
  type Tier,
} from '../../data/partners'

type View = 'agencies' | 'assignments' | 'submissions' | 'performance' | 'tiers'

const VIEWS: Array<{ value: View; label: string }> = [
  { value: 'agencies', label: 'Agencies' },
  { value: 'assignments', label: 'Job Assignments' },
  { value: 'submissions', label: 'Submissions' },
  { value: 'performance', label: 'Performance' },
  { value: 'tiers', label: 'Tiers' },
]

/** Recruitment Partners → Agencies. */
export function AgenciesPage() {
  const store = usePartners()
  const { agencies, submissions, assignments, jobs } = store
  const navigate = useNavigate()
  const [view, setView] = useState<View>('agencies')
  const [bulkOpen, setBulkOpen] = useState(false)

  const active = agencies.filter((agency) => agency.status === 'active')
  const recent = submissions.filter((item) => daysUntil(item.submittedOn) >= -30)
  const scored = submissions.filter((item) => item.score !== null)
  const matched = scored.filter((item) => (item.score ?? 0) >= 70).length
  const ending = agencies.filter((agency) => agency.agreementEnd && daysUntil(agency.agreementEnd) >= 0 && daysUntil(agency.agreementEnd) <= 30)
  const openAssignments = assignments.filter((item) => {
    const agency = agencies.find((entry) => entry.id === item.agencyId)
    return agency?.status === 'active' && jobs.find((job) => job.id === item.jobId)?.status === 'Open'
  })

  return (
    <PageContainer contentClassName="gap-5">
      <div>
        <Crumb>Agencies</Crumb>
        <PageHeader
          title="Agencies"
          subtitle="Recruitment agencies, their contacts and the agreed terms"
          actions={
            <>
              <OutlineButton onClick={() => setBulkOpen(true)}>Bulk Assign</OutlineButton>
              <PrimaryButton onClick={() => navigate('/agencies/new')}>
                <Plus className="size-4" aria-hidden="true" />
                Add Agency
              </PrimaryButton>
            </>
          }
        />
      </div>

      <StatCards
        cards={[
          {
            label: 'Active agencies',
            value: active.length,
            tip: 'Agencies that can get jobs now.',
            foot: 'Of all agencies',
            badge: agencies.length,
          },
          {
            label: 'Jobs assigned',
            value: new Set(assignments.map((item) => item.jobId)).size,
            tip: 'Jobs given to at least one agency.',
            foot: 'Active assignments',
            badge: openAssignments.length,
          },
          {
            label: 'Submissions (last 30 days)',
            value: recent.length,
            tip: 'Candidates agencies sent in the last 30 days.',
            foot: 'Needs review',
            badge: submissions.filter((item) => item.needsReview).length,
          },
          {
            label: 'AI match rate',
            value: scored.length ? `${Math.round((matched / scored.length) * 100)}%` : '–',
            tip: 'Scored submissions with a Sniper Score of 70 or more. A candidate is scored after they give consent.',
            foot: 'Scored after consent',
            badge: scored.length,
          },
          {
            label: 'Agreements ending',
            value: ending.length,
            tip: 'Agreements that end in the next 30 days. The Agency POC gets a reminder.',
            foot: 'Agency POC reminded',
            badge: '30\u00a0d',
          },
        ]}
      />

      <SegmentedControl className="shrink-0 self-start" aria-label="Agency views" value={view} options={VIEWS} onChange={setView} />

      <div className="flex min-w-0 flex-col gap-4">
        {view === 'agencies' ? <AgencyList /> : null}
        {view === 'assignments' ? (
          <>
            <div className="flex justify-end">
              <PrimaryButton onClick={() => setBulkOpen(true)}>
                <Plus className="size-4" aria-hidden="true" />
                Assign Job
              </PrimaryButton>
            </div>
            <AssignmentsTable rows={assignments} showAgency />
          </>
        ) : null}
        {view === 'submissions' ? <SubmissionsTable rows={submissions} showAgency /> : null}
        {view === 'performance' ? <PerformanceView /> : null}
        {view === 'tiers' ? <TiersView /> : null}
      </div>

      <BulkAssignPanel open={bulkOpen} onClose={() => setBulkOpen(false)} />
    </PageContainer>
  )
}

function AgencyList() {
  const store = usePartners()
  const { agencies, tiers } = store
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [filters, setFilters] = useState<Record<string, string>>({})
  const [filtering, setFiltering] = useState(false)
  const query = search.trim().toLowerCase()
  const rows = agencies.filter(
    (agency) =>
      agency.name.toLowerCase().includes(query) &&
      (!filters.status || agency.status === filters.status) &&
      (!filters.type || agency.type === filters.type) &&
      (!filters.specialisation || agency.specialisation.includes(filters.specialisation)) &&
      (!filters.poc || agency.poc === filters.poc || agency.extraPocs.includes(filters.poc)),
  )

  return (
    <>
      <SearchFilterBar
        value={search}
        onChange={setSearch}
        placeholder="Search by agency name"
        filterCount={countFilters(filters)}
        onFilter={() => setFiltering(true)}
      />
      <div>
        <p className="mb-3 text-sm font-semibold text-[#1A1A2E]" aria-live="polite">
          Showing {rows.length}
        </p>
        <DataTable minWidthClassName="min-w-[76rem]">
          <DataTableHead className="bg-[#F7F6FA]">
            <InfoTh label="Agency Name" tip={AGENCY_TIPS.name} />
            <InfoTh label="Primary Contact" tip={AGENCY_TIPS.contact} />
            <InfoTh label="Location" tip={AGENCY_TIPS.location} />
            <InfoTh label="Default Terms" tip={AGENCY_TIPS.terms} />
            <InfoTh label="Jobs Assigned" tip={AGENCY_TIPS.jobs} />
            <InfoTh label="Submissions" tip={AGENCY_TIPS.submissions} />
            <InfoTh label="Placements" tip={AGENCY_TIPS.placements} />
            <InfoTh label="Agreement Ends" tip={AGENCY_TIPS.agreement} />
            <InfoTh label="Agency Login" tip={AGENCY_TIPS.login} />
            <InfoTh label="Status" tip={AGENCY_TIPS.status} />
            <InfoTh label="Action" tip={AGENCY_TIPS.action} />
          </DataTableHead>
          <DataTableBody>
            {rows.length === 0 ? (
              <DataTableEmpty colSpan={11}>
                {agencies.length === 0 ? 'No agencies yet. Add your first agency.' : 'No agencies match your search.'}
              </DataTableEmpty>
            ) : (
              rows.map((agency) => {
                const figures = agencyFigures(agency, store)
                const terms = termsLabel(agency, tiers)
                const contact = agency.contacts[0]
                return (
                  <DataTableRow key={agency.id} className={ROW}>
                    <DataTableTd>
                      <div className="flex items-center gap-3">
                        <span
                          aria-hidden="true"
                          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#EAE7FA] text-xs font-bold text-[#2D2061]"
                        >
                          {initialsOf(agency.name)}
                        </span>
                        <span className="min-w-0">
                          <Link to={`/agencies/${agency.id}`} className="block font-semibold text-[#1A1A2E] hover:underline">
                            {agency.name}
                          </Link>
                          <span className="block text-xs text-[#6B6B80]">
                            {agency.login ? 'Can sign in' : 'No login · works by email'}
                          </span>
                        </span>
                      </div>
                    </DataTableTd>
                    <DataTableTd>
                      {contact ? (
                        <>
                          <span className="block">{contact.name}</span>
                          <span className="block text-xs text-[#6B6B80]">{contact.email}</span>
                        </>
                      ) : (
                        '—'
                      )}
                    </DataTableTd>
                    <DataTableTd>{[agency.city, agency.country].filter(Boolean).join(', ') || '—'}</DataTableTd>
                    <DataTableTd>
                      <span className="block">{terms.line}</span>
                      <span className="block text-xs text-[#6B6B80]">{terms.tier}</span>
                    </DataTableTd>
                    <DataTableTd className="tabular-nums">{figures.jobsAssigned}</DataTableTd>
                    <DataTableTd className="tabular-nums">{figures.submissions.length}</DataTableTd>
                    <DataTableTd className="tabular-nums">{figures.placements.length}</DataTableTd>
                    <DataTableTd>{formatPartnerDate(agency.agreementEnd, '—')}</DataTableTd>
                    <DataTableTd>{agency.login ? 'On' : 'Off'}</DataTableTd>
                    <DataTableTd>
                      <StatusTag status={agency.status} />
                    </DataTableTd>
                    <DataTableTd>
                      <ThreeDotsMenu
                        triggerLabel={`Actions for ${agency.name}`}
                        items={[
                          { id: 'view', label: 'View', onSelect: () => navigate(`/agencies/${agency.id}`) },
                          { id: 'edit', label: 'Edit', onSelect: () => navigate(`/agencies/${agency.id}/edit`) },
                          { id: 'report', label: 'Email Performance Report', onSelect: () => emailPerformanceReport(agency) },
                          {
                            id: 'status',
                            label: agency.status === 'active' ? 'Deactivate' : 'Activate',
                            destructive: agency.status === 'active',
                            dividerBefore: true,
                            onSelect: () => toggleAgencyStatus(agency),
                          },
                        ]}
                      />
                    </DataTableTd>
                  </DataTableRow>
                )
              })
            )}
          </DataTableBody>
        </DataTable>
      </div>

      <FilterPanel
        key={String(filtering)}
        open={filtering}
        value={filters}
        onApply={setFilters}
        onClose={() => setFiltering(false)}
        fields={[
          {
            key: 'status',
            label: 'Status',
            options: [
              { value: 'active', label: 'Active' },
              { value: 'inactive', label: 'Inactive' },
            ],
          },
          { key: 'type', label: 'Agency Type', options: AGENCY_TYPES },
          { key: 'specialisation', label: 'Specialisation', options: INDUSTRIES },
          { key: 'poc', label: 'Agency POC (internal)', options: TEAM_USERS },
        ]}
      />
    </>
  )
}

const PERIODS = [
  { value: '30', label: 'Last 30 days' },
  { value: '90', label: 'Last 90 days' },
  { value: 'year', label: 'This year' },
]

function PerformanceView() {
  const store = usePartners()
  const { agencies, placements } = store
  const navigate = useNavigate()
  const [period, setPeriod] = useState('90')
  const inPeriod = (date: string) => {
    if (!date) return false
    if (period === 'year') return date.slice(0, 4) === PARTNERS_TODAY.slice(0, 4)
    return daysUntil(date) >= -Number(period)
  }
  const scoped = {
    ...store,
    submissions: store.submissions.filter((item) => inPeriod(item.submittedOn)),
    placements: placements.filter((item) => inPeriod(item.hiredOn)),
  }
  const rows = agencies.map((agency) => ({ agency, figures: agencyFigures(agency, scoped) }))
  const due = placements.filter((item) => item.status === 'Confirmed').reduce((sum, item) => sum + item.agencyCommission, 0)
  const periodLabel = PERIODS.find((item) => item.value === period)?.label ?? ''

  function exportCsv() {
    const lines = [
      csvLine(['Agency', 'Status', 'Jobs Assigned', 'Submissions', 'Duplicate Rate', 'Owned %', 'AI Match Rate', 'Interview Rate', 'Offers', 'Placements', 'Avg. Time to First Submission', 'Avg. Time to Hire']),
      ...rows.map(({ agency, figures }) =>
        csvLine([
          agency.name,
          agency.status === 'active' ? 'Active' : 'Inactive',
          figures.jobsAssigned,
          figures.submissions.length,
          figures.duplicateRate,
          figures.ownedPct,
          figures.aiMatchRate,
          figures.interviewRate,
          figures.offers,
          figures.placements.length,
          figures.firstSubmission,
          figures.timeToHire,
        ]),
      ),
    ]
    downloadFile(`agency-performance-${period}.csv`, lines.join('\n'), 'text/csv;charset=utf-8')
    toast.success(`Agency performance for ${periodLabel.toLowerCase()} downloaded.`, { title: 'Export CSV' })
  }

  return (
    <>
      <StatCards
        cards={[
          {
            label: 'Placements to confirm',
            value: placements.filter((item) => item.status === 'To confirm').length,
            tip: 'Hires whose joining you have not confirmed yet.',
            foot: 'All agencies · joining not confirmed yet',
          },
          { label: 'Commission due', value: due, tip: 'Agency commission on confirmed placements.', foot: 'Confirmed placements, all time' },
        ]}
      />
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          <div className="w-44">
            <FormSelect
              aria-label="Period"
              placeholder={null}
              value={period}
              onChange={(event) => setPeriod(event.target.value)}
              options={PERIODS}
            />
          </div>
          <p className="text-sm text-[#6B6B80]">Counts the submissions and hires in the chosen time.</p>
        </div>
        <OutlineButton onClick={exportCsv}>
          <Download className="size-4" aria-hidden="true" />
          Export CSV
        </OutlineButton>
      </div>
      <DataTable minWidthClassName="min-w-[80rem]">
        <DataTableHead className="bg-[#F7F6FA]">
          <InfoTh label="Agency" tip="The agency and its status." />
          <InfoTh label="Jobs Assigned" tip={AGENCY_TIPS.jobs} />
          <InfoTh label="Submissions" tip="Candidates sent in the chosen time." />
          <InfoTh label="Duplicate Rate" tip="Submissions refused because you had the candidate already." />
          <InfoTh label="Owned %" tip="Submissions the agency owns for the ownership window." />
          <InfoTh label="AI Match Rate" tip="Scored submissions with a Sniper Score of 70 or more." />
          <InfoTh label="Interview Rate" tip="Submissions that reached an interview." />
          <InfoTh label="Offers" tip="Submissions that got an offer." />
          <InfoTh label="Placements" tip="Hires in the chosen time." />
          <InfoTh label="Avg. Time to First Submission" tip="From assigning a job to the first candidate." />
          <InfoTh label="Avg. Time to Hire" tip="From submission to hire." />
          <InfoTh label="Action" />
        </DataTableHead>
        <DataTableBody>
          {rows.length === 0 ? (
            <DataTableEmpty colSpan={12}>No agencies yet.</DataTableEmpty>
          ) : (
            rows.map(({ agency, figures }) => (
              <DataTableRow key={agency.id} className={ROW}>
                <DataTableTd>
                  <Link to={`/agencies/${agency.id}`} className="block font-semibold text-[#1A1A2E] hover:underline">
                    {agency.name}
                  </Link>
                  <span className="block text-xs text-[#6B6B80]">{agency.status === 'active' ? 'Active' : 'Inactive'}</span>
                </DataTableTd>
                <DataTableTd className="tabular-nums">{figures.jobsAssigned}</DataTableTd>
                <DataTableTd className="tabular-nums">{figures.submissions.length}</DataTableTd>
                <DataTableTd>{figures.duplicateRate}</DataTableTd>
                <DataTableTd>{figures.ownedPct}</DataTableTd>
                <DataTableTd>{figures.aiMatchRate}</DataTableTd>
                <DataTableTd>{figures.interviewRate}</DataTableTd>
                <DataTableTd className="tabular-nums">{figures.offers}</DataTableTd>
                <DataTableTd className="tabular-nums">{figures.placements.length}</DataTableTd>
                <DataTableTd>{figures.firstSubmission}</DataTableTd>
                <DataTableTd>{figures.timeToHire}</DataTableTd>
                <DataTableTd>
                  <ThreeDotsMenu
                    triggerLabel={`Actions for ${agency.name}`}
                    items={[
                      { id: 'view', label: 'View', onSelect: () => navigate(`/agencies/${agency.id}`) },
                      { id: 'report', label: 'Email Performance Report', onSelect: () => emailPerformanceReport(agency) },
                    ]}
                  />
                </DataTableTd>
              </DataTableRow>
            ))
          )}
        </DataTableBody>
      </DataTable>

      <section className="mt-2 flex flex-col gap-3">
        <div>
          <h2 className="text-base font-bold text-[#1A1A2E]">Placements</h2>
          <p className="mt-1 text-sm text-[#6B6B80]">
            A hired candidate appears here within a few minutes. The fee counts from the day you confirm that the candidate
            joined.
          </p>
        </div>
        <PlacementsTable rows={placements.filter((item) => item.agencyId)} showClient showAgency />
      </section>
    </>
  )
}

function TiersView() {
  const { tiers, agencies } = usePartners()
  const [editing, setEditing] = useState<Tier | null | undefined>(undefined)

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="min-w-0 flex-1 basis-72 text-sm text-[#6B6B80]">
          A tier gives its agencies their default terms. A value set on the agency itself overrides the tier.
        </p>
        <PrimaryButton onClick={() => setEditing(null)}>
          <Plus className="size-4" aria-hidden="true" />
          Add New Tier
        </PrimaryButton>
      </div>
      <DataTable minWidthClassName="min-w-[56rem]">
        <DataTableHead className="bg-[#F7F6FA]">
          <InfoTh label="Tier" tip="The tier’s name." />
          <InfoTh label="Default Commission" tip="Share of the candidate’s CTC the agency earns." />
          <InfoTh label="Payment Terms" tip="When you pay the agency." />
          <InfoTh label="Replacement Period" tip="If the hire leaves within this time, the agency replaces them." />
          <InfoTh label="Release jobs after" tip="Days after a job opens before agencies on this tier see it." />
          <InfoTh label="Agencies on this tier" />
          <InfoTh label="Action" />
        </DataTableHead>
        <DataTableBody>
          {tiers.map((tier) => {
            const onTier = agencies.filter((agency) => agency.tierId === tier.id)
            return (
              <DataTableRow key={tier.id} className={ROW}>
                <DataTableTd strong>{tier.name}</DataTableTd>
                <DataTableTd>{tier.commissionPct}% of CTC</DataTableTd>
                <DataTableTd>{tier.paymentDays} days after joining</DataTableTd>
                <DataTableTd>{tier.replacementDays} days</DataTableTd>
                <DataTableTd>{tier.releaseDay === 0 ? 'Day 0 (immediately)' : `Day ${tier.releaseDay}`}</DataTableTd>
                <DataTableTd className="!whitespace-normal">
                  {onTier.length ? onTier.map((agency) => agency.name).join(', ') : '—'}
                </DataTableTd>
                <DataTableTd>
                  <ThreeDotsMenu
                    triggerLabel={`Actions for ${tier.name}`}
                    items={[{ id: 'edit', label: 'Edit', onSelect: () => setEditing(tier) }]}
                  />
                </DataTableTd>
              </DataTableRow>
            )
          })}
        </DataTableBody>
      </DataTable>
      {editing !== undefined ? <TierPanel key={editing?.id ?? 'new'} tier={editing} onClose={() => setEditing(undefined)} /> : null}
    </>
  )
}
