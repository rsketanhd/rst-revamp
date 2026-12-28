import { useState } from 'react'
import { Download } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import {
  DataTable,
  DataTableBody,
  DataTableEmpty,
  DataTableHead,
  DataTableRow,
  DataTableTd,
  DataTableTh,
  Input,
  toast,
} from '../../ui'
import { BILLING_TODAY, formatBillingDate, formatMoney, useBilling, type Invoice } from '../../../data/billing'
import { buildInvoicePdf } from '../../../lib/invoicePdf'
import { SettingsPanel } from '../SettingsPanel'
import { getSettingsSectionPath } from '../settingsNavConfig'
import { AlertBanner, BILLING_EYEBROW, FormSelect, OutlineButton, Tag, downloadFile } from './shared'

/** Date `months` before today, YYYY-MM-DD. */
function monthsAgo(months: number) {
  const date = new Date(`${BILLING_TODAY}T00:00:00Z`)
  date.setUTCMonth(date.getUTCMonth() - months)
  return date.toISOString().slice(0, 10)
}

async function downloadInvoices(name: string, invoices: Invoice[]) {
  try {
    const payUrl = `${window.location.origin}${getSettingsSectionPath('billing-invoices')}`
    downloadFile(`${name}.pdf`, await buildInvoicePdf(invoices, payUrl), 'application/pdf')
    toast.success(invoices.length === 1 ? `${name}.pdf downloaded.` : `${invoices.length} invoices downloaded in one PDF.`, {
      title: 'Invoices',
    })
  } catch {
    toast.error('The PDF could not be created. Please try again.', { title: 'Invoices' })
  }
}

export function BillingInvoices() {
  const { invoices, details } = useBilling()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  // Months to look back; empty means 12
  const [period, setPeriod] = useState('')
  const [status, setStatus] = useState('')

  const query = search.trim().toLowerCase()
  const from = monthsAgo(Number(period || 12))
  const rows = invoices.filter(
    (invoice) =>
      invoice.date >= from &&
      (!status || invoice.status === status) &&
      `${invoice.id} ${invoice.description}`.toLowerCase().includes(query),
  )
  const totalPaid = rows.reduce((sum, invoice) => (invoice.status === 'paid' ? sum + invoice.amount : sum), 0)

  return (
    <SettingsPanel
      eyebrow={BILLING_EYEBROW}
      title="Invoices"
      description="Every charge, with a PDF for your records."
      actions={
        <OutlineButton
          onClick={() => downloadInvoices('invoices', invoices)}
        >
          <Download className="size-4" aria-hidden="true" />
          Download all
        </OutlineButton>
      }
    >
      {details ? null : (
        <AlertBanner
          tone="amber"
          title="Your billing address is missing"
          text="Tax is worked out from your address, and these invoices show $0.00 tax."
          action="Add address"
          onAction={() => navigate(getSettingsSectionPath('billing-details'))}
        />
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr]">
        <div className="min-w-0 sm:col-span-2 lg:col-span-1">
          <Input
            label="Search"
            type="search"
            placeholder="Invoice number or description"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <FormSelect
          label="Period"
          value={period}
          onChange={(event) => setPeriod(event.target.value)}
          placeholder="Last 12 months"
          options={[
            { value: '3', label: 'Last 3 months' },
            { value: '1', label: 'Last month' },
          ]}
        />
        <FormSelect
          label="Status"
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          placeholder="All statuses"
          options={[
            { value: 'paid', label: 'Paid' },
            { value: 'due', label: 'Due' },
          ]}
        />
      </div>

      <DataTable
        minWidthClassName="min-w-[46rem]"
        footer={
          <>
            <p className="text-sm text-[var(--sx-neutral-600)]" aria-live="polite">
              {rows.length} {rows.length === 1 ? 'invoice' : 'invoices'}
            </p>
            <p className="text-sm text-[var(--sx-neutral-600)]">
              Total paid <strong className="ml-1 font-bold tabular-nums text-[var(--sx-neutral-900)]">{formatMoney(totalPaid)}</strong>
            </p>
          </>
        }
      >
        <DataTableHead className="bg-[var(--sx-neutral-50)]">
          <DataTableTh className="!py-2.5">Invoice</DataTableTh>
          <DataTableTh className="w-[38%] !py-2.5">Description</DataTableTh>
          <DataTableTh className="!py-2.5 !text-right">Total</DataTableTh>
          <DataTableTh className="!py-2.5">Status</DataTableTh>
          <DataTableTh className="!py-2.5">Download</DataTableTh>
        </DataTableHead>
        <DataTableBody>
          {rows.length === 0 ? (
            <DataTableEmpty colSpan={5}>No invoices match these filters.</DataTableEmpty>
          ) : (
            rows.map((invoice) => (
              <DataTableRow key={invoice.id} className="border-b border-[var(--sx-neutral-100)] last:border-b-0">
                <DataTableTd className="!py-3">
                  <span className="block font-semibold text-[var(--sx-neutral-900)]">{formatBillingDate(invoice.date)}</span>
                  <span className="block text-xs text-[var(--sx-neutral-600)]">{invoice.id}</span>
                </DataTableTd>
                <DataTableTd className="!whitespace-normal !py-3">
                  {invoice.description}
                  {invoice.detail ? <span className="block text-xs text-[var(--sx-neutral-600)]">{invoice.detail}</span> : null}
                </DataTableTd>
                <DataTableTd className="!py-3 text-right tabular-nums">
                  <span className="block font-semibold text-[var(--sx-neutral-900)]">{formatMoney(invoice.amount)}</span>
                  <span className="block text-xs text-[var(--sx-neutral-600)]">No tax</span>
                </DataTableTd>
                <DataTableTd className="!py-3">
                  {invoice.status === 'paid' ? <Tag tone="green">Paid</Tag> : <Tag tone="amber">Due</Tag>}
                </DataTableTd>
                <DataTableTd className="!py-3">
                  <OutlineButton
                    className="!h-9 !border-[var(--sx-neutral-300)] px-3"
                    aria-label={`Download invoice ${invoice.id} as PDF`}
                    onClick={() => downloadInvoices(invoice.id, [invoice])}
                  >
                    <Download className="size-3.5" aria-hidden="true" />
                    PDF
                  </OutlineButton>
                </DataTableTd>
              </DataTableRow>
            ))
          )}
        </DataTableBody>
      </DataTable>
    </SettingsPanel>
  )
}
