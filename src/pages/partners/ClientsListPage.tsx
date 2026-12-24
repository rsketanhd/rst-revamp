import { useState } from 'react'
import { Plus } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { PageContainer, PageHeader } from '../../components/layout'
import {
  DataTable,
  DataTableBody,
  DataTableEmpty,
  DataTableHead,
  DataTableRow,
  DataTableTd,
  Switch,
  ThreeDotsMenu,
  toast,
} from '../../components/ui'
import {
  Crumb,
  FilterPanel,
  InfoTh,
  PrimaryButton,
  ROW,
  SearchFilterBar,
  StatCards,
  StatusTag,
  countFilters,
} from '../../components/partners/shared'
import { INDUSTRIES, TEAM_USERS, partnerActions, usePartners } from '../../data/partners'

/** Recruitment Partners → Clients. */
export function ClientsListPage() {
  const { clients, users, jobs } = usePartners()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [filters, setFilters] = useState<Record<string, string>>({})
  const [filtering, setFiltering] = useState(false)

  const clientUsers = users.filter((user) => clients.some((client) => client.id === user.partnerId) && user.status !== 'contact')
  const linkedJobs = jobs.filter((job) => job.clientId)
  const query = search.trim().toLowerCase()
  const rows = clients.filter(
    (client) =>
      client.name.toLowerCase().includes(query) &&
      (!filters.status || client.status === filters.status) &&
      (!filters.industry || client.industry === filters.industry) &&
      (!filters.poc || client.poc === filters.poc),
  )

  return (
    <PageContainer contentClassName="gap-5">
      <div>
        <Crumb>Clients</Crumb>
        <PageHeader
          title="Clients"
          subtitle="Centralized client onboarding and management"
          actions={
            <PrimaryButton onClick={() => navigate('/clients/new')}>
              <Plus className="size-4" aria-hidden="true" />
              Add Client
            </PrimaryButton>
          }
        />
      </div>

      <StatCards
        cards={[
          {
            label: 'Active clients',
            value: clients.filter((client) => client.status === 'active').length,
            tip: 'Clients you can work for now.',
            foot: 'Of all clients',
            badge: clients.length,
          },
          {
            label: 'End client entities',
            value: clients.reduce((sum, client) => sum + client.endClients.length, 0),
            tip: 'Companies your clients hire for.',
            foot: 'Across all clients',
          },
          {
            label: 'Client users',
            value: clientUsers.length,
            tip: 'People at your clients who were invited to sign in.',
            foot: 'Active',
            badge: clientUsers.filter((user) => user.status === 'active').length,
          },
          {
            label: 'Hiring volume density',
            value: new Set(linkedJobs.map((job) => job.clientId)).size,
            tip: 'Clients with at least one linked job.',
            foot: 'Linked jobs, all statuses',
            badge: linkedJobs.length,
          },
        ]}
      />
      <p className="-mt-2 text-[13px] text-[#6B6B80]">
        End clients are managed inside each client (Client › End Clients). Industries come from the industries your
        company uses.
      </p>

      <SearchFilterBar
        value={search}
        onChange={setSearch}
        placeholder="Search by client name"
        filterCount={countFilters(filters)}
        onFilter={() => setFiltering(true)}
      />

      <div>
        <p className="mb-3 text-sm font-semibold text-[#1A1A2E]" aria-live="polite">
          Showing {rows.length}
        </p>
        <DataTable minWidthClassName="min-w-[72rem]">
          <DataTableHead className="bg-[#F7F6FA]">
            <InfoTh label="Client Name" tip="Open a client to see its users, jobs and documents." />
            <InfoTh label="Location" tip="The client’s first location." />
            <InfoTh label="Core Contact" tip="The first contact at the client." />
            <InfoTh label="Assigned POC" tip="Your user who looks after this client." />
            <InfoTh label="End Clients" tip="Companies this client hires for." />
            <InfoTh label="Industry" />
            <InfoTh label="Open Jobs" tip="Linked jobs that are open now." />
            <InfoTh label="Users" tip="Client users invited to sign in." />
            <InfoTh label="Client Login" tip="Whether client users can sign in." />
            <InfoTh label="Status" />
            <InfoTh label="Action" />
          </DataTableHead>
          <DataTableBody>
            {rows.length === 0 ? (
              <DataTableEmpty colSpan={11}>No clients match your search.</DataTableEmpty>
            ) : (
              rows.map((client) => {
                const invited = users.filter((user) => user.partnerId === client.id && user.status !== 'contact')
                const pending = invited.filter((user) => user.status === 'invited').length
                const core = client.contacts[0]
                return (
                  <DataTableRow key={client.id} className={ROW}>
                    <DataTableTd strong>
                      <Link to={`/clients/${client.id}`} className="hover:underline">
                        {client.name}
                      </Link>
                    </DataTableTd>
                    <DataTableTd>{client.locations[0] || '—'}</DataTableTd>
                    <DataTableTd>
                      {core ? (
                        <>
                          <span className="block">{core.name}</span>
                          <span className="block text-xs text-[#6B6B80]">{core.email}</span>
                        </>
                      ) : (
                        '—'
                      )}
                    </DataTableTd>
                    <DataTableTd>{client.poc}</DataTableTd>
                    <DataTableTd className="tabular-nums">{client.endClients.length}</DataTableTd>
                    <DataTableTd className="max-w-[14rem] truncate" >
                      <span title={client.industry}>{client.industry || '—'}</span>
                    </DataTableTd>
                    <DataTableTd className="tabular-nums">
                      {jobs.filter((job) => job.clientId === client.id && job.status === 'Open').length}
                    </DataTableTd>
                    <DataTableTd>
                      {invited.length === 0 ? (
                        '0'
                      ) : (
                        <>
                          <span className="block">
                            {invited.length} {invited.length === 1 ? 'user' : 'users'}
                          </span>
                          {pending > 0 ? <span className="block text-xs text-[#6B6B80]">Invite pending</span> : null}
                        </>
                      )}
                    </DataTableTd>
                    <DataTableTd>
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={client.login}
                          disabled={client.status !== 'active'}
                          aria-label={`Client login for ${client.name}`}
                          onCheckedChange={(checked) => {
                            partnerActions.setClientLogin(client.id, checked)
                            toast.success(`Client login is ${checked ? 'on' : 'off'} for ${client.name}.`, { title: 'Clients' })
                          }}
                        />
                        <span className={`text-[13px] ${client.login && client.status === 'active' ? 'text-[#1A1A2E]' : 'text-[#6B6B80]'}`}>
                          {client.login ? 'On' : 'Off'}
                        </span>
                      </div>
                    </DataTableTd>
                    <DataTableTd>
                      <StatusTag status={client.status} />
                    </DataTableTd>
                    <DataTableTd>
                      <ThreeDotsMenu
                        triggerLabel={`Actions for ${client.name}`}
                        items={[
                          { id: 'view', label: 'View', onSelect: () => navigate(`/clients/${client.id}`) },
                          { id: 'edit', label: 'Edit', onSelect: () => navigate(`/clients/${client.id}/edit`) },
                          {
                            id: 'status',
                            label: client.status === 'active' ? 'Deactivate' : 'Activate',
                            destructive: client.status === 'active',
                            onSelect: () => {
                              const next = client.status === 'active' ? 'inactive' : 'active'
                              partnerActions.setClientStatus(client.id, next)
                              toast.success(`${client.name} is ${next} now.`, { title: 'Clients' })
                            },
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
          { key: 'industry', label: 'Industry', options: INDUSTRIES },
          { key: 'poc', label: 'Assigned POC', options: TEAM_USERS },
        ]}
      />
    </PageContainer>
  )
}
