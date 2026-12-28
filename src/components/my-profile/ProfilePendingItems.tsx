import type { PendingItem, PendingItemId } from '../../data/myProfile'

export type ProfilePendingItemsProps = {
  items: PendingItem[]
  onAdd: (id: PendingItemId) => void
}

export function ProfilePendingItems({ items, onAdd }: ProfilePendingItemsProps) {
  return (
    <section className="rounded-xl border border-[var(--sx-neutral-200)] bg-white px-4 py-4 shadow-[0_2px_12px_rgba(22,22,22,0.04)]">
      <h3 className="text-base font-bold text-[var(--sx-neutral-900)]">Pending Items</h3>

      {items.length === 0 ? (
        <p className="mt-3 text-sm text-[var(--sx-neutral-500)]">
          You&apos;re all caught up. Your profile looks great.
        </p>
      ) : (
        <ul className="mt-3 divide-y divide-[var(--sx-neutral-100)]">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
            >
              <span className="text-sm font-medium text-[var(--sx-neutral-900)]">{item.label}</span>
              <button
                type="button"
                onClick={() => onAdd(item.id)}
                className="text-sm font-semibold text-[var(--sx-info-500)] transition-colors hover:text-[var(--sx-info-600)]"
              >
                Add
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
