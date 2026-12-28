import { useMemo, useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowDownRight,
  ArrowLeft,
  ArrowUpRight,
  Award,
  Bell,
  BellRing,
  ChevronDown,
  Download,
  Layers,
  Lightbulb,
  Lock,
  Mail,
  MessageSquare,
  Minus,
  Search,
  Users,
} from 'lucide-react'
import { PageContainer, PageHeader } from '../components/layout'
import {
  DonutChart,
  ReportChartPanel,
  ReportDateRangeField,
} from '../components/reports'
import { SettingsUnderlineTabs } from '../components/settings'
import {
  Button,
  Collapse,
  DataTable,
  DataTableBody,
  DataTableEmpty,
  DataTableHead,
  DataTablePaginationBar,
  DataTableRow,
  DataTableSortHeader,
  DataTableTd,
  DataTableTh,
  Pagination,
  Select,
  StatusPillBadge,
  Tooltip,
  toast,
  type SortDirection,
  MetricCard,
} from '../components/ui'
import { CAMPAIGN_STATUS_META, campaignStatusPillOption } from '../data/campaigns'
import {
  ATTRIBUTION_WINDOW_DAYS,
  CAMPAIGN_MONTH_OPTIONS,
  TOP_CAMPAIGN_MIN_SENT,
  DEFAULT_TALENT_CRM_RANGE,
  TALENT_CRM_CHANNEL_OPTIONS,
  TALENT_CRM_OWNER_OPTIONS,
  TALENT_CRM_POOL_OPTIONS,
  TALENT_CRM_RANGE_OPTIONS,
  formatLongDate,
  formatShortDate,
  getBadgesAcrossPools,
  getCampaignBreakdown,
  getCandidateSourcing,
  getTalentPoolRows,
  getCampaignStatusCounts,
  getOutreachFunnel,
  getTopCampaignsByReplyRate,
  getChannelUsage,
  getCommunicationRuleOutcomes,
  getRuleInsights,
  getOutreachUsage,
  getTalentPoolLimits,
  type CampaignBreakdownRow,
  type CampaignMonth,
  type ChannelUsage,
  type PoolHealthBand,
  type RuleInsight,
  type TalentPoolReportRow,
  type TalentCrmFiltersState,
  type TalentCrmRange,
  type UsageStat,
} from '../data/talentCrmReport'
import { getCandidates } from '../data/candidates'
import { cn } from '../lib/cn'

type ReportTab = 'usage' | 'campaigns' | 'pools' | 'rules'

const REPORT_TABS: Array<{ value: ReportTab; label: string }> = [
  { value: 'usage', label: 'Usage & limits' },
  { value: 'campaigns', label: 'Campaign performance' },
  { value: 'pools', label: 'Talent pools' },
  { value: 'rules', label: 'Communication rules' },
]

const formatCount = (n: number) => n.toLocaleString('en-GB')

const percentOf = (part: number, whole: number) =>
  whole > 0 ? (part / whole) * 100 : 0

/** "0.04%" → "0%", "0.2%", "14%" — enough precision to read small usage. */
function formatPercent(value: number): string {
  if (value === 0) return '0%'
  if (value < 1) return `${Math.max(0.1, Math.round(value * 10) / 10)}%`
  return `${Math.round(value)}%`
}

/**
 * Talent CRM analytics — outreach against plan limits, campaign results,
 * talent pools and what the communication rules held back.
 */
export function TalentCrmReportPage() {
  const [filters, setFilters] = useState<TalentCrmFiltersState>({
    range: DEFAULT_TALENT_CRM_RANGE,
    pool: '',
    owner: '',
    channel: '',
  })
  const [tab, setTab] = useState<ReportTab>('usage')

  function patchFilters(patch: Partial<TalentCrmFiltersState>) {
    setFilters((current) => ({ ...current, ...patch }))
  }

  const lastSync = useMemo(() => {
    const now = new Date()
    const time = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
    return `${formatLongDate(now)}, ${time}`
  }, [])

  return (
    <PageContainer contentClassName="gap-5">
      <div>
        <Link
          to="/reports#module-reports"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--sx-neutral-900)] transition-colors hover:text-[var(--sx-neutral-800)]"
        >
          <ArrowLeft className="size-4" strokeWidth={2} aria-hidden="true" />
          Go Back to Reports
        </Link>
      </div>

      <PageHeader
        title="Talent CRM Analytics"
        subtitle="Outreach against your plan limits, how campaigns perform, the state of your talent pools and what the communication rules held back."
        actions={
          <Button
            type="button"
            onClick={() =>
              toast.success('Preparing export for Talent CRM Analytics.', {
                title: 'Export All',
              })
            }
            className="!h-10 !rounded-md !bg-[var(--sx-action)] px-5 text-sm font-semibold text-white hover:!bg-[var(--sx-action-hover)]"
          >
            Export All
          </Button>
        }
      />

      {/* Filters — same strip as the other reports */}
      <div className="shrink-0 rounded-xl bg-white px-4 py-4 sm:px-5 border border-line">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <ReportDateRangeField
            id="talent-crm-period"
            label="Period"
            value={filters.range}
            options={TALENT_CRM_RANGE_OPTIONS}
            onChange={(value) => patchFilters({ range: value as TalentCrmRange })}
          />
          <ReportDateRangeField
            id="talent-crm-pool"
            label="Talent pool"
            value={filters.pool}
            options={TALENT_CRM_POOL_OPTIONS}
            onChange={(pool) => patchFilters({ pool })}
          />
          <ReportDateRangeField
            id="talent-crm-owner"
            label="Owner"
            value={filters.owner}
            options={TALENT_CRM_OWNER_OPTIONS}
            onChange={(owner) => patchFilters({ owner })}
          />
          <ReportDateRangeField
            id="talent-crm-channel"
            label="Channel"
            value={filters.channel}
            options={TALENT_CRM_CHANNEL_OPTIONS}
            onChange={(value) =>
              patchFilters({ channel: value as TalentCrmFiltersState['channel'] })
            }
          />
        </div>
        <p className="mt-3 text-[12px] text-[var(--sx-neutral-600)]">
          Data up to {lastSync} (last sync)
        </p>
      </div>

      <SettingsUnderlineTabs
        aria-label="Talent CRM report sections"
        value={tab}
        options={REPORT_TABS}
        onChange={setTab}
        className="shrink-0"
      />

      {tab === 'usage' ? <UsageAndLimitsTab filters={filters} /> : null}
      {tab === 'campaigns' ? <CampaignPerformanceTab filters={filters} /> : null}
      {tab === 'pools' ? <TalentPoolsTab filters={filters} /> : null}
      {tab === 'rules' ? <CommunicationRulesTab filters={filters} /> : null}
    </PageContainer>
  )
}

/* ================================================= Usage & limits */

function UsageAndLimitsTab({ filters }: { filters: TalentCrmFiltersState }) {
  const usage = useMemo(() => getOutreachUsage(filters), [filters])
  const email = useMemo(() => getChannelUsage(filters, 'Email'), [filters])
  const sms = useMemo(() => getChannelUsage(filters, 'SMS'), [filters])
  const [historyOpen, setHistoryOpen] = useState(false)

  return (
    <>
      <SectionHeading
        title="Outreach usage"
        subtitle="Messages campaigns sent in the period, compared with the previous period of the same length."
        action={
          <Button
            type="button"
            onClick={() =>
              toast.success('Opening outreach alert settings.', { title: 'Outreach alerts' })
            }
            className="!h-10 !rounded-md !bg-[var(--sx-action)] px-4 text-sm font-semibold text-white hover:!bg-[var(--sx-action-hover)]"
          >
            <BellRing className="size-4" strokeWidth={1.75} aria-hidden="true" />
            Manage outreach alerts
          </Button>
        }
      />

      <div className="grid shrink-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {usage.map((stat) => (
          <UsageStatCard key={stat.id} stat={stat} />
        ))}
      </div>

      <div className="grid shrink-0 gap-4 xl:grid-cols-2">
        <ChannelUsagePanel usage={email} icon={Mail} title="Email usage" />
        <ChannelUsagePanel usage={sms} icon={MessageSquare} title="SMS usage" />
      </div>

      <section className="shrink-0 overflow-hidden rounded-xl border border-[var(--sx-neutral-200)] bg-white">
        <button
          type="button"
          onClick={() => setHistoryOpen((open) => !open)}
          aria-expanded={historyOpen}
          className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left sm:px-5"
        >
          <span className="text-sm font-semibold text-[var(--sx-neutral-900)]">
            Limit & alert change history
            <span className="ml-2 text-[12px] font-normal text-[var(--sx-neutral-500)]">Entries: 0</span>
          </span>
          <ChevronDown
            className={cn(
              'size-4 shrink-0 text-[var(--sx-neutral-600)] transition-transform duration-200',
              historyOpen && 'rotate-180',
            )}
            strokeWidth={2}
            aria-hidden="true"
          />
        </button>
        <Collapse open={historyOpen}>
          <p className="border-t border-[var(--sx-neutral-100)] px-4 py-6 text-center text-sm text-[var(--sx-neutral-500)] sm:px-5">
            No limit or alert changes have been made yet.
          </p>
        </Collapse>
      </section>

      <TalentPoolLimits />

      <CampaignBreakdown filters={filters} />
    </>
  )
}

function SectionHeading({
  title,
  subtitle,
  action,
}: {
  title: string
  subtitle: string
  action?: ReactNode
}) {
  return (
    <div className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h2 className="text-lg font-bold text-[var(--sx-neutral-900)]">{title}</h2>
        <p className="mt-0.5 text-[13px] text-[var(--sx-neutral-600)]">{subtitle}</p>
      </div>
      {action}
    </div>
  )
}

function UsageStatCard({ stat }: { stat: UsageStat }) {
  const change = stat.value - stat.previous
  return (
    <MetricCard
      label={stat.label}
      value={formatCount(stat.value)}
      hint={
        <span className="flex flex-wrap items-center gap-2">
          <ChangeChip change={change} />
          <span>vs {formatCount(stat.previous)} in the previous period</span>
        </span>
      }
    />
  )
}

function ChangeChip({ change }: { change: number }) {
  const Icon = change > 0 ? ArrowUpRight : change < 0 ? ArrowDownRight : Minus
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums',
        change > 0 && 'bg-[var(--sx-success-50)] text-[var(--sx-success-600)]',
        change < 0 && 'bg-[var(--sx-danger-50)] text-[var(--sx-danger-500)]',
        change === 0 && 'bg-[var(--sx-neutral-100)] text-[var(--sx-neutral-600)]',
      )}
    >
      <Icon className="size-3" strokeWidth={2.25} aria-hidden="true" />
      {change === 0 ? 'No change' : `${change > 0 ? '+' : ''}${formatCount(change)}`}
    </span>
  )
}

function ChannelUsagePanel({
  usage,
  icon: Icon,
  title,
}: {
  usage: ChannelUsage
  icon: typeof Mail
  title: string
}) {
  const usedPercent = percentOf(usage.usedAllTime, usage.planLimit)
  const busiest = usage.daily.reduce(
    (best, day) => (day.value > best.value ? day : best),
    usage.daily[0] ?? { date: new Date(), value: 0 },
  )
  const peak = Math.max(1, busiest.value)

  return (
    <section className="flex min-w-0 flex-col rounded-xl border border-[var(--sx-neutral-200)] bg-white p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <h3 className="flex items-center gap-2.5 text-base font-bold text-[var(--sx-neutral-900)]">
          <span className="grid size-8 place-items-center rounded-lg bg-[var(--sx-neutral-100)]">
            <Icon className="size-4" strokeWidth={1.75} aria-hidden="true" />
          </span>
          {title}
        </h3>
        <div className="text-right">
          <p className="text-2xl font-bold tabular-nums text-[var(--sx-neutral-900)]">
            {formatCount(usage.sentInPeriod)}
          </p>
          <p className="text-[12px] text-[var(--sx-neutral-600)]">sent in this period</p>
        </div>
      </div>

      {/* Plan limit with the alert threshold marked on the bar */}
      <div className="mt-4">
        <div className="flex items-center justify-between gap-3 text-[13px]">
          <span className="font-semibold text-[var(--sx-neutral-900)]">Plan limit (all time)</span>
          <span className="tabular-nums text-[var(--sx-neutral-600)]">
            {formatCount(usage.usedAllTime)} of {formatCount(usage.planLimit)} used
          </span>
        </div>
        <div className="relative mt-2 h-2 rounded-full bg-[var(--sx-neutral-100)]">
          <div
            className="h-full rounded-full bg-[var(--sx-primary-600)]"
            style={{ width: `${Math.max(usage.usedAllTime > 0 ? 1 : 0, Math.min(100, usedPercent))}%` }}
          />
          <span
            className="absolute -top-1 h-4 w-0.5 rounded-full bg-[var(--sx-neutral-900)]"
            style={{ left: `${usage.alertPercent}%` }}
            aria-hidden="true"
          />
        </div>
        <p className="mt-1.5 text-[12px] text-[var(--sx-neutral-600)]">
          {formatPercent(usedPercent)} used · Alert at {usage.alertPercent}%
        </p>
      </div>

      <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
        <LimitTile
          icon={<Lock className="size-3" strokeWidth={2} aria-hidden="true" />}
          label="Daily limit"
          value={formatCount(usage.dailyLimit)}
          note="Per day, locked by your plan"
        />
        <LimitTile label="This month" value={formatCount(usage.thisMonth)} note="No monthly cap" />
        <LimitTile
          icon={<Bell className="size-3" strokeWidth={2} aria-hidden="true" />}
          label="Alert threshold"
          value={`${usage.alertPercent}%`}
          note="of the plan limit"
        />
      </div>
      <p className="mt-3 text-[12px] text-[var(--sx-neutral-500)]">
        Plan, daily and monthly figures cover the whole company; “sent in this
        period” follows the filters.
      </p>

      {/* Daily volume */}
      <div className="mt-4 border-t border-[var(--sx-neutral-100)] pt-4">
        <div className="flex items-center justify-between gap-3">
          <h4 className="text-[13px] font-semibold text-[var(--sx-neutral-900)]">Daily volume</h4>
          <span className="text-[12px] text-[var(--sx-neutral-600)]">
            {busiest.value > 0
              ? `Busiest day: ${busiest.value} on ${formatLongDate(busiest.date)}`
              : 'Nothing sent in this period.'}
          </span>
        </div>
        <div
          className="mt-3 flex h-28 items-end gap-px border-b border-[var(--sx-neutral-200)]"
          role="img"
          aria-label={`${title} daily volume`}
        >
          {usage.daily.map((day) => (
            <Tooltip
              key={day.date.getTime()}
              content={`${formatLongDate(day.date)}: ${day.value} sent`}
              className="flex h-full min-w-0 flex-1 items-end"
            >
              <span
                className={cn(
                  'block w-full rounded-t-sm',
                  day.value > 0 ? 'bg-[var(--sx-primary-600)]' : 'bg-transparent',
                )}
                style={{ height: `${(day.value / peak) * 100}%` }}
              />
            </Tooltip>
          ))}
        </div>
        <div className="mt-1.5 flex justify-between text-[11px] text-[var(--sx-neutral-500)]">
          <span>{usage.daily[0] ? formatShortDate(usage.daily[0].date) : ''}</span>
          <span>
            {usage.daily.length
              ? formatShortDate(usage.daily[usage.daily.length - 1].date)
              : ''}
          </span>
        </div>
      </div>
    </section>
  )
}

function LimitTile({
  icon,
  label,
  value,
  note,
}: {
  icon?: ReactNode
  label: string
  value: string
  note: string
}) {
  return (
    <MetricCard label={label} value={value} hint={note} action={icon} />
  )
}

function TalentPoolLimits() {
  const limits = getTalentPoolLimits()
  const poolPercent = percentOf(limits.pools, limits.poolLimit)
  const candidatePercent = percentOf(limits.largestPool.candidateCount, limits.candidateLimit)

  return (
    <>
      <SectionHeading
        title="Talent pool limits"
        subtitle="Across the whole company, whatever the filters."
      />
      <div className="grid shrink-0 gap-4 md:grid-cols-2">
        <LimitBarCard
          label="Talent pools"
          icon={Layers}
          title="Talent pools vs plan limit"
          value={`${limits.pools} of ${limits.poolLimit}`}
          percent={poolPercent}
        />
        <LimitBarCard
          label="Largest pool"
          icon={Users}
          title="Candidates vs per-pool limit"
          value={`${formatCount(limits.largestPool.candidateCount)} of ${formatCount(limits.candidateLimit)} candidates`}
          percent={candidatePercent}
          footer={
            <Link
              to={`/talent-crm/talent-pool/${limits.largestPool.id}`}
              className="text-[13px] font-semibold text-[var(--sx-primary-600)] hover:text-[var(--sx-neutral-900)]"
            >
              {limits.largestPool.name}
            </Link>
          }
        />
      </div>
    </>
  )
}

function LimitBarCard({
  label,
  icon: Icon,
  title,
  value,
  percent,
  footer,
}: {
  label: string
  icon: typeof Mail
  title: string
  value: string
  percent: number
  footer?: ReactNode
}) {
  return (
    <div className="min-w-0 rounded-xl border border-[var(--sx-neutral-200)] bg-white px-4 py-4">
      <div className="flex items-start justify-between gap-2">
        <p className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--sx-neutral-500)]">
          {label}
        </p>
        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[var(--sx-neutral-100)] text-[var(--sx-neutral-900)]">
          <Icon className="size-4" strokeWidth={1.75} aria-hidden="true" />
        </span>
      </div>
      <div className="mt-2 flex items-center justify-between gap-3 text-[13px]">
        <span className="font-semibold text-[var(--sx-neutral-900)]">{title}</span>
        <span className="tabular-nums text-[var(--sx-neutral-600)]">{value}</span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--sx-neutral-100)]">
        <div
          className="h-full rounded-full bg-[var(--sx-primary-600)]"
          style={{ width: `${Math.max(percent > 0 ? 1 : 0, Math.min(100, percent))}%` }}
        />
      </div>
      <p className="mt-1.5 text-[12px] text-[var(--sx-neutral-600)]">{formatPercent(percent)} used</p>
      {footer ? <div className="mt-2">{footer}</div> : null}
    </div>
  )
}

/* ------------------------------------------------ per-campaign breakdown */

function CampaignBreakdown({ filters }: { filters: TalentCrmFiltersState }) {
  const [query, setQuery] = useState('')
  const [month, setMonth] = useState<CampaignMonth>('whole')
  const [channel, setChannel] = useState<TalentCrmFiltersState['channel']>('')
  const [page, setPage] = useState(1)
  const [rowsPerPage, setRowsPerPage] = useState(10)

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    return getCampaignBreakdown(filters, month).filter(
      (row) =>
        (!q || row.name.toLowerCase().includes(q)) && (!channel || row.channel === channel),
    )
  }, [filters, month, query, channel])

  const totalPages = Math.max(1, Math.ceil(rows.length / rowsPerPage))
  const currentPage = Math.min(page, totalPages)
  const pageRows = rows.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage)

  function exportCsv() {
    const header = [
      'Campaign',
      'Talent pool',
      'Channel',
      'Status',
      'Owner',
      'Emails sent',
      'SMS sent',
      'Delivered %',
      'Replied',
      'Skipped by rules',
    ]
    const lines = rows.map((r) =>
      [
        r.name,
        r.talentPool,
        r.channel,
        campaignStatusPillOption(r.status).label,
        r.owner,
        r.emailsSent,
        r.smsSent,
        r.deliveredPercent ?? '',
        r.replied,
        r.skippedByRules,
      ]
        .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
        .join(','),
    )
    const blob = new Blob([[header.join(','), ...lines].join('\n')], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'talent-crm-campaigns.csv'
    link.click()
    URL.revokeObjectURL(url)
    toast.success(`Exported ${rows.length} campaigns.`, { title: 'Export CSV' })
  }

  return (
    <>
      <SectionHeading
        title="Per-campaign breakdown"
        subtitle="Campaigns that sent in the period, plus drafts and campaigns that are live or paused."
      />
      <ReportChartPanel
        title="Campaigns"
        toolbar={
          <div className="flex w-full flex-col gap-3 lg:flex-row lg:items-end">
            <label className="flex min-w-0 flex-1 flex-col gap-1.5">
              <span className="text-xs font-medium text-[var(--sx-neutral-600)]">Search</span>
              <span className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--sx-neutral-400)]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value)
                    setPage(1)
                  }}
                  placeholder="Campaign name"
                  className="h-10 w-full rounded-md border border-[var(--sx-neutral-300)] bg-white pl-9 pr-3 text-sm text-[var(--sx-neutral-900)] outline-none transition-colors placeholder:text-[var(--sx-neutral-400)] focus:border-[var(--sx-neutral-900)] focus:ring-2 focus:ring-[var(--sx-neutral-900)]/10"
                />
              </span>
            </label>
            <div className="w-full lg:w-48">
              <Select
                id="talent-crm-campaign-month"
                label="Month"
                options={CAMPAIGN_MONTH_OPTIONS}
                value={month}
                onChange={(e) => {
                  setMonth(e.target.value as CampaignMonth)
                  setPage(1)
                }}
                className="!h-10 bg-white"
              />
            </div>
            <div className="w-full lg:w-44">
              <Select
                id="talent-crm-campaign-channel"
                label="Channel"
                options={TALENT_CRM_CHANNEL_OPTIONS}
                value={channel}
                onChange={(e) => {
                  setChannel(e.target.value as TalentCrmFiltersState['channel'])
                  setPage(1)
                }}
                className="!h-10 bg-white"
              />
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={exportCsv}
              disabled={rows.length === 0}
              className="!h-10 shrink-0 !rounded-md !border-[var(--sx-neutral-300)] bg-white px-4 text-sm font-semibold text-[var(--sx-neutral-900)] hover:bg-[var(--sx-neutral-50)]"
            >
              <Download className="size-4" strokeWidth={1.75} aria-hidden="true" />
              Export CSV
            </Button>
          </div>
        }
      >
        <DataTable
          minWidthClassName="min-w-[64rem]"
          footer={
            rows.length > 0 ? (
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
            ) : null
          }
        >
          <DataTableHead>
            <DataTableTh>Campaign</DataTableTh>
            <DataTableTh>Talent Pool</DataTableTh>
            <DataTableTh>Channel</DataTableTh>
            <DataTableTh>Status</DataTableTh>
            <DataTableTh>Owner</DataTableTh>
            <DataTableTh className="text-right">Emails Sent</DataTableTh>
            <DataTableTh className="text-right">SMS Sent</DataTableTh>
            <DataTableTh className="text-right">Delivered %</DataTableTh>
            <DataTableTh className="text-right">Replied</DataTableTh>
            <DataTableTh className="text-right">Skipped by Rules</DataTableTh>
          </DataTableHead>
          <DataTableBody>
            {pageRows.length === 0 ? (
              <DataTableEmpty colSpan={10}>
                No campaigns match the current filters.
              </DataTableEmpty>
            ) : (
              pageRows.map((row) => <CampaignRow key={row.id} row={row} />)
            )}
          </DataTableBody>
        </DataTable>
      </ReportChartPanel>
    </>
  )
}

function CampaignRow({ row }: { row: CampaignBreakdownRow }) {
  return (
    <DataTableRow>
      <DataTableTd>
        <Link
          to="/talent-crm/campaigns"
          className="font-semibold text-[var(--sx-neutral-900)] hover:text-[var(--sx-primary-600)] hover:underline"
        >
          {row.name}
        </Link>
      </DataTableTd>
      <DataTableTd muted>{row.talentPool}</DataTableTd>
      <DataTableTd muted>{row.channel}</DataTableTd>
      <DataTableTd>
        <StatusPillBadge option={campaignStatusPillOption(row.status)} />
      </DataTableTd>
      <DataTableTd muted>{row.owner}</DataTableTd>
      <DataTableTd className="text-right tabular-nums">{row.emailsSent}</DataTableTd>
      <DataTableTd className="text-right tabular-nums">{row.smsSent}</DataTableTd>
      <DataTableTd className="text-right tabular-nums">
        {row.deliveredPercent === null ? '—' : `${row.deliveredPercent}%`}
      </DataTableTd>
      <DataTableTd className="text-right tabular-nums">{row.replied}</DataTableTd>
      <DataTableTd className="text-right tabular-nums">{row.skippedByRules}</DataTableTd>
    </DataTableRow>
  )
}

/* ================================================= Campaign performance */

function CampaignPerformanceTab({ filters }: { filters: TalentCrmFiltersState }) {
  const navigate = useNavigate()
  const funnel = useMemo(() => getOutreachFunnel(filters), [filters])
  const statusCounts = useMemo(() => getCampaignStatusCounts(filters), [filters])
  const topCampaigns = useMemo(() => getTopCampaignsByReplyRate(filters), [filters])

  const sent = funnel[0].value
  const replied = funnel.find((s) => s.id === 'replied')?.value ?? 0
  const replyRate = percentOf(replied, sent)

  return (
    <>
      <SectionHeading
        title="Campaign performance"
        subtitle="How candidates moved from the first message to a hire, and which campaigns get replies."
      />

      <div className="grid shrink-0 gap-4 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        {/* Outreach funnel */}
        <ReportChartPanel
          title="Outreach funnel"
          toolbar={
            <p className="text-[13px] text-[var(--sx-neutral-600)]">
              Candidates at each step; the bar shows the share of the step before.
            </p>
          }
        >
          <ol className="flex flex-col gap-2.5">
            {funnel.map((step, index) => {
              const previous = index === 0 ? step.value : funnel[index - 1].value
              const share = index === 0 ? (step.value > 0 ? 100 : 0) : percentOf(step.value, previous)
              const label = index === 0 ? `${formatPercent(share)}` : `${formatPercent(share)} of previous`
              return (
                <li
                  key={step.id}
                  className="grid grid-cols-[7.5rem_minmax(0,1fr)_2.5rem] items-center gap-3"
                >
                  <span className="text-[13px] font-medium text-[var(--sx-neutral-900)]">{step.label}</span>
                  <div className="h-7 overflow-hidden rounded-md bg-[var(--sx-neutral-100)]">
                    {step.value > 0 ? (
                      <div
                        className="flex h-full min-w-max items-center rounded-md bg-[var(--sx-primary-600)] px-2.5 text-[12px] font-semibold text-white transition-[width] duration-300"
                        style={{ width: `${Math.min(100, share)}%` }}
                      >
                        {label}
                      </div>
                    ) : (
                      <span className="flex h-full items-center px-2.5 text-[12px] text-[var(--sx-neutral-500)]">
                        {label}
                      </span>
                    )}
                  </div>
                  <span className="text-right text-sm font-bold tabular-nums text-[var(--sx-neutral-900)]">
                    {formatCount(step.value)}
                  </span>
                </li>
              )
            })}
          </ol>
          <p className="border-t border-[var(--sx-neutral-100)] pt-3 text-[12px] leading-relaxed text-[var(--sx-neutral-500)]">
            Applied, Interviewed and Hired count a contacted candidate who moves
            on a job within {ATTRIBUTION_WINDOW_DAYS} days of their first message
            in the period.
          </p>
        </ReportChartPanel>

        <div className="flex min-w-0 flex-col gap-4">
          {/* Reply rate */}
          <div className="shrink-0 rounded-xl border border-[var(--sx-neutral-200)] bg-white p-4 sm:p-5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--sx-neutral-500)]">
              Reply rate
            </p>
            <p className="mt-1 text-3xl font-bold tabular-nums text-[var(--sx-neutral-900)]">
              {formatPercent(replyRate)}
            </p>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-[var(--sx-neutral-100)]">
              <div
                className="h-full rounded-full bg-[var(--sx-primary-600)] transition-[width] duration-300"
                style={{ width: `${Math.min(100, replyRate)}%` }}
              />
            </div>
            <p className="mt-3 text-[12px] text-[var(--sx-neutral-600)]">
              (email replies + SMS replies) ÷ messages sent
            </p>
            <p className="mt-1 text-[12px] text-[var(--sx-neutral-600)]">
              Messages sent: <span className="font-semibold tabular-nums text-[var(--sx-neutral-900)]">{formatCount(sent)}</span>
            </p>
          </div>

          {/* Campaigns by status */}
          <ReportChartPanel
            title="Campaigns by status"
            className="flex-1"
            toolbar={
              <p className="text-[13px] text-[var(--sx-neutral-600)]">
                Campaigns in your scope, archived ones left out ({statusCounts.total} in
                all). Select one to open Campaigns.
              </p>
            }
          >
            {statusCounts.total === 0 ? (
              <p className="rounded-lg border border-dashed border-[var(--sx-neutral-200)] px-4 py-6 text-center text-sm text-[var(--sx-neutral-500)]">
                No campaigns match the current filters.
              </p>
            ) : (
              <>
                <div className="flex h-7 gap-0.5 overflow-hidden rounded-md">
                  {statusCounts.statuses
                    .filter((s) => s.count > 0)
                    .map((s) => {
                      const meta = CAMPAIGN_STATUS_META[s.status]
                      return (
                        <button
                          key={s.status}
                          type="button"
                          title={`${meta.label}: ${s.count}`}
                          aria-label={`Open ${meta.label.toLowerCase()} campaigns (${s.count})`}
                          onClick={() => navigate('/talent-crm/campaigns')}
                          className={cn('h-full min-w-1 transition-opacity hover:opacity-80', meta.dotClassName)}
                          style={{ flexGrow: s.count, flexBasis: 0 }}
                        />
                      )
                    })}
                </div>
                <ul className="flex flex-wrap gap-x-5 gap-y-2">
                  {statusCounts.statuses.map((s) => {
                    const meta = CAMPAIGN_STATUS_META[s.status]
                    return (
                      <li key={s.status}>
                        <button
                          type="button"
                          onClick={() => navigate('/talent-crm/campaigns')}
                          className="inline-flex items-center gap-2 text-[13px] text-[var(--sx-neutral-700)] transition-colors hover:text-[var(--sx-neutral-900)]"
                        >
                          <span aria-hidden className={cn('size-2.5 rounded-sm', meta.dotClassName)} />
                          {meta.label}
                          <span className="font-bold tabular-nums text-[var(--sx-neutral-900)]">{s.count}</span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </>
            )}
          </ReportChartPanel>
        </div>
      </div>

      {/* Top campaigns */}
      <ReportChartPanel
        title="Top campaigns by reply rate"
        toolbar={
          <p className="text-[13px] text-[var(--sx-neutral-600)]">
            The three best reply rates among campaigns that sent at least{' '}
            {TOP_CAMPAIGN_MIN_SENT} messages in the period.
          </p>
        }
      >
        {topCampaigns.length === 0 ? (
          <p className="rounded-lg border border-dashed border-[var(--sx-neutral-200)] px-4 py-6 text-center text-sm text-[var(--sx-neutral-500)]">
            No campaign sent {TOP_CAMPAIGN_MIN_SENT} or more messages in this period.
          </p>
        ) : (
          <ol className="divide-y divide-[var(--sx-neutral-100)]">
            {topCampaigns.map((c, index) => (
              <li key={c.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[var(--sx-neutral-100)] text-[12px] font-bold text-[var(--sx-neutral-900)]">
                  {index + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <Link
                    to="/talent-crm/campaigns"
                    className="block truncate text-sm font-semibold text-[var(--sx-neutral-900)] hover:text-[var(--sx-primary-600)] hover:underline"
                  >
                    {c.name}
                  </Link>
                  <p className="text-[12px] text-[var(--sx-neutral-600)]">
                    {c.replied} replied of {c.sent} sent
                  </p>
                </div>
                <span className="shrink-0 text-lg font-bold tabular-nums text-[var(--sx-neutral-900)]">
                  {formatPercent(c.replyRate)}
                </span>
              </li>
            ))}
          </ol>
        )}
      </ReportChartPanel>
    </>
  )
}

/* ================================================= Talent pools */

type PoolSortKey = Exclude<keyof TalentPoolReportRow, 'id' | 'healthBand'>

const POOL_COLUMNS: Array<{ key: PoolSortKey; label: string; numeric: boolean }> = [
  { key: 'name', label: 'Talent Pool', numeric: false },
  { key: 'candidates', label: 'Candidates', numeric: true },
  { key: 'newInPeriod', label: 'New in Period', numeric: true },
  { key: 'freshPercent', label: 'Fresh Profiles', numeric: true },
  { key: 'campaignReadyPercent', label: 'Campaign Ready', numeric: true },
  { key: 'engagedPercent', label: 'Engaged', numeric: true },
  { key: 'applied', label: 'Applied', numeric: true },
  { key: 'hired', label: 'Hired', numeric: true },
  { key: 'health', label: 'Health', numeric: true },
]

const HEALTH_META: Record<PoolHealthBand, { label: string; dot: string }> = {
  good: { label: 'Good', dot: 'bg-[var(--sx-success-500)]' },
  fair: { label: 'Fair', dot: 'bg-[var(--sx-warning-500)]' },
  poor: { label: 'Poor', dot: 'bg-[var(--sx-danger-500)]' },
}

function TalentPoolsTab({ filters }: { filters: TalentCrmFiltersState }) {
  const [query, setQuery] = useState('')
  const [sortKey, setSortKey] = useState<PoolSortKey>('candidates')
  const [sortDir, setSortDir] = useState<SortDirection>('desc')

  const allRows = useMemo(() => getTalentPoolRows(filters), [filters])
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    const filtered = allRows.filter((r) => !q || r.name.toLowerCase().includes(q))
    if (!sortDir) return filtered
    return [...filtered].sort((a, b) => {
      const av = a[sortKey]
      const bv = b[sortKey]
      const order =
        typeof av === 'number' && typeof bv === 'number'
          ? av - bv
          : String(av).localeCompare(String(bv))
      return sortDir === 'asc' ? order : -order
    })
  }, [allRows, query, sortKey, sortDir])

  const sourcing = useMemo(() => getCandidateSourcing(filters), [filters])
  const sourcingTotal = sourcing.reduce((sum, s) => sum + s.value, 0)
  const badges = useMemo(() => getBadgesAcrossPools(filters), [filters])
  const badgePeak = Math.max(1, ...badges.map((b) => b.members))

  function toggleSort(key: PoolSortKey) {
    if (key !== sortKey) {
      setSortKey(key)
      setSortDir(key === 'name' ? 'asc' : 'desc')
      return
    }
    setSortDir((d) => (d === 'desc' ? 'asc' : d === 'asc' ? null : 'desc'))
  }

  return (
    <>
      <SectionHeading
        title="Talent pools"
        subtitle="Size, freshness, readiness and outcomes for each pool you can see."
      />

      <ReportChartPanel
        title={`Pools (${allRows.length})`}
        toolbar={
          <label className="flex w-full flex-col gap-1.5 sm:max-w-sm">
            <span className="text-xs font-medium text-[var(--sx-neutral-600)]">Search</span>
            <span className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--sx-neutral-400)]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Talent pool name"
                className="h-10 w-full rounded-md border border-[var(--sx-neutral-300)] bg-white pl-9 pr-3 text-sm text-[var(--sx-neutral-900)] outline-none transition-colors placeholder:text-[var(--sx-neutral-400)] focus:border-[var(--sx-neutral-900)] focus:ring-2 focus:ring-[var(--sx-neutral-900)]/10"
              />
            </span>
          </label>
        }
      >
        <DataTable minWidthClassName="min-w-[68rem]">
          <DataTableHead>
            {POOL_COLUMNS.map((column) => (
              <DataTableSortHeader
                key={column.key}
                label={column.label}
                direction={sortKey === column.key ? sortDir : null}
                onSort={() => toggleSort(column.key)}
                className={column.numeric && column.key !== 'health' ? 'text-right [&>button]:ml-auto' : undefined}
              />
            ))}
          </DataTableHead>
          <DataTableBody>
            {rows.length === 0 ? (
              <DataTableEmpty colSpan={POOL_COLUMNS.length}>
                No talent pools match your search.
              </DataTableEmpty>
            ) : (
              rows.map((row) => (
                <DataTableRow key={row.id}>
                  <DataTableTd>
                    <Link
                      to={`/talent-crm/talent-pool/${row.id}`}
                      className="font-semibold text-[var(--sx-neutral-900)] hover:text-[var(--sx-primary-600)] hover:underline"
                    >
                      {row.name}
                    </Link>
                  </DataTableTd>
                  <DataTableTd className="text-right tabular-nums">{formatCount(row.candidates)}</DataTableTd>
                  <DataTableTd className="text-right tabular-nums">{formatCount(row.newInPeriod)}</DataTableTd>
                  <DataTableTd className="text-right tabular-nums">{row.freshPercent}%</DataTableTd>
                  <DataTableTd className="text-right tabular-nums">{row.campaignReadyPercent}%</DataTableTd>
                  <DataTableTd className="text-right tabular-nums">{row.engagedPercent}%</DataTableTd>
                  <DataTableTd className="text-right tabular-nums">{formatCount(row.applied)}</DataTableTd>
                  <DataTableTd className="text-right tabular-nums">{formatCount(row.hired)}</DataTableTd>
                  <DataTableTd>
                    <span className="inline-flex items-center gap-1.5">
                      <span aria-hidden className={cn('size-2 rounded-full', HEALTH_META[row.healthBand].dot)} />
                      <span className="font-bold tabular-nums text-[var(--sx-neutral-900)]">{row.health}</span>
                      <span className="text-[12px] text-[var(--sx-neutral-600)]">{HEALTH_META[row.healthBand].label}</span>
                    </span>
                  </DataTableTd>
                </DataTableRow>
              ))
            )}
          </DataTableBody>
        </DataTable>
        <p className="text-[12px] leading-relaxed text-[var(--sx-neutral-500)]">
          Fresh: profile updated within the freshness window. Campaign ready: not
          blocked or unsubscribed, with an email address or phone number. Engaged:
          clicked or replied to a campaign message. Health blends freshness,
          readiness and engagement (80+ good · 50–79 fair · under 50 poor).
        </p>
      </ReportChartPanel>

      <div className="grid shrink-0 gap-4 xl:grid-cols-2">
        <ReportChartPanel
          title="Candidate sourcing"
          toolbar={
            <p className="text-[13px] text-[var(--sx-neutral-600)]">
              Where candidates first entered the Talent CRM — the top 5 sources,
              the rest as Others.
            </p>
          }
        >
          {sourcingTotal === 0 ? (
            <p className="rounded-lg border border-dashed border-[var(--sx-neutral-200)] px-4 py-6 text-center text-sm text-[var(--sx-neutral-500)]">
              No candidates in the selected pools.
            </p>
          ) : (
            <div className="grid items-center gap-5 sm:grid-cols-[12rem_minmax(0,1fr)]">
              <DonutChart
                slices={sourcing}
                centerValue={formatCount(sourcingTotal)}
                centerLabel="Candidates"
                hideLegend
              />
              <ul className="flex flex-col gap-2.5">
                {sourcing.map((slice) => (
                  <li key={slice.id} className="flex items-center gap-3 text-[13px]">
                    <span aria-hidden className="size-2.5 shrink-0 rounded-sm" style={{ backgroundColor: slice.color }} />
                    <span className="min-w-0 flex-1 truncate text-[var(--sx-neutral-900)]">{slice.label}</span>
                    <span className="font-bold tabular-nums text-[var(--sx-neutral-900)]">{formatCount(slice.value)}</span>
                    <span className="w-12 text-right text-[12px] tabular-nums text-[var(--sx-neutral-500)]">
                      {formatPercent(percentOf(slice.value, sourcingTotal))}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </ReportChartPanel>

        <ReportChartPanel
          title="Badges across pools"
          toolbar={
            <p className="text-[13px] text-[var(--sx-neutral-600)]">
              Unique pool members holding each badge.
            </p>
          }
        >
          {badges.length === 0 ? (
            <p className="rounded-lg border border-dashed border-[var(--sx-neutral-200)] px-4 py-6 text-center text-sm text-[var(--sx-neutral-500)]">
              No badged candidates in the selected pools.
            </p>
          ) : (
            <ul className="flex flex-col gap-3">
              {badges.map((badge) => (
                <li
                  key={badge.id}
                  className="grid grid-cols-[9.5rem_minmax(0,1fr)_3rem] items-center gap-3"
                >
                  <span className="inline-flex w-fit max-w-full items-center gap-1 truncate rounded-full bg-[var(--sx-primary-50)] px-2.5 py-1 text-[12px] font-semibold text-[var(--sx-neutral-900)]">
                    <Award className="size-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
                    {badge.badge}
                  </span>
                  <span className="h-2 overflow-hidden rounded-full bg-[var(--sx-neutral-100)]">
                    <span
                      className="block h-full rounded-full bg-[var(--sx-primary-600)] transition-[width] duration-300"
                      style={{ width: `${(badge.members / badgePeak) * 100}%` }}
                    />
                  </span>
                  <span className="text-right text-sm font-bold tabular-nums text-[var(--sx-neutral-900)]">
                    {formatCount(badge.members)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </ReportChartPanel>
      </div>
    </>
  )
}

/* ================================================= Communication rules */

function CommunicationRulesTab({ filters }: { filters: TalentCrmFiltersState }) {
  const outcomes = useMemo(() => getCommunicationRuleOutcomes(filters), [filters])
  const insights = useMemo(
    () =>
      getRuleInsights(
        outcomes,
        getCandidates().map((c) => ({ id: c.candidateId, name: c.name })),
      ),
    [outcomes],
  )

  return (
    <>
      <SectionHeading
        title="Communication rules"
        subtitle="What the cooldown, weekly maximum, campaign priorities, blocks and unsubscribes did to campaign messages in the period."
      />

      <div className="grid shrink-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {outcomes.map((outcome) => (
          <MetricCard
            key={outcome.id}
            label={outcome.label}
            value={formatCount(outcome.value)}
            hint={outcome.description}
          />
        ))}
      </div>

      <ReportChartPanel
        title="Insights"
        toolbar={
          <p className="text-[13px] text-[var(--sx-neutral-600)]">
            Up to three, drawn only from the numbers above.
          </p>
        }
      >
        {insights.length === 0 ? (
          <p className="rounded-lg border border-dashed border-[var(--sx-neutral-200)] px-4 py-6 text-center text-sm text-[var(--sx-neutral-500)]">
            The rules didn’t hold back any messages in this period.
          </p>
        ) : (
          <ul className="flex flex-col gap-3">
            {insights.map((insight) => (
              <RuleInsightCard key={insight.id} insight={insight} />
            ))}
          </ul>
        )}
      </ReportChartPanel>
    </>
  )
}

function RuleInsightCard({ insight }: { insight: RuleInsight }) {
  const [open, setOpen] = useState(false)
  return (
    <li className="flex gap-3 rounded-lg border border-[var(--sx-neutral-200)] bg-white px-4 py-3.5">
      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[var(--sx-warning-50)] text-[var(--sx-warning-600)]">
        <Lightbulb className="size-4" strokeWidth={1.75} aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm text-[var(--sx-neutral-900)]">{insight.message}</p>
        <p className="mt-0.5 text-[12px] text-[var(--sx-neutral-600)]">{insight.basis}</p>
        {insight.candidates.length > 0 ? (
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              className="mt-2.5 !h-8 !rounded-md !border-[var(--sx-neutral-300)] bg-white px-3 text-[13px] font-semibold text-[var(--sx-neutral-900)] hover:bg-[var(--sx-neutral-50)]"
            >
              {open ? 'Hide candidates' : `Show candidates (${insight.candidates.length})`}
            </Button>
            <Collapse open={open}>
              <ul className="flex flex-wrap gap-1.5 pt-2.5">
                {insight.candidates.map((candidate, index) => (
                  <li key={`${candidate.id}-${index}`}>
                    <Link
                      to={`/candidates/${candidate.id}`}
                      className="inline-flex rounded-full border border-[var(--sx-neutral-200)] bg-white px-2.5 py-1 text-[12px] font-semibold text-[var(--sx-neutral-900)] transition-colors hover:border-[var(--sx-primary-600)] hover:text-[var(--sx-primary-600)]"
                    >
                      {candidate.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </Collapse>
          </>
        ) : null}
      </div>
    </li>
  )
}
