import { useState } from 'react'
import { Mail, UserPlus } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { PageContainer } from '../../components/layout'
import {
  DataTable,
  DataTableBody,
  DataTableEmpty,
  DataTableHead,
  DataTableRow,
  DataTableTd,
  toast,
} from '../../components/ui'
import {
  ActivityTab,
  AgreementCard,
  DetailHeader,
  DetailList,
  DocumentsTab,
  FormSelect,
  InfoTh,
  InvitePanel,
  OutlineButton,
  PlacementsTable,
  PrimaryButton,
  PrimaryMark,
  ROW,
  StatCards,
  TabBar,
  TabIntro,
  Tag,
} from '../../components/partners/shared'
import { AssignmentsTable, SubmissionsTable } from '../../components/partners/agencies/AgencyTables'
import {
  agencyFigures,
  emailPerformanceReport,
  termsLabel,
  toggleAgencyStatus,
} from '../../components/partners/agencies/agencyStats'
import { formatPartnerDate, partnerActions, usePartners, type Agency } from '../../data/partners'

type AgencyTab = 'overview' | 'users' | 'jobs' | 'submissions' | 'performance' | 'documents' | 'activity'

const AGENCY_ROLES = ['Agency Admin', 'Recruiter']

/** Recruitment Partners → Agencies → one agency. */
export function AgencyDetailPage() {
  const { agencyId } = useParams()
  const store = usePartners()
  const navigate = useNavigate()
  const [tab, setTab] = useState<AgencyTab>('overview')
  const agency = store.agencies.find((item) => item.id === agencyId)

  if (!agency) {
    return (
      <PageContainer contentClassName="items-start gap-3">
        <h1 className="text-xl font-bold text-[#2D2061]">Agency not found</h1>
        <p className="text-sm text-[#6B6B80]">It may have been removed, or the link is wrong.</p>
        <Link to="/agencies" className="text-sm font-semibold text-[#2D2061] underline underline-offset-2">
          Back to Agencies
        </Link>
      </PageContainer>
    )
  }

  const figures = agencyFigures(agency, store)
  const terms = termsLabel(agency, store.tiers)
  const documents = store.documents.filter((item) => item.partnerId === agency.id)
  const activity = store.activity.filter((item) => item.partnerId === agency.id)
  const email = agency.contacts[0]?.email
  const active = agency.status === 'active'

  return (
    <PageContainer contentClassName="gap-5">
      <DetailHeader
        back="/agencies"
        backLabel="Back to Agencies"
        title={agency.name}
        status={agency.status}
        meta={[
          terms.tier,
          `${terms.terms.commissionPct}% of CTC`,
          `Agency POC (internal) ${agency.poc}`,
          `Partner since ${formatPartnerDate(agency.partnerSince)}`,
        ]}
        actions={
          <>
            <OutlineButton onClick={() => toggleAgencyStatus(agency)}>{active ? 'Deactivate' : 'Activate'}</OutlineButton>
            <PrimaryButton onClick={() => navigate(`/agencies/${agency.id}/edit`)}>Edit Agency</PrimaryButton>
          </>
        }
      />

      <StatCards
        cards={[
          { label: 'Submissions', value: figures.submissions.length, tip: 'Candidates this agency has sent you.' },
          { label: 'Owned %', value: figures.ownedPct, tip: 'Submissions the agency owns for the ownership window.' },
          { label: 'Duplicate rate', value: figures.duplicateRate, tip: 'Submissions refused because you had the candidate already.' },
          { label: 'Interview rate', value: figures.interviewRate, tip: 'Submissions that reached an interview.' },
          { label: 'Placements', value: figures.placements.length, tip: 'Hires that came from this agency.' },
          { label: 'Commission due', value: figures.commissionDue, tip: 'Commission on confirmed placements.' },
        ]}
      />

      {!agency.login ? (
        <p className="flex flex-wrap items-center gap-2 rounded-xl border border-[#E4E1EE] bg-[#F7F6FA] px-4 py-3 text-sm text-[#1A1A2E] [overflow-wrap:anywhere]">
          <Mail className="size-4 shrink-0 text-[#6D5BD0]" aria-hidden="true" />
          {email ? (
            <span>
              This agency works by email: <strong>{email}</strong>
            </span>
          ) : (
            <span>This agency works by email. Add a contact with an email address.</span>
          )}
        </p>
      ) : null}

      <TabBar
        label="Agency sections"
        value={tab}
        onChange={setTab}
        tabs={[
          { value: 'overview', label: 'Overview' },
          { value: 'users', label: 'Users' },
          { value: 'jobs', label: 'Assigned Jobs' },
          { value: 'submissions', label: 'Submissions' },
          { value: 'performance', label: 'Performance' },
          { value: 'documents', label: 'Documents', count: documents.length },
          { value: 'activity', label: 'Activity log' },
        ]}
      />

      <div role="tabpanel" className="flex min-w-0 flex-col gap-4">
        {tab === 'overview' ? (
          <Overview agency={agency} documents={documents.length} onDocuments={() => setTab('documents')} />
        ) : null}
        {tab === 'users' ? <UsersTab agency={agency} /> : null}
        {tab === 'jobs' ? <AssignmentsTable rows={figures.assignments} /> : null}
        {tab === 'submissions' ? <SubmissionsTable rows={figures.submissions} /> : null}
        {tab === 'performance' ? <PerformanceTab agency={agency} /> : null}
        {tab === 'documents' ? <DocumentsTab partnerId={agency.id} kind="agency" /> : null}
        {tab === 'activity' ? <ActivityTab entries={activity} /> : null}
      </div>
    </PageContainer>
  )
}

function Overview({ agency, documents, onDocuments }: { agency: Agency; documents: number; onDocuments: () => void }) {
  const { tiers } = usePartners()
  const { terms, tier } = termsLabel(agency, tiers)
  const location = [agency.city, agency.country].filter(Boolean).join(', ')
  const agreement =
    agency.agreementStart || agency.agreementEnd
      ? `${formatPartnerDate(agency.agreementStart)} to ${formatPartnerDate(agency.agreementEnd)}`
      : ''

  return (
    <>
      <AgreementCard
        key={`${agency.agreementStart}-${agency.agreementEnd}`}
        start={agency.agreementStart}
        end={agency.agreementEnd}
        onSave={(start, end) => {
          partnerActions.setAgencyAgreement(agency.id, start, end)
          toast.success('Agreement dates saved.', { title: agency.name })
        }}
      />
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E4E1EE] bg-white p-4 sm:px-5">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#6B6B80]">Documents</p>
          <p className="mt-1 text-base font-bold text-[#1A1A2E]">{documents} on file</p>
        </div>
        <OutlineButton onClick={onDocuments}>Open Documents</OutlineButton>
      </div>
      <DetailList
        rows={[
          [
            'Agency',
            <span key="agency" className="inline-flex flex-wrap items-center gap-2">
              {agency.name}
              <Tag tone={agency.status === 'active' ? 'green' : 'grey'}>{agency.status === 'active' ? 'Active' : 'Inactive'}</Tag>
            </span>,
          ],
          ['Agency Login', agency.login ? 'Yes · its people can sign in' : 'No · works by email'],
          [
            'Agency POCs',
            agency.contacts.length ? (
              <ul key="contacts" className="flex flex-col gap-1">
                {agency.contacts.map((contact, index) => (
                  <li key={`${contact.email}-${index}`}>
                    {contact.name} · {contact.email}
                    {index === 0 ? <PrimaryMark /> : null}
                  </li>
                ))}
              </ul>
            ) : (
              ''
            ),
          ],
          ['GST / Tax No.', agency.taxNo],
          ['Agency Type', agency.type],
          ['Location', location],
          ['Website', agency.website],
          ['Phone', agency.phone],
          ['Specialisation', agency.specialisation.join(', ')],
          [
            'Internal POCs',
            <ul key="pocs" className="flex flex-col gap-1">
              <li>
                {agency.poc}
                <PrimaryMark />
              </li>
              {agency.extraPocs.map((name) => (
                <li key={name}>{name}</li>
              ))}
            </ul>,
          ],
          [
            'Terms',
            `${tier} · ${terms.commissionPct}% of CTC · pay ${terms.paymentDays} days · replacement ${terms.replacementDays} days`,
          ],
          ['Ownership window', agency.ownershipDays ? `${agency.ownershipDays} days` : 'Account default'],
          ['Agreement', agreement],
          ['Agreement Notes', agency.agreementNotes],
          ['Partner since', formatPartnerDate(agency.partnerSince)],
        ]}
      />
    </>
  )
}

function UsersTab({ agency }: { agency: Agency }) {
  const { users } = usePartners()
  const [inviting, setInviting] = useState<{ name: string; email: string } | null | undefined>(undefined)
  const rows = users.filter((user) => user.partnerId === agency.id)
  const active = agency.status === 'active'

  return (
    <>
      <div className="rounded-xl border border-[#E4E1EE] bg-white p-4 sm:p-5">
        <p className="text-base font-bold text-[#1A1A2E]">Agency Login</p>
        <p className="mt-1 text-sm text-[#6B6B80]">
          Users of {agency.name} can sign in and see the jobs assigned to the agency. What they can do comes from their
          agency role.
        </p>
        {!active ? (
          <p className="mt-3 rounded-lg bg-[#FFF8E8] px-4 py-2.5 text-sm text-[#92400E]">
            {agency.name} is not active, so nobody there can sign in.
          </p>
        ) : null}
      </div>
      <TabIntro
        actions={
          <>
            <OutlineButton
              className="!border-[#D5D2E2]"
              onClick={() => toast.success('Agency roles are set in Settings › Role Management.', { title: 'Roles & permissions' })}
            >
              Roles & permissions
            </OutlineButton>
            <PrimaryButton onClick={() => setInviting(null)}>
              <UserPlus className="size-4" aria-hidden="true" />
              Invite Agency User
            </PrimaryButton>
          </>
        }
      >
        <strong className="text-[#1A1A2E]">
          {rows.length} Agency {rows.length === 1 ? 'user' : 'users'}.
        </strong>{' '}
        The contacts are listed too. Invite them from Action, or invite somebody new.
      </TabIntro>
      <DataTable minWidthClassName="min-w-[56rem]">
        <DataTableHead className="bg-[#F7F6FA]">
          <InfoTh label="Name" />
          <InfoTh label="Email Address" />
          <InfoTh label="User type" />
          <InfoTh label="Role" tip="What they can do." />
          <InfoTh label="Last Seen" />
          <InfoTh label="Status" />
          <InfoTh label="Action" />
        </DataTableHead>
        <DataTableBody>
          {rows.length === 0 ? (
            <DataTableEmpty colSpan={7}>No contacts or users yet.</DataTableEmpty>
          ) : (
            rows.map((user) => (
              <DataTableRow key={user.id} className={ROW}>
                <DataTableTd strong>{user.name}</DataTableTd>
                <DataTableTd>{user.email}</DataTableTd>
                <DataTableTd>{user.status === 'contact' ? '—' : 'Agency user'}</DataTableTd>
                <DataTableTd>{user.role || '—'}</DataTableTd>
                <DataTableTd>{user.lastSeen || '—'}</DataTableTd>
                <DataTableTd>
                  {user.status === 'contact' ? (
                    <Tag>Contact only</Tag>
                  ) : user.status === 'invited' ? (
                    <>
                      <Tag tone="amber">Invited</Tag>
                      {user.inviteUntil ? (
                        <span className="mt-1 block text-xs text-[#6B6B80]">Link works until {user.inviteUntil}</span>
                      ) : null}
                    </>
                  ) : (
                    <Tag tone="green">Active</Tag>
                  )}
                </DataTableTd>
                <DataTableTd>
                  {user.status === 'contact' ? (
                    <OutlineButton
                      className="!h-9 !border-[#D5D2E2] px-3"
                      aria-label={`Invite ${user.name}`}
                      onClick={() => setInviting({ name: user.name, email: user.email })}
                    >
                      Invite
                    </OutlineButton>
                  ) : user.status === 'invited' ? (
                    <OutlineButton
                      className="!h-9 !border-[#D5D2E2] px-3"
                      aria-label={`Resend the invitation to ${user.name}`}
                      onClick={() => toast.success(`Invitation sent again to ${user.email}.`, { title: 'Invite' })}
                    >
                      Resend
                    </OutlineButton>
                  ) : (
                    '—'
                  )}
                </DataTableTd>
              </DataTableRow>
            ))
          )}
        </DataTableBody>
      </DataTable>
      {inviting !== undefined ? (
        <InvitePanel
          partnerId={agency.id}
          kind="agency"
          roles={AGENCY_ROLES}
          person={inviting ?? undefined}
          onClose={() => setInviting(undefined)}
        />
      ) : null}
    </>
  )
}

function PerformanceTab({ agency }: { agency: Agency }) {
  const store = usePartners()
  const [period, setPeriod] = useState('90')
  const figures = agencyFigures(agency, store)
  const items: Array<[string, string | number]> = [
    ['Jobs Assigned', figures.jobsAssigned],
    ['Submissions', figures.submissions.length],
    ['Duplicate Rate', figures.duplicateRate],
    ['Owned %', figures.ownedPct],
    ['AI Match Rate', figures.aiMatchRate],
    ['Interview Rate', figures.interviewRate],
    ['Offers', figures.offers],
    ['Placements', figures.placements.length],
    ['Avg. Time to First Submission', figures.firstSubmission],
    ['Avg. Time to Hire', figures.timeToHire],
  ]

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="w-44">
          <FormSelect
            aria-label="Period"
            placeholder={null}
            value={period}
            onChange={(event) => setPeriod(event.target.value)}
            options={[
              { value: '30', label: 'Last 30 days' },
              { value: '90', label: 'Last 90 days' },
              { value: 'year', label: 'This year' },
            ]}
          />
        </div>
        <OutlineButton onClick={() => emailPerformanceReport(agency)}>
          <Mail className="size-4" aria-hidden="true" />
          Email Performance Report
        </OutlineButton>
      </div>
      <section className="rounded-xl border border-[#E4E1EE] bg-white p-4 sm:p-5">
        <h2 className="text-base font-bold text-[#1A1A2E]">Performance</h2>
        <p className="mt-1 text-sm text-[#6B6B80]">Counts the submissions and hires in the chosen time.</p>
        <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3 lg:grid-cols-5">
          {items.map(([label, value]) => (
            <div key={label} className="min-w-0">
              <dt className="text-[13px] text-[#6B6B80]">{label}</dt>
              <dd className="mt-0.5 text-lg font-bold tabular-nums text-[#1A1A2E]">{value}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className="flex flex-col gap-3">
        <div>
          <h2 className="text-base font-bold text-[#1A1A2E]">Placements</h2>
          <p className="mt-1 text-sm text-[#6B6B80]">
            A hired candidate appears here within a few minutes. The fee counts from the day you confirm that the candidate
            joined.
          </p>
        </div>
        <PlacementsTable rows={figures.placements} showClient />
      </section>
    </>
  )
}
