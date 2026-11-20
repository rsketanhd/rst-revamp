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
      <h2 className="text-base font-bold text-[#2D2061]">{title}</h2>
      {to ? (
        <Link
          to={to}
          className="text-sm font-medium text-[#8B8B9E] transition-colors hover:text-[#2D2061]"
        >
          {actionLabel}
        </Link>
      ) : null}
    </div>
  )
}
