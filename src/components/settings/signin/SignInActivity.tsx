import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import {
  DataTable,
  DataTableBody,
  DataTableHead,
  DataTableRow,
  DataTableTd,
  DataTableTh,
} from '../../ui'
import { RECENT_SSO_SIGN_INS, SIGN_INS_BY_DAY } from '../../../data/signIn'
import { cn } from '../../../lib/cn'
import { BillingLink, Section, Tag } from '../billing/shared'

const CHART_HEIGHT = 150
const BUSIEST = Math.max(...SIGN_INS_BY_DAY.map((day) => day.sso + day.password))
const heightOf = (count: number) => (count > 0 ? Math.max(3, (count / BUSIEST) * CHART_HEIGHT) : 0)

const ROW = 'border-b border-[var(--sx-neutral-100)] last:border-b-0'

export function SignInActivity() {
  const [asTable, setAsTable] = useState(false)

  return (
    <Section
      title="Activity"
      aside={
        <BillingLink underline to="audit-activity">
          See all in Audit Logs
        </BillingLink>
      }
    >
      <div className="mt-4 grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-[var(--sx-neutral-900)]">Sign-ins by method</p>
          <p className="mt-0.5 text-sm text-[var(--sx-neutral-600)]">8 to 21 December. Password counts are examples.</p>
          {asTable ? (
            <DataTable className="mt-4" minWidthClassName="min-w-0">
              <DataTableHead className="bg-[var(--sx-neutral-50)]">
                <DataTableTh className="!py-2.5">Day</DataTableTh>
                <DataTableTh className="!py-2.5 !text-right">SSO</DataTableTh>
                <DataTableTh className="!py-2.5 !text-right">Password</DataTableTh>
              </DataTableHead>
              <DataTableBody>
                {SIGN_INS_BY_DAY.map((item) => (
                  <DataTableRow key={item.day} className={ROW}>
                    <DataTableTd className="!py-2">{item.day} Dec</DataTableTd>
                    <DataTableTd className="!py-2 text-right tabular-nums">{item.sso}</DataTableTd>
                    <DataTableTd className="!py-2 text-right tabular-nums">{item.password}</DataTableTd>
                  </DataTableRow>
                ))}
              </DataTableBody>
            </DataTable>
          ) : (
            <>
              <div className="mt-3 flex gap-4 text-xs text-[var(--sx-neutral-600)]" aria-hidden="true">
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-2.5 rounded-sm bg-[var(--sx-neutral-900)]" />
                  SSO
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-2.5 rounded-sm bg-[var(--sx-primary-400)]" />
                  Password
                </span>
              </div>
              <ol className="relative mt-4 flex items-end gap-1 sm:gap-2" aria-label="Sign-ins by method">
                {SIGN_INS_BY_DAY.map((item) => (
                  <li
                    key={item.day}
                    title={`${item.day} Dec: ${item.sso} SSO, ${item.password} password`}
                    className="flex min-w-0 flex-1 flex-col items-center text-xs tabular-nums"
                  >
                    <span className="sr-only">
                      {item.day} December: {item.sso} with SSO, {item.password} with a password
                    </span>
                    <span className="mb-1 font-semibold text-[var(--sx-neutral-900)]" aria-hidden="true">
                      {item.sso + item.password}
                    </span>
                    <span className="flex w-full max-w-7 flex-col gap-0.5" aria-hidden="true">
                      <span className="rounded-t bg-[var(--sx-primary-400)]" style={{ height: heightOf(item.password) }} />
                      {item.sso > 0 ? <span className="bg-[var(--sx-neutral-900)]" style={{ height: heightOf(item.sso) }} /> : null}
                    </span>
                    <span className="w-full border-t border-[var(--sx-neutral-300)] pt-1.5 text-center text-[var(--sx-neutral-600)]" aria-hidden="true">
                      {item.day}
                    </span>
                  </li>
                ))}
              </ol>
            </>
          )}
          <button
            type="button"
            aria-expanded={asTable}
            onClick={() => setAsTable((current) => !current)}
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--sx-neutral-900)] underline-offset-2 hover:underline"
          >
            {asTable ? 'Show as a chart' : 'Show as a table'}
            <ChevronDown className={cn('size-4 transition-transform', asTable && 'rotate-180')} aria-hidden="true" />
          </button>
        </div>

        <div className="min-w-0">
          <p className="mb-3 text-sm font-semibold text-[var(--sx-neutral-900)]">Recent SSO sign-ins</p>
          <DataTable minWidthClassName="min-w-0">
            <DataTableHead className="bg-[var(--sx-neutral-50)]">
              <DataTableTh className="!py-2.5">When</DataTableTh>
              <DataTableTh className="!py-2.5">Person</DataTableTh>
              <DataTableTh className="!py-2.5">Result</DataTableTh>
            </DataTableHead>
            <DataTableBody>
              {RECENT_SSO_SIGN_INS.map((item) => (
                <DataTableRow key={item.when} className={ROW}>
                  <DataTableTd className="!py-2.5" strong>
                    {item.when}
                  </DataTableTd>
                  <DataTableTd className="!py-2.5">{item.name}</DataTableTd>
                  <DataTableTd className="!py-2.5">
                    <Tag tone="green">Signed in</Tag>
                  </DataTableTd>
                </DataTableRow>
              ))}
            </DataTableBody>
          </DataTable>
        </div>
      </div>
    </Section>
  )
}
