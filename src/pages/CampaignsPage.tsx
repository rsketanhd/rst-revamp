import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Eye,
  Pencil,
  Search,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react'
import { PageContainer, PageHeader } from '../components/layout'
import { CampaignsFiltersPanel } from '../components/talent-crm/CampaignsFiltersPanel'
import { CreateCampaignFlow } from '../components/talent-crm/CreateCampaignFlow'
import { TalentCrmMetricCards } from '../components/talent-crm/TalentCrmMetricCards'
import { campaignDetailPath } from '../data/campaignDetail'
import {
  Button,
  ConfirmDeleteModal,
  FilterCtaButton,
  DataTable,
  DataTableActionsHeader,
  DataTableBody,
  DataTableEmpty,
  DataTableHead,
  DataTablePaginationBar,
  DataTableRow,
  DataTableSortHeader,
  DataTableTd,
  DataTableTh,
  Pagination,
  SegmentedToggle,
  StatusPillBadge,
  ThreeDotsMenu,
  toast,
  type ThreeDotsMenuItem,
} from '../components/ui'
import {
  CAMPAIGN_METRICS,
  CAMPAIGNS,
  campaignStatusPillOption,
  countCampaignFilters,
  emptyCampaignFilters,
  filterCampaigns,
  formatOwners,
  formatPaddedCount,
  type Campaign,
  type CampaignFilters,
  type CampaignScope,
} from '../data/campaigns'

const SCOPE_OPTIONS: Array<{ value: CampaignScope; label: string }> = [
  { value: 'my', label: 'My Campaigns' },
  { value: 'all', label: 'All Campaigns' },
]

const TOAST_TITLE = 'Campaigns'

const COLUMNS = [
  { id: 'name', label: 'Name' },
  { id: 'talentPool', label: 'Talent Pool' },
  { id: 'channel', label: 'Channel' },
  { id: 'owners', label: 'Owner(s)' },
  { id: 'createdOn', label: 'Created Date' },
  { id: 'frequency', label: 'Frequency' },
  { id: 'status', label: 'Status' },
] as const

type CampaignColumnId = (typeof COLUMNS)[number]['id']

/**
 * Talent CRM — Campaigns landing (metrics, search, scope, campaigns table).
 */
export function CampaignsPage() {
  const navigate = useNavigate()
  const [campaigns, setCampaigns] = useState(CAMPAIGNS)
  const [query, setQuery] = useState('')
  const [scope, setScope] = useState<CampaignScope>('my')
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [filters, setFilters] = useState<CampaignFilters>(emptyCampaignFilters)
  const [selected, setSelected] = useState<Record<string, boolean>>({})
  const [page, setPage] = useState(1)
  const [rowsPerPage, setRowsPerPage] = useState(10)
  const [pendingDelete, setPendingDelete] = useState<Campaign | null>(null)
  const [createOpen, setCreateOpen] = useState(false)

  const filtered = useMemo(
    () => filterCampaigns(campaigns, query, scope, filters),
    [campaigns, query, scope, filters],
  )

  const filterCount = countCampaignFilters(filters)
  const totalPages = Math.max(1, Math.ceil(filtered.length / rowsPerPage))
  const currentPage = Math.min(page, totalPages)
  const pageRows = filtered.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage,
  )
  const allPageSelected =
    pageRows.length > 0 && pageRows.every((row) => selected[row.id])
  const colSpan = 2 + COLUMNS.length

  function toggleAll(checked: boolean) {
    setSelected((prev) => {
      const next = { ...prev }
      for (const row of pageRows) {
        if (checked) next[row.id] = true
        else delete next[row.id]
      }
      return next
    })
  }

  function toggleOne(id: string) {
    setSelected((prev) => {
      const next = { ...prev }
      if (next[id]) delete next[id]
      else next[id] = true
      return next
    })
  }

  function rowMenuItems(campaign: Campaign): ThreeDotsMenuItem[] {
    return [
      {
        id: 'view',
        label: 'View',
        icon: <Eye strokeWidth={1.75} aria-hidden="true" />,
        onSelect: () => navigate(campaignDetailPath(campaign.id)),
      },
      {
        id: 'edit',
        label: 'Edit',
        icon: <Pencil strokeWidth={1.75} aria-hidden="true" />,
        onSelect: () =>
          toast.success(`Editing “${campaign.name}”.`, { title: TOAST_TITLE }),
      },
      {
        id: 'delete',
        label: 'Delete',
        destructive: true,
        icon: <Trash2 strokeWidth={1.75} aria-hidden="true" />,
        onSelect: () => setPendingDelete(campaign),
      },
    ]
  }

  function confirmDelete() {
    const target = pendingDelete
    if (!target) return
    setCampaigns((current) => current.filter((row) => row.id !== target.id))
    setSelected((prev) => {
      const next = { ...prev }
      delete next[target.id]
      return next
    })
    setPendingDelete(null)
    toast.success(`“${target.name}” was deleted.`, { title: TOAST_TITLE })
  }

  function renderCell(row: Campaign, columnId: CampaignColumnId) {
    switch (columnId) {
      case 'name':
        return (
          <DataTableTd key={columnId} strong>
            <Link
              to={campaignDetailPath(row.id)}
              className="text-[var(--sx-neutral-900)] transition-colors hover:text-[var(--sx-neutral-800)] hover:underline"
            >
              {row.name}
            </Link>
          </DataTableTd>
        )
      case 'talentPool':
      case 'channel':
      case 'createdOn':
      case 'frequency':
        return <DataTableTd key={columnId}>{row[columnId]}</DataTableTd>
      case 'owners':
        return (
          <DataTableTd key={columnId}>{formatOwners(row.owners)}</DataTableTd>
        )
      case 'status':
        return (
          <DataTableTd key={columnId}>
            <StatusPillBadge option={campaignStatusPillOption(row.status)} />
          </DataTableTd>
        )
      default: {
        const exhaustive: never = columnId
        return <DataTableTd key={exhaustive}>—</DataTableTd>
      }
    }
  }

  return (
    <PageContainer contentClassName="gap-5">
      <PageHeader
        title="Campaigns"
        subtitle="Send targeted outreach to talent pools"
        actions={
          <Button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="!h-10 w-full shrink-0 !rounded-md bg-[var(--sx-action)] px-4 text-sm font-semibold text-white hover:bg-[var(--sx-action-hover)] sm:w-auto"
          >
            <Sparkles className="size-4" strokeWidth={2} aria-hidden="true" />
            Create Campaign
          </Button>
        }
      />

      <TalentCrmMetricCards metrics={CAMPAIGN_METRICS} />

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative min-w-0 flex-1">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-[var(--sx-neutral-500)]"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setPage(1)
            }}
            placeholder="Type here to search"
            aria-label="Search campaigns"
            className="h-11 w-full rounded-[5px] border border-[var(--sx-neutral-200)] bg-white py-2 pl-11 pr-12 text-sm text-[var(--sx-neutral-900)] outline-none placeholder:text-[var(--sx-neutral-400)] focus:border-[var(--sx-neutral-900)] focus:ring-2 focus:ring-[var(--sx-neutral-900)]/10"
          />
          <span
            className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[var(--sx-info-500)]"
            aria-hidden="true"
          >
            <Send className="size-4" strokeWidth={1.75} />
          </span>
        </div>
        <FilterCtaButton
          label="Filter & Sort"
          count={filterCount}
          onClick={() => setFiltersOpen(true)}
        />
      </div>

      <CampaignsFiltersPanel
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        value={filters}
        onApply={(next) => {
          setFilters(next)
          setPage(1)
        }}
      />

      <CreateCampaignFlow
        open={createOpen}
        onClose={() => setCreateOpen(false)}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[var(--sx-neutral-900)]">
          “
          <span className="font-bold tabular-nums">
            {formatPaddedCount(filtered.length)}
          </span>{' '}
          Campaigns found”
        </p>
        <SegmentedToggle
          aria-label="Campaign scope"
          value={scope}
          options={SCOPE_OPTIONS}
          onChange={(next) => {
            setScope(next)
            setPage(1)
          }}
          className="!h-auto shadow-[0_1px_2px_rgba(22,22,22,0.04)] [&_button]:h-8 [&_button]:px-3.5 [&_button]:text-xs"
        />
      </div>

      <DataTable
        minWidthClassName="min-w-[32rem] sm:min-w-[56rem] lg:min-w-[72rem]"
        footer={
          <DataTablePaginationBar
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={(next) => {
              setRowsPerPage(next)
              setPage(1)
            }}
            pagination={
              <Pagination
                page={currentPage}
                totalPages={totalPages}
                onPageChange={setPage}
              />
            }
          />
        }
      >
        <DataTableHead>
          <DataTableTh checkbox>
            <input
              type="checkbox"
              checked={allPageSelected}
              onChange={(event) => toggleAll(event.target.checked)}
              aria-label="Select all campaigns on this page"
              className="size-4 shrink-0 rounded border-[var(--sx-neutral-300)] accent-[var(--sx-neutral-900)]"
            />
          </DataTableTh>
          {COLUMNS.map((column) => (
            <DataTableSortHeader key={column.id} label={column.label} />
          ))}
          <DataTableActionsHeader />
        </DataTableHead>
        <DataTableBody>
          {pageRows.map((campaign) => (
            <DataTableRow key={campaign.id}>
              <DataTableTd checkbox>
                <input
                  type="checkbox"
                  checked={Boolean(selected[campaign.id])}
                  onChange={() => toggleOne(campaign.id)}
                  aria-label={`Select ${campaign.name}`}
                  className="size-4 shrink-0 rounded border-[var(--sx-neutral-300)] accent-[var(--sx-neutral-900)]"
                />
              </DataTableTd>
              {COLUMNS.map((column) => renderCell(campaign, column.id))}
              <DataTableTd className="pr-1">
                <ThreeDotsMenu
                  triggerLabel={`Actions for ${campaign.name}`}
                  side="left"
                  items={rowMenuItems(campaign)}
                />
              </DataTableTd>
            </DataTableRow>
          ))}

          {pageRows.length === 0 ? (
            <DataTableEmpty colSpan={colSpan}>
              No campaigns match the current filters.
            </DataTableEmpty>
          ) : null}
        </DataTableBody>
      </DataTable>

      <ConfirmDeleteModal
        open={pendingDelete !== null}
        onClose={() => setPendingDelete(null)}
        onConfirm={confirmDelete}
        title="Delete Campaign"
        itemName={pendingDelete?.name}
      />
    </PageContainer>
  )
}
