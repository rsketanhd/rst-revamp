import type { ReactNode } from 'react'
import { ChevronRight } from 'lucide-react'
import { Collapse } from '../ui'
import { cn } from '../../lib/cn'

export function ProfileFold({
  title,
  open,
  onToggle,
  children,
  aside,
  className,
  headerClassName,
}: {
  title: string
  open: boolean
  onToggle: () => void
  children?: ReactNode
  aside?: ReactNode
  className?: string
  headerClassName?: string
}) {
  return (
    <section className={cn('overflow-hidden rounded-xl border border-[var(--sx-neutral-200)] bg-white', className)}>
      <div className={cn('flex items-center gap-2 px-4 py-3', headerClassName)}>
        <button
          type="button"
          onClick={onToggle}
          className="min-w-0 flex-1 text-left text-[15px] font-semibold text-[var(--sx-neutral-900)]"
        >
          {title}
        </button>
        {aside}
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-label={open ? `Collapse ${title}` : `Expand ${title}`}
          className="inline-flex size-7 items-center justify-center text-[var(--sx-neutral-600)]"
        >
          <ChevronRight
            className={cn('size-4 transition-transform duration-200', open && 'rotate-90')}
            strokeWidth={2}
            aria-hidden="true"
          />
        </button>
      </div>
      {children ? (
        <Collapse open={open}>
          <div className="px-4 pb-4">{children}</div>
        </Collapse>
      ) : null}
    </section>
  )
}
