import type { ComponentProps, ReactNode } from 'react'
import { AlertTriangle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from '../../../lib/cn'
import { Button, Select } from '../../ui'
import { getSettingsSectionPath, type SettingsSectionId } from '../settingsNavConfig'

export const BILLING_EYEBROW = 'Billing & Payments'

export const seatsLabel = (count: number) => `${count} ${count === 1 ? 'seat' : 'seats'}`
export const peopleLabel = (count: number) => `${count} ${count === 1 ? 'person' : 'people'}`

export const seatsShortTitle = (people: number, seats: number) =>
  `${peopleLabel(people)} are using ${seats} paid ${seats === 1 ? 'seat' : 'seats'}`

/** Settings-page button sizes on top of the shared Button. */
export function PrimaryButton({ className, ...props }: ComponentProps<typeof Button>) {
  return <Button className={cn('!h-10 !rounded-md !bg-[var(--sx-action)] px-4 text-sm font-semibold hover:!bg-[var(--sx-action-hover)]', className)} {...props} />
}

export function OutlineButton({ className, ...props }: ComponentProps<typeof Button>) {
  return (
    <Button
      variant="outline"
      className={cn(
        '!h-10 !rounded-md !border-[var(--sx-neutral-900)] px-4 text-sm font-semibold !text-[var(--sx-neutral-900)] hover:!bg-[var(--sx-neutral-50)]',
        className,
      )}
      {...props}
    />
  )
}

/** Select with the label style of Input, so the two line up side by side. */
export function FormSelect(props: ComponentProps<typeof Select>) {
  return (
    <div className="min-w-0 [&>div]:!gap-2 [&_label]:!text-sm [&_label]:!text-ink [&_p]:!not-italic">
      <Select {...props} />
    </div>
  )
}

/** Red or amber notice with an optional action button. */
export function AlertBanner({
  title,
  text,
  action,
  onAction,
  tone = 'red',
}: {
  title: string
  text: string
  action?: string
  onAction?: () => void
  tone?: 'red' | 'amber'
}) {
  return (
    <div
      role="status"
      className={cn(
        'flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3.5',
        tone === 'red' ? 'border-[var(--sx-danger-200)] bg-[var(--sx-danger-50)]' : 'border-[var(--sx-warning-200)] bg-[var(--sx-warning-50)]',
      )}
    >
      <div className="flex min-w-0 flex-1 basis-64 items-center gap-3.5">
        <AlertTriangle
          className={cn('size-5 shrink-0', tone === 'red' ? 'text-[var(--sx-danger-600)]' : 'text-[var(--sx-warning-700)]')}
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <div className="min-w-0 text-sm">
          <p className={cn('font-semibold', tone === 'red' ? 'text-[var(--sx-danger-600)]' : 'text-[var(--sx-warning-700)]')}>{title}</p>
          <p className="mt-0.5 text-[var(--sx-neutral-900)]">{text}</p>
        </div>
      </div>
      {action ? (
        <OutlineButton className="!border-[var(--sx-neutral-300)] !bg-white" onClick={onAction}>
          {action}
        </OutlineButton>
      ) : null}
    </div>
  )
}

export function BillingLink({
  to,
  underline,
  children,
}: {
  to: SettingsSectionId
  underline?: boolean
  children: ReactNode
}) {
  return (
    <Link
      to={getSettingsSectionPath(to)}
      className={cn(
        'shrink-0 text-sm font-semibold text-[var(--sx-neutral-900)] underline-offset-2 hover:underline',
        underline && 'underline',
      )}
    >
      {children}
    </Link>
  )
}

const TAG_TONES = {
  grey: 'bg-[var(--sx-neutral-100)] text-[var(--sx-neutral-600)]',
  purple: 'bg-[var(--sx-primary-50)] text-[var(--sx-neutral-900)]',
  green: 'bg-[var(--sx-success-50)] text-[var(--sx-success-600)]',
  amber: 'bg-[var(--sx-warning-50)] text-[var(--sx-warning-700)]',
  red: 'bg-[var(--sx-danger-50)] text-[var(--sx-danger-600)]',
}

export function Tag({ children, tone = 'grey' }: { children: ReactNode; tone?: keyof typeof TAG_TONES }) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-[12px] font-semibold leading-none',
        TAG_TONES[tone],
      )}
    >
      {children}
    </span>
  )
}

/** Plain progress bar; red when the total is exceeded. */
export function ProgressTrack({
  label,
  value,
  total,
  className,
}: {
  label: string
  value: number
  total: number
  className?: string
}) {
  const percent = total > 0 ? Math.min(100, (value / total) * 100) : 0
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(percent)}
      className={cn('h-2 overflow-hidden rounded-full bg-[var(--sx-neutral-200)]', className)}
    >
      <div
        className={cn('h-full rounded-full', value > total ? 'bg-[var(--sx-danger-600)]' : 'bg-[var(--sx-neutral-900)]')}
        style={{ width: `${percent}%` }}
      />
    </div>
  )
}

/** White card inside a billing page. */
export function Section({
  title,
  description,
  aside,
  children,
}: {
  title?: string
  description?: string
  /** Button, link or tag at the right of the title */
  aside?: ReactNode
  children: ReactNode
}) {
  return (
    <section className="min-w-0 rounded-xl border border-[var(--sx-neutral-200)] bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1 basis-52">
          {title ? <h3 className="text-base font-bold text-[var(--sx-neutral-900)]">{title}</h3> : null}
          {description ? <p className="mt-1 text-sm text-[var(--sx-neutral-600)]">{description}</p> : null}
        </div>
        {aside}
      </div>
      {children}
    </section>
  )
}

/** Label / value line used in summaries. */
export function SummaryRow({ label, children, strong }: { label: string; children: ReactNode; strong?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-2">
      <dt className="shrink-0 text-sm text-[var(--sx-neutral-600)]">{label}</dt>
      <dd
        className={cn(
          'min-w-0 text-right [overflow-wrap:anywhere] text-sm tabular-nums text-[var(--sx-neutral-900)]',
          strong ? 'font-bold' : 'font-medium',
        )}
      >
        {children}
      </dd>
    </div>
  )
}

/** One CSV line with every cell quoted. */
export const csvLine = (cells: Array<string | number>) =>
  cells.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')

export function downloadFile(name: string, content: BlobPart, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }))
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  URL.revokeObjectURL(url)
}
