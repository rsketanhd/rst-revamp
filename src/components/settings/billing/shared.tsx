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
  return <Button className={cn('!h-10 !rounded-md !bg-[#2D2061] px-4 text-sm font-semibold hover:!bg-[#241a52]', className)} {...props} />
}

export function OutlineButton({ className, ...props }: ComponentProps<typeof Button>) {
  return (
    <Button
      variant="outline"
      className={cn(
        '!h-10 !rounded-md !border-[#2D2061] px-4 text-sm font-semibold !text-[#2D2061] hover:!bg-[#F7F6FA]',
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
        tone === 'red' ? 'border-[#F5C6C0] bg-[#FDECEA]' : 'border-[#FDE3A7] bg-[#FFF8E8]',
      )}
    >
      <div className="flex min-w-0 flex-1 basis-64 items-center gap-3.5">
        <AlertTriangle
          className={cn('size-5 shrink-0', tone === 'red' ? 'text-[#A32A1E]' : 'text-[#92400E]')}
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <div className="min-w-0 text-sm">
          <p className={cn('font-semibold', tone === 'red' ? 'text-[#A32A1E]' : 'text-[#92400E]')}>{title}</p>
          <p className="mt-0.5 text-[#1A1A2E]">{text}</p>
        </div>
      </div>
      {action ? (
        <OutlineButton className="!border-[#D5D2E2] !bg-white" onClick={onAction}>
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
        'shrink-0 text-sm font-semibold text-[#2D2061] underline-offset-2 hover:underline',
        underline && 'underline',
      )}
    >
      {children}
    </Link>
  )
}

const TAG_TONES = {
  grey: 'bg-[#EDEBF3] text-[#5C5878]',
  purple: 'bg-[#EAE7FA] text-[#2D2061]',
  green: 'bg-[#E7F8ED] text-[#15803D]',
  amber: 'bg-[#FFF8E8] text-[#92400E]',
  red: 'bg-[#FDECEA] text-[#A32A1E]',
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
      className={cn('h-2 overflow-hidden rounded-full bg-[#E8E6F0]', className)}
    >
      <div
        className={cn('h-full rounded-full', value > total ? 'bg-[#A32A1E]' : 'bg-[#2D2061]')}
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
    <section className="min-w-0 rounded-xl border border-[#E4E1EE] bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1 basis-52">
          {title ? <h3 className="text-base font-bold text-[#1A1A2E]">{title}</h3> : null}
          {description ? <p className="mt-1 text-sm text-[#6B6B80]">{description}</p> : null}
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
      <dt className="shrink-0 text-sm text-[#6B6B80]">{label}</dt>
      <dd
        className={cn(
          'min-w-0 text-right [overflow-wrap:anywhere] text-sm tabular-nums text-[#2D2061]',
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
