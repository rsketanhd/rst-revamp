import { useState, type ReactNode } from 'react'
import { Download } from 'lucide-react'
import {
  DataTable,
  DataTableBody,
  DataTableEmpty,
  DataTableHead,
  DataTableRow,
  DataTableTd,
  DataTableTh,
  Select,
  toast,
} from '../../ui'
import {
  BILLING_TODAY,
  CREDIT_FEATURES,
  CREDIT_LEDGER,
  CREDIT_MONTHS,
  formatBillingDate,
  formatBillingDay,
  formatBillingMonth,
  formatNumber,
  getCreditBuckets,
  getCreditMonths,
  useBilling,
  type BillingState,
  type CreditFeatureId,
  type CreditUsageEntry,
} from '../../../data/billing'
import { cn } from '../../../lib/cn'
import { SettingsPanel } from '../SettingsPanel'
import { BILLING_EYEBROW, OutlineButton, ProgressTrack, Section, csvLine, downloadFile } from './shared'

const LATEST_MONTH = CREDIT_MONTHS[CREDIT_MONTHS.length - 1]
const TODAY_DAY = Number(BILLING_TODAY.slice(8))
const GROUPS_PER_PAGE = 8
const TOP_PEOPLE = 3

const plural = (count: number, word: string) => `${formatNumber(count)} ${word}${count === 1 ? '' : 's'}`

/** Credits and actions per person, feature or day, highest first. */
function totalsBy<K extends 'person' | 'feature' | 'date'>(entries: CreditUsageEntry[], key: K) {
  const groups = new Map<CreditUsageEntry[K], { credits: number; actions: number }>()
  for (const entry of entries) {
    const group = groups.get(entry[key]) ?? { credits: 0, actions: 0 }
    groups.set(entry[key], { credits: group.credits + entry.credits, actions: group.actions + entry.actions })
  }
  return [...groups].map(([id, totals]) => ({ id, ...totals })).sort((a, b) => b.credits - a.credits)
}

type ActivityRow = {
  id: string
  date: string
  text: string
  person: string
  feature: CreditFeatureId | null
  /** Negative when credits were used */
  credits: number
}

/** Usage and purchases of a month, newest first. */
function activityRows(month: string, purchases: BillingState['creditPurchases']): ActivityRow[] {
  const added = purchases.map(
    (purchase, index): ActivityRow => ({
      id: `purchase-${index}`,
      date: purchase.date,
      text: `Bought ${formatNumber(purchase.credits)} credits`,
      person: purchase.by,
      feature: null,
      credits: purchase.credits,
    }),
  )
  const used = CREDIT_LEDGER.map(
    (entry): ActivityRow => ({
      id: entry.id,
      date: entry.date,
      text: CREDIT_FEATURES[entry.feature].describe(entry.count),
      person: entry.person,
      feature: entry.feature,
      credits: -entry.credits,
    }),
  )
  return [...added, ...used]
    .filter((row) => row.date.startsWith(month))
    .sort((a, b) => b.date.localeCompare(a.date))
}

export function BillingCreditUsage() {
  const billing = useBilling()
  // Empty means the latest month
  const [monthFilter, setMonthFilter] = useState('')
  const [type, setType] = useState('')
  const [feature, setFeature] = useState('')
  const [person, setPerson] = useState('')
  const [shown, setShown] = useState(GROUPS_PER_PAGE)

  const month = monthFilter || LATEST_MONTH
  const isCurrent = month === LATEST_MONTH
  const summary = getCreditMonths(billing).find((item) => item.month === month)!
  const { promotional } = getCreditBuckets(billing)
  const purchases = billing.creditPurchases.filter((purchase) => purchase.date.startsWith(month))
  const samePack = purchases.every((purchase) => purchase.credits === purchases[0].credits)
  const entries = CREDIT_LEDGER.filter((entry) => entry.date.startsWith(month))
  const actions = entries.reduce((sum, entry) => sum + entry.actions, 0)
  const capLeft = Math.max(0, billing.creditCap - summary.used)

  const features = totalsBy(entries, 'feature')
  const people = totalsBy(entries, 'person')
  const otherPeople = people.slice(TOP_PEOPLE)
  // One scale for both lists, so their bars can be compared
  const scale = Math.max(features[0].credits, people[0].credits)

  const allRows = activityRows(month, billing.creditPurchases)
  const rows = allRows.filter(
    (row) =>
      (!type || (type === 'added') === row.credits > 0) &&
      (!feature || row.feature === feature) &&
      (!person || row.person === person),
  )

  function exportCsv() {
    const lines = rows.map((row) => csvLine([row.date, row.text, row.person, row.credits]))
    downloadFile(
      `credit-usage-${month}.csv`,
      [csvLine(['Date', 'Activity', 'Person', 'Credits']), ...lines].join('\n'),
      'text/csv',
    )
    toast.success(`Exported ${plural(rows.length, 'row')}.`, { title: 'Export CSV' })
  }

  const onFilter = (set: (value: string) => void) => (event: { target: { value: string } }) => {
    set(event.target.value)
    setShown(GROUPS_PER_PAGE)
  }

  return (
    <SettingsPanel
      eyebrow={BILLING_EYEBROW}
      title="Credit usage"
      description="Where your credits went, by day, feature and person."
      actions={
        <>
          <div className="w-64 max-w-full">
            <Select
              aria-label="Period"
              className="!h-10 !text-[#2D2061]"
              value={monthFilter}
              onChange={(event) => {
                setMonthFilter(event.target.value)
                // People differ between months
                setPerson('')
                setShown(GROUPS_PER_PAGE)
              }}
              placeholder={`This month, 1 to ${formatBillingDate(BILLING_TODAY)}`}
              options={CREDIT_MONTHS.slice(0, -1)
                .reverse()
                .map((value) => ({ value, label: formatBillingMonth(value) }))}
            />
          </div>
          <OutlineButton onClick={exportCsv} disabled={rows.length === 0}>
            <Download className="size-4" aria-hidden="true" />
            Export CSV
          </OutlineButton>
        </>
      }
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <UsageStat label="Used" value={summary.used}>
          {isCurrent ? (
            <ProgressTrack
              className="mb-2"
              label="Share of the monthly credit cap used"
              value={summary.used}
              total={billing.creditCap}
            />
          ) : null}
          {plural(actions, 'action')}.{isCurrent ? ` ${formatNumber(capLeft)} left before your monthly cap` : ''}
        </UsageStat>
        <UsageStat label="Added" value={summary.purchased}>
          {purchases.length === 0
            ? 'No credits bought'
            : samePack
              ? `${plural(purchases.length, 'purchase')} of ${formatNumber(purchases[0].credits)} credits`
              : plural(purchases.length, 'purchase')}
        </UsageStat>
        <UsageStat label={isCurrent ? 'Balance now' : 'Balance at month end'} value={summary.left}>
          {isCurrent
            ? `${formatNumber(promotional.credits)} expire on ${formatBillingDate(promotional.expires)}`
            : formatBillingMonth(month)}
        </UsageStat>
      </div>

      <DailyCredits month={month} entries={entries} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Section title="By feature">
          <ul className="mt-4 flex flex-col gap-4">
            {features.map((item) => (
              <CreditBar
                key={item.id}
                label={CREDIT_FEATURES[item.id].label}
                hint={plural(item.actions, 'action')}
                credits={item.credits}
                scale={scale}
              />
            ))}
          </ul>
        </Section>
        <Section title="By person">
          <ul className="mt-4 flex flex-col gap-4">
            {people.slice(0, TOP_PEOPLE).map((item) => (
              <CreditBar key={item.id} label={item.id} credits={item.credits} scale={scale} />
            ))}
            {otherPeople.length > 0 ? (
              <CreditBar
                label={`${otherPeople.length} other ${otherPeople.length === 1 ? 'person' : 'people'}`}
                credits={otherPeople.reduce((sum, item) => sum + item.credits, 0)}
                scale={scale}
              />
            ) : null}
          </ul>
        </Section>
      </div>

      <Section title="Activity" description="Repeated actions on the same day are grouped.">
        <div className="my-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Select
            label="Type"
            value={type}
            onChange={onFilter(setType)}
            placeholder="Used and added"
            options={[
              { value: 'used', label: 'Used' },
              { value: 'added', label: 'Added' },
            ]}
          />
          <Select
            label="Feature"
            value={feature}
            onChange={onFilter(setFeature)}
            placeholder="All features"
            options={Object.entries(CREDIT_FEATURES).map(([value, item]) => ({ value, label: item.label }))}
          />
          <Select
            label="Person"
            value={person}
            onChange={onFilter(setPerson)}
            placeholder="Everyone"
            options={[...new Set(allRows.map((row) => row.person))].sort()}
          />
        </div>
        <DataTable
          minWidthClassName="min-w-[34rem]"
          footer={
            rows.length > 0 ? (
              <>
                <p className="text-sm text-[#6B6B80]" aria-live="polite">
                  {rows.length > shown ? `Showing the latest ${shown} groups` : `Showing ${plural(rows.length, 'group')}`}
                </p>
                {rows.length > shown ? (
                  <OutlineButton onClick={() => setShown((count) => count + GROUPS_PER_PAGE)}>Show more</OutlineButton>
                ) : null}
              </>
            ) : null
          }
        >
          <DataTableHead className="bg-[#F7F6FA]">
            <DataTableTh className="w-[18%] !py-2.5">Date</DataTableTh>
            <DataTableTh className="!py-2.5">Activity</DataTableTh>
            <DataTableTh className="w-[22%] !py-2.5">Person</DataTableTh>
            <DataTableTh className="w-[14%] !py-2.5 !text-right">Credits</DataTableTh>
          </DataTableHead>
          <DataTableBody>
            {rows.length === 0 ? (
              <DataTableEmpty colSpan={4}>No activity matches these filters.</DataTableEmpty>
            ) : (
              rows.slice(0, shown).map((row) => (
                <DataTableRow key={row.id} className="border-b border-[#EEEDF3] last:border-b-0">
                  <DataTableTd className="!py-3">{formatBillingDay(row.date)}</DataTableTd>
                  <DataTableTd className="!py-3" strong>
                    {row.text}
                  </DataTableTd>
                  <DataTableTd className="!py-3">{row.person}</DataTableTd>
                  <DataTableTd
                    className={cn(
                      '!py-3 text-right font-semibold tabular-nums',
                      row.credits > 0 && '!text-[#15803D]',
                    )}
                  >
                    {row.credits > 0 ? '+' : '−'}
                    {formatNumber(Math.abs(row.credits))}
                  </DataTableTd>
                </DataTableRow>
              ))
            )}
          </DataTableBody>
        </DataTable>
      </Section>
    </SettingsPanel>
  )
}

function UsageStat({ label, value, children }: { label: string; value: number; children: ReactNode }) {
  return (
    <div className="min-w-0 rounded-xl border border-[#E4E1EE] bg-white p-4">
      <p className="text-[13px] text-[#6B6B80]">{label}</p>
      <p className="mt-1.5 text-2xl font-bold leading-tight tabular-nums text-[#1A1A2E]">{formatNumber(value)}</p>
      <div className="mt-2 text-[13px] leading-snug text-[#6B6B80]">{children}</div>
    </div>
  )
}

function CreditBar({ label, hint, credits, scale }: { label: string; hint?: string; credits: number; scale: number }) {
  return (
    <li>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="min-w-0 font-medium text-[#1A1A2E]">
          {label}{' '}
          {hint ? <span className="ml-1 text-xs font-normal text-[#6B6B80]">{hint}</span> : null}
        </span>
        <span className="font-semibold tabular-nums text-[#1A1A2E]">{formatNumber(credits)}</span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#E8E6F0]" aria-hidden="true">
        <div className="h-full rounded-full bg-[#2D2061]" style={{ width: `${(credits / scale) * 100}%` }} />
      </div>
    </li>
  )
}

function DailyCredits({ month, entries }: { month: string; entries: CreditUsageEntry[] }) {
  const days = totalsBy(entries, 'date')
  const busiest = days[0]
  const largest = entries
    .filter((entry) => entry.date === busiest.id)
    .reduce((top, entry) => (entry.credits > top.credits ? entry : top))
  const credits = new Map(days.map((day) => [day.id, day.credits]))
  const [year, monthNumber] = month.split('-').map(Number)
  const lastDay = month === LATEST_MONTH ? TODAY_DAY : new Date(Date.UTC(year, monthNumber, 0)).getUTCDate()

  return (
    <Section
      title="Credits used each day"
      description={`${formatBillingDay(busiest.id)} was the busiest day: ${largest.credits} of its ${busiest.credits} credits ${CREDIT_FEATURES[largest.feature].verb} for one person.`}
    >
      <div
        className="relative mt-5 overflow-x-auto [scrollbar-width:thin]"
        tabIndex={0}
        role="group"
        aria-label="Credits used each day"
      >
        <ol className="flex min-w-[36rem] items-end gap-1.5 sm:gap-2">
          {Array.from({ length: lastDay }, (_, index) => {
            const value = credits.get(`${month}-${String(index + 1).padStart(2, '0')}`) ?? 0
            return (
              <li key={index} className="flex min-w-0 flex-1 flex-col items-center text-xs tabular-nums">
                <span className="mb-1 font-semibold text-[#1A1A2E]">
                  {value > 0 ? value : <span className="sr-only">0</span>}
                </span>
                <span
                  aria-hidden="true"
                  className={cn('w-full', value > 0 ? 'rounded-t bg-[#2D2061]' : 'bg-[#D5D2E2]')}
                  style={{ height: value > 0 ? Math.max(4, (value / busiest.credits) * 150) : 2 }}
                />
                <span className="mt-1.5 text-[#6B6B80]">
                  <span className="sr-only">credits on day </span>
                  {index + 1}
                </span>
              </li>
            )
          })}
        </ol>
      </div>
      <p className="mt-2 text-center text-xs text-[#6B6B80]">{formatBillingMonth(month)}</p>
    </Section>
  )
}
