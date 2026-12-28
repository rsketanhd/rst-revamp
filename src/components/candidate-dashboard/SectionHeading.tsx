import { Link } from 'react-router-dom'

export type SectionHeadingProps = {
  title: string
  to?: string
  actionLabel?: string
}

export function SectionHeading({
  title,
  to,
  actionLabel = 'View all',
}: SectionHeadingProps) {
  return (
    <div className="mb-3 flex items-center justify-between gap-3">
      <h2 className="text-base font-bold text-[var(--sx-neutral-900)]">{title}</h2>
      {to ? (
        <Link
          to={to}
          className="text-sm font-medium text-[var(--sx-neutral-500)] transition-colors hover:text-[var(--sx-neutral-900)]"
        >
          {actionLabel}
        </Link>
      ) : null}
    </div>
  )
}
