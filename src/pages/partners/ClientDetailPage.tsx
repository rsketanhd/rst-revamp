import { useState } from 'react'
import { Link2, Plus, UserPlus } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { PageContainer } from '../../components/layout'
import {
  Checkbox,
  DataTable,
  DataTableBody,
  DataTableEmpty,
  DataTableHead,
  DataTableRow,
  DataTableTd,
  SegmentedControl,
  SidePanel,
  ThreeDotsMenu,
  toast,
} from '../../components/ui'
import {
  ActivityTab,
  AgreementCard,
  DetailHeader,
  DetailList,
  DocumentsTab,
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
import {
  clientFeeLabel,
  formatPartnerDate,
  partnerActions,
  usePartners,
  type Client,
} from '../../data/partners'

type ClientTab = 'overview' | 'users' | 'jobs' | 'endorsed' | 'endClients' | 'placements' | 'documents' | 'configuration' | 'activity'

const REQUIRED_DOCUMENT = 'Client Agreement (signed)'
const CLIENT_ROLES = ['Client Admin', 'Hiring Manager', 'Interviewer']

/** Recruitment Partners → Clients → one client. */
export function ClientDetailPage() {
  const { clientId } = useParams()
  const data = usePartners()
  const navigate = useNavigate()
  const [tab, setTab] = useState<ClientTab>('overview')
  const client = data.clients.find((item) => item.id === clientId)

  if (!client) {
    return (
      <PageContainer contentClassName="items-start gap-3">
        <h1 className="text-xl font-bold text-[#2D2061]">Client not found</h1>
        <p className="text-sm text-[#6B6B80]">It may have been removed, or the link is wrong.</p>
        <Link to="/clients" className="text-sm font-semibold text-[#2D2061] underline underline-offset-2">
          Back to Clients
        </Link>
      </PageContainer>
    )
  }

  const users = data.users.filter((user) => user.partnerId === client.id)
  const jobs = data.jobs.filter((job) => job.clientId === client.id)
  const documents = data.documents.filter((item) => item.partnerId === client.id)
  const placements = data.placements.filter((item) => jobs.some((job) => job.id === item.jobId))
  const missing = documents.some((item) => item.category === 'Agreement') ? undefined : REQUIRED_DOCUMENT
  const active = client.status === 'active'

  function toggleStatus() {
    const next = active ? 'inactive' : 'active'
    partnerActions.setClientStatus(client!.id, next)
    toast.success(`${client!.name} is ${next} now.`, { title: 'Clients' })
  }

  return (
    <PageContainer contentClassName="gap-5">
      <DetailHeader
        back="/clients"
        backLabel="Back to Clients"
        title={client.name}
        status={client.status}
        meta={[client.industry, `Client POC ${client.poc}`, clientFeeLabel(client)]}
        actions={
          <>
            <OutlineButton onClick={toggleStatus}>{active ? 'Deactivate' : 'Activate'}</OutlineButton>
            <OutlineButton onClick={() => navigate(`/clients/${client.id}/edit`)}>Edit</OutlineButton>
            <PrimaryButton
              disabled={!active}
              title={active ? undefined : 'Activate the client first.'}
              onClick={() => navigate('/jobs/new')}
            >
              <Plus className="size-4" aria-hidden="true" />
              Create Job for Client
            </PrimaryButton>
          </>
        }
      />

      <StatCards
        cards={[
          { label: 'Open jobs', value: jobs.filter((job) => job.status === 'Open').length, tip: 'Linked jobs that are open now.' },
          { label: 'Endorsed', value: 0, tip: 'Candidates you shared with this client.' },
          { label: 'Client interviews', value: 0, tip: 'Interviews the client has booked.' },
          { label: 'Placements', value: placements.length, tip: 'Hires for this client.' },
          {
            label: 'Fees due',
            value: placements.filter((item) => item.status === 'Confirmed').length,
            tip: 'Confirmed placements not paid yet.',
          },
        ]}
      />

      <TabBar
        label="Client sections"
        value={tab}
        onChange={setTab}
        tabs={[
          { value: 'overview', label: 'Overview' },
          { value: 'users', label: 'Users & Access', count: users.length },
          { value: 'jobs', label: 'Jobs', count: jobs.length },
          { value: 'endorsed', label: 'Endorsed', count: 0 },
          { value: 'endClients', label: 'End Clients', count: client.endClients.length },
          { value: 'placements', label: 'Placements' },
          { value: 'documents', label: 'Documents', count: documents.length, note: missing ? '1 needs attention' : undefined },
          { value: 'configuration', label: 'Configuration' },
          { value: 'activity', label: 'Activity log' },
        ]}
      />

      <div role="tabpanel" className="flex flex-col gap-4">
        {tab === 'overview' ? (
          <Overview client={client} documents={documents.length} missing={missing} onDocuments={() => setTab('documents')} />
        ) : null}
        {tab === 'users' ? <UsersTab client={client} /> : null}
        {tab === 'jobs' ? <JobsTab client={client} /> : null}
        {tab === 'endorsed' ? <EndorsedTab /> : null}
        {tab === 'endClients' ? <EndClientsTab client={client} /> : null}
        {tab === 'placements' ? (
          <>
            <TabIntro>
              A hired candidate appears here within a few minutes. The fee counts from the day you confirm that the
              candidate joined.
            </TabIntro>
            <PlacementsTable rows={placements} showAgency />
          </>
        ) : null}
        {tab === 'documents' ? <DocumentsTab partnerId={client.id} kind="client" missing={missing} /> : null}
        {tab === 'configuration' ? <ConfigurationTab client={client} /> : null}
        {tab === 'activity' ? (
          <ActivityTab entries={data.activity.filter((entry) => entry.partnerId === client.id)} />
        ) : null}
      </div>
    </PageContainer>
  )
}

function Overview({
  client,
  documents,
  missing,
  onDocuments,
}: {
  client: Client
  documents: number
  missing?: string
  onDocuments: () => void
}) {
  const feeModel = { fixed: 'Fixed fee', variable: 'Variable fee', both: 'Fixed + Variable' }[client.feeModel]
  return (
    <>
      <AgreementCard
        start={client.agreementStart}
        end={client.agreementEnd}
        onSave={(start, end) => partnerActions.setClientAgreement(client.id, start, end)}
      />
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#E4E1EE] bg-white px-4 py-3 sm:px-5">
        <p className="text-sm font-bold text-[#1A1A2E]">Documents</p>
        <p className="text-[13px] text-[#6B6B80]">{documents} on file</p>
        {missing ? <Tag tone="red">{missing}: missing</Tag> : null}
        <button
          type="button"
          onClick={onDocuments}
          className="ml-auto text-sm font-semibold text-[#2D2061] underline underline-offset-2"
        >
          Open Documents{missing ? ' (1 needs attention)' : ''}
        </button>
      </div>
      <DetailList
        rows={[
          ['Client Name', client.name],
          ['Status', client.status === 'active' ? <Tag tone="green">Active</Tag> : <Tag>Inactive</Tag>],
          ['Client Industry', client.industry],
          ['Location', client.locations.filter(Boolean).join(' · ')],
          ['Domain', client.domains.filter(Boolean).join(' · ')],
          [
            'Website',
            client.website ? (
              <a href={client.website} target="_blank" rel="noreferrer" className="text-[#2D2061] underline underline-offset-2">
                {client.website}
              </a>
            ) : (
              ''
            ),
          ],
          [
            'Client Contacts',
            client.contacts.length ? (
              <ul className="flex flex-col gap-1">
                {client.contacts.map((item, index) => (
                  <li key={item.email || index}>
                    {[item.name, item.email, item.phone].filter(Boolean).join(' · ')}
                    {index === 0 ? <PrimaryMark /> : null}
                  </li>
                ))}
              </ul>
            ) : (
              ''
            ),
          ],
          [
            'Client POCs',
            <ul className="flex flex-col gap-1">
              {[client.poc, ...client.extraPocs].map((name, index) => (
                <li key={name}>
                  {name}
                  {index === 0 ? <PrimaryMark /> : null}
                </li>
              ))}
            </ul>,
          ],
          ['Lead Recruiter', client.leadRecruiter],
          [
            'Fee terms',
            [feeModel, clientFeeLabel(client), client.replacementDays ? `replacement ${client.replacementDays} days` : '']
              .filter(Boolean)
              .join(' · '),
          ],
          ['Sub-vendor agencies', client.subVendors ? 'Allowed' : 'Not allowed'],
          ['Client Login', client.login ? 'On' : 'Off'],
          ['Added on', formatPartnerDate(client.addedOn)],
        ]}
      />
    </>
  )
}

function UsersTab({ client }: { client: Client }) {
  const { users } = usePartners()
  const [inviting, setInviting] = useState<{ name: string; email: string } | null | undefined>(undefined)
  const rows = users.filter((user) => user.partnerId === client.id)
  const signedIn = rows.filter((user) => user.status !== 'contact').length

  return (
    <>
      <div className="rounded-xl border border-[#E4E1EE] bg-white p-4 sm:p-5">
        <p className="text-base font-bold text-[#1A1A2E]">Client Login</p>
        <p className="mt-1 text-sm text-[#6B6B80]">
          Users of {client.name} can sign in and see only the jobs given to them. What they can do comes from their
          client role.
        </p>
        {!client.login ? (
          <p className="mt-3 rounded-lg bg-[#FFF8E8] px-4 py-2.5 text-sm text-[#92400E]">
            Client login is off, so nobody at {client.name} can sign in. Turn it on with Edit.
          </p>
        ) : null}
      </div>
      <TabIntro
        actions={
          <>
            <OutlineButton
              className="!border-[#D5D2E2]"
              onClick={() => toast.success('Client roles are set in Settings › Role Management.', { title: 'Roles & permissions' })}
            >
              Roles & permissions
            </OutlineButton>
            <PrimaryButton onClick={() => setInviting(null)}>
              <UserPlus className="size-4" aria-hidden="true" />
              Invite Client User
            </PrimaryButton>
          </>
        }
      >
        <strong className="text-[#1A1A2E]">
          {signedIn} Client {signedIn === 1 ? 'user' : 'users'}.
        </strong>{' '}
        The contacts are listed too. Invite them from Action, or invite somebody new.
      </TabIntro>
      <DataTable minWidthClassName="min-w-[56rem]">
        <DataTableHead className="bg-[#F7F6FA]">
          <InfoTh label="Name" />
          <InfoTh label="Email Address" />
          <InfoTh label="Role" tip="What they can do." />
          <InfoTh label="Job access" tip="The jobs they can see." />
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
                <DataTableTd>{user.role || '—'}</DataTableTd>
                <DataTableTd>{user.jobAccess || '—'}</DataTableTd>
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
                      disabled={!client.login}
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
          partnerId={client.id}
          kind="client"
          roles={CLIENT_ROLES}
          person={inviting ?? undefined}
          onClose={() => setInviting(undefined)}
        />
      ) : null}
    </>
  )
}

function JobsTab({ client }: { client: Client }) {
  const { jobs, assignments, submissions } = usePartners()
  const [linking, setLinking] = useState(false)
  const rows = jobs.filter((job) => job.clientId === client.id)

  return (
    <>
      <TabIntro
        actions={
          <OutlineButton onClick={() => setLinking(true)}>
            <Link2 className="size-4" aria-hidden="true" />
            Link Jobs
          </OutlineButton>
        }
      >
        Jobs linked to this client. Create a job from the button at the top, or link jobs that exist already.
      </TabIntro>
      <DataTable minWidthClassName="min-w-[72rem]">
        <DataTableHead className="bg-[#F7F6FA]">
          <InfoTh label="Job Title" />
          <InfoTh label="Assigned Recruiter" />
          <InfoTh label="Hiring Manager" />
          <InfoTh label="End Client (optional)" />
          <InfoTh label="Status" />
          <InfoTh label="Openings" />
          <InfoTh label="Assigned Agencies" />
          <InfoTh label="Submissions" />
          <InfoTh label="Endorsed" />
          <InfoTh label="Placements" />
          <InfoTh label="Client Fee" />
        </DataTableHead>
        <DataTableBody>
          {rows.length === 0 ? (
            <DataTableEmpty colSpan={11}>No jobs are linked to this client yet.</DataTableEmpty>
          ) : (
            rows.map((job) => (
              <DataTableRow key={job.id} className={ROW}>
                <DataTableTd strong>
                  {job.code} - {job.title}
                </DataTableTd>
                <DataTableTd>{job.recruiter || '—'}</DataTableTd>
                <DataTableTd>{job.hiringManager || '—'}</DataTableTd>
                <DataTableTd>{job.endClient || '—'}</DataTableTd>
                <DataTableTd>
                  <Tag tone={job.status === 'Open' ? 'green' : 'grey'}>{job.status}</Tag>
                </DataTableTd>
                <DataTableTd className="tabular-nums">{job.openings}</DataTableTd>
                <DataTableTd className="tabular-nums">
                  {assignments.filter((item) => item.jobId === job.id).length}
                </DataTableTd>
                <DataTableTd className="tabular-nums">
                  {submissions.filter((item) => item.jobId === job.id).length}
                </DataTableTd>
                <DataTableTd className="tabular-nums">0</DataTableTd>
                <DataTableTd className="tabular-nums">0</DataTableTd>
                <DataTableTd>{clientFeeLabel(client)}</DataTableTd>
              </DataTableRow>
            ))
          )}
        </DataTableBody>
      </DataTable>
      {linking ? <LinkJobsPanel client={client} onClose={() => setLinking(false)} /> : null}
    </>
  )
}

function LinkJobsPanel({ client, onClose }: { client: Client; onClose: () => void }) {
  const { jobs } = usePartners()
  const free = jobs.filter((job) => !job.clientId)
  const [chosen, setChosen] = useState<string[]>([])
  return (
    <SidePanel
      open
      onClose={onClose}
      title="Link jobs"
      footer={
        <>
          <OutlineButton onClick={onClose}>Cancel</OutlineButton>
          <PrimaryButton
            disabled={chosen.length === 0}
            onClick={() => {
              partnerActions.linkJobs(client.id, chosen)
              toast.success(`${chosen.length} ${chosen.length === 1 ? 'job' : 'jobs'} linked to ${client.name}.`, {
                title: 'Jobs',
              })
              onClose()
            }}
          >
            Link {chosen.length || ''} {chosen.length === 1 ? 'job' : 'jobs'}
          </PrimaryButton>
        </>
      }
    >
      <p className="mb-4 text-sm text-[#6B6B80]">Jobs that aren’t linked to a client yet.</p>
      {free.length === 0 ? (
        <p className="text-sm text-[#6B6B80]">Every job is linked to a client already.</p>
      ) : (
        <ul className="flex flex-col divide-y divide-[#EEEDF3] rounded-xl border border-[#E4E1EE]">
          {free.map((job) => (
            <li key={job.id} className="px-4 py-3">
              <Checkbox
                label={`${job.code} · ${job.title}`}
                checked={chosen.includes(job.id)}
                onChange={(event) =>
                  setChosen((current) =>
                    event.target.checked ? [...current, job.id] : current.filter((id) => id !== job.id),
                  )
                }
              />
            </li>
          ))}
        </ul>
      )}
    </SidePanel>
  )
}

function EndorsedTab() {
  return (
    <>
      <TabIntro>
        Candidates endorsed to this client. They can answer from the link in their email. Use the actions to record
        what they told you by phone or in a reply.
      </TabIntro>
      <DataTable minWidthClassName="min-w-[56rem]">
        <DataTableHead className="bg-[#F7F6FA]">
          <InfoTh label="Candidate" />
          <InfoTh label="Job" />
          <InfoTh label="Endorsed On" />
          <InfoTh label="Shared" tip="What the client can see." />
          <InfoTh label="Client users" />
          <InfoTh label="Feedback due" />
          <InfoTh label="Stage · Status" />
        </DataTableHead>
        <DataTableBody>
          <DataTableEmpty colSpan={7}>
            No candidates are endorsed to this client yet. Endorse them from the Jobs tab.
          </DataTableEmpty>
        </DataTableBody>
      </DataTable>
    </>
  )
}

function EndClientsTab({ client }: { client: Client }) {
  const { jobs } = usePartners()
  return (
    <>
      <TabIntro>Hiring entities under this client. Jobs can be linked to them. Add or change them with Edit.</TabIntro>
      <DataTable minWidthClassName="min-w-[32rem]">
        <DataTableHead className="bg-[#F7F6FA]">
          <InfoTh label="End Client Name" />
          <InfoTh label="Industry" />
          <InfoTh label="Jobs linked" />
        </DataTableHead>
        <DataTableBody>
          {client.endClients.length === 0 ? (
            <DataTableEmpty colSpan={3}>No end clients yet. Add them with Edit.</DataTableEmpty>
          ) : (
            client.endClients.map((item) => (
              <DataTableRow key={item.id} className={ROW}>
                <DataTableTd strong>{item.name}</DataTableTd>
                <DataTableTd>{item.industry || '—'}</DataTableTd>
                <DataTableTd className="tabular-nums">
                  {jobs.filter((job) => job.clientId === client.id && job.endClient === item.name).length}
                </DataTableTd>
              </DataTableRow>
            ))
          )}
        </DataTableBody>
      </DataTable>
    </>
  )
}

function ConfigurationTab({ client }: { client: Client }) {
  const [form, setForm] = useState<'default' | 'custom'>('default')
  return (
    <div className="rounded-xl border border-[#E4E1EE] bg-white p-4 sm:p-5">
      <p className="text-base font-bold text-[#1A1A2E]">Submission Form</p>
      <p className="mt-1 text-sm text-[#6B6B80]">
        {form === 'default'
          ? 'Uses Settings › Clients › Submission Form.'
          : `Agencies see a form made for ${client.name} when they submit a candidate.`}
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <SegmentedControl
          aria-label="Submission form"
          value={form}
          onChange={(value) => {
            setForm(value)
            if (value === 'custom')
              toast.success('In this demo the custom form starts as a copy of the company default.', { title: 'Submission Form' })
          }}
          options={[
            { value: 'default', label: 'Company default' },
            { value: 'custom', label: `Customise for ${client.name}` },
          ]}
        />
        <ThreeDotsMenu
          triggerLabel="More submission form actions"
          items={[{ id: 'preview', label: 'Preview the form', onSelect: () => toast.success('The form opens in a new tab in the live app.', { title: 'Submission Form' }) }]}
        />
      </div>
    </div>
  )
}
